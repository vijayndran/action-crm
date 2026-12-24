import type { Queryable } from "../client.js";

export interface SegmentRecord {
  id: string;
  tenantId: string;
  name: string;
  entityType: string;
  conditions: unknown;
  createdBy: string | null;
  createdAt: string;
}

interface SegmentRow {
  id: string;
  tenant_id: string;
  name: string;
  entity_type: string;
  conditions: unknown;
  created_by: string | null;
  created_at: Date;
}

function mapSegment(row: SegmentRow): SegmentRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    entityType: row.entity_type,
    conditions: row.conditions,
    createdBy: row.created_by,
    createdAt: row.created_at.toISOString(),
  };
}

const SEGMENT_COLUMNS =
  "id, tenant_id, name, entity_type, conditions, created_by, created_at";

export async function createSegment(
  db: Queryable,
  input: {
    tenantId: string;
    name: string;
    entityType: string;
    conditions: unknown;
    createdBy?: string | null;
  },
): Promise<SegmentRecord> {
  const res = await db.query<SegmentRow>(
    `INSERT INTO segments (tenant_id, name, entity_type, conditions, created_by)
     VALUES ($1, $2, $3, $4::jsonb, $5)
     RETURNING ${SEGMENT_COLUMNS}`,
    [
      input.tenantId,
      input.name,
      input.entityType,
      JSON.stringify(input.conditions ?? []),
      input.createdBy ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createSegment: no row returned");
  return mapSegment(row);
}

export async function listSegments(
  db: Queryable,
  tenantId: string,
): Promise<SegmentRecord[]> {
  const res = await db.query<SegmentRow>(
    `SELECT ${SEGMENT_COLUMNS} FROM segments
     WHERE tenant_id = $1 ORDER BY created_at ASC`,
    [tenantId],
  );
  return res.rows.map(mapSegment);
}

export async function getSegment(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<SegmentRecord | null> {
  const res = await db.query<SegmentRow>(
    `SELECT ${SEGMENT_COLUMNS} FROM segments
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapSegment(row) : null;
}

export async function deleteSegment(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query("DELETE FROM segments WHERE tenant_id = $1 AND id = $2", [
    tenantId,
    id,
  ]);
  return (res.rowCount ?? 0) > 0;
}

export type CadenceStep = {
  delayDays: number;
  channel: "email" | "task" | "call";
  subject?: string;
  body?: string;
  actionType?: string;
};

export interface CadenceRecord {
  id: string;
  tenantId: string;
  name: string;
  entityType: string;
  steps: CadenceStep[];
  active: boolean;
  createdBy: string | null;
  createdAt: string;
}

interface CadenceRow {
  id: string;
  tenant_id: string;
  name: string;
  entity_type: string;
  steps: unknown;
  active: boolean;
  created_by: string | null;
  created_at: Date;
}

function mapSteps(value: unknown): CadenceStep[] {
  return Array.isArray(value) ? (value as CadenceStep[]) : [];
}

function mapCadence(row: CadenceRow): CadenceRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    entityType: row.entity_type,
    steps: mapSteps(row.steps),
    active: row.active,
    createdBy: row.created_by,
    createdAt: row.created_at.toISOString(),
  };
}

const CADENCE_COLUMNS =
  "id, tenant_id, name, entity_type, steps, active, created_by, created_at";

export async function createCadence(
  db: Queryable,
  input: {
    tenantId: string;
    name: string;
    entityType: string;
    steps: CadenceStep[];
    createdBy?: string | null;
  },
): Promise<CadenceRecord> {
  const res = await db.query<CadenceRow>(
    `INSERT INTO cadences (tenant_id, name, entity_type, steps, created_by)
     VALUES ($1, $2, $3, $4::jsonb, $5)
     RETURNING ${CADENCE_COLUMNS}`,
    [
      input.tenantId,
      input.name,
      input.entityType,
      JSON.stringify(input.steps ?? []),
      input.createdBy ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createCadence: no row returned");
  return mapCadence(row);
}

export async function listCadences(
  db: Queryable,
  tenantId: string,
): Promise<CadenceRecord[]> {
  const res = await db.query<CadenceRow>(
    `SELECT ${CADENCE_COLUMNS} FROM cadences
     WHERE tenant_id = $1 ORDER BY created_at ASC`,
    [tenantId],
  );
  return res.rows.map(mapCadence);
}

export async function getCadence(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<CadenceRecord | null> {
  const res = await db.query<CadenceRow>(
    `SELECT ${CADENCE_COLUMNS} FROM cadences
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapCadence(row) : null;
}

export async function deleteCadence(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query("DELETE FROM cadences WHERE tenant_id = $1 AND id = $2", [
    tenantId,
    id,
  ]);
  return (res.rowCount ?? 0) > 0;
}

export interface CadenceEnrollmentRecord {
  id: string;
  tenantId: string;
  cadenceId: string;
  entityId: string;
  currentStep: number;
  nextDueAt: string;
  status: string;
  enrolledBy: string | null;
  createdAt: string;
}

interface CadenceEnrollmentRow {
  id: string;
  tenant_id: string;
  cadence_id: string;
  entity_id: string;
  current_step: number;
  next_due_at: Date | string;
  status: string;
  enrolled_by: string | null;
  created_at: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapEnrollment(row: CadenceEnrollmentRow): CadenceEnrollmentRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    cadenceId: row.cadence_id,
    entityId: row.entity_id,
    currentStep: row.current_step,
    nextDueAt: toIso(row.next_due_at),
    status: row.status,
    enrolledBy: row.enrolled_by,
    createdAt: toIso(row.created_at),
  };
}

const ENROLLMENT_COLUMNS =
  "id, tenant_id, cadence_id, entity_id, current_step, next_due_at, status, enrolled_by, created_at";

/** Idempotent enrollment: re-enrolling the same entity returns the existing row. */
export async function enrollInCadence(
  db: Queryable,
  input: {
    tenantId: string;
    cadenceId: string;
    entityId: string;
    enrolledBy?: string | null;
    firstStepDelayDays: number;
  },
): Promise<{ enrollment: CadenceEnrollmentRecord; created: boolean }> {
  const inserted = await db.query<CadenceEnrollmentRow>(
    `INSERT INTO cadence_enrollments
       (tenant_id, cadence_id, entity_id, current_step, next_due_at, enrolled_by)
     VALUES ($1, $2, $3, 0, now() + make_interval(days => $4), $5)
     ON CONFLICT (tenant_id, cadence_id, entity_id) DO NOTHING
     RETURNING ${ENROLLMENT_COLUMNS}`,
    [
      input.tenantId,
      input.cadenceId,
      input.entityId,
      input.firstStepDelayDays,
      input.enrolledBy ?? null,
    ],
  );
  const row = inserted.rows[0];
  if (row) return { enrollment: mapEnrollment(row), created: true };
  const existing = await db.query<CadenceEnrollmentRow>(
    `SELECT ${ENROLLMENT_COLUMNS} FROM cadence_enrollments
     WHERE tenant_id = $1 AND cadence_id = $2 AND entity_id = $3`,
    [input.tenantId, input.cadenceId, input.entityId],
  );
  const existingRow = existing.rows[0];
  if (!existingRow) throw new Error("enrollInCadence: lost insert race");
  return { enrollment: mapEnrollment(existingRow), created: false };
}

export async function listDueEnrollments(
  db: Queryable,
  tenantId: string | null,
  nowIso: string,
  limit?: number,
): Promise<Array<CadenceEnrollmentRecord & { cadenceName: string; entityType: string; steps: CadenceStep[] }>> {
  const res = await db.query<
    CadenceEnrollmentRow & { cadence_name: string; entity_type: string; steps: unknown }
  >(
    `SELECT e.id, e.tenant_id, e.cadence_id, e.entity_id, e.current_step,
            e.next_due_at, e.status, e.enrolled_by, e.created_at,
            c.name AS cadence_name, c.entity_type, c.steps
     FROM cadence_enrollments e
     JOIN cadences c ON c.id = e.cadence_id AND c.tenant_id = e.tenant_id
     WHERE e.status = 'active' AND e.next_due_at <= $2::timestamptz
       AND ($1::uuid IS NULL OR e.tenant_id = $1)
     ORDER BY e.next_due_at ASC
     LIMIT $3`,
    [tenantId, nowIso, limit ?? 100],
  );
  return res.rows.map((row) => ({
    ...mapEnrollment(row),
    cadenceName: row.cadence_name,
    entityType: row.entity_type,
    steps: mapSteps(row.steps),
  }));
}

export async function advanceEnrollment(
  db: Queryable,
  input: {
    tenantId: string;
    id: string;
    currentStep: number;
    nextDueAt: string;
    status: string;
  },
): Promise<boolean> {
  const res = await db.query(
    `UPDATE cadence_enrollments
     SET current_step = $3, next_due_at = $4::timestamptz, status = $5
     WHERE tenant_id = $1 AND id = $2 AND status = 'active'`,
    [input.tenantId, input.id, input.currentStep, input.nextDueAt, input.status],
  );
  return (res.rowCount ?? 0) > 0;
}

export async function listCadenceEnrollments(
  db: Queryable,
  tenantId: string,
  cadenceId: string,
): Promise<CadenceEnrollmentRecord[]> {
  const res = await db.query<CadenceEnrollmentRow>(
    `SELECT ${ENROLLMENT_COLUMNS} FROM cadence_enrollments
     WHERE tenant_id = $1 AND cadence_id = $2 ORDER BY created_at ASC`,
    [tenantId, cadenceId],
  );
  return res.rows.map(mapEnrollment);
}
