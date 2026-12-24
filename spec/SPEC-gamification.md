# Spec: gamification — V1

## Objective
Add sales gamification on top of existing CRM data (deals, activities, users). Reps earn points for actions (closing deals, logging calls, updating records), complete quests/goals, earn badges, and compete on leaderboards. Tenants can run "territory takeover" contests where reps compete to win accounts in a region. Opt-in per tenant — reps never see gamified UI unless their tenant enables it.

## Tech Stack
- PostgreSQL (existing `packages/db`)
- TypeScript / Node (existing `apps/server`)
- Vitest (existing test runner)
- No new dependencies beyond what the repo already uses

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0027_gamification.sql       # new tables
packages/db/src/repos/gamification.ts              # data access layer
apps/server/src/gamification.ts                    # route handlers + business logic
apps/server/src/index.ts                           # wire routes + import gamification module
spec/SPEC-gamification.md                          # this file
```

## Code Style
Follow existing repo conventions (see `apps/server/src/index.ts` for patterns):
- Named exports, `async function`, `withTenant(pool, tenantId, (db) => ...)` for tenant isolation
- `TenantId.safeParse(id)` for UUID validation
- `reply.status(400).send({ error: "bad_request", message: "..." })` for validation errors
- Row-level security enabled on all new tables; tenant_id enforced via `current_setting('app.tenant_id')`

Example:
```ts
export async function awardPoints(
  db: Queryable,
  input: { tenantId: string; userId: string; points: number; reason: string; sourceEntityId?: string }
): Promise<{ totalPoints: number }> {
  ...
}
```

## Testing Strategy
- Vitest, colocated with other repo tests
- Unit tests for points calculation, badge eligibility, quest completion logic
- Integration tests for API endpoints (auth required, tenant isolation)
- Test that disabled tenants cannot access gamification endpoints

## Boundaries
- **Always:** Run `pnpm turbo run test` before completing a task; tenant-isolate all queries; validate all inputs; idempotent point awards (no double-counting on retry)
- **Ask first:** Adding new entity types to track (beyond deal/activity/user), changing the points formula, adding real-money rewards
- **Never:** Store PII in gamification tables beyond what's already in entities/users; commit secrets; disable RLS

## Success Criteria
1. Tenant can enable/disable gamification via a tenant flag
2. Rep earns points automatically when a deal they own moves to "closed" (configurable points value)
3. Quest: "Close 3 deals this week" — tracked via progress, completable, rewards points + badge
4. Badge: "First Deal" — awarded once when a rep closes their first deal
5. Leaderboard: top reps by points for the current month, filterable by team/territory
6. Territory takeover contest: define a territory + date range + prize; reps earn contest points for deals in that territory; winner shown on contest page
7. All endpoints return 403 when gamification is disabled for the tenant
8. All 22 existing test tasks still pass; new tests pass

## Out of Scope (Deferred)
- Real-money or physical prize fulfillment (just tracking, no fulfillment)
- Public-facing gamification (reps/internal users only)
- AI-generated quests (quests are admin-defined for V1)
- Mobile push notifications for badge awards

## Open Questions (resolved)
1. Points decay vs. lifetime: **per tenant** — each tenant chooses whether leaderboard resets monthly (decay) or accumulates lifetime. Default: monthly reset.
2. Quests scope: **per tenant** — admin-created per tenant, no global templates in V1.
3. Territory for takeover contests: **free-text field** on the contest record — no separate territory module in V1.