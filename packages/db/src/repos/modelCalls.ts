import type { Queryable } from "../client.js";

export interface RecordModelCallInput {
  tenantId?: string | null;
  /** Engine function id, e.g. "extract", "nba.rank" (F1..F12). */
  fn: string;
  model: string;
  promptVersion?: string;
  params?: unknown;
  costUsd?: number;
  latencyMs?: number;
  traceId?: string;
}

export interface ModelCallRecord {
  id: string;
  tenantId: string | null;
  fn: string;
  model: string;
  promptVersion: string | null;
  params: unknown;
  costUsd: number | null;
  latencyMs: number | null;
  traceId: string | null;
  createdAt: string;
}

interface ModelCallRow {
  id: string;
  tenant_id: string | null;
  function: string;
  model: string;
  prompt_version: string | null;
  params: unknown;
  cost_usd: string | number | null;
  latency_ms: number | null;
  trace_id: string | null;
  created_at: Date;
}

function mapModelCall(row: ModelCallRow): ModelCallRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    fn: row.function,
    model: row.model,
    promptVersion: row.prompt_version,
    params: row.params,
    costUsd: row.cost_usd === null ? null : Number(row.cost_usd),
    latencyMs: row.latency_ms,
    traceId: row.trace_id,
    createdAt: row.created_at.toISOString(),
  };
}

const MODEL_CALL_COLUMNS =
  "id, tenant_id, function, model, prompt_version, params, cost_usd, latency_ms, trace_id, created_at";

export async function recordModelCall(
  db: Queryable,
  input: RecordModelCallInput,
): Promise<ModelCallRecord> {
  const res = await db.query<ModelCallRow>(
    `INSERT INTO model_calls
       (tenant_id, function, model, prompt_version, params, cost_usd, latency_ms, trace_id)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)
     RETURNING ${MODEL_CALL_COLUMNS}`,
    [
      input.tenantId ?? null,
      input.fn,
      input.model,
      input.promptVersion ?? null,
      JSON.stringify(input.params ?? {}),
      input.costUsd ?? null,
      input.latencyMs ?? null,
      input.traceId ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("recordModelCall: no row returned");
  return mapModelCall(row);
}
