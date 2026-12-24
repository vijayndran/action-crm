import type { Queryable } from "../client.js";

export type QueueType = "support" | "sales" | "billing";
export type AssignmentType = "user" | "queue" | "round_robin" | "least_busy" | "skill";
export type ConditionOp = "equals" | "contains" | "gte" | "lte";

export interface CaseQueueRecord {
  id: string;
  tenantId: string;
  name: string;
  type: QueueType;
  isDefault: boolean;
  firstResponseHours: number;
  resolutionHours: number;
  createdAt: string;
}

interface QueueRow {
  id: string;
  tenant_id: string;
  name: string;
  type: QueueType;
  is_default: boolean;
  first_response_hours: number;
  resolution_hours: number;
  created_at: Date;
}

function mapQueue(row: QueueRow): CaseQueueRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    type: row.type,
    isDefault: row.is_default,
    firstResponseHours: row.first_response_hours,
    resolutionHours: row.resolution_hours,
    createdAt: row.created_at.toISOString(),
  };
}

const QUEUE_COLUMNS =
  "id, tenant_id, name, type, is_default, first_response_hours, resolution_hours, created_at";

export async function createCaseQueue(
  db: Queryable,
  input: {
    tenantId: string;
    name: string;
    type?: QueueType;
    isDefault?: boolean;
    firstResponseHours?: number;
    resolutionHours?: number;
  },
): Promise<CaseQueueRecord> {
  const res = await db.query<QueueRow>(
    `INSERT INTO case_queues
       (tenant_id, name, type, is_default, first_response_hours, resolution_hours)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${QUEUE_COLUMNS}`,
    [
      input.tenantId,
      input.name,
      input.type ?? "support",
      input.isDefault ?? false,
      input.firstResponseHours ?? 4,
      input.resolutionHours ?? 24,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createCaseQueue: no row returned");
  return mapQueue(row);
}

export async function listCaseQueues(
  db: Queryable,
  tenantId: string,
): Promise<CaseQueueRecord[]> {
  const res = await db.query<QueueRow>(
    `SELECT ${QUEUE_COLUMNS} FROM case_queues
     WHERE tenant_id = $1 ORDER BY is_default DESC, created_at ASC`,
    [tenantId],
  );
  return res.rows.map(mapQueue);
}

export async function getCaseQueue(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<CaseQueueRecord | null> {
  const res = await db.query<QueueRow>(
    `SELECT ${QUEUE_COLUMNS} FROM case_queues WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapQueue(row) : null;
}

export interface AssignmentRuleRecord {
  id: string;
  tenantId: string;
  queueId: string;
  name: string | null;
  conditionField: string;
  conditionOp: ConditionOp;
  conditionValue: string;
  assigneeType: AssignmentType;
  assigneeUserId: string | null;
  roundRobinUserIds: string[];
  roundRobinCursor: number;
  priority: number;
  createdAt: string;
}

interface RuleRow {
  id: string;
  tenant_id: string;
  queue_id: string;
  name: string | null;
  condition_field: string;
  condition_op: ConditionOp;
  condition_value: string;
  assignee_type: AssignmentType;
  assignee_user_id: string | null;
  round_robin_user_ids: string[];
  round_robin_cursor: number;
  priority: number;
  created_at: Date;
}

function mapRule(row: RuleRow): AssignmentRuleRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    queueId: row.queue_id,
    name: row.name,
    conditionField: row.condition_field,
    conditionOp: row.condition_op,
    conditionValue: row.condition_value,
    assigneeType: row.assignee_type,
    assigneeUserId: row.assignee_user_id,
    roundRobinUserIds: row.round_robin_user_ids ?? [],
    roundRobinCursor: row.round_robin_cursor,
    priority: row.priority,
    createdAt: row.created_at.toISOString(),
  };
}

const RULE_COLUMNS =
  "id, tenant_id, queue_id, name, condition_field, condition_op, condition_value, assignee_type, assignee_user_id, round_robin_user_ids, round_robin_cursor, priority, created_at";

export async function createAssignmentRule(
  db: Queryable,
  input: {
    tenantId: string;
    queueId: string;
    name?: string | null;
    conditionField: string;
    conditionOp: ConditionOp;
    conditionValue: string;
    assigneeType: AssignmentType;
    assigneeUserId?: string | null;
    roundRobinUserIds?: string[];
    priority?: number;
  },
): Promise<AssignmentRuleRecord> {
  const res = await db.query<RuleRow>(
    `INSERT INTO assignment_rules
       (tenant_id, queue_id, name, condition_field, condition_op, condition_value, assignee_type, assignee_user_id, round_robin_user_ids, priority)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING ${RULE_COLUMNS}`,
    [
      input.tenantId,
      input.queueId,
      input.name ?? null,
      input.conditionField,
      input.conditionOp,
      input.conditionValue,
      input.assigneeType,
      input.assigneeUserId ?? null,
      input.roundRobinUserIds ?? [],
      input.priority ?? 100,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createAssignmentRule: no row returned");
  return mapRule(row);
}

/** Rules in evaluation order: priority asc, then oldest first. */
export async function listAssignmentRules(
  db: Queryable,
  tenantId: string,
): Promise<AssignmentRuleRecord[]> {
  const res = await db.query<RuleRow>(
    `SELECT ${RULE_COLUMNS} FROM assignment_rules
     WHERE tenant_id = $1
     ORDER BY priority ASC, created_at ASC`,
    [tenantId],
  );
  return res.rows.map(mapRule);
}

export async function advanceRoundRobinCursor(
  db: Queryable,
  tenantId: string,
  ruleId: string,
  nextCursor: number,
): Promise<void> {
  await db.query(
    "UPDATE assignment_rules SET round_robin_cursor = $3 WHERE tenant_id = $1 AND id = $2",
    [tenantId, ruleId, nextCursor],
  );
}

export interface SlaRecord {
  id: string;
  tenantId: string;
  caseId: string;
  queueId: string | null;
  firstResponseDue: string;
  resolutionDue: string;
  firstRespondedAt: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

interface SlaRow {
  id: string;
  tenant_id: string;
  case_id: string;
  queue_id: string | null;
  first_response_due: Date;
  resolution_due: Date;
  first_responded_at: Date | null;
  resolved_at: Date | null;
  created_at: Date;
}

function mapSla(row: SlaRow): SlaRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    caseId: row.case_id,
    queueId: row.queue_id,
    firstResponseDue: row.first_response_due.toISOString(),
    resolutionDue: row.resolution_due.toISOString(),
    firstRespondedAt: row.first_responded_at ? row.first_responded_at.toISOString() : null,
    resolvedAt: row.resolved_at ? row.resolved_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
  };
}

const SLA_COLUMNS =
  "id, tenant_id, case_id, queue_id, first_response_due, resolution_due, first_responded_at, resolved_at, created_at";

export async function createSlaRecord(
  db: Queryable,
  input: {
    tenantId: string;
    caseId: string;
    queueId?: string | null;
    firstResponseDue: Date;
    resolutionDue: Date;
  },
): Promise<SlaRecord> {
  const res = await db.query<SlaRow>(
    `INSERT INTO sla_records (tenant_id, case_id, queue_id, first_response_due, resolution_due)
     VALUES ($1, $2, $3, $4::timestamptz, $5::timestamptz)
     ON CONFLICT (case_id) DO NOTHING
     RETURNING ${SLA_COLUMNS}`,
    [
      input.tenantId,
      input.caseId,
      input.queueId ?? null,
      input.firstResponseDue.toISOString(),
      input.resolutionDue.toISOString(),
    ],
  );
  const row = res.rows[0];
  if (!row) {
    const existing = await getSlaRecord(db, input.tenantId, input.caseId);
    if (!existing) throw new Error("createSlaRecord: lost insert race");
    return existing;
  }
  return mapSla(row);
}

export async function getSlaRecord(
  db: Queryable,
  tenantId: string,
  caseId: string,
): Promise<SlaRecord | null> {
  const res = await db.query<SlaRow>(
    `SELECT ${SLA_COLUMNS} FROM sla_records WHERE tenant_id = $1 AND case_id = $2`,
    [tenantId, caseId],
  );
  const row = res.rows[0];
  return row ? mapSla(row) : null;
}

export async function listSlaRecords(
  db: Queryable,
  tenantId: string,
  limit = 100,
): Promise<SlaRecord[]> {
  const res = await db.query<SlaRow>(
    `SELECT ${SLA_COLUMNS} FROM sla_records
     WHERE tenant_id = $1 ORDER BY resolution_due ASC LIMIT $2::int`,
    [tenantId, limit],
  );
  return res.rows.map(mapSla);
}

export async function markSlaFirstResponse(
  db: Queryable,
  tenantId: string,
  caseId: string,
  at: Date,
): Promise<void> {
  await db.query(
    `UPDATE sla_records SET first_responded_at = COALESCE(first_responded_at, $3::timestamptz)
     WHERE tenant_id = $1 AND case_id = $2`,
    [tenantId, caseId, at.toISOString()],
  );
}

export async function markSlaResolved(
  db: Queryable,
  tenantId: string,
  caseId: string,
  at: Date,
): Promise<void> {
  await db.query(
    `UPDATE sla_records SET resolved_at = COALESCE(resolved_at, $3::timestamptz)
     WHERE tenant_id = $1 AND case_id = $2`,
    [tenantId, caseId, at.toISOString()],
  );
}
