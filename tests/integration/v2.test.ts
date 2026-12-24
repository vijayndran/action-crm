import { createHmac } from "node:crypto";
import { createServer, type Server } from "node:http";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../apps/server/src/index.js";
import {
  createAppPool,
  createEntity,
  createPool,
  createUser,
  getCurrentField,
  hashPassword,
  insertTenant,
  runMigrations,
  setField,
  withTenant,
  type EntityRecord,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

process.env.SLACK_SIGNING_SECRET = "test-slack-signing-secret";
process.env.WEBHOOK_RETRY_BASE_MS = "10";

interface CapturedRequest {
  url: string;
  signature: string | undefined;
  body: string;
}

function monthOffset(offset: number): { startISO: string; midISO: string } {
  const now = new Date();
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return { startISO: `${y}-${m}-01`, midISO: `${y}-${m}-15` };
}

function slackInject(
  app: FastifyInstance,
  params: Record<string, string>,
  opts: { badSignature?: boolean } = {},
) {
  const body = new URLSearchParams(params).toString();
  const ts = String(Math.floor(Date.now() / 1000));
  const sig =
    "v0=" +
    createHmac("sha256", process.env.SLACK_SIGNING_SECRET ?? "")
      .update(`v0:${ts}:${body}`)
      .digest("hex");
  return app.inject({
    method: "POST",
    url: "/api/v1/integrations/slack/commands",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "x-slack-request-timestamp": ts,
      "x-slack-signature": opts.badSignature ? "v0=deadbeef" : sig,
    },
    payload: body,
  });
}

