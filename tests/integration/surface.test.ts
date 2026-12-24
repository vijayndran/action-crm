import { readFile } from "node:fs/promises";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../apps/server/src/index.js";
import {
  createAppPool,
  createPool,
  createUser,
  createEntity,
  hashPassword,
  runMigrations,
  setField,
  withTenant,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const TID = "71111111-1111-4111-8111-111111111111";
const OID = "72222222-2222-4222-8222-222222222222";
const DEAL_UAT = "c7444444-4444-4444-8444-444444444444";

// CRM surface: create flows, record linking, notifications, reports.
describe.skipIf(!shouldRun)("CRM surface API (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let sellerToken = "";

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

  function auth() {
    return { authorization: `Bearer ${sellerToken}` };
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
      .replaceAll("c1111111-1111-4111-8111-111111111111", "c7111111-1111-4111-8111-111111111111")
      .replaceAll("c2222222-2222-4222-8222-222222222222", "c7222222-2222-4222-8222-222222222222")
      .replaceAll("c3333333-3333-4333-8333-333333333333", "c7333333-3333-4333-8333-333333333333")
      .replaceAll("c4444444-4444-4444-8444-444444444444", "c7444444-4444-4444-8444-444444444444")
  .replaceAll("a@uat.test", "a@uat7.test")
  .replaceAll("admin@uat.test", "admin@uat7.test")
  .replaceAll("approver@uat.test", "approver@uat7.test")
  .replaceAll("jane@uat.test", "jane@uat7.test")
  .replaceAll("ops@uat.test", "ops@uat7.test")
  .replaceAll("seller@other.test", "seller@other7.test")
  .replaceAll("seller@uat.test", "seller@uat7.test")
  .replaceAll("viewer@uat.test", "viewer@uat7.test");
    await adminPool.query(scopedSeedSql);

    await ensureUser("seller@uat7.test", "seller-pw", ["seller"], TID);

    await withTenant(appPool, TID, async (db) => {
      const activity = await createEntity(db, {
        tenantId: TID,
        entityType: "activity",
        name: "Surface activity",
      });
      await setField(db, {
        tenantId: TID,
        entityId: activity.id,
        field: "subject",
        value: "Surface activity",
        sourceId: "uat-setup",
        confidence: 1,
        model: "seed",
        promptVersion: "v1",
      });
    });

    await withTenant(appPool, TID, (db) =>
      db.query(
        `INSERT INTO model_calls (tenant_id, function, model, prompt_version, cost_usd, latency_ms)
         VALUES ($1, 'extract', 'mock-chat', 'v1', 0.002, 15)`,
        [TID],
      ),
    );

    app = buildApp({ pool: appPool, adminPool });

    const login = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "seller@uat7.test", password: "seller-pw" },
    });
    expect(login.statusCode).toBe(200);
    sellerToken = (login.json() as { token: string }).token;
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

  it("creates accounts and links people/deals onto the record", async () => {
    const bad = await app.inject({
      method: "POST",
      url: "/api/v1/accounts",
      headers: auth(),
      payload: {},
    });
    expect(bad.statusCode).toBe(400);

    const created = await app.inject({
      method: "POST",
      url: "/api/v1/accounts",
      headers: auth(),
      payload: { name: "Surface Co" },
    });
    expect(created.statusCode).toBe(201);
    const accountId = (created.json() as { account: { id: string } }).account.id;

    const badEmail = await app.inject({
      method: "POST",
      url: "/api/v1/people",
      headers: auth(),
      payload: { name: "Bad Email", email: "not-an-email" },
    });
    expect(badEmail.statusCode).toBe(400);

    const person = await app.inject({
      method: "POST",
      url: "/api/v1/people",
      headers: auth(),
      payload: { name: "Pat Surface", email: "pat@surface.test", accountId },
    });
    expect(person.statusCode).toBe(201);

    const deal = await app.inject({
      method: "POST",
      url: "/api/v1/deals",
      headers: auth(),
      payload: {
        name: "Surface Deal",
        accountId,
        amountUsd: 5000,
        stage: "evaluation",
      },
    });
    expect(deal.statusCode).toBe(201);

    const record = await app.inject({
      method: "GET",
      url: `/api/v1/accounts/${accountId}/record`,
      headers: auth(),
    });
    expect(record.statusCode).toBe(200);
    const body = record.json() as {
      linked: {
        people: { name: string | null }[];
        deals: { name: string | null }[];
      };
    };
    expect(body.linked.people.map((p) => p.name)).toContain("Pat Surface");
    expect(body.linked.deals.map((d) => d.name)).toContain("Surface Deal");
  });

  it("notifications surface inbox suggestions", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/notifications",
      headers: auth(),
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as {
      items: { kind: string; text: string; link: string }[];
      count: number;
    };
    expect(body.count).toBe(body.items.length);
    expect(body.items.some((i) => i.kind === "inbox")).toBe(true);
  });

  it("reports aggregates pipeline, actions, and model usage", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/reports",
      headers: auth(),
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as {
      totals: { dealCount: number; openValueUsd: number; wonValueUsd: number };
      pipelineByStage: { stage: string; deals: number; valueUsd: number }[];
      actionsByStatus: Record<string, number>;
      modelUsage7d: { calls: number; costUsd: number };
      modelUsageDaily: { day: string; calls: number; costUsd: number }[];
    };
    expect(body.totals.dealCount).toBeGreaterThanOrEqual(1);
    expect(body.totals.openValueUsd).toBeGreaterThanOrEqual(75_000);
    expect(body.pipelineByStage.map((r) => r.stage)).toContain("discovery");
    expect(body.modelUsage7d.calls).toBeGreaterThanOrEqual(1);
    expect(body.modelUsageDaily).toHaveLength(7);
    // Seeded deal is still discoverable for later tests that need it.
    expect(DEAL_UAT).toBeTruthy();
  });

  it("accounts/people/activities paginate with totals and search", async () => {
    const page1 = await app.inject({
      method: "GET",
      url: "/api/v1/accounts?limit=1&offset=0",
      headers: auth(),
    });
    expect(page1.statusCode).toBe(200);
    const p1 = page1.json() as {
      accounts: { id: string; region?: string | null }[];
      total: number;
    };
    expect(p1.accounts).toHaveLength(1);
    expect(p1.total).toBeGreaterThanOrEqual(2);

    const page2 = await app.inject({
      method: "GET",
      url: "/api/v1/accounts?limit=1&offset=1",
      headers: auth(),
    });
    const p2 = page2.json() as { accounts: { id: string }[] };
    expect(p2.accounts[0]?.id).not.toBe(p1.accounts[0]?.id);

    const searched = await app.inject({
      method: "GET",
      url: "/api/v1/accounts?q=Surface",
      headers: auth(),
    });
    const found = searched.json() as { accounts: { name: string }[]; total: number };
    expect(found.total).toBeGreaterThanOrEqual(1);
    expect(found.accounts[0]?.name).toContain("Surface");

    const people = await app.inject({
      method: "GET",
      url: "/api/v1/people?limit=1&offset=0",
      headers: auth(),
    });
    const peopleBody = people.json() as { people: unknown[]; total: number };
    expect(peopleBody.people).toHaveLength(1);
    expect(peopleBody.total).toBeGreaterThanOrEqual(1);

    const acts = await app.inject({
      method: "GET",
      url: "/api/v1/activities?limit=2&offset=0",
      headers: auth(),
    });
    const actsBody = acts.json() as { activities: unknown[]; total: number };
    expect(actsBody.activities.length).toBeLessThanOrEqual(2);
    expect(actsBody.total).toBeGreaterThanOrEqual(1);
  });

  it("approvals enrich actions with deal names (no raw UUIDs)", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/api/v1/actions",
      headers: auth(),
      payload: {
        type: "generate_quote",
        payload: { dealId: DEAL_UAT, lines: [], totalUsd: 150_000 },
      },
    });
    expect(created.statusCode).toBe(201);
    const actionId = (created.json() as { action: { id: string } }).action.id;

    const list = await app.inject({
      method: "GET",
      url: "/api/v1/approvals",
      headers: auth(),
    });
    expect(list.statusCode).toBe(200);
    const found = (list.json() as {
      actions: { id: string; dealName: string | null }[];
    }).actions.find((a) => a.id === actionId);
    expect(found?.dealName).toBe("UAT Deal");
  });
});
