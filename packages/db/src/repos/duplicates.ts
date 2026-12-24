import type { Queryable } from "../client.js";

export interface DismissDuplicatePairInput {
  tenantId: string;
  entityA: string;
  entityB: string;
  dismissedBy?: string | null;
}

export interface DismissedPair {
  entityA: string;
  entityB: string;
}

interface DismissedPairRow {
  entity_a: string;
  entity_b: string;
}

/** duplicate_dismissals requires entity_a < entity_b (CHECK + UNIQUE). */
function orderedPair(a: string, b: string): { entityA: string; entityB: string } {
  return a < b ? { entityA: a, entityB: b } : { entityA: b, entityB: a };
}

/**
 * Record that a pair is not a duplicate. Idempotent: re-dismissing the
 * same pair (in either order) inserts nothing.
 */
export async function dismissDuplicatePair(
  db: Queryable,
  input: DismissDuplicatePairInput,
): Promise<void> {
  const { entityA, entityB } = orderedPair(input.entityA, input.entityB);
  await db.query(
    `INSERT INTO duplicate_dismissals (tenant_id, entity_a, entity_b, dismissed_by)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (tenant_id, entity_a, entity_b) DO NOTHING`,
    [input.tenantId, entityA, entityB, input.dismissedBy ?? null],
  );
}

export async function listDismissedPairs(
  db: Queryable,
  tenantId: string,
): Promise<Array<{ entityA: string; entityB: string }>> {
  const res = await db.query<DismissedPairRow>(
    `SELECT entity_a, entity_b FROM duplicate_dismissals
     WHERE tenant_id = $1
     ORDER BY entity_a, entity_b`,
    [tenantId],
  );
  return res.rows.map((row) => ({ entityA: row.entity_a, entityB: row.entity_b }));
}

export async function isDuplicateDismissed(
  db: Queryable,
  tenantId: string,
  a: string,
  b: string,
): Promise<boolean> {
  const { entityA, entityB } = orderedPair(a, b);
  const res = await db.query<{ one: number }>(
    `SELECT 1 AS one FROM duplicate_dismissals
     WHERE tenant_id = $1 AND entity_a = $2 AND entity_b = $3
     LIMIT 1`,
    [tenantId, entityA, entityB],
  );
  return res.rows.length > 0;
}
