# Spec: customer-portal-knowledge — V1

## Objective
Customer-facing self-service knowledge base: customers can browse articles, FAQs, and solutions, search by keyword, and view article details. Articles map to the knowledge-base module (internal articles published to portal). Part of the customer portal family; depends on knowledge-base being published.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Public HTML pages: article list, article detail, search
- Tenant resolution via header/query; only published articles visible

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0036_portal_knowledge.sql            # no new tables if knowledge-base has publish flag
packages/db/src/repos/portalKnowledge.ts                    # article read for portal
apps/server/src/portalKnowledge.ts                          # GET /api/v1/portal/knowledge handlers
apps/server/src/pages.ts                                    # portal knowledge HTML pages
apps/server/src/index.ts                                    # wire routes
spec/SPEC-customer-portal-knowledge.md                      # this file
```

## Code Style
- Article list returns articles where `published = true` and `tenant_id` matches
- Search: simple ILIKE on title + content; keyword search
- Article detail: full content, category, tags, last updated
- Depends on knowledge-base module for article creation/management (admin side)
- RLS + tenant isolation enforced

Example:
```ts
app.get("/api/v1/portal/knowledge", async (req, reply) => {
  const tenantId = await resolvePortalTenant(req);
  const q = (req.query as { q?: string }).q;
  // list published articles, filtered by search if q provided
});
```

## Testing Strategy
- Vitest
- Unit: search filtering (ILIKE title/content); published-only filter
- Integration: list articles → only published returned; search returns matching articles; unpublished hidden
- Cross-tenant blocked

## Boundaries
- **Always:** Tenant-isolate; only return published articles; search is read-only
- **Ask first:** Article categories/tags filtering; article view analytics; suggested articles on case pages
- **Never:** Return unpublished or draft articles; allow portal users to create/edit articles

## Success Criteria
1. Customer can list published knowledge articles
2. Customer can search articles by keyword (title + content)
3. Customer can view article detail (full content, metadata)
4. Unpublished/draft articles are not visible
5. Cross-tenant blocked
6. All existing tests pass

## Out of Scope (Deferred)
- Article ratings/feedback (thumbs up/down)
- Suggested articles based on case context
- Multi-language articles

## Open Questions (resolved)
Knowledge articles depend on the knowledge-base module for creation; portal is read-only consumption.