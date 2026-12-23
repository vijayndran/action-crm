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
  getAction,
  hashPassword,
  runMigrations,
  withTenant,
} from "../../packages/db/src/index.js";
import { explainEntity } from "../../packages/record-graph/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const TID = "e1111111-1111-4111-8111-111111111111";
const OID = "e2222222-2222-4222-8222-222222222222";
const ACCT_UAT = "c1111111-1111-4111-8111-111111111111";
const ACCT_OTHER = "c2222222-2222-4222-8222-222222222222";
const DEAL_UAT = "c4444444-4444-4444-8444-444444444444";

// UAT: tenant boundaries (F5) — tokens and RLS keep tenants apart.
describe.skipIf(!shouldRun)("UAT tenant boundaries", () => {
  let app: FastifyInstance;
  let adminPool: Pool;
  let appPool: Pool;
  let tokenA = "";
  let tokenB = "";

  async function ensureUser(
    email: string,
    password: string,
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
        roles: ["seller"],
      });
    }
  }

  async function login(email: string, password: string) {
    return app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email, password },
    });
  }

  beforeAll(async () => {
    process.env.JWT_SECRET = "uat-secret";
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);

    await adminPool.query("DELETE FROM tenants WHERE id IN ($1, $2)", [TID, OID]);
    const seedSql = await readFile(
      new URL("./seed-uat.sql", import.meta.url),
      "utf8",
    );
    await adminPool.query(seedSql);

    await ensureUser("seller@uat.test", "seller-pw", TID);
    await ensureUser("seller@other.test", "other-pw", OID);
    // Same email in both tenants (login ambiguity probe).
    await ensureUser("dup@uat.test", "pw-dup-a", TID);
    await ensureUser("dup@uat.test", "pw-dup-b", OID);

    app = buildApp({ pool: appPool, adminPool });
    tokenA = (await login("seller@uat.test", "seller-pw")).json().token as string;
    tokenB = (await login("seller@other.test", "other-pw")).json().token as string;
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

  it("B1: each token lists only its own tenant's accounts", async () => {
    const a = await app.inject({
      method: "GET",
      url: "/api/v1/accounts",
      headers: { authorization: `Bearer ${tokenA}` },
    });
    const namesA = (a.json() as { accounts: { name: string | null }[] }).accounts.map((x) => x.name);
    expect(namesA).toContain("UAT Co");
    expect(namesA).not.toContain("Other Co");

    const b = await app.inject({
      method: "GET",
      url: "/api/v1/accounts",
      headers: { authorization: `Bearer ${tokenB}` },
    });
    const namesB = (b.json() as { accounts: { name: string | null }[] }).accounts.map((x) => x.name);
    expect(namesB).toContain("Other Co");
    expect(namesB).not.toContain("UAT Co");
  });

  it("B2: cross-tenant account fetch is 404", async () => {
    const res = await app.inject({
      method: "GET",
      url: `/api/v1/accounts/${ACCT_OTHER}`,
      headers: { authorization: `Bearer ${tokenA}` },
    });
    expect(res.statusCode).toBe(404);
  });

  it("B3: service-level reads across tenants return nothing", async () => {
    const views = await withTenant(appPool, OID, (db) =>
      explainEntity(db, OID, ACCT_UAT),
    );
    expect(views).toEqual([]);
  });

  it("B4: app connection without tenant context sees zero rows (RLS fail-closed)", async () => {
    const res = await appPool.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM entities",
    );
    expect(Number(res.rows[0]?.n)).toBe(0);
  });

  it("B5: actions are invisible across tenants", async () => {
    const action = await withTenant(appPool, TID, (db) =>
      createAction(db, {
        tenantId: TID,
        type: "send_email",
        payload: { to: "jane@uat.test", subject: "s", bodyText: "b" },
      }),
    );
    const cross = await withTenant(appPool, OID, (db) =>
      getAction(db, OID, action.id),
    );
    expect(cross).toBeNull();
    const own = await withTenant(appPool, TID, (db) =>
      getAction(db, TID, action.id),
    );
    expect(own?.id).toBe(action.id);
  });

  it("B6: duplicate email across tenants resolves to exactly one tenant per login", async () => {
    const a = await login("dup@uat.test", "pw-dup-a");
    const b = await login("dup@uat.test", "pw-dup-b");
    const successes = [a, b].filter((r) => r.statusCode === 200);
    expect(successes).toHaveLength(1);

    const ok = successes[0] as NonNullable<(typeof successes)[number]>;
    const body = ok.json() as { tenantId: string; token: string };
    const list = await app.inject({
      method: "GET",
      url: "/api/v1/accounts",
      headers: { authorization: `Bearer ${body.token}` },
    });
    const names = (list.json() as { accounts: { name: string | null }[] }).accounts.map((x) => x.name);
    if (body.tenantId === TID) {
      expect(names).toContain("UAT Co");
      expect(names).not.toContain("Other Co");
    } else {
      expect(body.tenantId).toBe(OID);
      expect(names).toContain("Other Co");
      expect(names).not.toContain("UAT Co");
    }
  });
});
