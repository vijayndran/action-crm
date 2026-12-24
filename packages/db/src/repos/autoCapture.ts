import type { Queryable } from "../client.js";

export type CaptureSourceType = "email" | "call" | "meeting";
export type CaptureSuggestionStatus = "pending" | "applied" | "rejected";

export interface CreateCaptureSuggestionInput {
  tenantId: string;
  entityId: string;
  activityEntityId?: string | null;
  sourceType: CaptureSourceType;
  sourceId: string;
  field: string;
  proposedValue: unknown;
  confidence?: number | null;
  evidence?: string | null;
  model?: string | null;
  promptVersion?: string | null;
  idempotencyKey: string;
}

export interface CaptureSuggestionRecord {
  id: string;
  tenantId: string;
  entityId: string;
  activityEntityId: string | null;
  sourceType: CaptureSourceType;
  sourceId: string;
  field: string;
  proposedValue: unknown;
  confidence: number | null;
  evidence: string | null;
  model: string | null;
  promptVersion: string | null;
  status: CaptureSuggestionStatus;
  idempotencyKey: string;
  appliedFieldId: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
  createdAt: string;
}

interface SuggestionRow {
  id: string;
  tenant_id: string;
  entity_id: string;
  activity_entity_id: string | null;
  source_type: CaptureSourceType;
  source_id: string;
  field: string;
  proposed_value: unknown;
  confidence: string | number | null;
  evidence: string | null;
  model: string | null;
  prompt_version: string | null;
  status: CaptureSuggestionStatus;
  idempotency_key: string;
  applied_field_id: string | null;
  decided_by: string | null;
  decided_at: Date | null;
  created_at: Date;
}

function mapSuggestion(row: SuggestionRow): CaptureSuggestionRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    entityId: row.entity_id,
    activityEntityId: row.activity_entity_id,
    sourceType: row.source_type,
    sourceId: row.source_id,
    field: row.field,
    proposedValue: row.proposed_value,
    confidence: row.confidence === null ? null : Number(row.confidence),
    evidence: row.evidence,
    model: row.model,
    promptVersion: row.prompt_version,
    status: row.status,
    idempotencyKey: row.idempotency_key,
    appliedFieldId: row.applied_field_id,
    decidedBy: row.decided_by,
    decidedAt: row.decided_at ? row.decided_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
  };
}

const SUGGESTION_COLUMNS =
  "id, tenant_id, entity_id, activity_entity_id, source_type, source_id, field, proposed_value, confidence, evidence, model, prompt_version, status, idempotency_key, applied_field_id, decided_by, decided_at, created_at";

/** Idempotent insert: re-ingesting the same source field returns the existing row. */
export async function createCaptureSuggestion(
  db: Queryable,
  input: CreateCaptureSuggestionInput,
): Promise<{ suggestion: CaptureSuggestionRecord; created: boolean }> {
  const inserted = await db.query<SuggestionRow>(
    `INSERT INTO capture_suggestions
       (tenant_id, entity_id, activity_entity_id, source_type, source_id, field,
        proposed_value, confidence, evidence, model, prompt_version, idempotency_key)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::numeric, $9, $10, $11, $12)
     ON CONFLICT (tenant_id, idempotency_key) DO NOTHING
     RETURNING ${SUGGESTION_COLUMNS}`,
    [
      input.tenantId,
      input.entityId,
      input.activityEntityId ?? null,
      input.sourceType,
      input.sourceId,
      input.field,
      JSON.stringify(input.proposedValue),
      input.confidence ?? null,
      input.evidence ?? null,
      input.model ?? null,
      input.promptVersion ?? null,
      input.idempotencyKey,
    ],
  );
  const row = inserted.rows[0];
  if (row) return { suggestion: mapSuggestion(row), created: true };
  const existing = await getCaptureSuggestionByIdempotencyKey(
    db,
    input.tenantId,
    input.idempotencyKey,
  );
  if (!existing) throw new Error("createCaptureSuggestion: lost insert race");
  return { suggestion: existing, created: false };
}

