import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  executeAction,
  rollbackAction,
} from "../../packages/action-runtime/src/index.js";
import { MockCpqProvider } from "../../packages/connectors/src/index.js";
import {
  createAction,
  createAppPool,
  createEntity,
  createPool,
  getAction,
  getCurrentField,
  insertTenant,
  runMigrations,
  setField,
  withTenant,
} from "../../packages/db/src/index.js";
import {
  decideApproval,
  type Actor,
} from "../../packages/policy/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const seller: Actor = { userId: "seller-1", roles: ["seller"] };
const approver: Actor = { userId: "approver-1", roles: ["approver"] };

// F acceptance: idempotent execution, policy gating, CPQ actions, rollback.
describe.skipIf(!shouldRun)("action runtime (integration)", () => {
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  let emailCalls = 0;
  const cpq = new MockCpqProvider();
  const deps = {
    email: {
      async send() {
        emailCalls++;
        return { messageId: `msg-${emailCalls}` };
      },
    },
    cpq,
  };

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    const tenant = await insertTenant(adminPool, "Actions Tenant");
    tenantId = tenant.id;
  });

  afterAll(async () => {
    if (adminPool) {
      if (tenantId)
        await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("executes send_email exactly once across duplicate deliveries", async () => {
    const action = await withTenant(appPool, tenantId, (db) =>
      createAction(db, {
        tenantId,
        type: "send_email",
        payload: { to: "jane@acme.com", subject: "Hi", bodyText: "Hello" },
      }),
    );
    const first = await withTenant(appPool, tenantId, (db) =>
      executeAction(db, seller, tenantId, action.id, deps),
    );
    const second = await withTenant(appPool, tenantId, (db) =>
      executeAction(db, seller, tenantId, action.id, deps),
    );
    expect(first.alreadyExecuted).toBe(false);
    expect(second.alreadyExecuted).toBe(true);
    expect(emailCalls).toBe(1);
  });

  it("gates a large quote behind approval, then executes via CPQ", async () => {
    const action = await withTenant(appPool, tenantId, (db) =>
      createAction(db, {
        tenantId,
        type: "generate_quote",
        payload: {
          dealId: "deal-1",
          lines: [{ sku: "SEAT", qty: 100, unitPriceUsd: 2000 }],
          totalUsd: 200_000,
        },
      }),
    );
    await expect(
      withTenant(appPool, tenantId, (db) =>
        executeAction(db, seller, tenantId, action.id, deps),
      ),
    ).rejects.toThrow(/approval required/);

    await withTenant(appPool, tenantId, (db) =>
      decideApproval(db, approver, tenantId, action.id, "approved"),
    );
    const result = await withTenant(appPool, tenantId, (db) =>
      executeAction(db, seller, tenantId, action.id, deps),
    );
    const ref = result.resultRef as { quoteId: string };
    const quote = cpq.getQuote(ref.quoteId);
    expect(quote?.totalUsd).toBe(200_000);
    expect(quote?.status).toBe("draft");
  });

  it("rolls back a stage update and restores the previous value", async () => {
    const deal = await withTenant(appPool, tenantId, (db) =>
      createEntity(db, { tenantId, entityType: "deal", name: "Acme deal" }),
    );
    await withTenant(appPool, tenantId, (db) =>
      setField(db, {
        tenantId,
        entityId: deal.id,
        field: "stage",
        value: "discovery",
        sourceId: "seed",
        confidence: 1,
      }),
    );
    const action = await withTenant(appPool, tenantId, (db) =>
      createAction(db, {
        tenantId,
        type: "update_stage",
        targetEntityId: deal.id,
        payload: { entityId: deal.id, field: "stage", value: "evaluation" },
      }),
    );
    await withTenant(appPool, tenantId, (db) =>
      executeAction(db, seller, tenantId, action.id, deps),
    );
    const after = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, deal.id, "stage"),
    );
    expect(after?.value).toBe("evaluation");

    await expect(
      withTenant(appPool, tenantId, (db) =>
        rollbackAction(db, seller, tenantId, action.id, deps),
      ),
    ).rejects.toThrow(/cannot rollback/);

    await withTenant(appPool, tenantId, (db) =>
      rollbackAction(db, approver, tenantId, action.id, deps),
    );
    const restored = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, deal.id, "stage"),
    );
    expect(restored?.value).toBe("discovery");
    const rolled = await withTenant(appPool, tenantId, (db) =>
      getAction(db, tenantId, action.id),
    );
    expect(rolled?.status).toBe("rolled_back");
  });
});
