# Spec: cpq — V1

## Objective
Configure-Price-Quote integration point: expose quote generation, discount application, and approval routing as gated actions. Native CPQ is deferred; this module integrates with the customer's CPQ system of record via connectors and exposes standardized actions through action-runtime. Depends on connectors, action-runtime, policy.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Reuses existing quote entity + approval workflow
- No new dependencies

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0042_cpq.sql                         # cpq_integration_config (optional)
packages/db/src/repos/cpq.ts                               # CPQ integration config + quote actions
apps/server/src/cpq.ts                                     # POST /api/v1/cpq/* handlers
apps/server/src/index.ts                                   # wire routes
spec/SPEC-cpq.md                                           # this file
```

## Code Style
- CPQ actions: generate_quote, apply_discount, route_for_approval — each goes through action-runtime with idempotency
- Discount bands: max discount % before approval required (from policy module)
- Approval routing: quote exceeds threshold → requires approver sign-off
- Integration config: external CPQ endpoint, API key, field mappings (stored per tenant)
- RLS + tenant isolation enforced

Example:
```ts
app.post("/api/v1/cpq/generate-quote", async (req, reply) => {
  const tenantId = req.ctx.tenantId;
  // create action via action-runtime: type "generate_quote", payload with dealId, lineItems
});
```

## Testing Strategy
- Vitest
- Unit: discount threshold check; approval requirement logic
- Integration: generate quote action created; discount above threshold routes to approval
- Cross-tenant blocked

## Boundaries
- **Always:** Route through action-runtime (idempotent, reversible); enforce discount approval thresholds from policy
- **Ask first:** Native CPQ line item engine; external CPQ connector implementation
- **Never:** Bypass approval gates; modify quotes outside action-runtime

## Success Criteria
1. `generate_quote` action created via action-runtime with idempotency key
2. `apply_discount` below threshold executes directly; above threshold requires approval
3. `route_for_approval` creates approval action with approver assignment
4. Discount thresholds read from policy module
5. All existing tests pass

## Out of Scope (Deferred)
- Native product catalog and bundle configuration
- External CPQ system connector (Salesforce CPQ, Oracle CPQ, etc.)
- Guided selling wizard UI

## Open Questions (resolved)
CPQ is an integration layer, not native engine, per capability map scoping decision.