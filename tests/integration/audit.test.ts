import { readFile } from "node:fs/promises";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../apps/server/src/index.js";
import {
  createAction,
  createAppPool,
  createPool,
  createUser,
  hashPassword,
  runMigrations,
  withTenant,
} from "../../packages/db/src/index.js";
import { executeAction } from "../../packages/action-runtime/src/index.js";
import type { Actor } from "../../packages/policy/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const TID = "11111111-1111-4111-8111-111111111111";
const OID = "12222222-2222-4222-8222-222222222222";

// Audit log API: authorized/executed entries are listed tenant-scoped.
describe.skipIf(!shouldRun)("audit log (integration)", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let sellerToken = "";
  let sellerActor: Actor = { userId: "seller-audit", roles: ["seller"] };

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
      .replaceAll("c1111111-1111-4111-8111-111111111111", "c1111111-1111-4111-8111-111111111111")
      .replaceAll("c2222222-2222-4222-8222-222222222222", "c1222222-2222-4222-8222-222222222222")
      .replaceAll("c3333333-3333-4333-8333-333333333333", "c1333333-3333-4333-8333-333333333333")
      .replaceAll("c4444444-4444-4444-8444-444444444444", "c1444444-4444-4444-8444-444444444444")
  .replaceAll("a@uat.test", "a@uat1.test")
  .replaceAll("admin@uat.test", "admin@uat1.test")
  .replaceAll("approver@uat.test", "approver@uat1.test")
  .replaceAll("jane@uat.test", "jane@uat1.test")
  .replaceAll("ops@uat.test", "ops@uat1.test")
  .replaceAll("seller@other.test", "seller@other1.test")
  .replaceAll("seller@uat.test", "seller@uat1.test")
  .replaceAll("viewer@uat.test", "viewer@uat1.test");
    await adminPool.query(scopedSeedSql);

    const sellerId = await ensureUser("seller@uat1.test", "seller-pw", ["seller"], TID);
    sellerActor = { userId: sellerId, roles: ["seller"] };
    await ensureUser("seller@other1.test", "other-pw", ["seller"], OID);

    app = buildApp({ pool: appPool, adminPool });
    const login = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "seller@uat1.test", password: "seller-pw" },
    });
    sellerToken = (login.json() as { token: string }).token;

    // Generate audit rows through the real execution path.
    const action = await withTenant(appPool, TID, (db) =>
      createAction(db, {
        tenantId: TID,
        type: "send_email",
        payload: { to: "jane@uat1.test", subject: "Hi", bodyText: "Hello" },
      }),
    );
    await withTenant(appPool, TID, (db) =>
      executeAction(db, sellerActor, TID, action.id, {
        email: {
          async send() {
            return { messageId: "audit-probe" };
          },
        },
      }),
    );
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

  it("lists authorization + execution entries newest-first, paginated", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/audit?limit=1&offset=0",
      headers: auth(),
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as {
      entries: { action: string; actorId: string | null }[];
      total: number;
    };
    expect(body.entries).toHaveLength(1);
    expect(body.total).toBeGreaterThanOrEqual(2);
    expect(body.entries[0]?.action).toBe("action.executed");
    expect(body.entries[0]?.actorId).toBe(sellerActor.userId);
  });

  it("audit log is tenant-scoped", async () => {
    const otherLogin = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "seller@other1.test", password: "other-pw" },
    });
    const otherToken = (otherLogin.json() as { token: string }).token;
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/audit",
      headers: { authorization: `Bearer ${otherToken}` },
    });
    expect(res.statusCode).toBe(200);
    expect((res.json() as { total: number }).total).toBe(0);
  });
});
