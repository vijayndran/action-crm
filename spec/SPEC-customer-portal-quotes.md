# Spec: customer-portal-quotes — V1

## Objective
Customer-facing quote portal: customers can view quotes shared with them, see line items/total, and accept or decline. Acceptance updates the quote status and can trigger downstream actions (order creation, deal stage advance). Part of the customer portal family.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Public HTML pages: quote list, quote detail with accept/decline buttons
- Tenant resolution via header/query; quote access by customer email match

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0033_portal_quotes.sql              # portal_quote_access (email ↔ quote mapping)
packages/db/src/repos/portalQuotes.ts                      # quote CRUD for portal
apps/server/src/portalQuotes.ts                            # GET/POST /api/v1/portal/quotes handlers
apps/server/src/pages.ts                                   # portal quote HTML pages
apps/server/src/index.ts                                   # wire routes
spec/SPEC-customer-portal-quotes.md                        # this file
```

## Code Style
- Quote access reuses existing quote entity (entity type "quote" + fields: status, totalUsd, validUntil, discountPct, lines)
- Accept/decline is a POST with action "accept" or "decline"; updates status field
- Only quotes where `contactEmail` matches requester email are visible
- Quote status: draft, sent, accepted, declined, expired
- RLS + tenant isolation enforced

Example:
```ts
app.post("/api/v1/portal/quotes/:id/respond", async (req, reply) => {
  const tenantId = await resolvePortalTenant(req);
  const { action } = req.body; // "accept" | "decline"
  // verify email match, update status, create downstream action if accept
});
```

## Testing Strategy
- Vitest
- Unit: status transition validation (draft→sent→accepted/declined; no going back from accepted)
- Integration: view quote → accept → status becomes "accepted"; decline → "declined"; cross-email blocked
- Expired quotes cannot be accepted

## Boundaries
- **Always:** Tenant-isolate; verify email match; validate action is accept/decline; prevent double-accept
- **Ask first:** Acceptance triggering order creation or deal stage advancement
- **Never:** Allow quote modification (amount, lines) through portal — only accept/decline

## Success Criteria
1. Customer can list quotes shared with their email
2. Customer can view quote detail (line items, total, valid until)
3. Customer can accept or decline a quote
4. Accepted quote cannot be re-accepted or declined after acceptance
5. Expired quotes are visible but not actionable
6. All existing tests pass

## Out of Scope (Deferred)
- Quote negotiation/counter-offer through portal
- E-signature on quotes
- Payment integration on quote acceptance

## Open Questions (resolved)
Quote access by email match (no customer auth in V1).