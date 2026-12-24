import type { Queryable } from "../client.js";

export type AiScoreType = "lead_score" | "win_probability" | "next_best_action";

export interface AiScoreRecord {
  id: string;
  tenantId: string;
  entityType: string;
  entityId: string;
  scoreType: AiScoreType;
  score: number;
  factors: unknown;
  computedAt: string;
}

interface AiScoreRow {
  id: string;
  tenant_id: string;
  entity_type: string;
  entity_id: string;
  score_type: AiScoreType;
  score: string | number;
  factors: unknown;
  computed_at: Date;
}

function mapScore(row: AiScoreRow): AiScoreRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    entityType: row.entity_type,
    entityId: row.entity_id,
    scoreType: row.score_type,
    score: Number(row.score),
    factors: row.factors,
    computedAt: row.computed_at.toISOString(),
  };
}

const SCORE_COLUMNS =
  "id, tenant_id, entity_type, entity_id, score_type, score, factors, computed_at";

export async function createAiScore(
  db: Queryable,
  input: {
    tenantId: string;
    entityType: string;
    entityId: string;
    scoreType: AiScoreType;
    score: number;
    factors: unknown;
  },
): Promise<AiScoreRecord> {
  const res = await db.query<AiScoreRow>(
    `INSERT INTO ai_scores (tenant_id, entity_type, entity_id, score_type, score, factors)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)
     RETURNING ${SCORE_COLUMNS}`,
    [
      input.tenantId,
      input.entityType,
      input.entityId,
      input.scoreType,
      input.score,
      JSON.stringify(input.factors ?? {}),
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createAiScore: no row returned");
  return mapScore(row);
}

export async function listAiScores(
  db: Queryable,
  tenantId: string,
  options: { entityType?: string; entityId?: string; scoreType?: AiScoreType; limit?: number } = {},
): Promise<AiScoreRecord[]> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (options.entityType) {
    params.push(options.entityType);
    where += ` AND entity_type = $${params.length}`;
  }
  if (options.entityId) {
    params.push(options.entityId);
    where += ` AND entity_id = $${params.length}`;
  }
  if (options.scoreType) {
    params.push(options.scoreType);
    where += ` AND score_type = $${params.length}`;
  }
  params.push(options.limit ?? 50);
  const res = await db.query<AiScoreRow>(
    `SELECT ${SCORE_COLUMNS} FROM ai_scores
     WHERE ${where}
     ORDER BY computed_at DESC
     LIMIT $${params.length}::int`,
    params,
  );
  return res.rows.map(mapScore);
}

/** Latest score per (entity, type) for one entity. */
export async function latestAiScoresForEntity(
  db: Queryable,
  tenantId: string,
  entityType: string,
  entityId: string,
): Promise<AiScoreRecord[]> {
  const res = await db.query<AiScoreRow>(
    `SELECT DISTINCT ON (score_type) ${SCORE_COLUMNS} FROM ai_scores
     WHERE tenant_id = $1 AND entity_type = $2 AND entity_id = $3
     ORDER BY score_type, computed_at DESC`,
    [tenantId, entityType, entityId],
  );
  return res.rows.map(mapScore);
}
