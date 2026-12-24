# Spec: partner-portal — V1

## Objective
Partner portal: channel partner registration, deal registration (protect partner-sourced opportunities), and MDF (market development funds) tracking. Partners register, submit deals they sourced, and request MDF funds. Tenant reviews and approves/rejects. Depends on portal-shared.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Partner registration, deal registration, MDF requests
- Tenant isolation; partner-authenticated (similar to vendor-portal-auth pattern)

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0051_partner_portal.sql               # partners, partner_deals, partner_mdf
packages/db/src/repos/partnerPortal.ts                       # partner + deal + MDF CRUD
apps/server/src/partnerPortal.ts                             # partner portal handlers
apps/server/src/pages.ts                                     # partner portal HTML pages
apps/server/src/index.ts                                     # wire routes
spec/SPEC-partner-portal.md                                  # this file
```

## Code Style
- Partner: id, tenant_id, company_name, contact_name, email, status (pending/active/suspended), tier (gold/silver/bronze), created_at
- Partner deal: id, tenant_id, partner_id, deal_name, account_name, expected_amount_usd, stage, status (registered/approved/rejected), registered_at
- MDF request: id, tenant_id, partner_id, amount_usd, purpose, status (pending/approved/paid/rejected)
- Deal registration protects opportunity: registered partner gets credit if deal closes
- Partner sees only their own deals and MDF requests
- RLS + tenant isolation enforced

Example:
```ts
app.post("/api/v1/partner/deals", async (req) => {
  const partner = await getPartnerFromToken(req);
  // create partner deal with status "registered"
});
app.patch("/api/v1/partner/deals/:id", async (req, reply) => {
  // tenant admin approves/rejects partner deal
});
```

## Testing Strategy
- Vitest
- Unit: deal registration validation; MDF amount validation
- Integration: partner registers deal → tenant admin approves → deal linked to CRM opportunity; partner MDF request → approval workflow
- Cross-partner/cross-tenant blocked

## Boundaries
- **Always:** Partner-auth required; partner sees only own deals/MDF; tenant admin approves/rejects
- **Ask first:** Partner commission calculation; MDF reimbursement integration
- **Never:** Partner approves their own deals; partner sees other partners' deals

## Success Criteria
1. Partner registers (company, contact, email, tier)
2. Partner submits deal registration (deal name, account, expected amount)
3. Tenant admin approves/rejects partner deal
4. Partner submits MDF request (amount, purpose)
5. Tenant admin approves/rejects MDF request
6. All existing tests pass

## Out of Scope (Deferred)
- Partner commission tracking/payout
- MDF reimbursement (accounts payable integration)
- Partner training/certification portal

## Open Questions (resolved)
Partner auth reuses vendor-portal-auth pattern (separate tables, JWT). Partner deals link to CRM deals/opportunities.