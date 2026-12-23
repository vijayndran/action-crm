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
  withTenant,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

// Login flow: credentials -> JWT -> Bearer-authorized API access.
describe.skipIf(!shouldRun)("JWT login (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";

  beforeAll(async () => {
    process.env.JWT_SECRET = "test-secret-for-integration";
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);

    const tenant = await insertTenant(adminPool, "Auth Tenant");
    tenantId = tenant.id;
    await createUser(adminPool, {
      tenantId,
      email: "seller@auth.test",
      passwordHash: await hashPassword("correct horse battery"),
      roles: ["seller"],
    });
    await withTenant(appPool, tenantId, (db) =>
      createEntity(db, {
        tenantId,
        entityType: "account",
        name: "Auth Corp",
      }),
    );

    app = buildApp({ pool: appPool, adminPool });
  });

  afterAll(async () => {
    if (app) await app.close();
    if (adminPool) {
      if (tenantId)
        await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
    delete process.env.JWT_SECRET;
  });

  it("rejects wrong passwords", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "seller@auth.test", password: "wrong" },
    });
    expect(res.statusCode).toBe(401);
  });

  it("issues a token that authorizes API access", async () => {
    const login = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "seller@auth.test", password: "correct horse battery" },
    });
    expect(login.statusCode).toBe(200);
    const body = login.json() as {
      token: string;
      user: { email: string; roles: string[] };
    };
    expect(body.token.length).toBeGreaterThan(20);
    expect(body.user.roles).toContain("seller");

    const accounts = await app.inject({
      method: "GET",
      url: "/api/v1/accounts",
      headers: { authorization: `Bearer ${body.token}` },
    });
    expect(accounts.statusCode).toBe(200);
    const data = accounts.json() as { accounts: { name: string | null }[] };
    expect(data.accounts.map((a) => a.name)).toContain("Auth Corp");
  });

  it("rejects tampered tokens", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/accounts",
      headers: { authorization: "Bearer not-a-real-token" },
    });
    expect(res.statusCode).toBe(401);
  });

  it("serves the login page", async () => {
    const res = await app.inject({ method: "GET", url: "/login" });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toContain("text/html");
    expect(res.body).toContain("Sign in");
  });
});
