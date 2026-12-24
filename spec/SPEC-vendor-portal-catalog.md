# Spec: vendor-portal-catalog — V1

## Objective
Vendor-facing product catalog portal: vendors can view and update their product/price catalog (products, SKUs, prices, availability) as seen by the tenant. Depends on vendor-portal-auth and cpq (for pricing rules reference).

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Vendor-authenticated endpoints (JWT from vendor-portal-auth)
- HTML pages: catalog list, product edit form

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0040_vendor_catalog.sql               # vendor_catalog_products table
packages/db/src/repos/vendorCatalog.ts                       # catalog CRUD for vendors
apps/server/src/vendorCatalog.ts                             # GET/PATCH /api/v1/vendor/catalog handlers
apps/server/src/pages.ts                                     # vendor catalog HTML pages
apps/server/src/index.ts                                     # wire routes + vendor auth middleware
spec/SPEC-vendor-portal-catalog.md                           # this file
```

## Code Style
- Catalog product: id, tenant_id, vendor_user_id, sku, name, description, price_usd, cost_usd, currency, active, inventory_count, updated_at
- Vendor can update price_usd, cost_usd, inventory_count, active for their own products
- Tenant admin sees all vendor catalog products; vendor sees only their own
- Price changes may trigger approval workflow (policy module)
- RLS + tenant isolation + vendor ownership enforced

Example:
```ts
app.patch("/api/v1/vendor/catalog/:sku", async (req, reply) => {
  const vendor = await getVendorFromToken(req);
  const { price_usd, inventory_count, active } = req.body;
  // verify vendor owns this SKU, update fields, optionally flag for approval
});
```

## Testing Strategy
- Vitest
- Unit: field validation (price > 0, inventory >= 0)
- Integration: vendor updates their product price → change visible to tenant admin; vendor cannot update another vendor's product
- Unauthenticated → 401

## Boundaries
- **Always:** Vendor-auth required; vendor sees/updates only their own SKUs; validate numeric fields
- **Ask first:** Price change approval workflow; inventory sync with ERP; bulk CSV upload
- **Never:** Vendor edits another vendor's catalog; vendor creates new products (tenant admin does in V1)

## Success Criteria
1. Authenticated vendor can list their own catalog products
2. Vendor can update price, inventory, active status for their products
3. Vendor cannot see/update other vendors' products
4. Invalid price/inventory → 400
5. All existing tests pass

## Out of Scope (Deferred)
- Bulk catalog upload (CSV/Excel)
- Price change approval workflow (policy module integration)
- ERP/supplier system sync

## Open Questions (resolved)
Vendor creates products is deferred; vendor updates existing products they own.