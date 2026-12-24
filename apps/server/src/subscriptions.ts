/** Pure subscription lifecycle logic (transitions + renewal flagging). */

export type SubscriptionStatusValue = "trialing" | "active" | "cancelled" | "past_due";

export const SUBSCRIPTION_STATUSES: SubscriptionStatusValue[] = [
  "trialing",
  "active",
  "cancelled",
  "past_due",
];

/**
 * Allowed lifecycle transitions for non-admin actors.
 * trialing → active|cancelled; active → past_due|cancelled;
 * past_due → active (recovered) | cancelled. Cancelled is terminal
 * unless an admin reactivates (handled by the route passing isAdmin).
 */
export const SUBSCRIPTION_TRANSITIONS: Record<SubscriptionStatusValue, SubscriptionStatusValue[]> = {
  trialing: ["active", "cancelled"],
  active: ["past_due", "cancelled"],
  past_due: ["active", "cancelled"],
  cancelled: [],
};

export function canTransitionSubscription(
  from: SubscriptionStatusValue,
  to: SubscriptionStatusValue,
  isAdmin: boolean,
): boolean {
  if (from === to) return false;
  if (SUBSCRIPTION_TRANSITIONS[from].includes(to)) return true;
  // Admin-only reactivation path.
  if (isAdmin && from === "cancelled" && (to === "active" || to === "trialing")) return true;
  return false;
}

export function allowedSubscriptionTransitions(
  from: SubscriptionStatusValue,
  isAdmin: boolean,
): SubscriptionStatusValue[] {
  const base = [...SUBSCRIPTION_TRANSITIONS[from]];
  if (isAdmin && from === "cancelled") base.push("active", "trialing");
  return base;
}

/** True when a subscription renews within `withinDays` (and is still live). */
export function isRenewingSoon(
  sub: { status: SubscriptionStatusValue; renewalDate: string | null },
  withinDays: number,
  today: Date = new Date(),
): boolean {
  if (sub.status !== "active" && sub.status !== "trialing") return false;
  if (!sub.renewalDate) return false;
  const renewal = new Date(`${sub.renewalDate}T00:00:00Z`);
  if (Number.isNaN(renewal.getTime())) return false;
  const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const diffDays = Math.floor((renewal.getTime() - start) / 86_400_000);
  return diffDays >= 0 && diffDays <= withinDays;
}

export function isSubscriptionStatus(v: unknown): v is SubscriptionStatusValue {
  return typeof v === "string" && (SUBSCRIPTION_STATUSES as string[]).includes(v);
}
