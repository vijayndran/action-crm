import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../apps/server/src/index.js";
import {
  executeAction,
  rollbackAction,
} from "../../packages/action-runtime/src/index.js";
import {
  ingestEmail,
  replayTenant,
} from "../../packages/capture/src/index.js";
import {
  LocalArtifactStore,
  MockCpqProvider,
  MockEmailProvider,
} from "../../packages/connectors/src/index.js";
import {
  createAction,
  createAppPool,
  createEntity,
  createPool,
  createUser,
  getAction,
  getCurrentField,
  hashPassword,
  insertTenant,
  listEntities,
  runMigrations,
  withTenant,
  type EventRecord,
} from "../../packages/db/src/index.js";
import {
  attributeOutcome,
  recordOutcome,
} from "../../packages/learning/src/index.js";
import {
  EventBus,
  type Actor,
} from "../../packages/platform-core/src/index.js";
import { authorize } from "../../packages/policy/src/index.js";
import { decideApproval } from "../../packages/policy/src/index.js";
import { projectEvent } from "../../packages/record-graph/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const TID = "e1111111-1111-4111-8111-111111111111";
const OID = "e2222222-2222-4222-8222-222222222222";
const ACCT_UAT = "c1111111-1111-4111-8111-111111111111";
const DEAL_UAT = "c4444444-4444-4444-8444-444444444444";

async function waitFor(pred: () => boolean, timeoutMs = 20000): Promise<void> {
  const start = Date.now();
  while (!pred()) {
    if (Date.now() - start > timeoutMs) throw new Error("waitFor timed out");
    await new Promise((r) => setTimeout(r, 100));
  }
}

