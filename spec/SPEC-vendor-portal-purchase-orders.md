# Spec: vendor-portal-purchase-orders — V1

## Objective
Vendor-facing purchase order portal: vendors can view POs sent to them, confirm receipt, and update PO status (acknowledged/shipped/invoiced). Depends on vendor-portal-auth.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Vendor-authenticated endpoints (JWT from vendor-portal-auth)
- HTML pages: PO list, PO detail with confirm receipt button

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0039_vendor_pos.sql                   # vendor_po_access or reuse PO entity
packages/db/src/repos/vendorPos.ts                           # PO CRUD for vendors
apps/server/src/vendorPos.ts                                 # GET/PATCH /api/v1/vendor/purchase-orders handlers
apps/server/src/pages.ts                                     # vendor PO HTML pages
apps/server/src/index.ts                                     # wire routes + vendor auth middleware
spec/SPEC-vendor-portal-purchase-orders.md                   # this file
```

## Code Style
- PO access: vendor sees POs where `vendor_email` matches their vendor user email, or where vendor is linked to the PO
- PO status: sent, acknowledged, shipped, invoiced, cancelled
- Vendor actions: acknowledge receipt, mark shipped (with tracking number optional)
- Tenant admin creates POs in CRM; vendor portal is view + status update
- RLS + tenant isolation + vendor ownership enforced

Example:
```ts
app.patch("/api/v1/vendor/purchase-orders/:id", async (req, reply) => {
  const vendor = await getVendorFromToken(req);
  const { status, trackingNumber } = req.body;
  // verify vendor owns this PO, update status
});
```

## Testing Strategy
- Vitest
- Unit: PO status transition validation (sent → acknowledged → shipped → invoiced)
- Integration: view PO list → view PO detail → acknowledge → status changes; vendor cannot modify PO they don't own
- Unauthenticated → 401

## Boundaries
- **Always:** Vendor-auth required; vendor sees only POs addressed to them; validate status transitions
- **Ask first:** PO line item editing; shipping carrier integration; PO creation from vendor portal
- **Never:** Vendor creates POs (tenant admin does); vendor modifies PO amounts/lines

## Success Criteria
1. Authenticated vendor can list POs sent to them
2. Vendor can view PO detail (line items, amounts, dates)
3. Vendor can acknowledge receipt (status: acknowledged)
4. Vendor can mark as shipped (status: shipped)
5. Vendor cannot see POs for other vendors
6. All existing tests pass

## Out of Scope (Deferred)
- PO creation from vendor portal
- Shipping carrier integration/tracking lookup
- EDI/XML PO exchange

## Open Questions (resolved)
PO vendor matching by email or vendor record link.