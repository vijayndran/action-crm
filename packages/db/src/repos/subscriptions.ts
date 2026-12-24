import type { Queryable } from "../client.js";

export type SubscriptionStatus = "trialing" | "active" | "cancelled" | "past_due";
export type BillingCycle = "monthly" | "annual";

export interface SubscriptionRecord {
  id: string;
  tenantId: string;
  accountId: string;
  contractId: string | null;
  planName: string;
  status: SubscriptionStatus;
  mrrUsd: number;
  arrUsd: number;
  billingCycle: BillingCycle;
  startDate: string | null;
  endDate: string | null;
  renewalDate: string | null;
  createdAt: string;
  updatedAt: string;
}

interface SubscriptionRow {
  id: string;
  tenant_id: string;
  account_id: string;
  contract_id: string | null;
  plan_name: string;
  status: SubscriptionStatus;
  mrr_usd: string | number;
  arr_usd: string | number;
  billing_cycle: BillingCycle;
  start_date: Date | null;
  end_date: Date | null;
  renewal_date: Date | null;
  created_at: Date;
  updated_at: Date;
}

function dateOrNull(d: Date | null): string | null {
  return d ? d.toISOString().slice(0, 10) : null;
}

function mapSubscription(row: SubscriptionRow): SubscriptionRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    accountId: row.account_id,
    contractId: row.contract_id,
    planName: row.plan_name,
    status: row.status,
    mrrUsd: Number(row.mrr_usd),
    arrUsd: Number(row.arr_usd),
    billingCycle: row.billing_cycle,
    startDate: dateOrNull(row.start_date),
    endDate: dateOrNull(row.end_date),
    renewalDate: dateOrNull(row.renewal_date),
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

const SUBSCRIPTION_COLUMNS =
  "id, tenant_id, account_id, contract_id, plan_name, status, mrr_usd, arr_usd, billing_cycle, start_date, end_date, renewal_date, created_at, updated_at";

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

export async function createSubscription(
  db: Queryable,
  input: {
    tenantId: string;
    accountId: string;
    contractId?: string | null;
    planName: string;
    status?: SubscriptionStatus;
    mrrUsd: number;
    billingCycle?: BillingCycle;
    startDate?: string | null;
    endDate?: string | null;
    renewalDate?: string | null;
  },
): Promise<SubscriptionRecord> {
  const res = await db.query<SubscriptionRow>(
    `INSERT INTO subscriptions
       (tenant_id, account_id, contract_id, plan_name, status, mrr_usd, arr_usd, billing_cycle, start_date, end_date, renewal_date)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::date, $10::date, $11::date)
     RETURNING ${SUBSCRIPTION_COLUMNS}`,
    [
      input.tenantId,
      input.accountId,
      input.contractId ?? null,
      input.planName,
      input.status ?? "trialing",
      input.mrrUsd,
      round2(input.mrrUsd * 12),
      input.billingCycle ?? "monthly",
      input.startDate ?? null,
      input.endDate ?? null,
      input.renewalDate ?? null,
    ],
  );
  const row = res.rows[0];
  if (!row) throw new Error("createSubscription: no row returned");
  return mapSubscription(row);
}

export async function listSubscriptions(
  db: Queryable,
  tenantId: string,
  options: { status?: SubscriptionStatus; accountId?: string; limit?: number } = {},
): Promise<SubscriptionRecord[]> {
  const params: unknown[] = [tenantId];
  let where = "tenant_id = $1";
  if (options.status) {
    params.push(options.status);
    where += ` AND status = $${params.length}`;
  }
  if (options.accountId) {
    params.push(options.accountId);
    where += ` AND account_id = $${params.length}`;
  }
  params.push(options.limit ?? 200);
  const res = await db.query<SubscriptionRow>(
    `SELECT ${SUBSCRIPTION_COLUMNS} FROM subscriptions
     WHERE ${where}
     ORDER BY renewal_date ASC NULLS LAST, created_at DESC
     LIMIT $${params.length}::int`,
    params,
  );
  return res.rows.map(mapSubscription);
}

export async function getSubscription(
  db: Queryable,
  tenantId: string,
  id: string,
): Promise<SubscriptionRecord | null> {
  const res = await db.query<SubscriptionRow>(
    `SELECT ${SUBSCRIPTION_COLUMNS} FROM subscriptions
     WHERE tenant_id = $1 AND id = $2`,
    [tenantId, id],
  );
  const row = res.rows[0];
  return row ? mapSubscription(row) : null;
}

export async function setSubscriptionStatus(
  db: Queryable,
  tenantId: string,
  id: string,
  status: SubscriptionStatus,
): Promise<SubscriptionRecord | null> {
  const res = await db.query<SubscriptionRow>(
    `UPDATE subscriptions SET status = $3, updated_at = now()
     WHERE tenant_id = $1 AND id = $2
     RETURNING ${SUBSCRIPTION_COLUMNS}`,
    [tenantId, id, status],
  );
  const row = res.rows[0];
  return row ? mapSubscription(row) : null;
}

export interface SubscriptionMrrSummary {
  mrrUsd: number;
  arrUsd: number;
  activeCount: number;
  trialingCount: number;
  pastDueCount: number;
  cancelledCount: number;
}

export async function summarizeSubscriptions(
  db: Queryable,
  tenantId: string,
): Promise<SubscriptionMrrSummary> {
  const res = await db.query<{
    status: SubscriptionStatus;
    count: string;
    mrr: string | null;
  }>(
    `SELECT status, count(*)::text AS count, sum(mrr_usd)::text AS mrr
     FROM subscriptions WHERE tenant_id = $1 GROUP BY status`,
    [tenantId],
  );
  const byStatus = new Map(res.rows.map((r) => [r.status, r]));
  const activeMrr = Number(byStatus.get("active")?.mrr ?? 0);
  return {
    mrrUsd: round2(activeMrr),
    arrUsd: round2(activeMrr * 12),
    activeCount: Number(byStatus.get("active")?.count ?? 0),
    trialingCount: Number(byStatus.get("trialing")?.count ?? 0),
    pastDueCount: Number(byStatus.get("past_due")?.count ?? 0),
    cancelledCount: Number(byStatus.get("cancelled")?.count ?? 0),
  };
}

export async function listUpcomingRenewals(
  db: Queryable,
  tenantId: string,
  withinDays: number,
  fromDate: string,
): Promise<SubscriptionRecord[]> {
  const res = await db.query<SubscriptionRow>(
    `SELECT ${SUBSCRIPTION_COLUMNS} FROM subscriptions
     WHERE tenant_id = $1
       AND status IN ('active', 'trialing')
       AND renewal_date IS NOT NULL
       AND renewal_date >= $2::date
       AND renewal_date <= ($2::date + $3::int)
     ORDER BY renewal_date ASC
     LIMIT 200`,
    [tenantId, fromDate, withinDays],
  );
  return res.rows.map(mapSubscription);
}
