import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createTraceId,
  EventBus,
  logModelCall,
} from "../../packages/platform-core/src/index.js";
import {
  createAppPool,
  createPool,
  insertTenant,
  listEvents,
  runMigrations,
  type EventRecord,
} from "../../packages/db/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

async function waitFor(
  pred: () => boolean,
  timeoutMs = 10000,
): Promise<void> {
  const start = Date.now();
  while (!pred()) {
    if (Date.now() - start > timeoutMs) throw new Error("waitFor timed out");
    await new Promise((r) => setTimeout(r, 100));
  }
}

// A4 acceptance: event round-trips with trace id; model-call cost recorded.
describe.skipIf(!shouldRun)("event bus + trace/cost (integration)", () => {
  let bus: EventBus;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";
  const received: EventRecord[] = [];

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);

    const tenant = await insertTenant(adminPool, "Bus Tenant");
    tenantId = tenant.id;

    bus = new EventBus({
      adminPool,
      appPool,
      queueConnectionString: ADMIN_URL,
      queueName: "engine.event.bus-test",
    });
    await bus.start();
    await bus.subscribe(async (_db, event) => {
      received.push(event);
    });
  });

  afterAll(async () => {
    if (bus) await bus.stop();
    if (adminPool) {
      if (tenantId)
        await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("publishes an event and delivers it with the trace id", async () => {
    const traceId = createTraceId();
    const published = await bus.publish({
      tenantId,
      type: "deal.updated",
      payload: { dealId: "d1" },
      traceId,
      idempotencyKey: "bus-1",
    });
    expect(published.traceId).toBe(traceId);

    await waitFor(() => received.length === 1);
    expect(received[0]?.id).toBe(published.id);
    expect(received[0]?.traceId).toBe(traceId);
    expect(received[0]?.payload).toEqual({ dealId: "d1" });

    const persisted = await listEvents(adminPool, tenantId);
    expect(persisted.map((e) => e.id)).toEqual([published.id]);
  });

  it("records model-call cost and latency", async () => {
    const traceId = createTraceId();
    await logModelCall(appPool, {
      tenantId,
      fn: "extract",
      model: "mock-llm",
      promptVersion: "v1",
      params: { tokens: 3 },
      costUsd: 0.0012,
      latencyMs: 42,
      traceId,
    });

    const res = await adminPool.query<{
      cost_usd: string | number | null;
      latency_ms: number | null;
      trace_id: string | null;
    }>(
      "SELECT cost_usd, latency_ms, trace_id FROM model_calls WHERE tenant_id = $1",
      [tenantId],
    );
    expect(res.rows).toHaveLength(1);
    expect(Number(res.rows[0]?.cost_usd)).toBeCloseTo(0.0012);
    expect(res.rows[0]?.latency_ms).toBe(42);
    expect(res.rows[0]?.trace_id).toBe(traceId);
  });
});
