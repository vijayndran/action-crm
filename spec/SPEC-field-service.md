# Spec: field-service — V1

## Objective
Field service management: work orders, technician scheduling, and dispatch. New entity type: work_order. Work orders link to accounts/deals, have status (scheduled/in_progress/completed), technician assignment, and scheduled time slots. Depends on record-graph (work_order entity) and users.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- New entity type: work_order with fields
- Scheduling: time slot + technician assignment

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0045_field_service.sql               # work_order entity support + fields
packages/db/src/repos/fieldService.ts                       # work order CRUD + scheduling
apps/server/src/fieldService.ts                             # CRUD + schedule handlers
apps/server/src/pages.ts                                    # field service HTML (dispatch board)
apps/server/src/index.ts                                    # wire routes
spec/SPEC-field-service.md                                  # this file
```

## Code Style
- Work order entity: entityType "work_order" + fields: accountId, dealId, title, description, status, scheduledAt, technicianId, address, priority
- Status: scheduled, dispatched, in_progress, completed, cancelled
- Technician: user entity with role "technician" (or a flag)
- Scheduling: scheduledAt timestamp; technician assignment by userId
- List/filter work orders by status, technician, date range
- RLS + tenant isolation enforced

Example:
```ts
app.post("/api/v1/field-service/work-orders", async (req) => {
  const tenantId = req.ctx.tenantId;
  // create work_order entity + fields
});
app.patch("/api/v1/field-service/work-orders/:id/schedule", async (req, reply) => {
  // set scheduledAt + technicianId
});
```

## Testing Strategy
- Vitest
- Unit: work order status transitions; scheduling conflict check (optional V1: no conflict check)
- Integration: create work order → schedule with technician → view on dispatch board → mark completed
- Cross-tenant blocked

## Boundaries
- **Always:** Tenant-isolate; work order status transitions controlled; technician must be in same tenant
- **Ask first:** Scheduling conflict detection; dispatch board UI; mobile technician app
- **Never:** Assign technician from another tenant; bypass status transitions

## Success Criteria
1. Create work order linked to account/deal
2. Schedule work order (time + technician)
3. View work orders by status/technician/date
4. Update work order status (scheduled→dispatched→in_progress→completed)
5. All existing tests pass

## Out of Scope (Deferred)
- Scheduling conflict detection (double-booking prevention)
- Dispatch board UI (visual calendar)
- Route optimization
- Parts/inventory tracking

## Open Questions (resolved)
Work order is a new entity type "work_order" in the entity system.