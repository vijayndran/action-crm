import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createAppPool,
  createAction,
  createPool,
  insertTenant,
  runMigrations,
  withTenant,
} from "../../packages/db/src/index.js";
import {
  ApprovalError,
  PolicyError,
  assertCanExecute,
  decideApproval,
  type Actor,
} from "../../packages/policy/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

const seller: Actor = { userId: "seller-1", roles: ["seller"] };
const approver: Actor = { userId: "approver-1", roles: ["approver"] };

// E3 acceptance: unapproved external writes blocked; audit immutable.
describe.skipIf(!shouldRun)("policy approval + audit (integration)", () => {
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    const tenant = await insertTenant(adminPool, "Policy Tenant");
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

  it("blocks execution without approval, allows after, writes audit", async () => {
    const action = await withTenant(appPool, tenantId, (db) =>
      createAction(db, {
        tenantId,
        type: "generate_quote",
        payload: { totalUsd: 200_000 },
      }),
    );

    // Seller cannot execute a $200k quote before approval.
    await expect(
      withTenant(appPool, tenantId, (db) =>
        assertCanExecute(db, seller, tenantId, action.id),
      ),
    ).rejects.toThrow(PolicyError);

    // Seller cannot self-approve.
    await expect(
      withTenant(appPool, tenantId, (db) =>
        decideApproval(db, seller, tenantId, action.id, "approved"),
      ),
    ).rejects.toThrow(PolicyError);

    // Approver approves; second decision is rejected (finality).
    const approved = await withTenant(appPool, tenantId, (db) =>
      decideApproval(db, approver, tenantId, action.id, "approved"),
    );
    expect(approved.status).toBe("approved");
    await expect(
      withTenant(appPool, tenantId, (db) =>
        decideApproval(db, approver, tenantId, action.id, "rejected"),
      ),
    ).rejects.toThrow(ApprovalError);

    // Now execution is authorized.
    const ok = await withTenant(appPool, tenantId, (db) =>
      assertCanExecute(db, seller, tenantId, action.id),
    );
    expect(ok.status).toBe("approved");

    const audit = await adminPool.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM audit_log WHERE tenant_id = $1",
      [tenantId],
    );
    expect(Number(audit.rows[0]?.n)).toBeGreaterThanOrEqual(2);
  });

  it("audit log is immutable for the app role", async () => {
    await expect(
      withTenant(appPool, tenantId, async (db) => {
        await db.query("UPDATE audit_log SET action = 'tampered'");
      }),
    ).rejects.toThrow(/permission denied/);
  });
});
