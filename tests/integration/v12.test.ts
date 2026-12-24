import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../apps/server/src/index.js";
import {
  createAppPool,
  createEntity,
  createPool,
  createUser,
  hashPassword,
  insertTenant,
  runMigrations,
  setField,
  withTenant,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;
const SUFFIX = Math.random().toString(36).slice(2, 8);
// Slug-form tenant name: identical as tenant name and as tenant slug, so both
// name-based and slug-based tenant lookups resolve to this tenant.
const TENANT_NAME = `v12-test-tenant-${SUFFIX}`;
const TENANT_SLUG = TENANT_NAME;
const OMNI_KEY = "test-omni-key";

describe.skipIf(!shouldRun)("V12: segments, cadences, custom modules, omnichannel inbound/livechat, ML train/predict (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  let adminId = "";
  let sellerId = "";
  let accountId = "";
  let seedDealId = "";
  let prevAuthDevHeaders: string | undefined;

  const headersFor = (userId: string, role: string) => ({
    "x-tenant-id": tenantId,
    "x-user-id": userId,
    "x-user-roles": role,
  });
  const adminH = () => headersFor(adminId, "admin");
  const sellerH = () => headersFor(sellerId, "seller");

  function fld(entityId: string, name: string, value: unknown) {
    return { tenantId, entityId, field: name, value, sourceId: "test/setup", confidence: 1, model: "test", promptVersion: "v1" };
  }

  // Deals are created via the API (contract payload plus the canonical
  // amountUsd/contactEmail keys the existing route accepts); canonical field
  // values are then set the same way v11 seeds fields, so segment/ML/cadence
  // extraction sees stage, amounts, email, champion/competitor flags.
  async function createDealViaApi(input: {
    name: string;
    stage: string;
    amount: number;
    fields: Record<string, unknown>;
  }): Promise<string> {
    const email = typeof input.fields.email === "string" ? input.fields.email : undefined;
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/deals",
      headers: sellerH(),
      payload: {
        name: input.name,
        stage: input.stage,
        amount: input.amount,
        amountUsd: input.amount,
        fields: input.fields,
        accountId,
        ...(email ? { contactEmail: email } : {}),
      },
    });
    expect(res.statusCode, res.body).toBe(201);
    const body = res.json() as { deal?: { id: string }; id?: string };
    const id = body.deal?.id ?? body.id ?? "";
    expect(id).toBeTruthy();
    await withTenant(appPool, tenantId, async (db) => {
      await setField(db, fld(id, "stage", input.stage));
      await setField(db, fld(id, "amountUsd", input.amount));
      await setField(db, fld(id, "amount", input.amount));
      for (const [key, value] of Object.entries(input.fields)) {
        await setField(db, fld(id, key, value));
      }
      if (email) await setField(db, fld(id, "contactEmail", email));
      if (input.fields.champion === "yes") await setField(db, fld(id, "hasChampion", true));
      if (input.fields.competitor) await setField(db, fld(id, "competitorMentioned", true));
    });
    return id;
  }

  async function listProposedActions(): Promise<Array<{ type: string; payload: unknown }>> {
    const primary = await app.inject({
      method: "GET",
      url: "/api/v1/actions?status=proposed&limit=50",
      headers: sellerH(),
    });
    if (primary.statusCode !== 404) {
      expect(primary.statusCode, primary.body).toBe(200);
      return (primary.json() as { actions: Array<{ type: string; payload: unknown }> }).actions;
    }
    const fallback = await app.inject({
      method: "GET",
      url: "/api/v1/approvals?status=proposed&limit=50",
      headers: sellerH(),
    });
    expect(fallback.statusCode, fallback.body).toBe(200);
    return (fallback.json() as { actions: Array<{ type: string; payload: unknown }> }).actions;
  }

  beforeAll(async () => {
    prevAuthDevHeaders = process.env.AUTH_DEV_HEADERS;
    process.env.AUTH_DEV_HEADERS = "true";
    process.env.OMNI_WEBHOOK_KEY = OMNI_KEY;
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    const tenant = await insertTenant(adminPool, TENANT_NAME);
    tenantId = tenant.id;
    const passwordHash = await hashPassword("password123");
    const admin = await createUser(adminPool, { tenantId, email: "v12-admin@demo.test", passwordHash, roles: ["admin"] });
    const approver = await createUser(adminPool, { tenantId, email: "v12-approver@demo.test", passwordHash, roles: ["approver"] });
    const seller = await createUser(adminPool, { tenantId, email: "v12-seller@demo.test", passwordHash, roles: ["seller"] });
    adminId = admin.id;
    sellerId = seller.id;
    void approver;
    await withTenant(appPool, tenantId, async (db) => {
      const account = await createEntity(db, { tenantId, entityType: "account", name: "V12 Co" });
      await setField(db, fld(account.id, "name", "V12 Co"));
      await setField(db, fld(account.id, "ownerId", sellerId));
      accountId = account.id;
      const deal = await createEntity(db, { tenantId, entityType: "deal", name: "V12 Deal" });
      await setField(db, fld(deal.id, "stage", "discovery"));
      await setField(db, fld(deal.id, "amountUsd", 10000));
      await setField(db, fld(deal.id, "accountId", account.id));
      await setField(db, fld(deal.id, "daysSinceReply", 20));
      seedDealId = deal.id;
    });
    app = buildApp({ pool: appPool, adminPool });
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    delete process.env.OMNI_WEBHOOK_KEY;
    if (prevAuthDevHeaders === undefined) delete process.env.AUTH_DEV_HEADERS;
    else process.env.AUTH_DEV_HEADERS = prevAuthDevHeaders;
    if (adminPool) {
      if (tenantId) await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("segments: writer creates stage=proposal segment, evaluate contains the deal", async () => {
    const dealId = await createDealViaApi({
      name: `V12 proposal deal ${SUFFIX}`,
      stage: "proposal",
      amount: 30000,
      fields: { email: `segment-buyer-${SUFFIX}@example.com` },
    });

    const created = await app.inject({
      method: "POST",
      url: "/api/v1/segments",
      headers: sellerH(),
      payload: {
        name: `Proposal deals ${SUFFIX}`,
        entityType: "deal",
        conditions: [{ field: "stage", op: "equals", value: "proposal" }],
      },
    });
    expect(created.statusCode, created.body).toBe(201);
    const segment = (created.json() as { segment: { id: string } }).segment;
    expect(segment.id).toBeTruthy();

    const list = await app.inject({ method: "GET", url: "/api/v1/segments", headers: sellerH() });
    expect(list.statusCode, list.body).toBe(200);
    const segments = (list.json() as { segments: Array<{ id: string }> }).segments;
    expect(segments.some((s) => s.id === segment.id)).toBe(true);

    const evaluated = await app.inject({
      method: "POST",
      url: `/api/v1/segments/${segment.id}/evaluate`,
      headers: sellerH(),
    });
    expect(evaluated.statusCode, evaluated.body).toBe(200);
    const result = evaluated.json() as { count: number; entityIds: string[] };
    expect(result.count).toBeGreaterThanOrEqual(1);
    expect(result.entityIds).toContain(dealId);

    const del = await app.inject({ method: "DELETE", url: `/api/v1/segments/${segment.id}`, headers: adminH() });
    expect([200, 204]).toContain(del.statusCode);
    void seedDealId;
  }, 90_000);

  it("cadences: admin creates, writer enrolls (dupes rejected), process sends email and completes", async () => {
    const dealId = await createDealViaApi({
      name: `V12 cadence deal ${SUFFIX}`,
      stage: "proposal",
      amount: 42000,
      fields: { email: "buyer@example.com" },
    });

    const forbidden = await app.inject({
      method: "POST",
      url: "/api/v1/cadences",
      headers: sellerH(),
      payload: {
        name: `Cadence ${SUFFIX} forbidden`,
        entityType: "deal",
        steps: [{ delayDays: 0, channel: "task" }],
      },
    });
    expect(forbidden.statusCode).toBe(403);

    const created = await app.inject({
      method: "POST",
      url: "/api/v1/cadences",
      headers: adminH(),
      payload: {
        name: `Follow-up cadence ${SUFFIX}`,
        entityType: "deal",
        steps: [
          { delayDays: 0, channel: "task" },
          { delayDays: 0, channel: "email", subject: "Follow up", body: "Hello {{name}}" },
        ],
      },
    });
    expect(created.statusCode, created.body).toBe(201);
    const cadence = (created.json() as { cadence: { id: string } }).cadence;
    expect(cadence.id).toBeTruthy();

    const enroll = await app.inject({
      method: "POST",
      url: `/api/v1/cadences/${cadence.id}/enroll`,
      headers: sellerH(),
      payload: { entityIds: [dealId] },
    });
    expect([200, 201]).toContain(enroll.statusCode);
    expect((enroll.json() as { enrolled: number }).enrolled).toBe(1);

    const reEnroll = await app.inject({
      method: "POST",
      url: `/api/v1/cadences/${cadence.id}/enroll`,
      headers: sellerH(),
      payload: { entityIds: [dealId] },
    });
    expect([200, 201]).toContain(reEnroll.statusCode);
    expect((reEnroll.json() as { duplicates: number }).duplicates).toBe(1);

    const process1 = await app.inject({ method: "POST", url: "/api/v1/cadences/process", headers: adminH() });
    expect(process1.statusCode, process1.body).toBe(200);
    expect((process1.json() as { processed: number }).processed).toBeGreaterThanOrEqual(1);

    const process2 = await app.inject({ method: "POST", url: "/api/v1/cadences/process", headers: adminH() });
    expect(process2.statusCode, process2.body).toBe(200);

    const enrollmentsRes = await app.inject({
      method: "GET",
      url: `/api/v1/cadences/${cadence.id}/enrollments`,
      headers: sellerH(),
    });
    expect(enrollmentsRes.statusCode, enrollmentsRes.body).toBe(200);
    const enrollments = (enrollmentsRes.json() as {
      enrollments: Array<{ entityId: string; currentStep: number; status: string; nextDueAt: string | null }>;
    }).enrollments;
    const enrollment = enrollments.find((e) => e.entityId === dealId);
    expect(enrollment).toBeTruthy();
    expect(enrollment?.status).toBe("completed");

    const actions = await listProposedActions();
    const hasFollowUp = actions.some((a) => {
      if (a.type !== "send_email") return false;
      let payload = a.payload as { subject?: unknown } | null;
      if (typeof a.payload === "string") {
        try {
          payload = JSON.parse(a.payload) as { subject?: unknown };
        } catch {
          return false;
        }
      }
      return payload?.subject === "Follow up";
    });
    expect(hasFollowUp).toBe(true);
  }, 90_000);

  it("custom modules: admin creates module, writer manages records, admin deletes module", async () => {
    const key = `warranty_${SUFFIX}`;

    const created = await app.inject({
      method: "POST",
      url: "/api/v1/modules",
      headers: adminH(),
      payload: { key, label: "Warranty claims" },
    });
    expect(created.statusCode, created.body).toBe(201);
    expect((created.json() as { module: { key: string } }).module.key).toBe(key);

    const list = await app.inject({ method: "GET", url: "/api/v1/modules", headers: sellerH() });
    expect(list.statusCode, list.body).toBe(200);
    const listBody = list.json() as { builtin: unknown[]; custom: Array<{ key: string } | string> };
    expect(Array.isArray(listBody.builtin)).toBe(true);
    expect(
      listBody.custom.some((m) => (typeof m === "string" ? m : m.key) === key),
    ).toBe(true);

    const recordCreated = await app.inject({
      method: "POST",
      url: `/api/v1/modules/${key}/records`,
      headers: sellerH(),
      payload: { name: "Claim A", fields: { serial: "SN-1" } },
    });
    expect(recordCreated.statusCode, recordCreated.body).toBe(201);
    const record = (recordCreated.json() as { record: { id: string; fields: Record<string, unknown> } }).record;
    expect(record.fields.serial).toBe("SN-1");

    const records1 = await app.inject({ method: "GET", url: `/api/v1/modules/${key}/records`, headers: sellerH() });
    expect(records1.statusCode, records1.body).toBe(200);
    expect((records1.json() as { records: Array<{ id: string }> }).records.some((r) => r.id === record.id)).toBe(true);

    const patched = await app.inject({
      method: "PATCH",
      url: `/api/v1/modules/${key}/records/${record.id}`,
      headers: sellerH(),
      payload: { fields: { serial: "SN-2" } },
    });
    expect(patched.statusCode, patched.body).toBe(200);
    expect((patched.json() as { record: { fields: Record<string, unknown> } }).record.fields.serial).toBe("SN-2");

    const deleted = await app.inject({
      method: "DELETE",
      url: `/api/v1/modules/${key}/records/${record.id}`,
      headers: sellerH(),
    });
    expect(deleted.statusCode, deleted.body).toBe(200);
    expect((deleted.json() as { ok: boolean }).ok).toBe(true);

    const records2 = await app.inject({ method: "GET", url: `/api/v1/modules/${key}/records`, headers: sellerH() });
    expect((records2.json() as { records: Array<{ id: string }> }).records.some((r) => r.id === record.id)).toBe(false);

    const moduleDeleted = await app.inject({ method: "DELETE", url: `/api/v1/modules/${key}`, headers: adminH() });
    expect(moduleDeleted.statusCode, moduleDeleted.body).toBe(200);
    expect((moduleDeleted.json() as { ok: boolean }).ok).toBe(true);

    const records3 = await app.inject({ method: "GET", url: `/api/v1/modules/${key}/records`, headers: sellerH() });
    expect(records3.statusCode).toBe(404);
  }, 90_000);

  it("omnichannel: whatsapp inbound links by email, livechat round-trip, inbox lists inbound", async () => {
    const personEmail = `omni-person-${SUFFIX}@v12.test`;
    const personRes = await app.inject({
      method: "POST",
      url: "/api/v1/people",
      headers: sellerH(),
      payload: { name: `Omni Person ${SUFFIX}`, email: personEmail, fields: { email: personEmail }, accountId },
    });
    expect(personRes.statusCode, personRes.body).toBe(201);
    const personBody = personRes.json() as { person?: { id: string }; id?: string };
    const personId = personBody.person?.id ?? personBody.id ?? "";
    expect(personId).toBeTruthy();
    await withTenant(appPool, tenantId, async (db) => {
      await setField(db, fld(personId, "email", personEmail));
    });

    const inbound = await app.inject({
      method: "POST",
      url: `/api/v1/omnichannel/inbound/whatsapp?tenant=${encodeURIComponent(TENANT_SLUG)}`,
      headers: { "x-omni-key": OMNI_KEY },
      payload: { from: "+15550001111", name: "Omni Person", email: personEmail, text: "Need help with billing" },
    });
    expect([200, 201]).toContain(inbound.statusCode);
    const inboundBody = inbound.json() as { conversationId: string; messageId: string; linkedEntityId: string | null };
    expect(inboundBody.conversationId).toBeTruthy();
    expect(inboundBody.messageId).toBeTruthy();
    expect(inboundBody.linkedEntityId).toBe(personId);

    const wrongKey = await app.inject({
      method: "POST",
      url: `/api/v1/omnichannel/inbound/whatsapp?tenant=${encodeURIComponent(TENANT_SLUG)}`,
      headers: { "x-omni-key": "wrong-key" },
      payload: { from: "+15550001111", email: personEmail, text: "Need help with billing" },
    });
    expect([401, 403]).toContain(wrongKey.statusCode);

    const session = await app.inject({
      method: "POST",
      url: "/api/v1/omnichannel/livechat/session",
      payload: { tenant: TENANT_SLUG, name: "Chat Visitor", email: personEmail },
    });
    expect([200, 201]).toContain(session.statusCode);
    const conversationId = (session.json() as { conversationId: string }).conversationId;
    expect(conversationId).toBeTruthy();

    const sent = await app.inject({
      method: "POST",
      url: `/api/v1/omnichannel/livechat/${conversationId}/messages`,
      payload: { tenant: TENANT_SLUG, body: "hello there" },
    });
    expect([200, 201]).toContain(sent.statusCode);
    expect((sent.json() as { message: unknown }).message).toBeTruthy();

    const messages1 = await app.inject({
      method: "GET",
      url: `/api/v1/omnichannel/livechat/${conversationId}/messages?tenant=${encodeURIComponent(TENANT_SLUG)}`,
    });
    expect(messages1.statusCode, messages1.body).toBe(200);
    const msgs1 = (messages1.json() as { messages: Array<{ body?: string; text?: string; direction?: string }> }).messages;
    expect(msgs1.some((m) => (m.body ?? m.text) === "hello there")).toBe(true);

    const reply = await app.inject({
      method: "POST",
      url: `/api/v1/omnichannel/conversations/${conversationId}/reply`,
      headers: sellerH(),
      payload: { body: "Hi, how can we help?" },
    });
    expect([200, 201]).toContain(reply.statusCode);
    expect((reply.json() as { message: unknown }).message).toBeTruthy();

    const messages2 = await app.inject({
      method: "GET",
      url: `/api/v1/omnichannel/livechat/${conversationId}/messages?tenant=${encodeURIComponent(TENANT_SLUG)}`,
    });
    expect(messages2.statusCode, messages2.body).toBe(200);
    const msgs2 = (messages2.json() as { messages: Array<{ body?: string; text?: string; direction?: string }> }).messages;
    expect(
      msgs2.some((m) => (m.body ?? m.text) === "Hi, how can we help?" && m.direction === "out"),
    ).toBe(true);

    const inbox = await app.inject({ method: "GET", url: "/api/v1/omnichannel/inbox", headers: sellerH() });
    expect(inbox.statusCode, inbox.body).toBe(200);
    const items = (inbox.json() as { items: Array<{ channel: string; text: string }> }).items;
    expect(items.some((i) => i.text === "Need help with billing")).toBe(true);
  }, 90_000);

  it("ML: lead training rejected before seeding, deal model trains and predicts", async () => {
    const leadTrain = await app.inject({
      method: "POST",
      url: "/api/v1/einstein/models/train",
      headers: adminH(),
      payload: { entityType: "lead" },
    });
    expect(leadTrain.statusCode).toBe(400);

    const wonAmounts = [50000, 56000, 62000, 68000, 74000, 90000];
    for (const [i, amount] of wonAmounts.entries()) {
      await createDealViaApi({
        name: `V12 won deal ${SUFFIX}-${i}`,
        stage: "closed",
        amount,
        fields: { champion: "yes" },
      });
    }
    const lostAmounts = [2000, 3200, 4500, 5800, 7200, 9000];
    for (const [i, amount] of lostAmounts.entries()) {
      await createDealViaApi({
        name: `V12 lost deal ${SUFFIX}-${i}`,
        stage: "lost",
        amount,
        fields: { competitor: "Yes" },
      });
    }

    const trained = await app.inject({
      method: "POST",
      url: "/api/v1/einstein/models/train",
      headers: adminH(),
      payload: { entityType: "deal" },
    });
    expect(trained.statusCode, trained.body).toBe(201);
    const model = (trained.json() as {
      model: { id: string; entityType: string; metrics: { accuracy: number; n: number } };
    }).model;
    expect(model.id).toBeTruthy();
    expect(model.entityType).toBe("deal");
    expect(model.metrics.accuracy).toBeGreaterThanOrEqual(0.75);
    expect(model.metrics.n).toBeGreaterThanOrEqual(6);

    const openDealId = await createDealViaApi({
      name: `V12 open deal ${SUFFIX}`,
      stage: "proposal",
      amount: 70000,
      fields: { champion: "yes" },
    });

    const predicted = await app.inject({
      method: "POST",
      url: "/api/v1/einstein/models/predict",
      headers: adminH(),
      payload: { entityType: "deal", entityId: openDealId },
    });
    expect(predicted.statusCode, predicted.body).toBe(200);
    const prediction = predicted.json() as { probability: number; score: { id: string; type: string } };
    expect(prediction.probability).toBeGreaterThanOrEqual(0);
    expect(prediction.probability).toBeLessThanOrEqual(1);
    expect(prediction.score.id).toBeTruthy();
  }, 90_000);
});