// UAT: persona workflows UC-01..UC-52 (see docs/UAT-PERSONAS.md).
describe.skipIf(!shouldRun)("UAT persona flows", () => {
  let app: FastifyInstance;
  let bus: EventBus;
  let adminPool: Pool;
  let appPool: Pool;
  let artifacts: LocalArtifactStore;
  let tmpDir = "";
  const projected: EventRecord[] = [];

  const actors = {} as Record<string, Actor>;
  const passwords: Record<string, string> = {
    "admin@uat.test": "admin-pw",
    "approver@uat.test": "approver-pw",
    "seller@uat.test": "seller-pw",
    "viewer@uat.test": "viewer-pw",
  };

  async function ensureUser(
    email: string,
    password: string,
    roles: string[],
    tenantId: string,
  ): Promise<Actor> {
    const existing = await adminPool.query<{ id: string }>(
      "SELECT id FROM users WHERE tenant_id = $1 AND email = $2",
      [tenantId, email],
    );
    const id =
      existing.rows[0]?.id ??
      (
        await createUser(adminPool, {
          tenantId,
          email,
          passwordHash: await hashPassword(password),
          roles,
        })
      ).id;
    return { userId: id, roles };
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

    actors.admin = await ensureUser("admin@uat.test", passwords["admin@uat.test"] as string, ["admin"], TID);
    actors.approver = await ensureUser("approver@uat.test", passwords["approver@uat.test"] as string, ["approver"], TID);
    actors.seller = await ensureUser("seller@uat.test", passwords["seller@uat.test"] as string, ["seller"], TID);
    actors.viewer = await ensureUser("viewer@uat.test", passwords["viewer@uat.test"] as string, ["viewer"], TID);
    await ensureUser("seller@other.test", "other-pw", ["seller"], OID);

    tmpDir = await mkdtemp(path.join(os.tmpdir(), "uat-persona-"));
    artifacts = new LocalArtifactStore(tmpDir);

    bus = new EventBus({
      adminPool,
      appPool,
      queueConnectionString: ADMIN_URL,
      queueName: `engine.event.uat-${Date.now()}`,
    });
    await bus.start();
    await bus.subscribe(async (db, event) => {
      await projectEvent(db, TID, event);
      projected.push(event);
    });

    app = buildApp({ pool: appPool, adminPool });
  }, 60_000);

  afterAll(async () => {
    if (app) await app.close();
    if (bus) await bus.stop();
    if (adminPool) {
      await adminPool.query("DELETE FROM tenants WHERE id IN ($1, $2)", [TID, OID]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
    if (tmpDir) await rm(tmpDir, { recursive: true, force: true });
    delete process.env.JWT_SECRET;
  });

  it("UC-01: every persona role can sign in and see only tenant accounts", async () => {
    for (const email of Object.keys(passwords)) {
      const token = await login(email, passwords[email] as string);
      const res = await app.inject({
        method: "GET",
        url: "/api/v1/accounts",
        headers: { authorization: `Bearer ${token}` },
      });
      expect(res.statusCode).toBe(200);
      const names = (
        res.json() as { accounts: { name: string | null }[] }
      ).accounts.map((a) => a.name);
      expect(names).toContain("UAT Co");
      expect(names).not.toContain("Other Co");
    }
  });

  it("UC-02: wrong password and unknown user fail identically", async () => {
    const wrong = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "seller@uat.test", password: "nope" },
    });
    const unknown = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "ghost@uat.test", password: "nope" },
    });
    expect(wrong.statusCode).toBe(401);
    expect(unknown.statusCode).toBe(401);
    expect(
      (unknown.json() as { message: string }).message,
    ).toBe((wrong.json() as { message: string }).message);
  });

  it("UC-03: accounts without any identity is unauthorized", async () => {
    const res = await app.inject({ method: "GET", url: "/api/v1/accounts" });
    expect(res.statusCode).toBe(401);
  });

  it("UC-10/52: seller sends once (idempotent); reply outcome attributes credit", async () => {
    let calls = 0;
    const deps = {
      email: {
        async send() {
          calls++;
          return { messageId: `m-${calls}` };
        },
      },
    };
    const action = await withTenant(appPool, TID, (db) =>
      createAction(db, {
        tenantId: TID,
        type: "send_email",
        payload: { to: "jane@uat.test", subject: "Hi", bodyText: "Hello" },
      }),
    );
    const first = await withTenant(appPool, TID, (db) =>
      executeAction(db, actors.seller as Actor, TID, action.id, deps),
    );
    const second = await withTenant(appPool, TID, (db) =>
      executeAction(db, actors.seller as Actor, TID, action.id, deps),
    );
    expect(first.alreadyExecuted).toBe(false);
    expect(second.alreadyExecuted).toBe(true);
    expect(calls).toBe(1);

    const outcome = await withTenant(appPool, TID, (db) =>
      recordOutcome(db, TID, { actionId: action.id, result: "replied" }),
    );
    const attribution = await withTenant(appPool, TID, (db) =>
      attributeOutcome(db, TID, outcome.id),
    );
    expect(attribution?.credit).toBeGreaterThan(0);
  });

  it("UC-11: seller generates a sub-$100k quote without approval", async () => {
    const cpq = new MockCpqProvider();
    const action = await withTenant(appPool, TID, (db) =>
      createAction(db, {
        tenantId: TID,
        type: "generate_quote",
        payload: {
          dealId: DEAL_UAT,
          lines: [{ sku: "SEAT", qty: 25, unitPriceUsd: 2000 }],
          totalUsd: 50_000,
        },
      }),
    );
    const result = await withTenant(appPool, TID, (db) =>
      executeAction(db, actors.seller as Actor, TID, action.id, { cpq }),
    );
    const ref = result.resultRef as { quoteId: string };
    expect(cpq.getQuote(ref.quoteId)?.totalUsd).toBe(50_000);
  });

  it("UC-12/20: large quote blocked, approver approves, then executes", async () => {
    const cpq = new MockCpqProvider();
    const action = await withTenant(appPool, TID, (db) =>
      createAction(db, {
        tenantId: TID,
        type: "generate_quote",
        payload: {
          dealId: DEAL_UAT,
          lines: [{ sku: "SEAT", qty: 75, unitPriceUsd: 2000 }],
          totalUsd: 150_000,
        },
      }),
    );
    await expect(
      withTenant(appPool, TID, (db) =>
        executeAction(db, actors.seller as Actor, TID, action.id, { cpq }),
      ),
    ).rejects.toThrow(/approval required/);

    await withTenant(appPool, TID, (db) =>
      decideApproval(db, actors.approver as Actor, TID, action.id, "approved"),
    );
    const result = await withTenant(appPool, TID, (db) =>
      executeAction(db, actors.seller as Actor, TID, action.id, { cpq }),
    );
    const ref = result.resultRef as { quoteId: string };
    expect(cpq.getQuote(ref.quoteId)?.totalUsd).toBe(150_000);
  });

  it("UC-13: discount ≤20% auto-executes; >20% needs approval", async () => {
    const cpq = new MockCpqProvider();
    const quote = await cpq.createQuote({
      dealId: DEAL_UAT,
      lines: [{ sku: "SEAT", qty: 10, unitPriceUsd: 2000 }],
    });
    const small = await withTenant(appPool, TID, (db) =>
      createAction(db, {
        tenantId: TID,
        type: "apply_discount",
        payload: { quoteId: quote.id, discountPct: 10 },
      }),
    );
    await withTenant(appPool, TID, (db) =>
      executeAction(db, actors.seller as Actor, TID, small.id, { cpq }),
    );
    expect(cpq.getQuote(quote.id)?.discountPct).toBe(10);

    const big = await withTenant(appPool, TID, (db) =>
      createAction(db, {
        tenantId: TID,
        type: "apply_discount",
        payload: { quoteId: quote.id, discountPct: 25 },
      }),
    );
    await expect(
      withTenant(appPool, TID, (db) =>
        executeAction(db, actors.seller as Actor, TID, big.id, { cpq }),
      ),
    ).rejects.toThrow(/approval required/);
    await withTenant(appPool, TID, (db) =>
      decideApproval(db, actors.approver as Actor, TID, big.id, "approved"),
    );
    await withTenant(appPool, TID, (db) =>
      executeAction(db, actors.seller as Actor, TID, big.id, { cpq }),
    );
    expect(cpq.getQuote(quote.id)?.discountPct).toBe(25);
  });

  it("UC-14/21/22: stage update rolls back (approver only); decisions are final", async () => {
    const action = await withTenant(appPool, TID, (db) =>
      createAction(db, {
        tenantId: TID,
        type: "update_stage",
        targetEntityId: DEAL_UAT,
        payload: { entityId: DEAL_UAT, field: "stage", value: "evaluation" },
      }),
    );
    await withTenant(appPool, TID, (db) =>
      executeAction(db, actors.seller as Actor, TID, action.id, {}),
    );
    const moved = await withTenant(appPool, TID, (db) =>
      getCurrentField(db, TID, DEAL_UAT, "stage"),
    );
    expect(moved?.value).toBe("evaluation");

    await expect(
      withTenant(appPool, TID, (db) =>
        rollbackAction(db, actors.seller as Actor, TID, action.id, {}),
      ),
    ).rejects.toThrow(/cannot rollback/);

    await withTenant(appPool, TID, (db) =>
      rollbackAction(db, actors.approver as Actor, TID, action.id, {}),
    );
    const restored = await withTenant(appPool, TID, (db) =>
      getCurrentField(db, TID, DEAL_UAT, "stage"),
    );
    expect(restored?.value).toBe("discovery");

    // Rejection is final: execute stays blocked, second decision refused.
    const rejected = await withTenant(appPool, TID, (db) =>
      createAction(db, {
        tenantId: TID,
        type: "generate_quote",
        payload: { dealId: DEAL_UAT, lines: [], totalUsd: 120_000 },
      }),
    );
    await withTenant(appPool, TID, (db) =>
      decideApproval(db, actors.approver as Actor, TID, rejected.id, "rejected"),
    );
    await expect(
      withTenant(appPool, TID, (db) =>
        decideApproval(db, actors.approver as Actor, TID, rejected.id, "approved"),
      ),
    ).rejects.toThrow(/already rejected/);
    await expect(
      withTenant(appPool, TID, (db) =>
        executeAction(db, actors.seller as Actor, TID, rejected.id, {
          cpq: new MockCpqProvider(),
        }),
      ),
    ).rejects.toThrow(/cannot execute/);
  });

  it("UC-30/31: admin-only delete; four-eyes applies to admin too", () => {
    expect(
      authorize(actors.admin as Actor, { type: "delete_entity", tenantId: TID }).allowed,
    ).toBe(true);
    expect(
      authorize(actors.seller as Actor, { type: "delete_entity", tenantId: TID }).allowed,
    ).toBe(false);
    const big = authorize(actors.admin as Actor, {
      type: "generate_quote",
      tenantId: TID,
      amountUsd: 150_000,
    });
    expect(big.allowed).toBe(false);
    expect(big.requiresApproval).toBe(true);
  });

  it("UC-41: viewer cannot execute actions", async () => {
    const action = await withTenant(appPool, TID, (db) =>
      createAction(db, {
        tenantId: TID,
        type: "send_email",
        payload: { to: "jane@uat.test", subject: "x", bodyText: "y" },
      }),
    );
    await expect(
      withTenant(appPool, TID, (db) =>
        executeAction(db, actors.viewer as Actor, TID, action.id, {
          email: {
            async send() {
              return { messageId: "should-not-send" };
            },
          },
        }),
      ),
    ).rejects.toThrow(/cannot send_email/);
  });

  it("UC-50/51: prospect email projects to the record and replays identically", async () => {
    const emails = await new MockEmailProvider().listMessages();
    const first = emails[0] as (typeof emails)[number];
    await ingestEmail({ bus, artifacts }, TID, first);
    await waitFor(() => projected.length >= 1);

    const activities = await withTenant(appPool, TID, (db) =>
      listEntities(db, TID, "activity"),
    );
    expect(activities.length).toBeGreaterThanOrEqual(1);

    const report = await replayTenant({ bus, artifacts, db: adminPool }, TID);
    expect(report.checked).toBeGreaterThanOrEqual(1);
    expect(report.mismatches).toEqual([]);
  }, 30_000);
});
