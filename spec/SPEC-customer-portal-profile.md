# Spec: customer-portal-profile — V1

## Objective
Customer-facing profile portal: customers can view their own account/contact details and submit update requests (e.g., change of address, phone, email). Updates create a pending change record that a tenant admin reviews and applies. Part of the customer portal family.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Public HTML page: profile view + edit form
- Tenant resolution via header/query; profile access by customer email match

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0035_portal_profile.sql              # portal_profile_changes (pending update requests)
packages/db/src/repos/portalProfile.ts                      # profile read + change request
apps/server/src/portalProfile.ts                            # GET/PUT /api/v1/portal/profile handlers
apps/server/src/pages.ts                                    # portal profile HTML page
apps/server/src/index.ts                                    # wire routes
spec/SPEC-customer-portal-profile.md                        # this file
```

## Code Style
- Profile read: person entity fields (firstName, lastName, email, phone, company, title, address fields)
- Update request: creates a pending change record (not applied directly); admin reviews in CRM
- Fields editable: phone, title, company, address (email changes require verification — deferred)
- Access: person where contactEmail matches requester email
- RLS + tenant isolation enforced

Example:
```ts
app.put("/api/v1/portal/profile", async (req, reply) => {
  const tenantId = await resolvePortalTenant(req);
  const { field, value } = req.body;
  // create pending profile change request for admin review
});
```

## Testing Strategy
- Vitest
- Unit: allowed-fields validation (phone, title, company, address allowed; email blocked)
- Integration: view profile → submit update → pending change created; admin can see pending changes
- Cross-email access blocked

## Boundaries
- **Always:** Tenant-isolate; verify email match; only allow safe fields to be requested; create pending record (no auto-apply)
- **Ask first:** Email change with verification workflow; auto-apply for low-risk fields
- **Never:** Allow direct modification of person entity through portal; allow email changes without verification

## Success Criteria
1. Customer can view their own profile (fields from person entity)
2. Customer can request updates to phone, title, company, address
3. Update requests create pending records (status: pending) for admin review
4. Email is not editable through portal (deferred to verification flow)
5. Cross-tenant/cross-email access blocked
6. All existing tests pass

## Out of Scope (Deferred)
- Email change with verification
- Password management (no customer auth in V1)
- Profile picture upload

## Open Questions (resolved)
Profile access by email match; updates go through pending-review workflow.