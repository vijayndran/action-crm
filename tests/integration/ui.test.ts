import { readFile } from "node:fs/promises";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../apps/server/src/index.js";
import {
  createAppPool,
  createPool,
  createUser,
  hashPassword,
  runMigrations,
  setField,
  withTenant,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const TID = "81111111-1111-4111-8111-111111111111";
const OID = "82222222-2222-4222-8222-222222222222";
const ACCT_UAT = "c8111111-1111-4111-8111-111111111111";
const DEAL_UAT = "c8444444-4444-4444-8444-444444444444";

// UI API surface: record+provenance, inbox, drafts, actions, approvals, pipeline.
describe.skipIf(!shouldRun)("UI API (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let sellerToken = "";
  let approverToken = "";
  let viewerToken = "";
  let otherToken = "";

  async function ensureUser(
    email: string,
    password: string,
    roles: string[],
    tenantId: string,
  ): Promise<void> {
    const existing = await adminPool.query<{ id: string }>(
      "SELECT id FROM users WHERE tenant_id = $1 AND email = $2",
      [tenantId, email],
    );
    if (!existing.rows[0]) {
      await createUser(adminPool, {
        tenantId,
        email,
        passwordHash: await hashPassword(password),
        roles,
      });
    }
  }

  async function login(email: string, password: string): Promise<string> {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email, password },
    });
    expect(res.statusCode).toBe(200);
    return (res.json() as { token: string }).token;
  }

  function auth(token: string) {
    return { authorization: `Bearer ${token}` };
  }

  beforeAll(async () => {
    process.env.JWT_SECRET = "uat-secret";
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);

    await adminPool.query("DELETE FROM tenants WHERE id IN ($1, $2)", [TID, OID]);
    const seedSql = await readFile(
      new URL("../uat/seed-uat.sql", import.meta.url),
      "utf8",
    );
    const scopedSeedSql = seedSql
      .replaceAll("e1111111-1111-4111-8111-111111111111", TID)
      .replaceAll("e2222222-2222-4222-8222-222222222222", OID)
      .replaceAll("c1111111-1111-4111-8111-111111111111", "c8111111-1111-4111-8111-111111111111")
      .replaceAll("c2222222-2222-4222-8222-222222222222", "c8222222-2222-4222-8222-222222222222")
      .replaceAll("c3333333-3333-4333-8333-333333333333", "c8333333-3333-4333-8333-333333333333")
      .replaceAll("c4444444-4444-4444-8444-444444444444", "c8444444-4444-4444-8444-444444444444")
  .replaceAll("a@uat.test", "a@uat8.test")
  .replaceAll("admin@uat.test", "admin@uat8.test")
  .replaceAll("approver@uat.test", "approver@uat8.test")
  .replaceAll("jane@uat.test", "jane@uat8.test")
  .replaceAll("ops@uat.test", "ops@uat8.test")
  .replaceAll("seller@other.test", "seller@other8.test")
  .replaceAll("seller@uat.test", "seller@uat8.test")
  .replaceAll("viewer@uat.test", "viewer@uat8.test");
    await adminPool.query(scopedSeedSql);

    await ensureUser("seller@uat8.test", "seller-pw", ["seller"], TID);
    await ensureUser("approver@uat8.test", "approver-pw", ["approver"], TID);
    await ensureUser("viewer@uat8.test", "viewer-pw", ["viewer"], TID);
    await ensureUser("seller@other8.test", "other-pw", ["seller"], OID);

    // Rich deal context so the inbox produces multiple ranked suggestions.
    await withTenant(appPool, TID, async (db) => {
      for (const [field, value] of [
        ["daysSinceReply", 9],
        ["competitorMentioned", true],
        ["hasChampion", false],
        ["quoteSent", false],
        ["contactEmail", "jane@uat8.test"],
      ] as const) {
        await setField(db, {
          tenantId: TID,
          entityId: DEAL_UAT,
          field,
          value,
          sourceId: "uat-setup",
          confidence: 1,
          model: "seed",
          promptVersion: "v1",
        });
      }
    });

    app = buildApp({ pool: appPool, adminPool });
    sellerToken = await login("seller@uat8.test", "seller-pw");
    approverToken = await login("approver@uat8.test", "approver-pw");
    viewerToken = await login("viewer@uat8.test", "viewer-pw");
    otherToken = await login("seller@other8.test", "other-pw");
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    if (adminPool) {
      await adminPool.query("DELETE FROM tenants WHERE id IN ($1, $2)", [TID, OID]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
    delete process.env.JWT_SECRET;
  });

  it("record endpoint returns fields with provenance; cross-tenant is 404", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/api/v1/accounts/${DEAL_UAT}/record`,
      headers: auth(sellerToken),
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as {
      entity: { id: string };
      fields: { field: string; sourceId: string | null; confidence: number | null }[];
    };
    expect(body.entity.id).toBe(DEAL_UAT);
    const stage = body.fields.find((f) => f.field === "stage");
    expect(stage?.sourceId).toBe("uat-seed");
    expect(stage?.confidence).toBe(1);

    const cross = await app.inject({
      method: "GET",
      url: `/api/v1/accounts/${ACCT_UAT}/record`,
      headers: auth(otherToken),
    });
    expect(cross.statusCode).toBe(404);
  });

  it("inbox returns ranked suggestions for the deal", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/inbox",
      headers: auth(sellerToken),
    });
    expect(res.statusCode).toBe(200);
    const items = (res.json() as { items: { dealId: string; actionType: string; score: number }[] }).items;
    expect(items.length).toBeGreaterThanOrEqual(2);
    expect(items.every((i) => i.dealId === DEAL_UAT)).toBe(true);
    const scores = items.map((i) => i.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
    expect(items.map((i) => i.actionType)).toContain("follow_up");
  });

  it("draft endpoint templates from provided facts", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/drafts",
      headers: auth(sellerToken),
      payload: { context: { company: "UAT Co", goal: "follow up" } },
    });
    expect(res.statusCode).toBe(200);
    const draft = res.json() as { subject: string; bodyText: string };
    expect(draft.subject.length).toBeGreaterThan(0);
    expect(draft.bodyText).toContain("UAT Co");
    expect(draft.bodyText).not.toContain("$");
  });

  it("actions: create + execute is idempotent; viewer is denied", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/actions",
      headers: auth(sellerToken),
      payload: {
        type: "send_email",
        targetEntityId: DEAL_UAT,
        payload: { to: "jane@uat8.test", subject: "Hi", bodyText: "Hello there" },
      },
    });
    expect(created.statusCode).toBe(201);
    const actionId = (created.json() as { action: { id: string } }).action.id;

    const denied = await app.inject({
      method: "POST",
      url: `/api/v1/actions/${actionId}/execute`,
      headers: auth(viewerToken),
    });
    expect(denied.statusCode).toBe(403);

    const first = await app.inject({
      method: "POST",
      url: `/api/v1/actions/${actionId}/execute`,
      headers: auth(sellerToken),
    });
    expect(first.statusCode).toBe(200);
    expect((first.json() as { alreadyExecuted: boolean }).alreadyExecuted).toBe(false);

    const second = await app.inject({
      method: "POST",
      url: `/api/v1/actions/${actionId}/execute`,
      headers: auth(sellerToken),
    });
    expect((second.json() as { alreadyExecuted: boolean }).alreadyExecuted).toBe(true);
  });

  it("approvals: seller cannot approve; approver can; list reflects state", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/actions",
      headers: auth(sellerToken),
      payload: {
        type: "generate_quote",
        payload: { dealId: DEAL_UAT, lines: [], totalUsd: 150_000 },
      },
    });
    const actionId = (created.json() as { action: { id: string } }).action.id;

    const blocked = await app.inject({
      method: "POST",
      url: `/api/v1/actions/${actionId}/execute`,
      headers: auth(sellerToken),
    });
    expect(blocked.statusCode).toBe(403);

    const sellerApprove = await app.inject({
      method: "POST",
      url: `/api/v1/actions/${actionId}/approve`,
      headers: auth(sellerToken),
    });
    expect(sellerApprove.statusCode).toBe(403);

    const approved = await app.inject({
      method: "POST",
      url: `/api/v1/actions/${actionId}/approve`,
      headers: auth(approverToken),
    });
    expect(approved.statusCode).toBe(200);

    const list = await app.inject({
      method: "GET",
      url: "/api/v1/approvals",
      headers: auth(sellerToken),
    });
    const actions = (list.json() as { actions: { id: string; status: string }[] }).actions;
    expect(actions.find((a) => a.id === actionId)?.status).toBe("approved");
  });

  it("pipeline groups by stage and stage move executes", async () => {
    const before = await app.inject({
      method: "GET",
      url: "/api/v1/pipeline",
      headers: auth(sellerToken),
    });
    const cols1 = (before.json() as { columns: { stage: string; deals: { id: string }[] }[] }).columns;
    expect(cols1.map((c) => c.stage)).toEqual([
      "discovery",
      "evaluation",
      "proposal",
      "negotiation",
      "closed",
    ]);
    expect(cols1[0]?.deals.some((d) => d.id === DEAL_UAT)).toBe(true);

    const moved = await app.inject({
      method: "POST",
      url: `/api/v1/deals/${DEAL_UAT}/stage`,
      headers: auth(sellerToken),
      payload: { stage: "evaluation" },
    });
    expect(moved.statusCode).toBe(200);

    const after = await app.inject({
      method: "GET",
      url: "/api/v1/pipeline",
      headers: auth(sellerToken),
    });
    const cols2 = (after.json() as { columns: { stage: string; deals: { id: string }[] }[] }).columns;
    expect(cols2[1]?.deals.some((d) => d.id === DEAL_UAT)).toBe(true);
  });
});
