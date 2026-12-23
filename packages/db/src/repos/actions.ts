import type { Queryable } from "../client.js";

export type ActionStatus =
  | "proposed"
  | "approved"
  | "rejected"
  | "executed"
  | "rolled_back"
  | "failed";

export interface CreateActionInput {
  tenantId: string;
  type: string;
  targetEntityId?: string | null;
  payload?: unknown;
  idempotencyKey?: string | null;
  reversible?: boolean;
}

export interface ActionRecord {
  id: string;
  tenantId: string;
  type: string;
  targetEntityId: string | null;
  payload: unknown;
  status: ActionStatus;
  approval: unknown;
  idempotencyKey: string | null;
  executedAt: string | null;
  reversible: boolean;
  rollbackRef: unknown;
  createdAt: string;
}

interface ActionRow {
  id: string;
  tenant_id: string;
  type: string;
  target_entity_id: string | null;
  payload: unknown;
  status: ActionStatus;
  approval: unknown;
  idempotency_key: string | null;
  executed_at: Date | null;
  reversible: boolean;
  rollback_ref: unknown;
  created_at: Date;
}

function mapAction(row: ActionRow): ActionRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    type: row.type,
    targetEntityId: row.target_entity_id,
    payload: row.payload,
    status: row.status,
    approval: row.approval,
    idempotencyKey: row.idempotency_key,
    executedAt: row.executed_at ? row.executed_at.toISOString() : null,
    reversible: row.reversible,
    rollbackRef: row.rollback_ref,
    createdAt: row.created_at.toISOString(),
  };
}

const ACTION_COLUMNS =
  "id, tenant_id, type, target_entity_id, payload, status, approval, idempotency_key, executed_at, reversible, rollback_ref, created_at";

export async function createAction(
  db: Queryable,
  input: CreateActionInput,
): Promise<ActionRecord> {
  const res = await db.query<ActionRow>(
    `INSERT INTO actions (tenant_id, type, target_entity_id, payload, idempotency_key, reversible)
     VALUES ($1, $2, $3, $4::jsonb, $5, $6)
     RETURNING ${ACTION_COLUMNS}`,
    [
      input.tenantId,
      input.type,
      input.targetEntityId ?? null,
      JSON.stringify(input.payload ?? {}),
      input.idempotencyKey ?? null,
      input.reversible ?? true,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createAction: no row returned");
  return mapAction(row);
}

export interface ListActionsOptions {
  status?: ActionStatus;
  limit?: number;
  offset?: number;
}

export async function listActions(
  db: Queryable,
  tenantId: string,
  options?: ListActionsOptions,
): Promise<ActionRecord[]> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (options?.status) {
    params.push(options.status);
    where += ` AND status = $${params.length}`;
  }
  let limitClause = "";
  if (options?.limit !== undefined) {
    params.push(options.limit);
    limitClause += ` LIMIT $${params.length}`;
    params.push(options.offset ?? 0);
    limitClause += ` OFFSET $${params.length}`;
  }
  const res = await db.query<ActionRow>(
    `SELECT ${ACTION_COLUMNS} FROM actions
     WHERE ${where}
     ORDER BY CASE status
       WHEN 'proposed' THEN 0
       WHEN 'approved' THEN 1
       WHEN 'executed' THEN 2
       WHEN 'rejected' THEN 3
       ELSE 4
     END, created_at DESC${limitClause}`,
    params,
  );
  return res.rows.map(mapAction);
}

export async function countActions(
  db: Queryable,
  tenantId: string,
  status?: ActionStatus,
): Promise<number> {
  const res = status
    ? await db.query<{ n: string }>(
        "SELECT count(*)::text AS n FROM actions WHERE tenant_id = $1 AND status = $2",
        [tenantId, status],
      )
    : await db.query<{ n: string }>(
        "SELECT count(*)::text AS n FROM actions WHERE tenant_id = $1",
        [tenantId],
      );
  return Number(res.rows[0]?.n ?? 0);
}

export async function getActionByIdempotencyKey(
  db: Queryable,
  tenantId: string,
  idempotencyKey: string,
): Promise<ActionRecord | null> {
  const res = await db.query<ActionRow>(
    `SELECT ${ACTION_COLUMNS} FROM actions WHERE tenant_id = $1 AND idempotency_key = $2`,
    [tenantId, idempotencyKey],
  );
  const row = res.rows[0];
  return row ? mapAction(row) : null;
}

export async function getAction(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<ActionRecord | null> {
  const res = await db.query<ActionRow>(
    `SELECT ${ACTION_COLUMNS} FROM actions WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapAction(row) : null;
}

export async function setActionStatus(
  db: Queryable,
  tenantId: string,
  id: string,
  status: ActionStatus,
  extra?: { approval?: unknown; rollbackRef?: unknown },
): Promise<ActionRecord | null> {
  const res = await db.query<ActionRow>(
    `UPDATE actions
     SET status = $3,
         approval = COALESCE($4::jsonb, approval),
         rollback_ref = COALESCE($5::jsonb, rollback_ref)
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${ACTION_COLUMNS}`,
    [
      tenantId,
      id,
      status,
      extra?.approval !== undefined ? JSON.stringify(extra.approval) : null,
      extra?.rollbackRef !== undefined
        ? JSON.stringify(extra.rollbackRef)
        : null,
    ],
  );
  const row = res.rows[0];
  return row ? mapAction(row) : null;
}

/**
 * Atomically claim execution: only rows in proposed/approved transition.
 * Returns null when the action was already executed (idempotent replay).
 */
export async function markExecuted(
  db: Queryable,
  tenantId: string,
  id: string,
  rollbackRef: unknown,
): Promise<ActionRecord | null> {
  const res = await db.query<ActionRow>(
    `UPDATE actions
     SET status = 'executed', executed_at = now(), rollback_ref = $3::jsonb
     WHERE tenant_id = $1 AND id = $2 AND status IN ('proposed', 'approved')
     RETURNING ${ACTION_COLUMNS}`,
    [tenantId, id, JSON.stringify(rollbackRef ?? {})],
  );
  const row = res.rows[0];
  return row ? mapAction(row) : null;
}
