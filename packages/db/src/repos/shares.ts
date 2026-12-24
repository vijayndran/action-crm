import type { Queryable } from "../client.js";

export interface RecordShareRecord {
  id: string;
  tenantId: string;
  entityId: string;
  granteeUserId: string;
  granteeEmail: string | null;
  grantedBy: string | null;
  createdAt: string;
}

interface ShareRow {
  id: string;
  tenant_id: string;
  entity_id: string;
  grantee_user_id: string;
  grantee_email: string | null;
  granted_by: string | null;
  created_at: Date;
}

const SHARE_COLUMNS =
  "s.id, s.tenant_id, s.entity_id, s.grantee_user_id, u.email AS grantee_email, s.granted_by, s.created_at";

function mapShare(row: ShareRow): RecordShareRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    entityId: row.entity_id,
    granteeUserId: row.grantee_user_id,
    granteeEmail: row.grantee_email,
    grantedBy: row.granted_by,
    createdAt: row.created_at.toISOString(),
  };
}

export async function createRecordShare(
  db: Queryable,
  input: { tenantId: string; entityId: string; granteeUserId: string; grantedBy?: string | null },
): Promise<RecordShareRecord | null> {
  const res = await db.query<ShareRow>(
    `INSERT INTO record_shares (tenant_id, entity_id, grantee_user_id, granted_by)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (tenant_id, entity_id, grantee_user_id) DO NOTHING
     RETURNING id, tenant_id, entity_id, grantee_user_id, NULL AS grantee_email, granted_by, created_at`,
    [input.tenantId, input.entityId, input.granteeUserId, input.grantedBy ?? null],
  );
  const row = res.rows[0];
  return row ? mapShare(row) : null;
}

export async function listRecordShares(
  db: Queryable,
  tenantId: string,
  entityId: string,
): Promise<RecordShareRecord[]> {
  const res = await db.query<ShareRow>(
    `SELECT ${SHARE_COLUMNS} FROM record_shares s
     JOIN users u ON u.id = s.grantee_user_id
     WHERE s.tenant_id = $1 AND s.entity_id = $2
     ORDER BY s.created_at ASC`,
    [tenantId, entityId],
  );
  return res.rows.map(mapShare);
}

export async function deleteRecordShare(
  db: Queryable,
  tenantId: string,
  entityId: string,
  granteeUserId: string,
): Promise<boolean> {
  const res = await db.query(
    "DELETE FROM record_shares WHERE tenant_id = $1 AND entity_id = $2 AND grantee_user_id = $3",
    [tenantId, entityId, granteeUserId],
  );
  return (res.rowCount ?? 0) > 0;
}

export async function listSharesForUser(
  db: Queryable,
  tenantId: string,
  userId: string,
): Promise<RecordShareRecord[]> {
  const res = await db.query<ShareRow>(
    `SELECT ${SHARE_COLUMNS} FROM record_shares s
     JOIN users u ON u.id = s.grantee_user_id
     WHERE s.tenant_id = $1 AND s.grantee_user_id = $2
     ORDER BY s.created_at DESC LIMIT 100`,
    [tenantId, userId],
  );
  return res.rows.map(mapShare);
}
