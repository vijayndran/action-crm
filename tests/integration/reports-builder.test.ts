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
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const TID = "61111111-1111-4111-8111-111111111111";
const OID = "62222222-2222-4222-8222-222222222222";

interface BuildRow {
  group: string;
  count: number;
  sumAmountUsd: number;
}

// Report builder + saved reports + weighted forecast (integration).
describe.skipIf(!shouldRun)("report builder + forecast (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let sellerToken = "";
  let otherToken = "";

  async function ensureUser(
    email: string,
    password: string,
    roles: string[],
    tenantId: string,
  ): Promise<string> {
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

  function auth(token = sellerToken) {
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
      .replaceAll("c1111111-1111-4111-8111-111111111111", "c6111111-1111-4111-8111-111111111111")
      .replaceAll("c2222222-2222-4222-8222-222222222222", "c6222222-2222-4222-8222-222222222222")
      .replaceAll("c3333333-3333-4333-8333-333333333333", "c6333333-3333-4333-8333-333333333333")
      .replaceAll("c4444444-4444-4444-8444-444444444444", "c6444444-4444-4444-8444-444444444444")
  .replaceAll("a@uat.test", "a@uat6.test")
  .replaceAll("admin@uat.test", "admin@uat6.test")
  .replaceAll("approver@uat.test", "approver@uat6.test")
  .replaceAll("jane@uat.test", "jane@uat6.test")
  .replaceAll("ops@uat.test", "ops@uat6.test")
  .replaceAll("seller@other.test", "seller@other6.test")
  .replaceAll("seller@uat.test", "seller@uat6.test")
  .replaceAll("viewer@uat.test", "viewer@uat6.test");
    await adminPool.query(scopedSeedSql);

    await ensureUser("seller@uat6.test", "seller-pw", ["seller"], TID);
    await ensureUser("seller@other6.test", "other-pw", ["seller"], OID);

    app = buildApp({ pool: appPool, adminPool });
    const login = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "seller@uat6.test", password: "seller-pw" },
    });
    sellerToken = (login.json() as { token: string }).token;
    const otherLogin = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "seller@other6.test", password: "other-pw" },
    });
    otherToken = (otherLogin.json() as { token: string }).token;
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

  it("builds deals grouped by stage with amounts", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/reports/build",
      headers: auth(),
      payload: { entity: "deal", groupBy: "stage" },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { entity: string; groupBy: string; rows: BuildRow[] };
    expect(body.entity).toBe("deal");
    const discovery = body.rows.find((r) => r.group === "discovery");
    expect(discovery).toBeDefined();
    expect(discovery?.count).toBeGreaterThanOrEqual(1);
    expect(discovery?.sumAmountUsd).toBeGreaterThanOrEqual(75000);
  });

  it("applies eq filter and rejects invalid definitions", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/reports/build",
      headers: auth(),
      payload: {
        entity: "deal",
        groupBy: "stage",
        filterField: "stage",
        filterOp: "eq",
        filterValue: "discovery",
      },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { rows: BuildRow[] };
    expect(body.rows.length).toBeGreaterThan(0);
    expect(body.rows.every((r) => r.group === "discovery")).toBe(true);

    const bad = await app.inject({
      method: "POST",
      url: "/api/v1/reports/build",
      headers: auth(),
      payload: { entity: "invoice", groupBy: "stage" },
    });
    expect(bad.statusCode).toBe(400);
  });

  it("forecast returns weighted buckets for open deals", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/forecast?horizonDays=90",
      headers: auth(),
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as {
      buckets: {
        month: string;
        deals: number;
        expectedValueUsd: number;
        pipelineValueUsd: number;
      }[];
      totalExpectedUsd: number;
      openDeals: number;
    };
    expect(body.openDeals).toBeGreaterThanOrEqual(1);
    expect(body.totalExpectedUsd).toBeGreaterThan(0);
    expect(body.buckets.length).toBeGreaterThan(0);
    for (const b of body.buckets) {
      expect(b.month).toMatch(/^\d{4}-\d{2}$/);
      expect(b.deals).toBeGreaterThan(0);
      expect(b.expectedValueUsd).toBeGreaterThanOrEqual(0);
      expect(b.pipelineValueUsd).toBeGreaterThan(0);
    }
  });

  it("saves, lists, and deletes a per-user report", async () => {
    const save = await app.inject({
      method: "POST",
      url: "/api/v1/reports/saved",
      headers: auth(),
      payload: {
        name: "Deals by stage",
        definition: { entity: "deal", groupBy: "stage" },
      },
    });
    expect(save.statusCode).toBe(201);
    const report = (save.json() as { report: { id: string; name: string } }).report;
    expect(report.name).toBe("Deals by stage");

    const list = await app.inject({
      method: "GET",
      url: "/api/v1/reports/saved",
      headers: auth(),
    });
    expect(list.statusCode).toBe(200);
    const reports = (list.json() as { reports: { id: string }[] }).reports;
    expect(reports.some((r) => r.id === report.id)).toBe(true);

    const del = await app.inject({
      method: "DELETE",
      url: `/api/v1/reports/saved/${report.id}`,
      headers: auth(),
    });
    expect(del.statusCode).toBe(200);

    const again = await app.inject({
      method: "DELETE",
      url: `/api/v1/reports/saved/${report.id}`,
      headers: auth(),
    });
    expect(again.statusCode).toBe(404);
  });

  it("is tenant-scoped: other tenant sees no UAT deals or reports", async () => {
    const build = await app.inject({
      method: "POST",
      url: "/api/v1/reports/build",
      headers: auth(otherToken),
      payload: { entity: "deal", groupBy: "stage" },
    });
    expect(build.statusCode).toBe(200);
    expect((build.json() as { rows: BuildRow[] }).rows).toEqual([]);

    const saved = await app.inject({
      method: "GET",
      url: "/api/v1/reports/saved",
      headers: auth(otherToken),
    });
    expect(saved.statusCode).toBe(200);
    expect((saved.json() as { reports: unknown[] }).reports).toEqual([]);
  });
});
