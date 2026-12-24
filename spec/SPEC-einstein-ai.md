# Spec: einstein-ai — V1

## Objective
AI layer: lead scoring, deal win probability, and next-best-action recommendations. Uses existing intelligence module for scoring/summarization primitives; adds CRM-specific models (lead score, win probability, NBA). Depends on intelligence, alert-engine.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest (existing stack)
- Heuristic/rule-based scoring in V1 (no ML model training); LLM optional via LlmGateway
- Score entities: lead_score, win_probability, next_best_action stored per entity

## Commands
```
Build:   pnpm turbo run build
Typecheck: pnpm turbo run typecheck
Test:    pnpm turbo run test
Dev:     pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0046_einstein_ai.sql                 # ai_scores table (entity_id, score_type, score, factors, computed_at)
packages/db/src/repos/einstein.ts                           # score CRUD + computation
apps/server/src/einstein.ts                                 # POST/GET /api/v1/einstein/* handlers
apps/server/src/index.ts                                    # wire routes
spec/SPEC-einstein-ai.md                                    # this file
```

## Code Style
- AI score: id, tenant_id, entity_type, entity_id, score_type (lead_score|win_probability|next_best_action), score (0-100), factors (JSON), computed_at
- Lead scoring: heuristic based on fields (company size, industry, source, engagement)
- Win probability: based on deal stage, amount, days in stage, close date
- Next-best-action: recommend action type (send_email, book_meeting, generate_quote) based on deal state
- Scores computed on demand or via scheduled job; stored with timestamp
- RLS + tenant isolation enforced

Example:
```ts
app.post("/api/v1/einstein/lead-score", async (req) => {
  const tenantId = req.ctx.tenantId;
  const { leadId } = req.body;
  // compute heuristic score, store, return
});
```

## Testing Strategy
- Vitest
- Unit: lead score computation (known inputs → expected score range); win probability by stage
- Integration: compute lead score → stored → retrievable; next-best-action returns valid action type
- Cross-tenant blocked

## Boundaries
- **Always:** Tenant-isolate; score is 0-100; factors stored as JSON for explainability
- **Ask first:** ML model training; LLM integration for narrative explanations; real-time scoring on every field change
- **Never:** Store raw LLM prompts/responses with PII; use scores to make automated decisions without human review

## Success Criteria
1. Compute lead score (0-100) with explainable factors
2. Compute deal win probability by stage
3. Recommend next-best-action for a deal
4. Scores retrievable by entity; timestamped
5. All existing tests pass

## Out of Scope (Deferred)
- ML model training/deployment
- LLM-generated email drafts from scores
- Real-time scoring triggers (batch/scheduled only in V1)

## Open Questions (resolved)
V1 is heuristic/rule-based scoring, not ML. Depends on intelligence module for primitives.