import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createAppPool,
  createPool,
  insertTenant,
  runMigrations,
} from "../../packages/db/src/index.js";
import { LlmGateway } from "../../packages/platform-core/src/index.js";

const ADMIN_URL = process.env.DATABASE_URL ?? "";
const APP_URL = process.env.APP_DATABASE_URL ?? "";
const shouldRun = ADMIN_URL.length > 0 && APP_URL.length > 0;

// A5 acceptance: gateway routes to a provider; logs model/promptVersion/cost/latency.
describe.skipIf(!shouldRun)("LLM gateway (integration)", () => {
  let gateway: LlmGateway;
  let adminPool: Pool;
  let appPool: Pool;
  let tenantId = "";

  beforeAll(async () => {
    await runMigrations(ADMIN_URL);
    adminPool = createPool(ADMIN_URL);
    appPool = createAppPool(APP_URL);
    const tenant = await insertTenant(adminPool, "Gateway Tenant");
    tenantId = tenant.id;
    gateway = new LlmGateway({ appPool });
  });

  afterAll(async () => {
    if (adminPool) {
      if (tenantId)
        await adminPool.query("DELETE FROM tenants WHERE id = $1", [tenantId]);
      await adminPool.end();
    }
    if (appPool) await appPool.end();
  });

  it("routes chat to the mock provider and logs the call", async () => {
    const result = await gateway.chat({
      tenantId,
      fn: "extract",
      model: "mock-chat",
      promptVersion: "v1",
      messages: [
        {
          role: "user",
          content:
            "Extract entities from this email: Acme Corp raised two million dollars and wants a demo next week.",
        },
      ],
    });
    expect(result.text).toContain("mock");
    expect(result.costUsd).toBeGreaterThan(0);
    expect(result.latencyMs).toBeGreaterThanOrEqual(0);

    const res = await adminPool.query<{
      function: string;
      model: string;
      prompt_version: string | null;
      cost_usd: string | null;
      latency_ms: number | null;
      trace_id: string | null;
    }>(
      "SELECT function, model, prompt_version, cost_usd, latency_ms, trace_id FROM model_calls WHERE tenant_id = $1 AND trace_id = $2",
      [tenantId, result.traceId],
    );
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0]?.function).toBe("extract");
    expect(res.rows[0]?.model).toBe("mock-chat");
    expect(res.rows[0]?.prompt_version).toBe("v1");
    expect(Number(res.rows[0]?.cost_usd)).toBeGreaterThan(0);
    expect(res.rows[0]?.latency_ms).not.toBeNull();
  });

  it("routes embeddings and logs the call", async () => {
    const result = await gateway.embed({
      tenantId,
      fn: "embed",
      model: "mock-embed",
      promptVersion: "v1",
      inputs: ["hello world", "another sentence here"],
    });
    expect(result.embeddings).toHaveLength(2);
    expect(result.embeddings[0]).toHaveLength(1536);
    expect(result.costUsd).toBeGreaterThan(0);

    const res = await adminPool.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM model_calls WHERE tenant_id = $1 AND function = 'embed'",
      [tenantId],
    );
    expect(Number(res.rows[0]?.n)).toBe(1);
  });

  it("rejects unknown models", async () => {
    await expect(
      gateway.chat({
        tenantId,
        fn: "extract",
        model: "nope",
        messages: [{ role: "user", content: "hi" }],
      }),
    ).rejects.toThrow(/unknown model/);
  });
});
