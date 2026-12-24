import type { Queryable } from "../client.js";

export interface AiModelRecord {
  id: string;
  tenantId: string;
  entityType: "deal" | "lead";
  featureNames: string[];
  weights: unknown;
  metrics: unknown;
  trainedBy: string | null;
  trainedAt: string;
}

interface AiModelRow {
  id: string;
  tenant_id: string;
  entity_type: "deal" | "lead";
  feature_names: string[];
  weights: unknown;
  metrics: unknown;
  trained_by: string | null;
  trained_at: Date;
}

function mapModel(row: AiModelRow): AiModelRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    entityType: row.entity_type,
    featureNames: row.feature_names ?? [],
    weights: row.weights,
    metrics: row.metrics,
    trainedBy: row.trained_by,
    trainedAt: row.trained_at.toISOString(),
  };
}

const MODEL_COLUMNS =
  "id, tenant_id, entity_type, feature_names, weights, metrics, trained_by, trained_at";

export async function createAiModel(
  db: Queryable,
  input: {
    tenantId: string;
    entityType: "deal" | "lead";
    featureNames: string[];
    weights: unknown;
    metrics: unknown;
    trainedBy?: string | null;
  },
): Promise<AiModelRecord> {
  const res = await db.query<AiModelRow>(
    `INSERT INTO ai_models (tenant_id, entity_type, feature_names, weights, metrics, trained_by)
     VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6)
     RETURNING ${MODEL_COLUMNS}`,
    [
      input.tenantId,
      input.entityType,
      input.featureNames,
      JSON.stringify(input.weights ?? {}),
      JSON.stringify(input.metrics ?? {}),
      input.trainedBy ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createAiModel: no row returned");
  return mapModel(row);
}

export async function getLatestAiModel(
  db: Queryable,
  tenantId: string,
  entityType: "deal" | "lead",
): Promise<AiModelRecord | null> {
  const res = await db.query<AiModelRow>(
    `SELECT ${MODEL_COLUMNS} FROM ai_models
     WHERE tenant_id = $1 AND entity_type = $2
     ORDER BY trained_at DESC
     LIMIT 1`,
    [tenantId, entityType],
  );
  const row = res.rows[0];
  return row ? mapModel(row) : null;
}

export async function listAiModels(
  db: Queryable,
  tenantId: string,
  entityType?: "deal" | "lead",
): Promise<AiModelRecord[]> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (entityType) {
    params.push(entityType);
    where += ` AND entity_type = $${params.length}`;
  }
  const res = await db.query<AiModelRow>(
    `SELECT ${MODEL_COLUMNS} FROM ai_models
     WHERE ${where}
     ORDER BY trained_at DESC`,
    params,
  );
  return res.rows.map(mapModel);
}