describe.skipIf(!shouldRun)("V2 modules (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let receiver: Server;
  let receiverUrl = "";
  const captured: CapturedRequest[] = [];

  let tenantId = "";
  let adminId = "";
  let approverId = "";
  let sellerId = "";
  let captureDealId = "";
  let dealAId = "";
  let dealRId = "";
  let receiverSubId = "";
  let deadSubId = "";

  const headersFor = (userId: string, role: string) => ({
    "x-tenant-id": tenantId,
    "x-user-id": userId,
    "x-user-roles": role,
  });
  const adminH = () => headersFor(adminId, "admin");
  const approverH = () => headersFor(approverId, "approver");
  const sellerH = () => headersFor(sellerId, "seller");

  async function makeDeal(
    name: string,
    fields: Record<string, { value: unknown; observedAt?: Date }>,
  ): Promise<EntityRecord> {
    return withTenant(appPool, tenantId, async (db) => {
      const entity = await createEntity(db, {
        tenantId,
        entityType: "deal",
        name,
      });
      for (const [field, spec] of Object.entries(fields)) {
        await setField(db, {
          tenantId,
          entityId: entity.id,
          field,
          value: spec.value,
          sourceId: "test/setup",
          confidence: 1,
          model: "test",
          promptVersion: "v1",
          observedAt: spec.observedAt,
        });
      }
      return entity;
    });
  }

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);

    receiver = createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on("data", (c: Buffer) => chunks.push(c));
      req.on("end", () => {
        captured.push({
          url: req.url ?? "",
          signature: req.headers["x-actioncrm-signature"] as string | undefined,
          body: Buffer.concat(chunks).toString("utf8"),
        });
        res.writeHead(200, { "content-type": "application/json" });
        res.end("{}");
      });
    });
    await new Promise<void>((resolve) => receiver.listen(0, "127.0.0.1", resolve));
    const addr = receiver.address();
    if (!addr || typeof addr === "string") throw new Error("receiver has no port");
    receiverUrl = `http://127.0.0.1:${addr.port}`;

    const tenant = await insertTenant(adminPool, "V2 Test Tenant");
    tenantId = tenant.id;
    // Pro plan so the trial active-webhook limit (1) does not bind this suite.
    await adminPool.query("UPDATE tenants SET plan = 'pro' WHERE id = $1", [tenantId]);
    const passwordHash = await hashPassword("password123");
    const admin = await createUser(adminPool, {
      tenantId,
      email: "v2-admin@demo.test",
      passwordHash,
      roles: ["admin"],
    });
    const approver = await createUser(adminPool, {
      tenantId,
      email: "v2-approver@demo.test",
      passwordHash,
      roles: ["approver"],
    });
    const seller = await createUser(adminPool, {
      tenantId,
      email: "v2-seller@demo.test",
      passwordHash,
      roles: ["seller"],
    });
    adminId = admin.id;
    approverId = approver.id;
    sellerId = seller.id;

    app = buildApp({ pool: appPool, adminPool });
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    if (receiver) await new Promise<void>((r) => receiver.close(() => r()));
    if (adminPool) {
      if (tenantId) await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("auto-capture: ingest proposes fields, dedupes, apply writes provenance, reject records", async () => {
    const deal = await makeDeal("Capture Deal", {
      stage: { value: "discovery" },
      amountUsd: { value: 1000 },
    });
    captureDealId = deal.id;

    const ingest = (sourceId: string) =>
      app.inject({
        method: "POST",
        url: "/api/v1/capture/ingest",
        headers: sellerH(),
        payload: {
          sourceType: "meeting",
          sourceId,
          subject: "Discovery call",
          entityId: captureDealId,
          text: "Great call. Our champion Sarah confirmed the budget. The amount is $120,000 and we will send the proposal by 2026-06-03. A competitor was mentioned.",
        },
      });

    const first = await ingest("mtg-1");
    expect(first.statusCode).toBe(201);
    const firstBody = first.json() as {
      activityId: string;
      created: number;
      suggestions: { id: string; field: string; proposedValue: unknown; confidence: number }[];
    };
    const byField = new Map(firstBody.suggestions.map((s) => [s.field, s]));
    expect(byField.get("amountUsd")?.proposedValue).toBe(120000);
    expect(byField.get("expectedCloseDate")).toBeTruthy();
    expect(byField.get("hasChampion")?.proposedValue).toBe(true);
    expect(byField.get("competitorMentioned")?.proposedValue).toBe(true);

    const again = await ingest("mtg-1");
    expect(again.statusCode).toBe(201);
    const againBody = again.json() as { activityId: string; created: number; duplicates: number };
    expect(againBody.created).toBe(0);
    expect(againBody.duplicates).toBeGreaterThan(0);
    expect(againBody.activityId).toBe(firstBody.activityId);

    const amountSuggestion = byField.get("amountUsd")!;
    const applied = await app.inject({
      method: "POST",
      url: `/api/v1/capture/suggestions/${amountSuggestion.id}/apply`,
      headers: sellerH(),
    });
    expect(applied.statusCode).toBe(200);

    const current = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, captureDealId, "amountUsd"),
    );
    expect(current?.value).toBe(120000);
    expect(current?.sourceId).toBe("capture:meeting:mtg-1");
    expect(Number(current?.confidence)).toBeCloseTo(0.7, 2);

    const reapply = await app.inject({
      method: "POST",
      url: `/api/v1/capture/suggestions/${amountSuggestion.id}/apply`,
      headers: sellerH(),
    });
    expect(reapply.statusCode).toBe(409);

    const closeSuggestion = byField.get("expectedCloseDate")!;
    const rejected = await app.inject({
      method: "POST",
      url: `/api/v1/capture/suggestions/${closeSuggestion.id}/reject`,
      headers: sellerH(),
    });
    expect(rejected.statusCode).toBe(200);
    expect((rejected.json() as { suggestion: { status: string } }).suggestion.status).toBe("rejected");

    const pending = await app.inject({
      method: "GET",
      url: `/api/v1/capture/suggestions?status=pending&entityId=${captureDealId}`,
      headers: sellerH(),
    });
    const pendingBody = pending.json() as { suggestions: { id: string }[] };
    expect(pendingBody.suggestions.some((s) => s.id === closeSuggestion.id)).toBe(false);
  }, 30_000);

  it("forecasting: weighted pipeline, attainment, quotas, snapshots", async () => {
    const target = monthOffset(2);
    const dealA = await makeDeal("Forecast A", {
      stage: { value: "proposal" },
      amountUsd: { value: 10000 },
      expectedCloseDate: { value: target.midISO },
      ownerId: { value: sellerId },
      hasChampion: { value: true },
    });
    dealAId = dealA.id;
    await makeDeal("Forecast B", {
      stage: { value: "discovery" },
      amountUsd: { value: 4000 },
      expectedCloseDate: { value: target.midISO },
      ownerId: { value: sellerId },
    });
    await makeDeal("Forecast Won", {
      stage: { value: "closed" },
      amountUsd: { value: 7000 },
      expectedCloseDate: { value: target.midISO },
      ownerId: { value: sellerId },
    });

    const quota = await app.inject({
      method: "PUT",
      url: "/api/v1/forecast/quotas",
      headers: adminH(),
      payload: { userId: sellerId, period: "month", periodStart: target.startISO, quotaUsd: 20000 },
    });
    expect(quota.statusCode).toBe(200);

    const pipeline = await app.inject({
      method: "GET",
      url: `/api/v1/forecast/pipeline?period=month&periodStart=${target.startISO}`,
      headers: sellerH(),
    });
    expect(pipeline.statusCode).toBe(200);
    const pipelineBody = pipeline.json() as {
      weightedUsd: number;
      pipelineUsd: number;
      wonUsd: number;
      byStage: { stage: string; weightedUsd: number }[];
    };
    expect(pipelineBody.weightedUsd).toBe(5400);
    expect(pipelineBody.pipelineUsd).toBe(14000);
    expect(pipelineBody.wonUsd).toBe(7000);
    expect(pipelineBody.byStage.find((s) => s.stage === "proposal")?.weightedUsd).toBe(5000);

    const attainment = await app.inject({
      method: "GET",
      url: `/api/v1/forecast/attainment?period=month&periodStart=${target.startISO}`,
      headers: approverH(),
    });
    const attBody = attainment.json() as {
      reps: { ownerId: string; wonUsd: number; quotaUsd: number | null; attainmentPct: number | null }[];
    };
    const rep = attBody.reps.find((r) => r.ownerId === sellerId);
    expect(rep?.wonUsd).toBe(7000);
    expect(rep?.quotaUsd).toBe(20000);
    expect(rep?.attainmentPct).toBe(35);

    const snapshot = await app.inject({
      method: "POST",
      url: "/api/v1/forecast/snapshots",
      headers: adminH(),
      payload: { period: "month", periodStart: target.startISO },
    });
    expect(snapshot.statusCode).toBe(201);
    expect((snapshot.json() as { snapshot: { totalWeightedUsd: number } }).snapshot.totalWeightedUsd).toBe(5400);

    const list = await app.inject({
      method: "GET",
      url: `/api/v1/forecast/snapshots?period=month&periodStart=${target.startISO}`,
      headers: sellerH(),
    });
    expect((list.json() as { snapshots: unknown[] }).snapshots.length).toBeGreaterThanOrEqual(1);
  }, 30_000);

  it("revenue intelligence: explainable health, recommend creates idempotent proposed actions, forecast-risk", async () => {
    const pastStage = new Date(Date.now() - 200 * 86_400_000);
    const currentMonthStart = monthOffset(0).startISO;
    const dealR = await makeDeal("Risky Deal", {
      stage: { value: "proposal", observedAt: pastStage },
      amountUsd: { value: 50000 },
      daysSinceReply: { value: 45 },
      activitiesLast14d: { value: 0 },
      competitorMentioned: { value: true },
      expectedCloseDate: { value: currentMonthStart },
      ownerId: { value: sellerId },
    });
    dealRId = dealR.id;

    const health = await app.inject({
      method: "GET",
      url: `/api/v1/revenue/deal-health?dealId=${dealRId}`,
      headers: sellerH(),
    });
    expect(health.statusCode).toBe(200);
    const healthBody = health.json() as {
      score: number;
      riskLevel: string;
      factors: { key: string }[];
    };
    const factorKeys = healthBody.factors.map((f) => f.key);
    expect(factorKeys).toContain("missing_champion");
    expect(factorKeys).toContain("competitor_mentioned");
    expect(factorKeys).toContain("no_recent_activity");
    expect(factorKeys).toContain("close_date_slip");
    expect(healthBody.score).toBeLessThan(50);
    expect(["high", "critical"]).toContain(healthBody.riskLevel);

    const atRisk = await app.inject({
      method: "GET",
      url: "/api/v1/revenue/at-risk?limit=50",
      headers: sellerH(),
    });
    const atRiskBody = atRisk.json() as { deals: { dealId: string }[] };
    expect(atRiskBody.deals.some((d) => d.dealId === dealRId)).toBe(true);

    const recommend = await app.inject({
      method: "POST",
      url: "/api/v1/revenue/actions/recommend",
      headers: sellerH(),
      payload: { dealIds: [dealRId] },
    });
    expect(recommend.statusCode).toBe(201);
    const recBody = recommend.json() as { created: string[]; skipped: string[] };
    expect(recBody.created).toHaveLength(1);

    const again = await app.inject({
      method: "POST",
      url: "/api/v1/revenue/actions/recommend",
      headers: sellerH(),
      payload: { dealIds: [dealRId] },
    });
    const againBody = again.json() as { created: string[]; skipped: string[] };
    expect(againBody.created).toHaveLength(0);
    expect(againBody.skipped).toContain(dealRId);

    await app.inject({
      method: "PUT",
      url: "/api/v1/forecast/quotas",
      headers: adminH(),
      payload: { userId: sellerId, period: "month", quotaUsd: 100000 },
    });
    const risk = await app.inject({
      method: "GET",
      url: "/api/v1/revenue/forecast-risk",
      headers: sellerH(),
    });
    const riskBody = risk.json() as { atRiskUsd: number; quotaUsd: number | null; forecastGapUsd: number | null };
    expect(riskBody.atRiskUsd).toBeGreaterThanOrEqual(50000);
    expect(riskBody.quotaUsd).toBe(100000);
    expect(riskBody.forecastGapUsd).not.toBeNull();
  }, 30_000);

  it("integration hub: signed webhook delivery, slack formatting, dead-letter, deactivate", async () => {
    const createdSub = await app.inject({
      method: "POST",
      url: "/api/v1/integrations/webhooks",
      headers: adminH(),
      payload: {
        name: "stage-hook",
        url: `${receiverUrl}/hook`,
        events: ["deal.stage_changed"],
        secret: "test-webhook-secret",
      },
    });
    expect(createdSub.statusCode).toBe(201);
    const subBody = createdSub.json() as { subscription: { id: string; secret?: string } };
    receiverSubId = subBody.subscription.id;
    expect(subBody.subscription.secret).toBe("test-webhook-secret");

    const listSubs = await app.inject({
      method: "GET",
      url: "/api/v1/integrations/webhooks",
      headers: sellerH(),
    });
    const subs = (listSubs.json() as { subscriptions: Record<string, unknown>[] }).subscriptions;
    expect(subs.find((s) => s.id === receiverSubId)?.secret).toBeUndefined();

    const stageChange = await app.inject({
      method: "POST",
      url: `/api/v1/deals/${dealAId}/stage`,
      headers: sellerH(),
      payload: { stage: "evaluation" },
    });
    expect(stageChange.statusCode).toBe(200);

    const hookReq = captured.find((c) => c.url === "/hook");
    expect(hookReq).toBeTruthy();
    const expectedSig = createHmac("sha256", "test-webhook-secret").update(hookReq!.body).digest("hex");
    expect(hookReq!.signature).toBe(expectedSig);
    const hookPayload = JSON.parse(hookReq!.body) as { event: string; data: { stage: string } };
    expect(hookPayload.event).toBe("deal.stage_changed");
    expect(hookPayload.data.stage).toBe("evaluation");

    const slackSub = await app.inject({
      method: "POST",
      url: "/api/v1/integrations/webhooks",
      headers: adminH(),
      payload: { name: "slack-alerts", url: `${receiverUrl}/slack`, type: "slack_webhook", events: ["action.approval_requested"] },
    });
    expect(slackSub.statusCode).toBe(201);

    const action = await app.inject({
      method: "POST",
      url: "/api/v1/actions",
      headers: sellerH(),
      payload: { type: "follow_up", targetEntityId: dealAId, payload: { dealId: dealAId } },
    });
    expect(action.statusCode).toBe(201);
    const slackReq = captured.find((c) => c.url === "/slack");
    expect(slackReq).toBeTruthy();
    expect((JSON.parse(slackReq!.body) as { text: string }).text).toContain("Approval needed");

    const deadSub = await app.inject({
      method: "POST",
      url: "/api/v1/integrations/webhooks",
      headers: adminH(),
      payload: { url: "http://127.0.0.1:1/hook", events: ["quote.accepted"] },
    });
    expect(deadSub.statusCode).toBe(201);
    deadSubId = (deadSub.json() as { subscription: { id: string } }).subscription.id;
    // Drive a dead-letter by re-pointing: use deliveries/retry after a forced failure.
    // (Emit path is covered by the live receiver above; here we assert retry bookkeeping
    //  via a direct stage event to the dead sub by temporarily matching all events.)
    const catchAll = await app.inject({
      method: "POST",
      url: "/api/v1/integrations/webhooks",
      headers: adminH(),
      payload: { url: "http://127.0.0.1:1/hook", events: ["deal.stage_changed"] },
    });
    expect(catchAll.statusCode).toBe(201);
    await app.inject({
      method: "POST",
      url: `/api/v1/deals/${dealAId}/stage`,
      headers: sellerH(),
      payload: { stage: "proposal" },
    });
    const deliveries = await app.inject({
      method: "GET",
      url: "/api/v1/integrations/deliveries?status=dead_letter&limit=50",
      headers: adminH(),
    });
    const dead = (deliveries.json() as { deliveries: { subscriptionId: string; attempts: number }[] }).deliveries;
    expect(dead.length).toBeGreaterThanOrEqual(1);
    expect(dead.every((d) => d.attempts >= 3)).toBe(true);
    expect(deadSubId).toBeTruthy();

    const before = captured.filter((c) => c.url === "/hook").length;
    const del = await app.inject({
      method: "DELETE",
      url: `/api/v1/integrations/webhooks/${receiverSubId}`,
      headers: adminH(),
    });
    expect(del.statusCode).toBe(200);
    await app.inject({
      method: "POST",
      url: `/api/v1/deals/${dealAId}/stage`,
      headers: sellerH(),
      payload: { stage: "negotiation" },
    });
    const after = captured.filter((c) => c.url === "/hook").length;
    expect(after).toBe(before);
  }, 60_000);

  it("conversational actions: signed summary/followup/log/approve, auth failures", async () => {
    const linkApprover = await app.inject({
      method: "POST",
      url: "/api/v1/integrations/identities",
      headers: adminH(),
      payload: { externalUserId: "U_APPROVER", teamId: "T1", userId: approverId },
    });
    expect(linkApprover.statusCode).toBe(201);
    const linkSeller = await app.inject({
      method: "POST",
      url: "/api/v1/integrations/identities",
      headers: adminH(),
      payload: { externalUserId: "U_SELLER", teamId: "T1", userId: sellerId },
    });
    expect(linkSeller.statusCode).toBe(201);

    const summary = await slackInject(app, {
      text: `summary ${dealAId}`,
      user_id: "U_APPROVER",
      team_id: "T1",
    });
    expect(summary.statusCode).toBe(200);
    expect((summary.json() as { text: string }).text).toContain("Forecast A");

    const badSig = await slackInject(
      app,
      { text: `summary ${dealAId}`, user_id: "U_APPROVER", team_id: "T1" },
      { badSignature: true },
    );
    expect(badSig.statusCode).toBe(401);

    const unmapped = await slackInject(app, {
      text: `summary ${dealAId}`,
      user_id: "U_NOBODY",
      team_id: "T1",
    });
    expect(unmapped.statusCode).toBe(401);

    const followup = await slackInject(app, {
      text: `followup ${dealAId} tomorrow`,
      user_id: "U_SELLER",
      team_id: "T1",
    });
    expect(followup.statusCode).toBe(200);
    expect((followup.json() as { text: string }).text).toContain("Follow-up proposed");

    const followupAgain = await slackInject(app, {
      text: `followup ${dealAId} tomorrow`,
      user_id: "U_SELLER",
      team_id: "T1",
    });
    expect((followupAgain.json() as { text: string }).text).toContain("already proposed");

    const logParams = {
      text: `log ${dealAId} Called the customer today`,
      user_id: "U_SELLER",
      team_id: "T1",
      trigger_id: "trg-1",
    };
    const logged = await slackInject(app, logParams);
    expect((logged.json() as { text: string }).text).toContain("Logged note");
    const loggedAgain = await slackInject(app, logParams);
    expect((loggedAgain.json() as { text: string }).text).toContain("already logged");

    const pendingAction = await app.inject({
      method: "POST",
      url: "/api/v1/actions",
      headers: sellerH(),
      payload: { type: "follow_up", targetEntityId: dealAId, payload: { dealId: dealAId } },
    });
    const pendingId = (pendingAction.json() as { action: { id: string } }).action.id;

    const sellerApprove = await slackInject(app, {
      text: `approve ${pendingId}`,
      user_id: "U_SELLER",
      team_id: "T1",
    });
    expect(sellerApprove.statusCode).toBe(403);

    const approverApprove = await slackInject(app, {
      text: `approve ${pendingId}`,
      user_id: "U_APPROVER",
      team_id: "T1",
    });
    expect(approverApprove.statusCode).toBe(200);
    expect((approverApprove.json() as { text: string }).text).toContain("approved");

    const help = await slackInject(app, { text: "help", user_id: "U_SELLER", team_id: "T1" });
    expect((help.json() as { text: string }).text).toContain("summary");
  }, 60_000);
});
