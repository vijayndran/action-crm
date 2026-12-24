# Spec: customer-portal-documents — V1

## Objective
Customer-facing document portal: customers can view and download documents shared with them (invoices, contracts, proposals, statements). Documents map to existing document entities with tenant isolation and email-based access. Part of the customer portal family.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Public HTML page: document list with download links
- Tenant resolution via header/query; document access by customer email match

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0034_portal_documents.sql           # portal_document_access (email ↔ document mapping)
packages/db/src/repos/portalDocuments.ts                   # document CRUD for portal
apps/server/src/portalDocuments.ts                         # GET /api/v1/portal/documents handlers
apps/server/src/pages.ts                                   # portal document HTML page
apps/server/src/index.ts                                   # wire routes
spec/SPEC-customer-portal-documents.md                     # this file
```

## Code Style
- Document access reuses existing document entity (entity type "document" + fields: kind, url, status, notes)
- List endpoint returns documents where `contactEmail` matches requester email
- Download is a redirect to the document URL (or proxied fetch)
- Document kinds: invoice, contract, proposal, statement, other
- RLS + tenant isolation enforced

Example:
```ts
app.get("/api/v1/portal/documents", async (req, reply) => {
  const tenantId = await resolvePortalTenant(req);
  const email = (req.query as { email?: string }).email;
  // list documents where tenant matches AND contactEmail === email
});
```

## Testing Strategy
- Vitest
- Unit: document list filtering by email and kind
- Integration: list documents → verify only email-matching documents returned; cross-tenant blocked
- Download link returns valid URL

## Boundaries
- **Always:** Tenant-isolate; verify email match before returning document list
- **Ask first:** Document expiration/access revocation; download tracking/audit
- **Never:** Return document content directly without URL validation; expose internal document URLs to wrong email

## Success Criteria
1. Customer can list documents shared with their email
2. Documents show kind, name, date, and download link
3. Download link resolves to the stored document URL
4. Cross-tenant/cross-email access blocked
5. All existing tests pass

## Out of Scope (Deferred)
- Document e-signature
- Folder/document organization UI
- Document version history

## Open Questions (resolved)
Document access by email match (no customer auth in V1).