export async function getCaptureSuggestion(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<CaptureSuggestionRecord | null> {
  const res = await db.query<SuggestionRow>(
    `SELECT ${SUGGESTION_COLUMNS} FROM capture_suggestions
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapSuggestion(row) : null;
}

export async function getCaptureSuggestionByIdempotencyKey(
  db: Queryable,
  tenantId: string,
  idempotencyKey: string,
): Promise<CaptureSuggestionRecord | null> {
  const res = await db.query<SuggestionRow>(
    `SELECT ${SUGGESTION_COLUMNS} FROM capture_suggestions
     WHERE tenant_id = $1 AND idempotency_key = $2`,
    [tenantId, idempotencyKey],
  );
  const row = res.rows[0];
  return row ? mapSuggestion(row) : null;
}

export interface ListCaptureSuggestionsOptions {
  status?: CaptureSuggestionStatus;
  entityId?: string;
  limit?: number;
  offset?: number;
}

export async function listCaptureSuggestions(
  db: Queryable,
  tenantId: string,
  options: ListCaptureSuggestionsOptions = {},
): Promise<CaptureSuggestionRecord[]> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (options.status) {
    params.push(options.status);
    where += ` AND status = $${params.length}`;
  }
  if (options.entityId) {
    params.push(options.entityId);
    where += ` AND entity_id = $${params.length}`;
  }
  params.push(options.limit ?? 50);
  const limitParam = `$${params.length}`;
  params.push(options.offset ?? 0);
  const offsetParam = `$${params.length}`;
  const res = await db.query<SuggestionRow>(
    `SELECT ${SUGGESTION_COLUMNS} FROM capture_suggestions
     WHERE ${where}
     ORDER BY created_at DESC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    params,
  );
  return res.rows.map(mapSuggestion);
}

/** Decide a pending suggestion. Returns null when missing/already decided. */
export async function decideCaptureSuggestion(
  db: Queryable,
  tenantId: string,
  id: string,
  decision: {
    status: Exclude<CaptureSuggestionStatus, "pending">;
    decidedBy?: string | null;
    appliedFieldId?: string | null;
  },
): Promise<CaptureSuggestionRecord | null> {
  const res = await db.query<SuggestionRow>(
    `UPDATE capture_suggestions
     SET status = $3, decided_by = $4, decided_at = now(), updated_at = now(),
         applied_field_id = COALESCE($5, applied_field_id)
     WHERE tenant_id = $1 AND id = $2 AND status = 'pending'
     RETURNING ${SUGGESTION_COLUMNS}`,
    [
      tenantId,
      id,
      decision.status,
      decision.decidedBy ?? null,
      decision.appliedFieldId ?? null,
    ],
  );
  const row = res.rows[0];
  return row ? mapSuggestion(row) : null;
}

export interface CaptureApplicationRecord {
  id: string;
  tenantId: string;
  suggestionId: string;
  entityId: string;
  field: string;
  fieldRecordId: string | null;
  appliedBy: string | null;
  createdAt: string;
}

interface ApplicationRow {
  id: string;
  tenant_id: string;
  suggestion_id: string;
  entity_id: string;
  field: string;
  field_record_id: string | null;
  applied_by: string | null;
  created_at: Date;
}

export async function createCaptureApplication(
  db: Queryable,
  input: {
    tenantId: string;
    suggestionId: string;
    entityId: string;
    field: string;
    fieldRecordId?: string | null;
    appliedBy?: string | null;
  },
): Promise<CaptureApplicationRecord> {
  const res = await db.query<ApplicationRow>(
    `INSERT INTO capture_applications
       (tenant_id, suggestion_id, entity_id, field, field_record_id, applied_by)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (suggestion_id) DO NOTHING
     RETURNING id, tenant_id, suggestion_id, entity_id, field, field_record_id, applied_by, created_at`,
    [
      input.tenantId,
      input.suggestionId,
      input.entityId,
      input.field,
      input.fieldRecordId ?? null,
      input.appliedBy ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createCaptureApplication: already applied");
  return {
    id: row.id,
    tenantId: row.tenant_id,
    suggestionId: row.suggestion_id,
    entityId: row.entity_id,
    field: row.field,
    fieldRecordId: row.field_record_id,
    appliedBy: row.applied_by,
    createdAt: row.created_at.toISOString(),
  };
}
