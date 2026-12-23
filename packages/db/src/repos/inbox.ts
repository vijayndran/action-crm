import type { Queryable } from "../client.js";

export interface SuggestionRow {
  dealId: string;
  actionType: string;
  reason: string;
  score: number;
  stage: string;
  amountUsd: number | null;
  contactEmail: string | null;
  computedAt?: string | null;
}

interface SuggestionDbRow {
  deal_id: string;
  action_type: string;
  reason: string;
  score: string;
  stage: string;
  amount_usd: string | null;
  contact_email: string | null;
  computed_at: Date | string | null;
}

function mapSuggestion(row: SuggestionDbRow): SuggestionRow {
  return {
    dealId: row.deal_id,
    actionType: row.action_type,
    reason: row.reason,
    score: Number(row.score),
    stage: row.stage,
    amountUsd: row.amount_usd === null ? null : Number(row.amount_usd),
    contactEmail: row.contact_email,
    computedAt: row.computed_at
      ? new Date(row.computed_at).toISOString()
      : null,
  };
}

/** Replace all materialized suggestions for a tenant (single refresh pass). */
export async function replaceSuggestions(
  db: Queryable,
  tenantId: string,
  rows: SuggestionRow[],
): Promise<void> {
  await db.query("DELETE FROM inbox_suggestions WHERE tenant_id = $1", [
    tenantId,
  ]);
  await insertSuggestionRows(db, tenantId, rows);
}

/** Replace suggestions for a subset of deals (incremental refresh). */
export async function replaceSuggestionsForDeals(
  db: Queryable,
  tenantId: string,
  dealIds: string[],
  rows: SuggestionRow[],
): Promise<void> {
  if (dealIds.length) {
    await db.query(
      "DELETE FROM inbox_suggestions WHERE tenant_id = $1 AND deal_id = ANY($2::uuid[])",
      [tenantId, dealIds],
    );
  }
  await insertSuggestionRows(db, tenantId, rows);
}

async function insertSuggestionRows(
  db: Queryable,
  tenantId: string,
  rows: SuggestionRow[],
): Promise<void> {
  for (let i = 0; i < rows.length; i += 500) {
    const chunk = rows.slice(i, i + 500);
    if (!chunk.length) continue;
    const params: unknown[] = [];
    const tuples = chunk.map((r) => {
      params.push(
        tenantId,
        r.dealId,
        r.actionType,
        r.reason,
        r.score,
        r.stage,
        r.amountUsd,
        r.contactEmail,
      );
      const base = params.length - 8;
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8})`;
    });
    await db.query(
      `INSERT INTO inbox_suggestions
         (tenant_id, deal_id, action_type, reason, score, stage, amount_usd, contact_email)
       VALUES ${tuples.join(", ")}
       ON CONFLICT (tenant_id, deal_id, action_type) DO NOTHING`,
      params,
    );
  }
}

export async function listSuggestions(
  db: Queryable,
  tenantId: string,
  options?: { limit?: number; offset?: number; dealId?: string },
): Promise<{ items: SuggestionRow[]; total: number }> {
  const limit = options?.limit ?? 50;
  const offset = options?.offset ?? 0;
  const dealFilter = options?.dealId
    ? " AND deal_id = $4"
    : "";
  const params: unknown[] = [tenantId, limit, offset];
  if (options?.dealId) params.push(options.dealId);
  const res = await db.query<SuggestionDbRow>(
    `SELECT deal_id, action_type, reason, score, stage, amount_usd, contact_email, computed_at
     FROM inbox_suggestions
     WHERE tenant_id = $1${dealFilter}
     ORDER BY score DESC, deal_id ASC, action_type ASC
     LIMIT $2::int OFFSET $3::int`,
    params,
  );
  const countRes = await db.query<{ n: string }>(
    `SELECT count(*)::text AS n FROM inbox_suggestions
     WHERE tenant_id = $1${dealFilter}`,
    options?.dealId ? [tenantId, options.dealId] : [tenantId],
  );
  return {
    items: res.rows.map(mapSuggestion),
    total: Number(countRes.rows[0]?.n ?? 0),
  };
}

export async function latestSuggestionAt(
  db: Queryable,
  tenantId: string,
): Promise<Date | null> {
  const res = await db.query<{ max: Date | null }>(
    "SELECT max(computed_at) AS max FROM inbox_suggestions WHERE tenant_id = $1",
    [tenantId],
  );
  return res.rows[0]?.max ?? null;
}
