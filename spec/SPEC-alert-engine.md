# Spec: alert-engine — V1

## Objective
Scheduled reminder/dunning and intelligent alerts based on entity state changes. Tenants define rules (e.g., "invoice overdue 7 days → send dunning email", "deal stage unchanged 14 days → alert owner"). Rules run on a schedule, evaluate matching entities, and create actions (email, task, notification) idempotently.

## Tech Stack
- PostgreSQL (existing `packages/db`)
- TypeScript / Node (existing `apps/server`)
- Vitest
- Cron/scheduler: in-process timer or external trigger (V1: on-demand endpoint + optional cron hook)

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0029_alert_engine.sql             # alert_rules, alert_executions, alert_logs
packages/db/src/repos/alerts.ts                          # rule CRUD + execution + logging
apps/server/src/alerts.ts                                # route handlers + rule engine
apps/server/src/index.ts                                 # wire alert routes
spec/SPEC-alert-engine.md                                # this file
```

## Code Style
- Named exports, `async function`, `withTenant(pool, tenantId, (db) => ...)` pattern
- Rule evaluation reuses existing `evaluatePackRules` pattern from vertical-packs where applicable
- Idempotency keys prevent duplicate alerts: `alert:{ruleId}:{entityId}:{period}`
- `createAction(db, { ... })` for creating email/task actions from alerts
- RLS on all tables

Example:
```ts
export interface AlertRule {
  id: string;
  tenantId: string;
  name: string;
  entityType: string;
  condition: string;        // JSON: { op: "within_days", field: "dueDate", value: 7 }
  actionType: string;       // "send_email" | "create_task" | "notify_owner"
  schedule: "daily" | "weekly" | "none";
  enabled: boolean;
}
```

## Testing Strategy
- Vitest
- Unit: rule condition matching (within_days, equals, gte, lte, missing); idempotency key generation
- Integration: create rule → run evaluation → verify actions created; run twice → no duplicates
- Disabled rules produce no actions

## Boundaries
- **Always:** Tenant-isolate all queries; idempotent execution; validate cron expressions/schedule; respect opt-outs for email alerts
- **Ask first:** Adding new action types beyond send_email/create_task/notify_owner; external cron integration
- **Never:** Send duplicate alerts for same rule+entity+period; bypass opt-out lists

## Success Criteria
1. CRUD for alert rules (create, list, toggle enabled, delete)
2. Rule evaluation matches entities by condition; creates actions for matches
3. Idempotency: running same rule+period twice creates only one action per entity
4. Dunning example: invoice overdue ≥7 days → send_email action created
5. Deal stall example: stage unchanged ≥14 days → create_task for owner
6. All 22 existing test tasks pass; new alert tests pass

## Out of Scope (Deferred)
- In-app notification bell UI (actions created but UI is separate)
- SMS/push alert channels (V1: email + task only)
- Alert rule templates library
- Escalation chains (rule A → if no response → rule B)

## Open Questions (resolved)
None for V1.