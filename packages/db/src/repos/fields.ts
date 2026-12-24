import type { Queryable } from "../client.js";

export interface SetFieldInput {
  tenantId: string;
  entityId: string;
  field: string;
  value: unknown;
  sourceId?: string;
  confidence?: number;
  model?: string;
  promptVersion?: string;
  observedAt?: Date;
}

export interface FieldRecord {
  id: string;
  tenantId: string;
  entityId: string;
  field: string;
  value: unknown;
  sourceId: string | null;
  confidence: number | null;
  model: string | null;
  promptVersion: string | null;
  observedAt: string;
  supersedes: string | null;
  createdAt: string;
}

interface FieldRow {
  id: string;
  tenant_id: string;
  entity_id: string;
  field: string;
  value: unknown;
  source_id: string | null;
  confidence: string | number | null;
  model: string | null;
  prompt_version: string | null;
  observed_at: Date;
  supersedes: string | null;
  created_at: Date;
}

function mapField(row: FieldRow): FieldRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    entityId: row.entity_id,
    field: row.field,
    value: row.value,
    sourceId: row.source_id,
    confidence: row.confidence === null ? null : Number(row.confidence),
    model: row.model,
    promptVersion: row.prompt_version,
    observedAt: row.observed_at.toISOString(),
    supersedes: row.supersedes,
    createdAt: row.created_at.toISOString(),
  };
}

const FIELD_COLUMNS =
  "id, tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version, observed_at, supersedes, created_at";

const EF_FIELD_COLUMNS =
  "ef.id, ef.tenant_id, ef.entity_id, ef.field, ef.value, ef.source_id, ef.confidence, ef.model, ef.prompt_version, ef.observed_at, ef.supersedes, ef.created_at";

// Current row for an entity field = the row no newer row supersedes.
const CURRENT_PREDICATE = `
  NOT EXISTS (
    SELECT 1 FROM entity_fields newer
    WHERE newer.tenant_id = ef.tenant_id
      AND newer.entity_id = ef.entity_id
      AND newer.field = ef.field
      AND newer.supersedes = ef.id
  )`;

/**
 * Append a new value for a field, chaining it from the current row.
 * Single atomic statement; concurrent writers race on the unique(supersedes)
 * constraint and the loser must retry (or re-read current).
 */
export async function setField(
  db: Queryable,
  input: SetFieldInput,
): Promise<FieldRecord> {
  const res = await db.query<FieldRow>(
    `INSERT INTO entity_fields
       (tenant_id, entity_id, field, value, source_id, confidence, model, prompt_version, observed_at, supersedes)
     SELECT $1, $2, $3, $4::jsonb, $5, $6::numeric, $7, $8,
            COALESCE($9::timestamptz, now()),
            (
              SELECT ef.id FROM entity_fields ef
              WHERE ef.tenant_id = $1 AND ef.entity_id = $2 AND ef.field = $3
                AND ${CURRENT_PREDICATE}
              ORDER BY ef.observed_at DESC, ef.created_at DESC
              LIMIT 1
            )
     RETURNING ${FIELD_COLUMNS}`,
    [
      input.tenantId,
      input.entityId,
      input.field,
      JSON.stringify(input.value),
      input.sourceId ?? null,
      input.confidence ?? null,
      input.model ?? null,
      input.promptVersion ?? null,
      input.observedAt ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("setField: no row returned");
  return mapField(row);
}

export async function getCurrentField(
  db: Queryable,
  tenantId: string,
  entityId: string,
  field: string,
): Promise<FieldRecord | null> {
  const res = await db.query<FieldRow>(
    `SELECT ${EF_FIELD_COLUMNS}
     FROM entity_fields ef
     WHERE ef.tenant_id = $1 AND ef.entity_id = $2 AND ef.field = $3
       AND ${CURRENT_PREDICATE}
     ORDER BY ef.observed_at DESC, ef.created_at DESC
     LIMIT 1`,
    [tenantId, entityId, field],
  );
  const row = res.rows[0];
  return row ? mapField(row) : null;
}

export async function listCurrentFields(
  db: Queryable,
  tenantId: string,
  entityId: string,
): Promise<FieldRecord[]> {
  const res = await db.query<FieldRow>(
    `SELECT ${EF_FIELD_COLUMNS}
     FROM entity_fields ef
     WHERE ef.tenant_id = $1 AND ef.entity_id = $2
       AND ${CURRENT_PREDICATE}
     ORDER BY ef.field ASC`,
    [tenantId, entityId],
  );
  return res.rows.map(mapField);
}

export interface FieldExplanation {
  field: FieldRecord;
  history: FieldRecord[];
}

export async function explainField(
  db: Queryable,
  tenantId: string,
  entityId: string,
  field: string,
): Promise<FieldExplanation | null> {
  const current = await getCurrentField(db, tenantId, entityId, field);
  if (!current) return null;
  const res = await db.query<FieldRow>(
    `SELECT ${FIELD_COLUMNS} FROM entity_fields
     WHERE tenant_id = $1 AND entity_id = $2 AND field = $3
     ORDER BY observed_at ASC, created_at ASC`,
    [tenantId, entityId, field],
  );
  return { field: current, history: res.rows.map(mapField) };
}

export interface FieldHistoryRecord {
  id: string;
  field: string;
  value: unknown;
  sourceId: string | null;
  confidence: number | null;
  model: string | null;
  promptVersion: string | null;
  observedAt: string;
  superseded: boolean;
}

interface FieldHistoryRow {
  id: string;
  field: string;
  value: unknown;
  source_id: string | null;
  confidence: string | number | null;
  model: string | null;
  prompt_version: string | null;
  observed_at: Date;
  superseded: boolean;
}

function mapFieldHistory(row: FieldHistoryRow): FieldHistoryRecord {
  return {
    id: row.id,
    field: row.field,
    value: row.value,
    sourceId: row.source_id,
    confidence: row.confidence === null ? null : Number(row.confidence),
    model: row.model,
    promptVersion: row.prompt_version,
    observedAt: row.observed_at.toISOString(),
    superseded: row.superseded,
  };
}

export interface ListEntityFieldHistoryOptions {
  field?: string;
}

/**
 * All versions of an entity's fields (current + superseded), newest first.
 * Superseded = a newer row exists with supersedes = this id (inverse of
 * CURRENT_PREDICATE).
 */
export async function listEntityFieldHistory(
  db: Queryable,
  tenantId: string,
  entityId: string,
  options: ListEntityFieldHistoryOptions = {},
): Promise<FieldHistoryRecord[]> {
  const params: unknown[] = [tenantId, entityId];
  let where = "ef.tenant_id = $1 AND ef.entity_id = $2";
  if (options.field) {
    params.push(options.field);
    where += ` AND ef.field = $${params.length}`;
  }
  const res = await db.query<FieldHistoryRow>(
    `SELECT ef.id, ef.field, ef.value, ef.source_id, ef.confidence, ef.model, ef.prompt_version, ef.observed_at,
       EXISTS (
         SELECT 1 FROM entity_fields newer
         WHERE newer.tenant_id = ef.tenant_id
           AND newer.entity_id = ef.entity_id
           AND newer.field = ef.field
           AND newer.supersedes = ef.id
       ) AS superseded
     FROM entity_fields ef
     WHERE ${where}
     ORDER BY ef.observed_at DESC, superseded ASC, ef.created_at DESC`,
    params,
  );
  return res.rows.map(mapFieldHistory);
}
