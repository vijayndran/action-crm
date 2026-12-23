import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../apps/server/src/index.js";
import {
  createAppPool,
  createEntity,
  createPool,
  insertTenant,
  runMigrations,
  withTenant,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

// Tenancy acceptance: requests are scoped to their tenant; cross-tenant
// access is denied (RLS + auth middleware).
describe.skipIf(!shouldRun)("tenancy isolation (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantA = "";
  let tenantB = "";
  let accountA = "";
  let accountB = "";

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);

    const a = await insertTenant(adminPool, "Tenant A");
    const b = await insertTenant(adminPool, "Tenant B");
    tenantA = a.id;
    tenantB = b.id;

    const accA = await withTenant(appPool, tenantA, (db) =>
      createEntity(db, { tenantId: tenantA, entityType: "account", name: "A Corp" }),
    );
    const accB = await withTenant(appPool, tenantB, (db) =>
      createEntity(db, { tenantId: tenantB, entityType: "account", name: "B Corp" }),
    );
    accountA = accA.id;
    accountB = accB.id;

    app = buildApp({ pool: appPool });
  });

  afterAll(async () => {
    if (app) await app.close();
    if (adminPool) {
      if (tenantA) await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantA]);
      if (tenantB) await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantB]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("health check needs no tenant", async () => {
    const res = await app.inject({ method: "GET", url: "/health" });
    expect(res.statusCode).toBe(200);
  });

  it("lists only the caller's accounts", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/accounts",
      headers: { "x-tenant-id": tenantA },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as {
      accounts: { id: string; name: string | null }[];
    };
    expect(body.accounts).toHaveLength(1);
    expect(body.accounts[0]?.name).toBe("A Corp");
    expect(body.accounts[0]?.id).toBe(accountA);
  });

  it("denies cross-tenant read", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/api/v1/accounts/${accountB}`,
      headers: { "x-tenant-id": tenantA },
    });
    expect(res.statusCode).toBe(404);
  });

  it("rejects requests without a tenant header", async () => {
    const res = await app.inject({ method: "GET", url: "/api/v1/accounts" });
    expect(res.statusCode).toBe(401);
  });

  it("rejects an invalid tenant header", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/accounts",
      headers: { "x-tenant-id": "not-a-uuid" },
    });
    expect(res.statusCode).toBe(401);
  });
});
