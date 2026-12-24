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
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const TENANT_A = "c1111111-1111-4111-8111-111111111111";
const TENANT_B = "c2222222-2222-4222-8222-222222222222";
const ACCOUNT_A = "c3333333-3333-4333-8333-333333333333";
const ACCOUNT_B = "c4444444-4444-4444-8444-444444444444";

// Route-level invariants: every protected route demands auth, tenant data
// never crosses tenants, and viewers cannot write.
describe.skipIf(!shouldRun)("API-wide properties (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tokenA = "";
  let tokenB = "";
  let viewerToken = "";

  async function ensureUser(
    email: string,
    password: string,
    roles: string[],
    tenantId: string,
  ) {
    const existing = await adminPool.query<{ id: string }>(
      "SELECT id FROM users WHERE tenant_id = $1 AND email = $2",
      [tenantId, email],
    );
    if (existing.rows[0]) return existing.rows[0].id;
    const user = await createUser(adminPool, {
      tenantId,
      email,
      passwordHash: await hashPassword(password),
      roles,
    });
    return user.id;
  }

  async function login(email: string, password: string) {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email, password },
    });
    return (res.json() as { token: string }).token;
  }

  beforeAll(async () => {
    process.env.JWT_SECRET = "uat-secret";
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    await adminPool.query("DELETE FROM tenants WHERE id IN ($1, $2)", [
      TENANT_A,
      TENANT_B,
    ]);
    await adminPool.query(
      "INSERT INTO tenants (id, name) VALUES ($1, 'Property A'), ($2, 'Property B') ON CONFLICT (id) DO NOTHING",
      [TENANT_A, TENANT_B],
    );
    await adminPool.query(
      `INSERT INTO entities (id, tenant_id, entity_type, name) VALUES
         ($1, $3, 'account', 'Probe Alpha Corp'),
         ($2, $4, 'account', 'Probe Beta Corp')
       ON CONFLICT (id) DO NOTHING`,
      [ACCOUNT_A, ACCOUNT_B, TENANT_A, TENANT_B],
    );
    await ensureUser("prop-a@uat.test", "prop-pw", ["seller"], TENANT_A);
    await ensureUser("prop-b@uat.test", "prop-pw", ["seller"], TENANT_B);
    await ensureUser("prop-viewer@uat.test", "prop-pw", ["viewer"], TENANT_A);
    app = buildApp({ pool: appPool, adminPool });
    tokenA = await login("prop-a@uat.test", "prop-pw");
    tokenB = await login("prop-b@uat.test", "prop-pw");
    viewerToken = await login("prop-viewer@uat.test", "prop-pw");
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    if (adminPool) {
      await adminPool.query("DELETE FROM tenants WHERE id IN ($1, $2)", [
        TENANT_A,
        TENANT_B,
      ]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
    delete process.env.JWT_SECRET;
  });

  it("property: every protected route rejects unauthenticated requests", async () => {
    const routes: { method: "GET" | "POST" | "PATCH"; url: string }[] = [
      { method: "GET", url: "/api/v1/accounts" },
      { method: "GET", url: "/api/v1/pipeline" },
      { method: "GET", url: "/api/v1/people" },
      { method: "GET", url: "/api/v1/inbox" },
      { method: "GET", url: "/api/v1/approvals" },
      { method: "GET", url: "/api/v1/audit" },
      { method: "GET", url: "/api/v1/reports/overview" },
      { method: "GET", url: "/api/v1/calls" },
      { method: "GET", url: "/api/v1/campaigns" },
      { method: "GET", url: "/api/v1/users" },
      { method: "GET", url: "/api/v1/me/mfa" },
      { method: "POST", url: "/api/v1/campaigns" },
    ];
    for (const route of routes) {
      const res = await app.inject({ method: route.method, url: route.url });
      expect(res.statusCode, route.method + " " + route.url).toBe(401);
    }
  });

  it("property: tenant data never crosses tenants", async () => {
    for (const url of ["/api/v1/accounts?limit=50&offset=0", "/api/v1/pipeline", "/api/v1/people?limit=50&offset=0"]) {
      const resA = await app.inject({ method: "GET", url, headers: { authorization: `Bearer ${tokenA}` } });
      const resB = await app.inject({ method: "GET", url, headers: { authorization: `Bearer ${tokenB}` } });
      expect(resA.statusCode, url).toBe(200);
      expect(resB.statusCode, url).toBe(200);
      expect(resA.body, url).not.toContain("Probe Beta Corp");
      expect(resB.body, url).not.toContain("Probe Alpha Corp");
      expect(resA.body, url).not.toContain(TENANT_B);
      expect(resB.body, url).not.toContain(TENANT_A);
      if (url.indexOf("/accounts") === 0) {
        expect(resA.body).toContain("Probe Alpha Corp");
        expect(resB.body).toContain("Probe Beta Corp");
      }
    }
  });

  it("property: viewers can read but never write", async () => {
    const read = await app.inject({
      method: "GET",
      url: "/api/v1/accounts",
      headers: { authorization: `Bearer ${viewerToken}` },
    });
    expect(read.statusCode).toBe(200);
    const writes: { method: "POST" | "PATCH"; url: string; payload?: unknown }[] = [
      { method: "POST", url: "/api/v1/campaigns", payload: { name: "x", subject: "x", bodyText: "x", recipientEmails: ["x@y.z"] } },
      { method: "POST", url: "/api/v1/products", payload: { sku: "S1", name: "P", unitPriceUsd: 1 } },
    ];
    for (const write of writes) {
      const res = await app.inject({
        method: write.method,
        url: write.url,
        headers: { authorization: `Bearer ${viewerToken}` },
        payload: write.payload,
      });
      expect(res.statusCode, write.method + " " + write.url).toBe(403);
    }
  });
});
