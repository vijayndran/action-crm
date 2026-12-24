import type { EntityType } from "@engine/contracts";
import type { Queryable } from "../client.js";

export interface CreateEntityInput {
  tenantId: string;
  entityType: EntityType;
  name?: string;
}

export interface EntityRecord {
  id: string;
  tenantId: string;
  entityType: EntityType;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

interface EntityRow {
  id: string;
  tenant_id: string;
  entity_type: EntityType;
  name: string | null;
  created_at: Date;
  updated_at: Date;
}

function mapEntity(row: EntityRow): EntityRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    entityType: row.entity_type,
    name: row.name,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

const ENTITY_COLUMNS = "id, tenant_id, entity_type, name, created_at, updated_at";

export async function createEntity(
  db: Queryable,
  input: CreateEntityInput,
): Promise<EntityRecord> {
  const res = await db.query<EntityRow>(
    `INSERT INTO entities (tenant_id, entity_type, name)
     VALUES ($1, $2, $3)
     RETURNING ${ENTITY_COLUMNS}`,
    [input.tenantId, input.entityType, input.name ?? null],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createEntity: no row returned");
  return mapEntity(row);
}

export async function getEntity(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<EntityRecord | null> {
  const res = await db.query<EntityRow>(
    `SELECT ${ENTITY_COLUMNS} FROM entities WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NULL`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapEntity(row) : null;
}

/** Find the entity of `entityType` whose current field `field` equals `value` (jsonb equality). */
export async function findEntityIdByFieldValue(
  db: Queryable,
  tenantId: string,
  entityType: EntityType,
  field: string,
  value: unknown,
): Promise<string | null> {
  const res = await db.query<{ entity_id: string }>(
    `SELECT ef.entity_id
     FROM entity_fields ef
     JOIN entities e ON e.id = ef.entity_id
     WHERE ef.tenant_id = $1 AND e.entity_type = $2 AND ef.field = $3 AND ef.value = $4::jsonb AND e.deleted_at IS NULL
       AND NOT EXISTS (
         SELECT 1 FROM entity_fields newer
         WHERE newer.tenant_id = ef.tenant_id
           AND newer.entity_id = ef.entity_id
           AND newer.field = ef.field
           AND newer.supersedes = ef.id
       )
     ORDER BY ef.observed_at DESC, ef.created_at DESC
     LIMIT 1`,
    [tenantId, entityType, field, JSON.stringify(value)],
  );
  return res.rows[0]?.entity_id ?? null;
}

export interface ListEntitiesOptions {
  limit?: number;
  offset?: number;
  search?: string;
  order?: "asc" | "desc";
}

export async function listEntities(
  db: Queryable,
  tenantId: string,
  entityType?: EntityType,
  options: ListEntitiesOptions = {},
): Promise<EntityRecord[]> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1 AND deleted_at IS NULL";
  if (entityType) {
    params.push(entityType);
    where += ` AND entity_type = $${params.length}`;
  }
  if (options.search) {
    params.push(`%${options.search}%`);
    where += ` AND name ILIKE $${params.length}`;
  }
  const dir = options.order === "desc" ? "DESC" : "ASC";
  let limitClause = "";
  if (options.limit !== undefined) {
    params.push(options.limit);
    limitClause += ` LIMIT $${params.length}`;
    params.push(options.offset ?? 0);
    limitClause += ` OFFSET $${params.length}`;
  }
  const res = await db.query<EntityRow>(
    `SELECT ${ENTITY_COLUMNS} FROM entities
     WHERE ${where}
     ORDER BY created_at ${dir}${limitClause}`,
    params,
  );
  return res.rows.map(mapEntity);
}

export async function countEntities(
  db: Queryable,
  tenantId: string,
  entityType?: EntityType,
  search?: string,
): Promise<number> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (entityType) {
    params.push(entityType);
    where += ` AND entity_type = $${params.length}`;
  }
  if (search) {
    params.push(`%${search}%`);
    where += ` AND name ILIKE $${params.length}`;
  }
  const res = await db.query<{ n: string }>(
    `SELECT count(*)::text AS n FROM entities WHERE ${where}`,
    params,
  );
  return Number(res.rows[0]?.n ?? 0);
}
