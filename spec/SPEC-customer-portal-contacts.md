# Spec: customer-portal-contacts — V1

## Objective
Public-facing contact form for prospects/customers to send a message. Submissions create person entities with status "new" and a note/submission record so the tenant's team can follow up. Part of the customer portal family.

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
packages/db/migrations/0031_portal_contact_submissions.sql   # optional audit log
packages/db/src/repos/portalContacts.ts                     # submission logging
apps/server/src/portalContacts.ts                           # POST /api/v1/portal/contacts handler
apps/server/src/pages.ts                                    # PORTAL_SUBMIT_CONTACT_HTML (exists)
apps/server/src/index.ts                                    # wire route
spec/SPEC-customer-portal-contacts.md                       # this file
```

## Code Style
- Reuses existing person creation logic (entity type "person" + fields)
- Public endpoint: no bearer token; tenant resolved from header/query
- Input validation: name, email, or company required; email format checked
- Creates person entity + optional note field with the message

Example:
```ts
app.post("/api/v1/portal/contacts", async (req, reply) => {
  const tenantId = await resolvePortalTenant(req);
  // validate, create person entity, set fields, add note with message
  return reply.status(201).send({ contact });
});
```

## Testing Strategy
- Vitest
- Unit: validation (name/email/company required; email format)
- Integration: POST valid → 201 + person created with note; POST without tenant → 400
- Tenant isolation verified

## Boundaries
- **Always:** Tenant-resolve before writing; validate inputs; store the message as a note/field
- **Ask first:** Auto-routing contact submissions to specific owners; email confirmation to submitter
- **Never:** Allow unauthenticated updates to existing person records

## Success Criteria
1. `POST /api/v1/portal/contacts?tenant=<name>` creates a person entity with status "new"
2. Required: at least one of firstName/lastName/email/company
3. Message stored as a note/field on the person
4. Missing or invalid tenant → 400
5. All existing tests pass

## Out of Scope (Deferred)
- File attachments on contact form
- Auto-response email
- Integration with case creation (contact can be manually converted to case)

## Open Questions (resolved)
None.