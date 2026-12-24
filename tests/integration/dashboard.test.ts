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
  withTenant,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const TID = "31111111-1111-4111-8111-111111111111";
const OID = "32222222-2222-4222-8222-222222222222";

// Dashboard applets: catalog, per-user layout persistence, role gating, usage.
describe.skipIf(!shouldRun)("dashboard applets (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let sellerToken = "";
  let adminToken = "";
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
      .replaceAll("c1111111-1111-4111-8111-111111111111", "c3111111-1111-4111-8111-111111111111")
      .replaceAll("c2222222-2222-4222-8222-222222222222", "c3222222-2222-4222-8222-222222222222")
      .replaceAll("c3333333-3333-4333-8333-333333333333", "c3333333-3333-4333-8333-333333333333")
      .replaceAll("c4444444-4444-4444-8444-444444444444", "c3444444-4444-4444-8444-444444444444")
  .replaceAll("a@uat.test", "a@uat3.test")
  .replaceAll("admin@uat.test", "admin@uat3.test")
  .replaceAll("approver@uat.test", "approver@uat3.test")
  .replaceAll("jane@uat.test", "jane@uat3.test")
  .replaceAll("ops@uat.test", "ops@uat3.test")
  .replaceAll("seller@other.test", "seller@other3.test")
  .replaceAll("seller@uat.test", "seller@uat3.test")
  .replaceAll("viewer@uat.test", "viewer@uat3.test");
    await adminPool.query(scopedSeedSql);

    await ensureUser("seller@uat3.test", "seller-pw", ["seller"], TID);
    await ensureUser("admin@uat3.test", "admin-pw", ["admin"], TID);
    await ensureUser("seller@other3.test", "other-pw", ["seller"], OID);

    // One model-call row so usage has data.
    await withTenant(appPool, TID, (db) =>
      db.query(
        `INSERT INTO model_calls (tenant_id, function, model, prompt_version, cost_usd, latency_ms)
         VALUES ($1, 'extract', 'mock-chat', 'v1', 0.0012, 12)`,
        [TID],
      ),
    );

    app = buildApp({ pool: appPool, adminPool });
    sellerToken = await login("seller@uat3.test", "seller-pw");
    adminToken = await login("admin@uat3.test", "admin-pw");
    otherToken = await login("seller@other3.test", "other-pw");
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

  it("catalog is role-filtered", async () => {
    const seller = await app.inject({
      method: "GET",
      url: "/api/v1/applets",
      headers: auth(sellerToken),
    });
    const sellerIds = (seller.json() as { applets: { id: string }[] }).applets.map((a) => a.id);
    expect(sellerIds).toContain("inbox-preview");
    expect(sellerIds).toContain("pipeline-chart");
    expect(sellerIds).toContain("actions-chart");
    expect(sellerIds).not.toContain("lockout-status");

    const admin = await app.inject({
      method: "GET",
      url: "/api/v1/applets",
      headers: auth(adminToken),
    });
    const adminIds = (admin.json() as { applets: { id: string }[] }).applets.map((a) => a.id);
    expect(adminIds).toContain("lockout-status");
  });

  it("default layout differs by role and persists per user+tenant", async () => {
    const sellerDefault = await app.inject({
      method: "GET",
      url: "/api/v1/me/dashboard",
      headers: auth(sellerToken),
    });
    const layout1 = (sellerDefault.json() as { layout: { applets: { id: string }[] } }).layout;
    expect(layout1.applets.map((a) => a.id)).not.toContain("lockout-status");

    const put = await app.inject({
      method: "PUT",
      url: "/api/v1/me/dashboard",
      headers: auth(sellerToken),
      payload: {
        layout: {
          applets: [
            { id: "model-usage", span: 1 },
            { id: "inbox-preview", span: 2 },
          ],
        },
      },
    });
    expect(put.statusCode).toBe(200);

    const again = await app.inject({
      method: "GET",
      url: "/api/v1/me/dashboard",
      headers: auth(sellerToken),
    });
    const layout2 = (again.json() as { layout: { applets: { id: string; span: number }[] } }).layout;
    expect(layout2.applets).toEqual([
      { id: "model-usage", span: 1 },
      { id: "inbox-preview", span: 2 },
    ]);

    // Other tenant's user gets their own default, not this layout.
    const other = await app.inject({
      method: "GET",
      url: "/api/v1/me/dashboard",
      headers: auth(otherToken),
    });
    const layout3 = (other.json() as { layout: { applets: { id: string }[] } }).layout;
    expect(layout3.applets.map((a) => a.id)).toContain("pipeline-snapshot");
  });

  it("rejects unknown applets and role-forbidden applets", async () => {
    const unknown = await app.inject({
      method: "PUT",
      url: "/api/v1/me/dashboard",
      headers: auth(sellerToken),
      payload: { layout: { applets: [{ id: "nope", span: 1 }] } },
    });
    expect(unknown.statusCode).toBe(400);

    const forbidden = await app.inject({
      method: "PUT",
      url: "/api/v1/me/dashboard",
      headers: auth(sellerToken),
      payload: { layout: { applets: [{ id: "lockout-status", span: 1 }] } },
    });
    expect(forbidden.statusCode).toBe(400);
  });

  it("model-usage aggregates the tenant's recent calls", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/me/model-usage",
      headers: auth(sellerToken),
    });
    expect(res.statusCode).toBe(200);
    const usage = res.json() as { calls: number; costUsd: number };
    expect(usage.calls).toBeGreaterThanOrEqual(1);
    expect(usage.costUsd).toBeGreaterThan(0);

    const other = await app.inject({
      method: "GET",
      url: "/api/v1/me/model-usage",
      headers: auth(otherToken),
    });
    expect((other.json() as { calls: number }).calls).toBe(0);
  });
});
