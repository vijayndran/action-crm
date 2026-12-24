import type { Queryable } from "../client.js";

export type PortalProfileChangeStatus = "pending" | "applied" | "rejected";

export interface PortalProfileChangeRecord {
  id: string;
  tenantId: string;
  personId: string;
  requesterEmail: string;
  field: string;
  currentValue: string | null;
  requestedValue: string;
  status: PortalProfileChangeStatus;
  decidedBy: string | null;
  decidedAt: string | null;
  createdAt: string;
}

interface ChangeRow {
  id: string;
  tenant_id: string;
  person_id: string;
  requester_email: string;
  field: string;
  current_value: string | null;
  requested_value: string;
  status: PortalProfileChangeStatus;
  decided_by: string | null;
  decided_at: Date | null;
  created_at: Date;
}

function mapChange(row: ChangeRow): PortalProfileChangeRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    personId: row.person_id,
    requesterEmail: row.requester_email,
    field: row.field,
    currentValue: row.current_value,
    requestedValue: row.requested_value,
    status: row.status,
    decidedBy: row.decided_by,
    decidedAt: row.decided_at ? row.decided_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
  };
}

const CHANGE_COLUMNS =
  "id, tenant_id, person_id, requester_email, field, current_value, requested_value, status, decided_by, decided_at, created_at";

export async function createProfileChange(
  db: Queryable,
  input: {
    tenantId: string;
    personId: string;
    requesterEmail: string;
    field: string;
    currentValue: string | null;
    requestedValue: string;
  },
): Promise<PortalProfileChangeRecord> {
  const res = await db.query<ChangeRow>(
    `INSERT INTO portal_profile_changes
       (tenant_id, person_id, requester_email, field, current_value, requested_value)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${CHANGE_COLUMNS}`,
    [
      input.tenantId,
      input.personId,
      input.requesterEmail,
      input.field,
      input.currentValue,
      input.requestedValue,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createProfileChange: no row returned");
  return mapChange(row);
}

export async function listProfileChanges(
  db: Queryable,
  tenantId: string,
  status?: PortalProfileChangeStatus,
  limit = 100,
): Promise<PortalProfileChangeRecord[]> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (status) {
    params.push(status);
    where += ` AND status = $${params.length}`;
  }
  params.push(limit);
  const res = await db.query<ChangeRow>(
    `SELECT ${CHANGE_COLUMNS} FROM portal_profile_changes
     WHERE ${where} ORDER BY created_at DESC LIMIT $${params.length}::int`,
    params,
  );
  return res.rows.map(mapChange);
}

export async function getProfileChange(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<PortalProfileChangeRecord | null> {
  const res = await db.query<ChangeRow>(
    `SELECT ${CHANGE_COLUMNS} FROM portal_profile_changes
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapChange(row) : null;
}

/** Decide a pending change. Returns null when missing/already decided. */
export async function decideProfileChange(
  db: Queryable,
  tenantId: string,
  id: string,
  decision: { status: "applied" | "rejected"; decidedBy?: string | null },
): Promise<PortalProfileChangeRecord | null> {
  const res = await db.query<ChangeRow>(
    `UPDATE portal_profile_changes
     SET status = $3, decided_by = $4, decided_at = now()
     WHERE tenant_id = $1 AND id = $2 AND status = 'pending'
     RETURNING ${CHANGE_COLUMNS}`,
    [tenantId, id, decision.status, decision.decidedBy ?? null],
  );
  const row = res.rows[0];
  return row ? mapChange(row) : null;
}
