# Spec: omnichannel-routing — V1

## Objective
Case queues and assignment rules: route incoming cases to the right agent/queue based on rules (skill, territory, workload, round-robin). SLA tracking: first response time, resolution time targets. Depends on customer-portal-cases (case creation) and users.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Case queues, assignment rules, SLA records
- Reuses existing case entities + user entities

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0044_omnichannel.sql                # case_queues, assignment_rules, sla_records
packages/db/src/repos/omnichannel.ts                       # queue + assignment + SLA
apps/server/src/omnichannel.ts                             # queue/assignment/SLA handlers
apps/server/src/index.ts                                   # wire routes
spec/SPEC-omnichannel-routing.md                           # this file
```

## Code Style
- Case queue: id, tenant_id, name, type (support/sales/billing), is_default
- Assignment rule: id, tenant_id, queue_id, condition (JSON), assignee_type (user/queue/round_robin), priority
- SLA record: id, tenant_id, case_id, first_response_due, resolution_due, breached (boolean)
- Auto-assign case on creation: evaluate assignment rules, assign to user/queue
- SLA clock starts on case creation; breached if not met by due time
- RLS + tenant isolation enforced

Example:
```ts
app.post("/api/v1/omnichannel/cases/:id/assign", async (req) => {
  const tenantId = req.ctx.tenantId;
  // evaluate assignment rules for case, assign to best match
});
```

## Testing Strategy
- Vitest
- Unit: assignment rule matching; SLA due time calculation; breach detection
- Integration: create case → auto-assigned per rule; SLA created; case resolved before SLA → not breached
- Cross-tenant blocked

## Boundaries
- **Always:** Tenant-isolate; assignment rules evaluated on case creation/update; SLA tracked per case
- **Ask first:** Skill-based routing; workload balancing; escalation on SLA breach
- **Never:** Assign cases outside tenant; bypass SLA tracking

## Success Criteria
1. Create case queues (support, sales, billing)
2. Define assignment rules (condition → assignee)
3. Case auto-assigned on creation per rules
4. SLA record created with due times; breach flagged when overdue
5. All existing tests pass

## Out of Scope (Deferred)
- Skill-based routing (requires skill model)
- Workload balancing (least busy agent)
- Escalation chains on SLA breach
- Real-time queue UI (dashboard for supervisors)

## Open Questions (resolved)
Assignment rules use JSON condition format similar to workflow rules for consistency.