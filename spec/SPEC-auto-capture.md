# Spec: auto-capture — V2

## Objective
Eliminate manual CRM data entry by auto-logging calls, emails, and meetings into the living record and proposing structured field updates for human review. Every captured value carries provenance (source, confidence, model/version) and is applied only through an explicit review/apply step (fail-closed). This directly targets the market’s top rep pain point: data capture.

## Tech Stack
- PostgreSQL (existing `packages/db`), TypeScript/Node (existing `apps/server`), Vitest
- Existing modules: `capture`, `record-graph`, `intelligence` (extraction/summarization), `policy`
- LLM via existing `LlmGateway` (optional; heuristic fallback required)

## Commands
```
Build:    pnpm turbo run build
Typecheck:pnpm turbo run typecheck
Test:     pnpm turbo run test
Dev:      pnpm --filter @engine/server dev
```

## Project Structure
```
packages/db/migrations/0027_auto_capture.sql          # capture_suggestions, capture_applications
packages/db/src/repos/autoCapture.ts                  # suggestion CRUD, dedupe, apply
apps/server/src/autoCapture.ts                        # routes + orchestration
apps/server/src/index.ts                              # wire routes
spec/SPEC-auto-capture.md                             # this file
```

## Code Style
- Named exports, `async function`, tenant isolation via `withTenant(...)`
- RLS on all new tables; `TenantId.safeParse` for ids; 400 `{error:"bad_request", message}` on validation
- Idempotent suggestion keys: `capture:{tenant}:{sourceType}:{sourceId}:{field}`

## API / Behavior
- `POST /api/v1/capture/ingest` (internal/connector): ingest normalized email/call/meeting payload; store event; create capture suggestions (no auto-apply).
- `GET /api/v1/capture/suggestions?status=pending&entityId=`: list pending suggestions with evidence snippet, confidence, source.
- `POST /api/v1/capture/suggestions/:id/apply`: policy-checked apply → writes field via record-graph with provenance (`source`, `model`, `confidence`, `capturedFrom`).
- `POST /api/v1/capture/suggestions/:id/reject`: mark rejected (feedback to learning).
- Auto-log: meeting/call creates an activity entity linked to resolved account/contact/deal; deduped by source id.

## Boundaries
- **Always:** never auto-apply field writes; require review; tenant-isolate; store provenance; idempotent on re-ingest.
- **Ask first:** enabling auto-apply for low-risk fields per tenant; new connector sources.
- **Never:** overwrite a human-confirmed value without an explicit approval path; store raw secrets/PII beyond existing policy.

## Success Criteria
1. Ingesting a meeting transcript creates a linked activity and pending field suggestions (e.g., next step, close date) with confidence + evidence.
2. Apply writes the field with provenance visible via explain(field); reject records feedback.
3. Re-ingesting the same source does not create duplicate suggestions/activities.
4. All actions are tenant-isolated and RLS-enforced; no field is written without review.
5. Existing tests pass; new unit/integration tests cover dedupe, apply, reject.

## Out of Scope (Deferred)
- Fully autonomous field writes (earned autonomy later via learning+policy).
- Voice/video recording storage.
- Real-time streaming transcription.

## Open Questions (resolved)
- V2 default is review-before-apply for all AI-suggested field writes. Low-risk auto-apply is a per-tenant opt-in decided later.