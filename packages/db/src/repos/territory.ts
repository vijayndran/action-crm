import type { Queryable } from "../client.js";

export type TerritoryType = "region" | "industry" | "size" | "custom";

export interface TerritoryRecord {
  id: string;
  tenantId: string;
  name: string;
  type: TerritoryType;
  criteria: unknown[];
  ownerId: string | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

interface TerritoryRow {
  id: string;
  tenant_id: string;
  name: string;
  type: TerritoryType;
  criteria: unknown[];
  owner_id: string | null;
  parent_id: string | null;
  created_at: Date;
  updated_at: Date;
}

function mapTerritory(row: TerritoryRow): TerritoryRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    type: row.type,
    criteria: Array.isArray(row.criteria) ? row.criteria : [],
    ownerId: row.owner_id,
    parentId: row.parent_id,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

const TERRITORY_COLUMNS =
  "id, tenant_id, name, type, criteria, owner_id, parent_id, created_at, updated_at";

export async function createTerritory(
  db: Queryable,
  input: {
    tenantId: string;
    name: string;
    type?: TerritoryType;
    criteria?: unknown[];
    ownerId?: string | null;
    parentId?: string | null;
  },
): Promise<TerritoryRecord> {
  const res = await db.query<TerritoryRow>(
    `INSERT INTO territories (tenant_id, name, type, criteria, owner_id, parent_id)
     VALUES ($1, $2, $3, $4::jsonb, $5, $6)
     RETURNING ${TERRITORY_COLUMNS}`,
    [
      input.tenantId,
      input.name,
      input.type ?? "region",
      JSON.stringify(input.criteria ?? []),
      input.ownerId ?? null,
      input.parentId ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createTerritory: no row returned");
  return mapTerritory(row);
}

export async function listTerritories(
  db: Queryable,
  tenantId: string,
): Promise<TerritoryRecord[]> {
  const res = await db.query<TerritoryRow>(
    `SELECT ${TERRITORY_COLUMNS} FROM territories
     WHERE tenant_id = $1 ORDER BY created_at ASC`,
    [tenantId],
  );
  return res.rows.map(mapTerritory);
}

export async function getTerritory(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<TerritoryRecord | null> {
  const res = await db.query<TerritoryRow>(
    `SELECT ${TERRITORY_COLUMNS} FROM territories
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapTerritory(row) : null;
}

export async function deleteTerritory(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<boolean> {
  const res = await db.query("DELETE FROM territories WHERE tenant_id = $1 AND id = $2", [
    tenantId,
    id,
  ]);
  return (res.rowCount ?? 0) > 0;
}

export async function addTerritoryRep(
  db: Queryable,
  input: { tenantId: string; territoryId: string; userId: string },
): Promise<void> {
  await db.query(
    `INSERT INTO territory_reps (tenant_id, territory_id, user_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (tenant_id, territory_id, user_id) DO NOTHING`,
    [input.tenantId, input.territoryId, input.userId],
  );
}

export async function removeTerritoryRep(
  db: Queryable,
  input: { tenantId: string; territoryId: string; userId: string },
): Promise<boolean> {
  const res = await db.query(
    `DELETE FROM territory_reps
     WHERE tenant_id = $1 AND territory_id = $2 AND user_id = $3`,
    [input.tenantId, input.territoryId, input.userId],
  );
  return (res.rowCount ?? 0) > 0;
}

export async function listTerritoryRepIds(
  db: Queryable,
  tenantId: string,
  territoryId: string,
): Promise<string[]> {
  const res = await db.query<{ user_id: string }>(
    `SELECT user_id FROM territory_reps
     WHERE tenant_id = $1 AND territory_id = $2 ORDER BY created_at ASC`,
    [tenantId, territoryId],
  );
  return res.rows.map((r) => r.user_id);
}

export interface TerritoryQuotaRecord {
  id: string;
  tenantId: string;
  territoryId: string;
  periodType: "month" | "quarter";
  periodStart: string;
  quotaUsd: number;
}

export async function upsertTerritoryQuota(
  db: Queryable,
  input: {
    tenantId: string; territoryId: string;
    periodType: "month" | "quarter"; periodStart: string; quotaUsd: number;
  },
): Promise<TerritoryQuotaRecord> {
  const res = await db.query<{
    id: string; tenant_id: string; territory_id: string;
    period_type: "month" | "quarter"; period_start: Date; quota_usd: string | number;
  }>(
    `INSERT INTO territory_quotas (tenant_id, territory_id, period_type, period_start, quota_usd)
     VALUES ($1, $2, $3, $4::date, $5)
     ON CONFLICT (tenant_id, territory_id, period_type, period_start)
     DO UPDATE SET quota_usd = EXCLUDED.quota_usd, updated_at = now()
     RETURNING id, tenant_id, territory_id, period_type, period_start, quota_usd`,
    [input.tenantId, input.territoryId, input.periodType, input.periodStart, input.quotaUsd],
  );
  const row = res.rows[0];
  if (!row) throw new Error("upsertTerritoryQuota: no row returned");
  return {
    id: row.id,
    tenantId: row.tenant_id,
    territoryId: row.territory_id,
    periodType: row.period_type,
    periodStart: row.period_start.toISOString().slice(0, 10),
    quotaUsd: Number(row.quota_usd),
  };
}

export async function getTerritoryQuota(
  db: Queryable,
  tenantId: string,
  territoryId: string,
  periodType: "month" | "quarter",
  periodStart: string,
): Promise<TerritoryQuotaRecord | null> {
  const res = await db.query<{
    id: string; tenant_id: string; territory_id: string;
    period_type: "month" | "quarter"; period_start: Date; quota_usd: string | number;
  }>(
    `SELECT id, tenant_id, territory_id, period_type, period_start, quota_usd
     FROM territory_quotas
     WHERE tenant_id = $1 AND territory_id = $2 AND period_type = $3 AND period_start = $4::date`,
    [tenantId, territoryId, periodType, periodStart],
  );
  const row = res.rows[0];
  if (!row) return null;
  return {
    id: row.id,
    tenantId: row.tenant_id,
    territoryId: row.territory_id,
    periodType: row.period_type,
    periodStart: row.period_start.toISOString().slice(0, 10),
    quotaUsd: Number(row.quota_usd),
  };
}

/** Territory id plus all descendant ids (recursive hierarchy). */
export async function territorySubtreeIds(
  db: Queryable,
  tenantId: string,
  rootId: string,
): Promise<string[]> {
  const res = await db.query<{ id: string }>(
    `WITH RECURSIVE sub AS (
       SELECT id FROM territories WHERE tenant_id = $1 AND id = $2
       UNION ALL
       SELECT t.id FROM territories t JOIN sub s ON t.parent_id = s.id
       WHERE t.tenant_id = $1
     )
     SELECT id FROM sub`,
    [tenantId, rootId],
  );
  return res.rows.map((r) => r.id);
}

export async function listTerritoryIdsForUser(
  db: Queryable,
  tenantId: string,
  userId: string,
): Promise<string[]> {
  const res = await db.query<{ territory_id: string }>(
    `SELECT territory_id FROM territory_reps
     WHERE tenant_id = $1 AND user_id = $2`,
    [tenantId, userId],
  );
  return res.rows.map((r) => r.territory_id);
}
