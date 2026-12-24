# Spec: vendor-portal-invoices — V1

## Objective
Vendor-facing invoice portal: vendors can submit invoices, view invoice status (submitted/approved/paid/rejected), and see payment history. Invoices map to existing invoice entities or a new invoice entity type. Depends on vendor-portal-auth and subscription-management.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Vendor-authenticated endpoints (JWT from vendor-portal-auth)
- HTML pages: invoice list, invoice detail, invoice submission form

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0038_vendor_invoices.sql             # vendor_invoices table (or reuse invoice entity)
packages/db/src/repos/vendorInvoices.ts                     # invoice CRUD for vendors
apps/server/src/vendorInvoices.ts                           # GET/POST /api/v1/vendor/invoices handlers
apps/server/src/pages.ts                                    # vendor invoice HTML pages
apps/server/src/index.ts                                    # wire routes + vendor auth middleware
spec/SPEC-vendor-portal-invoices.md                         # this file
```

## Code Style
- Vendor invoice: id, tenant_id, vendor_user_id, invoice_number, amount_usd, status (submitted/approved/paid/rejected), due_date, submitted_at, pdf_url, notes
- Submission: vendor creates invoice with status "submitted"; tenant admin reviews in CRM
- List: vendor sees only their own invoices (vendor_user_id filter)
- Status transitions: submitted → approved/rejected → paid
- RLS + tenant isolation + vendor ownership enforced

Example:
```ts
app.post("/api/v1/vendor/invoices", async (req, reply) => {
  const vendor = await getVendorFromToken(req); // vendor-portal-auth middleware
  // create vendor_invoice with status "submitted"
  return reply.status(201).send({ invoice });
});
```

## Testing Strategy
- Vitest
- Unit: status transition validation; invoice number uniqueness
- Integration: submit invoice → list shows it with status "submitted"; admin approves → status "approved"; vendor cannot see other vendors' invoices
- Unauthenticated access → 401

## Boundaries
- **Always:** Vendor-auth required; vendor sees only own invoices; validate amount > 0; status transitions are controlled
- **Ask first:** Invoice file upload (PDF); automated approval rules; payment integration
- **Never:** Vendor modifies approved/paid invoices; vendor sees another vendor's invoices

## Success Criteria
1. Authenticated vendor can submit an invoice
2. Vendor can list their own invoices with status
3. Invoice status transitions: submitted → approved/rejected → paid
4. Vendor cannot see other vendors' invoices (same tenant)
5. Unauthenticated access → 401
6. All existing tests pass

## Out of Scope (Deferred)
- PDF file upload for invoices
- Payment gateway integration (stripe/ach)
- Automated invoice matching to POs

## Open Questions (resolved)
Depends on vendor-portal-auth for authentication; invoice entity may be new or reuse existing invoice entity.