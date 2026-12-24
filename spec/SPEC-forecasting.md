# Spec: forecasting — V2

## Objective
Provide explainable pipeline forecasting and quota attainment: weighted pipeline by stage, period rollups (month/quarter), rep/team attainment, and forecast-vs-actual snapshots. Read-only over existing deal data; no mutation of deals. Gives sales leaders the “can I trust the number?” view buyers rank as top CRM value.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing)
- Reads deal entities/fields (`stage`, `amountUsd`, `expectedCloseDate`, `ownerId`)

## Commands
```
Build:    pnpm turbo run build
Typecheck:pnpm turbo run typecheck
Test:     pnpm turbo run test
```

## Project Structure
```
packages/db/migrations/0028_forecasting.sql           # forecast_snapshots, quota_targets
packages/db/src/repos/forecasting.ts                  # forecast calculations
apps/server/src/forecasting.ts                        # handlers
apps/server/src/index.ts                              # wire routes
spec/SPEC-forecasting.md                              # this file
```

## Code Style
- Tenant-isolated queries via `withTenant`; RLS on new tables
- Stage probabilities configurable per tenant (defaults: discovery 10, evaluation 25, proposal 50, negotiation 75, closed 100)

## API / Behavior
- `GET /api/v1/forecast/pipeline?period=month|quarter&ownerId=`: weighted + unweighted totals by stage, deal counts, coverage.
- `GET /api/v1/forecast/attainment?period=`: won vs quota per rep/team.
- `POST /api/v1/forecast/snapshots` (admin): persist a point-in-time snapshot; `GET /api/v1/forecast/snapshots` for trend/accuracy.
- `PUT /api/v1/forecast/quotas` (admin): set per-rep period quota.

## Boundaries
- **Always:** read-only on deals; tenant-isolate; explain weights used.
- **Ask first:** AI-adjusted forecast overrides.
- **Never:** modify deal amounts/stages; expose cross-tenant data.

## Success Criteria
1. Weighted pipeline matches sum(amount * stageProbability) for open deals in period.
2. Attainment reports won/remaining/quota per rep.
3. Snapshots store and list point-in-time forecast for accuracy tracking.
4. All existing tests pass; unit tests cover weighting and rollup math.

## Out of Scope (Deferred)
- ML forecast adjustment (einstein-ai / revenue-intelligence layer handles later).
- Multi-currency normalization beyond stored USD.

## Open Questions (resolved)
Stage probabilities default as above and are tenant-configurable; quotas are per-rep per period.