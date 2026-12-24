import type { Queryable } from "../client.js";

export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface HealthFactor {
  key: string;
  label: string;
  penalty: number;
  detail: string;
}

export interface DealHealthSnapshotRecord {
  id: string;
  tenantId: string;
  dealId: string;
  day: string;
  score: number;
  riskLevel: RiskLevel;
  factors: HealthFactor[];
  winProbability: number | null;
  createdAt: string;
  updatedAt: string;
}

interface SnapshotRow {
  id: string;
  tenant_id: string;
  deal_id: string;
  day: Date;
  score: string | number;
  risk_level: RiskLevel;
  factors: HealthFactor[];
  win_probability: string | number | null;
  created_at: Date;
  updated_at: Date;
}

function mapSnapshot(row: SnapshotRow): DealHealthSnapshotRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    dealId: row.deal_id,
    day: row.day.toISOString().slice(0, 10),
    score: Number(row.score),
    riskLevel: row.risk_level,
    factors: Array.isArray(row.factors) ? row.factors : [],
    winProbability:
      row.win_probability === null ? null : Number(row.win_probability),
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

const SNAPSHOT_COLUMNS =
  "id, tenant_id, deal_id, day, score, risk_level, factors, win_probability, created_at, updated_at";

/**
 * Persist today's health snapshot (idempotent per deal+day) and refresh the
 * deal's risk_signals for the day from the penalizing factors.
 */
export async function upsertDealHealthSnapshot(
  db: Queryable,
  input: {
    tenantId: string;
    dealId: string;
    day: string;
    score: number;
    riskLevel: RiskLevel;
    factors: HealthFactor[];
    winProbability?: number | null;
  },
): Promise<DealHealthSnapshotRecord> {
  const res = await db.query<SnapshotRow>(
    `INSERT INTO deal_health_snapshots
       (tenant_id, deal_id, day, score, risk_level, factors, win_probability)
     VALUES ($1, $2, $3::date, $4, $5, $6::jsonb, $7)
     ON CONFLICT (tenant_id, deal_id, day)
     DO UPDATE SET score = EXCLUDED.score, risk_level = EXCLUDED.risk_level,
                   factors = EXCLUDED.factors, win_probability = EXCLUDED.win_probability,
                   updated_at = now()
     RETURNING ${SNAPSHOT_COLUMNS}`,
    [
      input.tenantId,
      input.dealId,
      input.day,
      input.score,
      input.riskLevel,
      JSON.stringify(input.factors),
      input.winProbability ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("upsertDealHealthSnapshot: no row returned");

  await db.query(
    "DELETE FROM risk_signals WHERE tenant_id = $1 AND deal_id = $2 AND day = $3::date",
    [input.tenantId, input.dealId, input.day],
  );
  for (const factor of input.factors) {
    if (factor.penalty <= 0) continue;
    const severity: RiskLevel =
      factor.penalty >= 25 ? "critical" : factor.penalty >= 15 ? "high" : "medium";
    await db.query(
      `INSERT INTO risk_signals (tenant_id, deal_id, signal_type, severity, detail, day)
       VALUES ($1, $2, $3, $4, $5, $6::date)`,
      [
        input.tenantId,
        input.dealId,
        factor.key,
        severity,
        factor.detail,
        input.day,
      ],
    );
  }
  return mapSnapshot(row);
}

export async function getDealHealthSnapshot(
  db: Queryable,
  tenantId: string,
  dealId: string,
  day: string,
): Promise<DealHealthSnapshotRecord | null> {
  const res = await db.query<SnapshotRow>(
    `SELECT ${SNAPSHOT_COLUMNS} FROM deal_health_snapshots
     WHERE tenant_id = $1 AND deal_id = $2 AND day = $3::date`,
    [tenantId, dealId, day],
  );
  const row = res.rows[0];
  return row ? mapSnapshot(row) : null;
}

export async function listDealHealthSnapshots(
  db: Queryable,
  tenantId: string,
  day: string,
  limit = 100,
): Promise<DealHealthSnapshotRecord[]> {
  const res = await db.query<SnapshotRow>(
    `SELECT ${SNAPSHOT_COLUMNS} FROM deal_health_snapshots
     WHERE tenant_id = $1 AND day = $2::date
     ORDER BY score ASC
     LIMIT $3::int`,
    [tenantId, day, limit],
  );
  return res.rows.map(mapSnapshot);
}
