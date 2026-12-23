import type { Queryable } from "../client.js";

export interface AuditEntry {
  id: string;
  tenantId: string;
  actorId: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  details: unknown;
  seq: string;
  createdAt: string;
}

interface AuditRow {
  id: string;
  tenant_id: string;
  actor_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: unknown;
  seq: string;
  created_at: Date;
}

function mapAudit(row: AuditRow): AuditEntry {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    actorId: row.actor_id,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    details: row.details,
    seq: row.seq,
    createdAt: row.created_at.toISOString(),
  };
}

const AUDIT_COLUMNS =
  "id, tenant_id, actor_id, action, entity_type, entity_id, details, seq::text, created_at";

export async function listAudit(
  db: Queryable,
  tenantId: string,
  options?: { limit?: number; offset?: number },
): Promise<{ entries: AuditEntry[]; total: number }> {
  const limit = options?.limit ?? 50;
  const offset = options?.offset ?? 0;
  const res = await db.query<AuditRow>(
    `SELECT ${AUDIT_COLUMNS} FROM audit_log
     WHERE tenant_id = $1
     ORDER BY seq DESC
     LIMIT $2::int OFFSET $3::int`,
    [tenantId, limit, offset],
  );
  const countRes = await db.query<{ n: string }>(
    "SELECT count(*)::text AS n FROM audit_log WHERE tenant_id = $1",
    [tenantId],
  );
  return {
    entries: res.rows.map(mapAudit),
    total: Number(countRes.rows[0]?.n ?? 0),
  };
}
