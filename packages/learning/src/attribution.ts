import { getAction, type Queryable } from "@engine/db";

export type OutcomeResult =
  | "won"
  | "converted"
  | "booked"
  | "replied"
  | "no_reply"
  | "lost";

export interface Attribution {
  actionId: string;
  actionType: string;
  result: OutcomeResult;
  daysToOutcome: number | null;
  credit: number;
}

const BASE_CREDIT: Record<OutcomeResult, number> = {
  won: 1.0,
  converted: 0.8,
  booked: 0.7,
  replied: 0.4,
  no_reply: 0,
  lost: 0.1,
};

/** Pure credit function: faster outcomes get slightly more credit. */
export function computeCredit(
  result: OutcomeResult,
  daysToOutcome: number | null,
): number {
  const base = BASE_CREDIT[result];
  if (daysToOutcome === null) return base;
  const speedBonus = Math.max(0, 1 - daysToOutcome / 60) * 0.1;
  return Math.min(1, Math.round((base + speedBonus) * 10000) / 10000);
}

export async function recordOutcome(
  db: Queryable,
  tenantId: string,
  input: {
    actionId: string;
    result: OutcomeResult;
    signal?: unknown;
  },
): Promise<{ id: string }> {
  const res = await db.query<{ id: string }>(
    `INSERT INTO outcomes (tenant_id, action_id, result, signal)
     VALUES ($1, $2, $3, $4::jsonb)
     RETURNING id`,
    [
      tenantId,
      input.actionId,
      input.result,
      JSON.stringify(input.signal ?? {}),
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("recordOutcome: no row returned");
  return { id: row.id };
}

/** Attribute an outcome to its action and persist credit into the signal. */
export async function attributeOutcome(
  db: Queryable,
  tenantId: string,
  outcomeId: string,
): Promise<Attribution | null> {
  const res = await db.query<{
    action_id: string;
    result: OutcomeResult;
    signal: Record<string, unknown>;
    attributed_at: Date;
    created_at: Date;
    type: string;
  }>(
    `SELECT o.action_id, o.result, o.signal, o.attributed_at, o.created_at, a.type
     FROM outcomes o JOIN actions a ON a.id = o.action_id
     WHERE o.tenant_id = $1 AND o.id = $2`,
    [tenantId, outcomeId],
  );
  const row = res.rows[0];
  if (!row) return null;

  const daysToOutcome =
    row.result === "no_reply"
      ? null
      : Math.max(
          0,
          Math.round(
            (row.attributed_at.getTime() - row.created_at.getTime()) / 86_400_000,
          ),
        );
  const credit = computeCredit(row.result, daysToOutcome);

  await db.query(
    `UPDATE outcomes
     SET signal = signal || $3::jsonb
     WHERE tenant_id = $1 AND id = $2`,
    [
      tenantId,
      outcomeId,
      JSON.stringify({ credit, daysToOutcome }),
    ],
  );

  // Touch the action row so getAction stays the single read path for callers.
  await getAction(db, tenantId, row.action_id);

  return {
    actionId: row.action_id,
    actionType: row.type,
    result: row.result,
    daysToOutcome,
    credit,
  };
}
