# Spec: territory-management — V1

## Objective
Territory management: assign accounts and leads to territories (geography, industry, company size, or custom criteria). Territories define ownership rules; reps see only accounts/leads in their territory. Depends on record-graph (account/lead entities) and users.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Territory definitions, territory-rep assignments, account/lead-to-territory mapping

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0049_territory.sql                   # territories, territory_reps, territory_rules
packages/db/src/repos/territory.ts                          # territory CRUD + assignment
apps/server/src/territory.ts                                # CRUD + assignment handlers
apps/server/src/index.ts                                    # wire routes
spec/SPEC-territory-management.md                           # this file
```

## Code Style
- Territory: id, tenant_id, name, type (region/industry/size/custom), criteria (JSON), owner_id
- Territory rep: id, tenant_id, territory_id, user_id
- Territory rule: conditions for auto-assigning accounts/leads (e.g., billingCountry = "US", companySize > 100)
- Auto-assignment: on account/lead creation or update, evaluate territory rules and assign owner
- Rep territory view: filter accounts/leads by owned territories
- RLS + tenant isolation enforced

Example:
```ts
app.post("/api/v1/territories", async (req) => {
  const tenantId = req.ctx.tenantId;
  const { name, type, criteria, ownerId } = req.body;
  // create territory
});
app.post("/api/v1/territories/:id/assign-account", async (req, reply) => {
  // evaluate criteria, assign account to territory owner
});
```

## Testing Strategy
- Vitest
- Unit: territory rule matching (account matches criteria); rep-territory assignment
- Integration: create territory → assign rep → create matching account → account auto-assigned to territory owner
- Cross-tenant blocked

## Boundaries
- **Always:** Tenant-isolate; territory criteria validated; account/lead auto-assignment on create/update
- **Ask first:** Territory hierarchy (parent/child territories); territory quotas; territory transfer
- **Never:** Assign account to territory outside tenant; rep sees accounts outside their territories without override

## Success Criteria
1. Create territories with criteria (region, industry, size, custom)
2. Assign reps to territories
3. Auto-assign accounts/leads to territory based on criteria
4. Rep sees only accounts/leads in their assigned territories
5. All existing tests pass

## Out of Scope (Deferred)
- Territory hierarchy (parent/child)
- Territory quotas and attainment by territory
- Territory transfer/reassignment workflow

## Open Questions (resolved)
Territory auto-assignment uses JSON criteria similar to workflow rules for consistency.