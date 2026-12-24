# Spec: subscription-management — V1

## Objective
Subscription management: recurring revenue tracking, renewal tracking, and subscription lifecycle. Links to contracts and orders. Tracks subscription status (active, cancelled, past_due, trialing), renewal dates, MRR/ARR. Depends on contracts/orders (existing entities).

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Subscription records linked to contract entities
- MRR/ARR calculations; renewal date tracking

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0050_subscription.sql                # subscriptions table (or link to contract entity)
packages/db/src/repos/subscription.ts                       # subscription CRUD + MRR
apps/server/src/subscription.ts                             # CRUD + renewal handlers
apps/server/src/index.ts                                    # wire routes
spec/SPEC-subscription-management.md                        # this file
```

## Code Style
- Subscription: id, tenant_id, account_id, contract_id, plan_name, status (active/cancelled/past_due/trialing), mrr_usd, arr_usd, start_date, end_date, renewal_date, billing_cycle (monthly/annual)
- MRR/ARR: sum of active subscription amounts by period
- Renewal tracking: flag subscriptions where renewal_date is within X days (alert-engine can create dunning tasks)
- Status transitions: trialing→active→cancelled/past_due; no reactivation without admin action
- RLS + tenant isolation enforced

Example:
```ts
app.post("/api/v1/subscriptions", async (req) => {
  const tenantId = req.ctx.tenantId;
  const { accountId, contractId, planName, mrrUsd, renewalDate } = req.body;
  // create subscription linked to contract
});
app.get("/api/v1/subscriptions/mrr", async (req) => {
  // sum mrr_usd for active subscriptions
});
```

## Testing Strategy
- Vitest
- Unit: MRR/ARR calculation; renewal date filtering; status transitions
- Integration: create subscription → MRR reflects it; renewal date upcoming → flagged; cancellation removes from MRR
- Cross-tenant blocked

## Boundaries
- **Always:** Tenant-isolate; MRR/ARR only counts active subscriptions; renewal dates drive alert-engine rules
- **Ask first:** Payment gateway integration (stripe recurring); proration on plan changes; dunning automation
- **Never:** Modify subscription amounts outside controlled transitions; auto-renew without contract

## Success Criteria
1. Create subscription linked to account + contract
2. MRR/ARR calculation (active subscriptions only)
3. Renewal date tracking; flag upcoming renewals
4. Status lifecycle: trialing→active→cancelled/past_due
5. All existing tests pass

## Out of Scope (Deferred)
- Payment gateway integration (Stripe recurring billing)
- Proration on mid-cycle plan changes
- Automated dunning (alert-engine covers task creation; payment retry deferred)

## Open Questions (resolved)
Subscription links to existing contract entity; no separate contract rewrite needed.