# Spec: customer-portal-leads — V1

## Objective
Public-facing lead submission form for prospects to self-identify. Submissions create lead entities in the tenant's CRM with status "new" and route to the appropriate owner via existing assignment rules. Part of the customer portal family.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Public HTML form page (no auth required)
- Tenant resolution via `X-Portal-Tenant` header or `?tenant=` query

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0030_portal_lead_submissions.sql   # optional audit log of submissions
packages/db/src/repos/portalLeads.ts                      # submission logging
apps/server/src/portalLeads.ts                            # POST /api/v1/portal/leads handler
apps/server/src/pages.ts                                  # PORTAL_SUBMIT_LEAD_HTML (exists)
apps/server/src/index.ts                                  # wire route
spec/SPEC-customer-portal-leads.md                        # this file
```

## Code Style
- Reuses existing lead creation logic from `POST /api/v1/leads` (entity + fields)
- Public endpoint: no bearer token required; tenant resolved from header/query
- Input validation: name or company required; email must contain @ if provided
- Response: 201 with created lead id; 400 on validation failure

Example:
```ts
app.post("/api/v1/portal/leads", async (req, reply) => {
  const tenantId = await resolvePortalTenant(req);
  // ... validate, create entity + fields via createEntity/setField
  return reply.status(201).send({ lead });
});
```

## Testing Strategy
- Vitest
- Unit: validation logic (missing name/company → 400; bad email → 400)
- Integration: POST with valid data → 201 + lead created with status "new"; POST without tenant → 400
- Tenant isolation: submission for tenant A does not appear in tenant B's leads

## Boundaries
- **Always:** Tenant-resolve before writing; validate inputs; log submission for audit; respect existing lead field schema
- **Ask first:** Adding file attachments to lead submissions; CAPTCHA integration
- **Never:** Allow unauthenticated users to update existing leads; bypass tenant isolation

## Success Criteria
1. `POST /api/v1/portal/leads?tenant=<name>` creates a lead with status "new"
2. Required: firstName/lastName/company (at least one); email validated if present
3. Missing tenant → 400; invalid tenant → 400
4. Lead is queryable via `GET /api/v1/leads/:id` by tenant admins
5. All existing tests pass

## Out of Scope (Deferred)
- Lead assignment rules integration (lead sits in "unassigned" queue until claimed)
- Auto-response email to submitter
- Lead scoring on submission

## Open Questions (resolved)
None — reuses existing lead creation path.