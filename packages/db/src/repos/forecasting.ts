import type { Queryable } from "../client.js";

export type ForecastPeriodType = "month" | "quarter";

export interface QuotaTargetRecord {
  id: string;
  tenantId: string;
  userId: string;
  periodType: ForecastPeriodType;
  periodStart: string;
  quotaUsd: number;
  createdAt: string;
  updatedAt: string;
}

interface QuotaRow {
  id: string;
  tenant_id: string;
  user_id: string;
  period_type: ForecastPeriodType;
  period_start: Date;
  quota_usd: string | number;
  created_at: Date;
  updated_at: Date;
}

function mapQuota(row: QuotaRow): QuotaTargetRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    userId: row.user_id,
    periodType: row.period_type,
    periodStart: row.period_start.toISOString().slice(0, 10),
    quotaUsd: Number(row.quota_usd),
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

const QUOTA_COLUMNS =
  "id, tenant_id, user_id, period_type, period_start, quota_usd, created_at, updated_at";

export async function upsertQuotaTarget(
  db: Queryable,
  input: {
    tenantId: string;
    userId: string;
    periodType: ForecastPeriodType;
    periodStart: string;
    quotaUsd: number;
  },
): Promise<QuotaTargetRecord> {
  const res = await db.query<QuotaRow>(
    `INSERT INTO quota_targets (tenant_id, user_id, period_type, period_start, quota_usd)
     VALUES ($1, $2, $3, $4::date, $5)
     ON CONFLICT (tenant_id, user_id, period_type, period_start)
     DO UPDATE SET quota_usd = EXCLUDED.quota_usd, updated_at = now()
     RETURNING ${QUOTA_COLUMNS}`,
    [
      input.tenantId,
      input.userId,
      input.periodType,
      input.periodStart,
      input.quotaUsd,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("upsertQuotaTarget: no row returned");
  return mapQuota(row);
}

export async function listQuotaTargets(
  db: Queryable,
  tenantId: string,
  periodType: ForecastPeriodType,
  periodStart: string,
): Promise<QuotaTargetRecord[]> {
  const res = await db.query<QuotaRow>(
    `SELECT ${QUOTA_COLUMNS} FROM quota_targets
     WHERE tenant_id = $1 AND period_type = $2 AND period_start = $3::date
     ORDER BY user_id`,
    [tenantId, periodType, periodStart],
  );
  return res.rows.map(mapQuota);
}

export interface ForecastSnapshotRecord {
  id: string;
  tenantId: string;
  periodType: ForecastPeriodType;
  periodStart: string;
  totalWeightedUsd: number;
  totalPipelineUsd: number;
  breakdown: unknown;
  createdBy: string | null;
  createdAt: string;
}

interface SnapshotRow {
  id: string;
  tenant_id: string;
  period_type: ForecastPeriodType;
  period_start: Date;
  total_weighted_usd: string | number;
  total_pipeline_usd: string | number;
  breakdown: unknown;
  created_by: string | null;
  created_at: Date;
}

function mapSnapshot(row: SnapshotRow): ForecastSnapshotRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    periodType: row.period_type,
    periodStart: row.period_start.toISOString().slice(0, 10),
    totalWeightedUsd: Number(row.total_weighted_usd),
    totalPipelineUsd: Number(row.total_pipeline_usd),
    breakdown: row.breakdown,
    createdBy: row.created_by,
    createdAt: row.created_at.toISOString(),
  };
}

const SNAPSHOT_COLUMNS =
  "id, tenant_id, period_type, period_start, total_weighted_usd, total_pipeline_usd, breakdown, created_by, created_at";

export async function createForecastSnapshot(
  db: Queryable,
  input: {
    tenantId: string;
    periodType: ForecastPeriodType;
    periodStart: string;
    totalWeightedUsd: number;
    totalPipelineUsd: number;
    breakdown: unknown;
    createdBy?: string | null;
  },
): Promise<ForecastSnapshotRecord> {
  const res = await db.query<SnapshotRow>(
    `INSERT INTO forecast_snapshots
       (tenant_id, period_type, period_start, total_weighted_usd, total_pipeline_usd, breakdown, created_by)
     VALUES ($1, $2, $3::date, $4, $5, $6::jsonb, $7)
     RETURNING ${SNAPSHOT_COLUMNS}`,
    [
      input.tenantId,
      input.periodType,
      input.periodStart,
      input.totalWeightedUsd,
      input.totalPipelineUsd,
      JSON.stringify(input.breakdown ?? {}),
      input.createdBy ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createForecastSnapshot: no row returned");
  return mapSnapshot(row);
}

export async function listForecastSnapshots(
  db: Queryable,
  tenantId: string,
  options: { periodType?: ForecastPeriodType; periodStart?: string; limit?: number } = {},
): Promise<ForecastSnapshotRecord[]> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (options.periodType) {
    params.push(options.periodType);
    where += ` AND period_type = $${params.length}`;
  }
  if (options.periodStart) {
    params.push(options.periodStart);
    where += ` AND period_start = $${params.length}::date`;
  }
  params.push(options.limit ?? 50);
  const res = await db.query<SnapshotRow>(
    `SELECT ${SNAPSHOT_COLUMNS} FROM forecast_snapshots
     WHERE ${where}
     ORDER BY created_at DESC
     LIMIT $${params.length}`,
    params,
  );
  return res.rows.map(mapSnapshot);
}
