import type { Queryable } from "@engine/db";
import type { LlmGateway } from "@engine/platform-core";

export interface IndexItem {
  sourceKey: string;
  entityId?: string;
  text: string;
}

export interface SimilarItem {
  sourceKey: string;
  entityId: string | null;
  distance: number;
}

function vectorLiteral(vec: number[]): string {
  return `[${vec.join(",")}]`;
}

/** Embed texts via the gateway and upsert into the pgvector index. */
export async function indexTexts(
  db: Queryable,
  gateway: LlmGateway,
  input: { tenantId: string; model?: string; items: IndexItem[] },
): Promise<number> {
  const model = input.model ?? "mock-embed";
  const res = await gateway.embed({
    tenantId: input.tenantId,
    fn: "embed.index",
    model,
    promptVersion: "v1",
    inputs: input.items.map((i) => i.text),
  });
  for (let i = 0; i < input.items.length; i++) {
    const item = input.items[i] as IndexItem;
    const vec = res.embeddings[i] as number[];
    await db.query(
      `INSERT INTO embeddings (tenant_id, entity_id, source_key, model, embedding)
       VALUES ($1, $2, $3, $4, $5::vector)
       ON CONFLICT (tenant_id, source_key)
       DO UPDATE SET embedding = EXCLUDED.embedding,
                     model = EXCLUDED.model,
                     entity_id = EXCLUDED.entity_id`,
      [input.tenantId, item.entityId ?? null, item.sourceKey, model, vectorLiteral(vec)],
    );
  }
  return input.items.length;
}

export async function searchByVector(
  db: Queryable,
  tenantId: string,
  vector: number[],
  k = 5,
): Promise<SimilarItem[]> {
  const res = await db.query<{
    source_key: string;
    entity_id: string | null;
    distance: number;
  }>(
    `SELECT source_key, entity_id, (embedding <=> $2::vector) AS distance
     FROM embeddings
     WHERE tenant_id = $1
     ORDER BY embedding <=> $2::vector ASC
     LIMIT $3::int`,
    [tenantId, vectorLiteral(vector), k],
  );
  return res.rows.map((r) => ({
    sourceKey: r.source_key,
    entityId: r.entity_id,
    distance: Number(r.distance),
  }));
}

/** Embed a query text and return nearest indexed items (cosine distance). */
export async function searchSimilar(
  db: Queryable,
  gateway: LlmGateway,
  input: { tenantId: string; text: string; k?: number; model?: string },
): Promise<SimilarItem[]> {
  const res = await gateway.embed({
    tenantId: input.tenantId,
    fn: "embed.search",
    model: input.model ?? "mock-embed",
    promptVersion: "v1",
    inputs: [input.text],
  });
  const vec = res.embeddings[0] as number[];
  return searchByVector(db, input.tenantId, vec, input.k ?? 5);
}
