# Spec: revenue-intelligence — V2

## Objective
Turn pipeline data into explainable risk signals and recommended actions: deal slippage reasons, at-risk flags, win-probability, and “what to do next” with evidence. Builds on forecasting + einstein-ai primitives but is outcome/action oriented (RAO-style), not a dashboard-only view.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest
- Depends on `record-graph`, `intelligence` (scoring), `action-runtime` (creating follow-up actions), `forecasting`

## Commands
```
Build:    pnpm turbo run build
Typecheck:pnpm turbo run typecheck
Test:     pnpm turbo run test
```

## Project Structure
```
packages/db/migrations/0029_revenue_intelligence.sql  # risk_signals, deal_health_snapshots
packages/db/src/repos/revenueIntelligence.ts         # risk/health computation
apps/server/src/revenueIntelligence.ts                # handlers
apps/server/src/index.ts                              # wire routes
spec/SPEC-revenue-intelligence.md                     # this file
```

## Code Style
- Heuristic, explainable scoring in V2 (no black-box ML required); factors stored as JSON
- Tenant-isolated, RLS on new tables; idempotent snapshot keys per deal+day

## API / Behavior
- `GET /api/v1/revenue/deal-health?dealId=`: health score (0-100), risk level, factors (no recent activity, stage age, close date slip, missing champion, low engagement).
- `GET /api/v1/revenue/at-risk?ownerId=&limit=`: ranked at-risk deals with reasons.
- `POST /api/v1/revenue/actions/recommend`: creates proposed next-best-action(s) via action-runtime (approval-first) for selected deals.
- `GET /api/v1/revenue/forecast-risk`: ties at-risk pipeline to forecast gap (from forecasting).

## Boundaries
- **Always:** explain every score with factors; create actions as proposed (not auto-executed); tenant-isolate.
- **Ask first:** auto-creating tasks without approval; LLM-generated narratives.
- **Never:** hide scoring factors; mutate deal fields.

## Success Criteria
1. Deal health returns score + human-readable factors; at-risk list ranks by risk.
2. Recommend endpoint creates proposed actions (idempotent) routed through policy/approval.
3. Forecast-risk shows at-risk amount vs period target.
4. Existing tests pass; unit tests cover risk factor computation.

## Out of Scope (Deferred)
- ML win-probability training (einstein-ai future).
- Autonomous rep outreach.

## Open Questions (resolved)
V2 scoring is deterministic/heuristic and explainable; ML may augment later behind the same interface.