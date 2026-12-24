import type { EntityType } from "@engine/contracts";
import type { Queryable } from "../client.js";

export interface TrashRecord {
  id: string;
  tenantId: string;
  entityType: EntityType;
  name: string | null;
  deletedAt: string;
  createdAt: string;
  updatedAt: string;
}

interface TrashRow {
  id: string;
  tenant_id: string;
  entity_type: EntityType;
  name: string | null;
  deleted_at: Date;
  created_at: Date;
  updated_at: Date;
}

function mapTrash(row: TrashRow): TrashRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    entityType: row.entity_type,
    name: row.name,
    deletedAt: row.deleted_at.toISOString(),
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

const TRASH_COLUMNS =
  "id, tenant_id, entity_type, name, deleted_at, created_at, updated_at";

export async function softDeleteEntity(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query(
    `UPDATE entities SET deleted_at = now()
     WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NULL`,
    [tenantId, id],
  );
  return (res.rowCount ?? 0) > 0;
}

export async function restoreEntity(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query(
    `UPDATE entities SET deleted_at = NULL
     WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NOT NULL`,
    [tenantId, id],
  );
  return (res.rowCount ?? 0) > 0;
}

export async function listTrashedEntities(
  db: Queryable,
  tenantId: string,
  limit = 100,
): Promise<TrashRecord[]> {
  const res = await db.query<TrashRow>(
    `SELECT ${TRASH_COLUMNS} FROM entities
     WHERE tenant_id = $1 AND deleted_at IS NOT NULL
     ORDER BY deleted_at DESC
     LIMIT $2`,
    [tenantId, limit],
  );
  return res.rows.map(mapTrash);
}

export async function permanentDeleteEntity(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  await db.query(
    `UPDATE actions SET target_entity_id = NULL
     WHERE tenant_id = $1 AND target_entity_id = $2`,
    [tenantId, id],
  );
  const res = await db.query(
    `DELETE FROM entities
     WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NOT NULL`,
    [tenantId, id],
  );
  return (res.rowCount ?? 0) > 0;
}

export async function purgeTrashedOlderThan(
  db: Queryable,
  tenantId: string,
  days: number,
): Promise<number> {
  await db.query(
    `UPDATE actions SET target_entity_id = NULL
     WHERE tenant_id = $1 AND target_entity_id IN (
       SELECT id FROM entities
       WHERE tenant_id = $1 AND deleted_at IS NOT NULL
         AND deleted_at < now() - make_interval(days => $2)
     )`,
    [tenantId, days],
  );
  const res = await db.query(
    `DELETE FROM entities
     WHERE tenant_id = $1 AND deleted_at IS NOT NULL
       AND deleted_at < now() - make_interval(days => $2)`,
    [tenantId, days],
  );
  return res.rowCount ?? 0;
}
