import type { Queryable } from "../client.js";

export interface AppendEventInput {
  tenantId: string;
  type: string;
  payload: unknown;
  version?: number;
  occurredAt?: Date;
  source?: string;
  traceId?: string;
  idempotencyKey?: string;
}

export interface EventRecord {
  id: string;
  tenantId: string;
  type: string;
  version: number;
  payload: unknown;
  occurredAt: string;
  recordedAt: string;
  source: string | null;
  traceId: string | null;
  idempotencyKey: string | null;
}

interface EventRow {
  id: string;
  tenant_id: string;
  type: string;
  version: number;
  payload: unknown;
  occurred_at: Date;
  recorded_at: Date;
  source: string | null;
  trace_id: string | null;
  idempotency_key: string | null;
}

function mapEvent(row: EventRow): EventRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    type: row.type,
    version: row.version,
    payload: row.payload,
    occurredAt: row.occurred_at.toISOString(),
    recordedAt: row.recorded_at.toISOString(),
    source: row.source,
    traceId: row.trace_id,
    idempotencyKey: row.idempotency_key,
  };
}

const EVENT_COLUMNS =
  "id, tenant_id, type, version, payload, occurred_at, recorded_at, source, trace_id, idempotency_key";

export async function appendEvent(
  db: Queryable,
  input: AppendEventInput,
): Promise<EventRecord> {
  const res = await db.query<EventRow>(
    `INSERT INTO events
       (tenant_id, type, version, payload, occurred_at, source, trace_id, idempotency_key)
     VALUES ($1, $2, $3, $4::jsonb, COALESCE($5::timestamptz, now()), $6, $7, $8)
     RETURNING ${EVENT_COLUMNS}`,
    [
      input.tenantId,
      input.type,
      input.version ?? 1,
      JSON.stringify(input.payload),
      input.occurredAt ?? null,
      input.source ?? null,
      input.traceId ?? null,
      input.idempotencyKey ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("appendEvent: no row returned");
  return mapEvent(row);
}

export async function listEvents(
  db: Queryable,
  tenantId: string,
  limit = 100,
): Promise<EventRecord[]> {
  const res = await db.query<EventRow>(
    `SELECT ${EVENT_COLUMNS} FROM events
     WHERE tenant_id = $1
     ORDER BY recorded_at ASC, id ASC
     LIMIT $2::int`,
    [tenantId, limit],
  );
  return res.rows.map(mapEvent);
}

export async function getEvent(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<EventRecord | null> {
  const res = await db.query<EventRow>(
    `SELECT ${EVENT_COLUMNS} FROM events WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapEvent(row) : null;
}
