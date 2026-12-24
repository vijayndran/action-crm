# Spec: knowledge-base — V1

## Objective
Internal knowledge base: articles, FAQs, and solutions for internal users (reps, agents). Articles can be published to the customer portal (customer-portal-knowledge) for self-service. Categories, tags, search, and version history. Depends on record-graph (for article entities).

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Article entities with fields: title, content, category, tags, status (draft/published/archived), author, version
- Full-text search on title + content

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0043_knowledge_base.sql             # knowledge_articles table (or entity fields)
packages/db/src/repos/knowledge.ts                         # article CRUD + publish + search
apps/server/src/knowledge.ts                               # CRUD + publish + search handlers
apps/server/src/pages.ts                                   # knowledge base HTML (internal)
apps/server/src/index.ts                                   # wire routes
spec/SPEC-knowledge-base.md                                # this file
```

## Code Style
- Knowledge article: id, tenant_id, title, content, category, tags[], status, author_id, version, published_at, created_at, updated_at
- CRUD: create (draft), publish (status→published), archive (status→archived), search (ILIKE title/content)
- Version: increment on each edit; keep history (deferred — V1 is current version only)
- RLS + tenant isolation enforced

Example:
```ts
app.post("/api/v1/knowledge/articles", async (req) => {
  const tenantId = req.ctx.tenantId;
  // create article with status "draft"
});
app.post("/api/v1/knowledge/articles/:id/publish", async (req, reply) => {
  // set status = "published", published_at = now()
});
```

## Testing Strategy
- Vitest
- Unit: status transitions (draft→published→archived); search filtering
- Integration: create article → publish → visible in customer portal search; archive → hidden
- Cross-tenant blocked

## Boundaries
- **Always:** Tenant-isolate; status transitions are controlled; search is tenant-scoped
- **Ask first:** Version history; article attachments; article ratings/feedback
- **Never:** Publish draft articles; expose internal-only articles to customer portal

## Success Criteria
1. Create knowledge article (draft status)
2. Publish article (status→published, published_at set)
3. Archive article (status→archived)
4. Search articles by keyword (title + content); only published returned
5. Customer portal knowledge module can consume published articles
6. All existing tests pass

## Out of Scope (Deferred)
- Version history/diff
- Article attachments/files
- Article ratings, feedback, view analytics
- Knowledge article workflow (approval before publish)

## Open Questions (resolved)
Knowledge articles use entity system or dedicated table — decided: dedicated table `knowledge_articles` for simplicity in V1.