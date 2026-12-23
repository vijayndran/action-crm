import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createAppPool, createPool, databaseUrl, withTenant } from "./client.js";
import { runMigrations } from "./migrate.js";
import { createEntity } from "./repos/entities.js";
import { appendEvent, listEvents } from "./repos/events.js";
import {
  explainField,
  getCurrentField,
  listCurrentFields,
  setField,
} from "./repos/fields.js";
import { insertTenant } from "./repos/tenants.js";

const adminUrl = databaseUrl();
const shouldRun = !!process.env.DATABASE_URL;

// Tenants are provisioned by the admin (control-plane) connection;
// all data operations run as engine_app under RLS via withTenant.
describe.skipIf(!shouldRun)("db repositories (RLS)", () => {
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  let accountId = "";

  beforeAll(async () => {
    await runMigrations(adminUrl);
    adminPool = createPool(adminUrl);
    appPool = createAppPool();
  });

  afterAll(async () => {
    if (adminPool) {
      if (tenantId) {
        await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      }
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("creates tenant, entity, event and provenance-chained fields", async () => {
    const tenant = await insertTenant(adminPool, "Test Tenant");
    tenantId = tenant.id;
    expect(tenant.name).toBe("Test Tenant");

    const account = await withTenant(appPool, tenantId, (db) =>
      createEntity(db, {
        tenantId,
        entityType: "account",
        name: "Acme Corp",
      }),
    );
    accountId = account.id;
    expect(account.entityType).toBe("account");

    const event = await withTenant(appPool, tenantId, (db) =>
      appendEvent(db, {
        tenantId,
        type: "email.received",
        payload: { subject: "Hi" },
        idempotencyKey: "evt-1",
        traceId: "trace-1",
      }),
    );
    expect(event.type).toBe("email.received");

    const events = await withTenant(appPool, tenantId, (db) =>
      listEvents(db, tenantId),
    );
    expect(events).toHaveLength(1);

    const f1 = await withTenant(appPool, tenantId, (db) =>
      setField(db, {
        tenantId,
        entityId: accountId,
        field: "stage",
        value: "discovery",
        sourceId: "email-1",
        confidence: 0.8,
        model: "mock-llm",
        promptVersion: "v1",
      }),
    );
    const f2 = await withTenant(appPool, tenantId, (db) =>
      setField(db, {
        tenantId,
        entityId: accountId,
        field: "stage",
        value: "evaluation",
        sourceId: "call-2",
        confidence: 0.9,
        model: "mock-llm",
        promptVersion: "v1",
      }),
    );
    expect(f2.supersedes).toBe(f1.id);

    const current = await withTenant(appPool, tenantId, (db) =>
      getCurrentField(db, tenantId, accountId, "stage"),
    );
    expect(current?.value).toBe("evaluation");
    expect(current?.confidence).toBeCloseTo(0.9);
    expect(current?.sourceId).toBe("call-2");

    const explained = await withTenant(appPool, tenantId, (db) =>
      explainField(db, tenantId, accountId, "stage"),
    );
    expect(explained?.history).toHaveLength(2);
    expect(explained?.field.value).toBe("evaluation");

    const fields = await withTenant(appPool, tenantId, (db) =>
      listCurrentFields(db, tenantId, accountId),
    );
    expect(fields.map((f) => f.field)).toEqual(["stage"]);
  });

  it("enforces tenant isolation under RLS", async () => {
    const other = await insertTenant(adminPool, "Other Tenant");
    try {
      const fields = await withTenant(appPool, other.id, (db) =>
        listCurrentFields(db, other.id, accountId),
      );
      expect(fields).toHaveLength(0);
    } finally {
      await adminPool.query("DELETE FROM tenants WHERE id = $1", [other.id]);
    }
  });
});
