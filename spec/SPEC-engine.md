# Spec: Action CRM Engine — V1

Status: approved (stack decided)
Owner: TBD
Related: `spec/capability-map.md`

## 1. Objective

Build the horizontal engine behind an **Action CRM**: a system that captures business context automatically, maintains a living record with provenance, decides the next best action, and executes it with human approval — then learns from outcomes.

**Primary user:** revenue teams (sales, CS, account management) at B2B companies, plus the platform/ops engineers who operate the engine.

**Success looks like:**
- A rep never manually logs a call, email, or meeting note; the record updates itself.
- Every AI-generated field and action is traceable to a source and a confidence score.
- The home surface is a ranked queue of actions, not a table of records.
- Actions execute end-to-end (draft → approve → send/book/update) and are reversible.
- Outcome data measurably improves NBA ranking over time.

**Non-goals (V1):** being a system of record for pricing (CPQ), billing, or marketing automation. Those are integrations.

## 2. Tech Stack (decided)

**Single language: TypeScript (Node 22) end-to-end.** Runtime and orchestration in TS. AI via hosted model APIs; small models served in-process with `onnxruntime-node`. **Light server load: minimal infrastructure — one app, one Postgres.**

| Layer | Choice | Notes |
|---|---|---|
| Language | TypeScript (Node 22) everywhere | No Python service; single toolchain |
| App | Modular monolith (`apps/server` = API + worker modes) | One image, two process modes |
| HTTP | Fastify | Schema-first, typed contracts |
| Datastore | PostgreSQL 16 | Event log + projections + queue + vectors in one DB |
| Vector index | pgvector (in Postgres) | No separate vector DB |
| Queue / events | Postgres-backed (`pg-boss` + append-only `events` table + `LISTEN/NOTIFY`) | No Kafka/NATS |
| AI | Hosted LLM + embedding APIs via `gateway` adapter | Provider-agnostic, swappable |
| Small models | `onnxruntime-node` in-process (ONNX artifacts) | Scoring/ranking/classifiers |
| Guardrails | Hosted moderation APIs + TS rules | No separate service |
| Object storage | Local disk (default) or S3-compatible (optional) | Raw artifacts |
| Cache/idempotency | Postgres (unique keys) | No Redis |
| Observability | Structured logs + OTel optional | Low overhead by default |
| Tenancy | Shared schema, `tenant_id` + Postgres RLS | Light, safe |
| Deploy | Docker Compose local / single small VM or container | No Kubernetes |

**Decision rationale:** light server load, one datastore, one language, hosted models keep local compute near zero. Training of small models happens offline (any tooling), exports ONNX artifacts; runtime serving stays TS.

## 3. Commands

```
# monorepo (pnpm + turbo)
Build:        pnpm turbo run build
Test:         pnpm turbo run test -- --coverage
Lint:         pnpm turbo run lint -- --fix
Typecheck:    pnpm turbo run typecheck
Dev:          pnpm turbo run dev
Migrate:      pnpm --filter @engine/db migrate
Seed:         pnpm --filter @engine/db seed
Eval:         pnpm --filter @engine/intelligence eval
E2E:          pnpm turbo run test:e2e
```

## 4. Project Structure

```
apps/
  server/              → Fastify API + worker modes (same image)
packages/
  contracts/           → shared types, event schemas, JSON Schema
  db/                  → schema, migrations, repositories, queue, RLS
  platform-core/       → tenancy, config, gateway, model registry, observability
  connectors/          → integration adapters (email, calendar, telephony, SORs, CPQ)
  capture/             → ingest, normalize, entity resolution
  record-graph/        → projections, provenance, versioning, explain()
  intelligence/        → extraction, scoring, NBA, RAG, drafts, guardrail calls, eval
  policy/              → permissions, guardrails, approval, audit
  action-runtime/      → action library, executor, idempotency, rollback
  learning/            → feedback, attribution, eval harness, drift
  vertical-packs/      → B2B SaaS reference pack
models/                → ONNX artifacts + eval datasets (versioned)
tests/
  unit/  integration/  e2e/
spec/                  → this spec + capability map
tasks/                 → plan + task list
```

## 5. Code Style

Schema-first, typed boundaries, no untyped `any` crossing module edges. Events are versioned and validated at publish and consume.

```ts
// packages/contracts/src/events.ts
export const DealStageInferred = z.object({
  type: z.literal("deal.stage.inferred"),
  version: z.literal(1),
  tenantId: z.string().uuid(),
  dealId: z.string().uuid(),
  stage: z.enum(["discovery", "evaluation", "proposal", "negotiation", "closed"]),
  confidence: z.number().min(0).max(1),
  evidence: z.array(z.object({ sourceId: z.string(), span: z.string() })),
  producedBy: z.object({ model: z.string(), promptVersion: z.string() }),
});
export type DealStageInferred = z.infer<typeof DealStageInferred>;
```

Conventions: kebab-case module ids, PascalCase types, camelCase fields, snake_case DB columns, every AI write carries `provenance` + `confidence`.

## 6. Testing Strategy

- **Unit:** pure logic per package (normalizers, rankers, policy evaluators). Target ≥80% on `intelligence`, `policy`, `action-runtime`.
- **Contract:** event schemas round-trip; every consumer handles unknown fields and version skew.
- **Integration:** capture → record-graph → intelligence → action on recorded fixtures; connectors against mocked SORs; queue retry/idempotency.
- **AI eval:** golden datasets per function (extraction F1, NBA top-3 hit rate, draft groundedness) run in CI; regressions block merge.
- **E2E:** one B2B SaaS scenario — inbound email → record update → NBA → approved draft sent → outcome recorded → ranker update.
- **Replay:** event log replay reconstructs identical projections (determinism check).

## 7. Boundaries

- **Always:** validate events at boundaries; attach provenance to every AI write; log every model call with cost/latency; make writes idempotent; run tests + eval before merge.
- **Ask first:** schema/migration changes; adding a model provider; changing guardrail rules; enabling autonomy for a new action type; adding a dependency.
- **Never:** auto-execute an external action without an approval gate (unless explicitly enabled per action type); silently mutate a field without provenance; store raw secrets; send PHI/PII to a model provider not approved for the tenant; hard-delete audit records.

## 8. Core Data Model

- **Entity** (`person`, `account`, `deal`, `activity`, `document`, plus vertical types via packs).
- **Field with provenance:** `{ field, value, sourceId, confidence, model, promptVersion, observedAt, supersedes }`.
- **Event:** immutable, versioned, append-only in Postgres. Projections derive current state.
- **Action:** `{ id, type, targetEntity, payload, status, approval, idempotencyKey, executedAt, reversible, rollbackRef }`.
- **Outcome:** `{ actionId, result, attributedAt, signal }`.
- **Queue job:** Postgres-backed (`pg-boss`); retries with backoff; unique idempotency key.

### 8.1 Custom fields (no schema-per-tenant)

Custom fields are **metadata + data, not DDL**. Keep the shared schema + RLS; do **not** create a Postgres schema per tenant.

- **Definition registry:** `custom_field_def(tenant_id, entity_type, key, type, validation, required, visibility, version)`. Types: text, number, date, bool, enum, currency, reference.
- **Storage:** values in a JSONB envelope on the entity row (or a `custom_field_value` table for strong typing), each carrying the same provenance as system fields: `{ value, confidence, sourceId, observedAt }`.
- **Validation:** writes validated against the field def at the boundary (Zod generated from the def).
- **Query/index:** GIN on JSONB for containment filters; expression indexes on hot filtered/sorted `(tenant_id, key)` fields; heavy analytics go to a materialized projection, not the hot path.
- **Evolution:** field-def changes are data (no migration); **type changes are forbidden** — add a new key and backfill; keys are immutable.
- **System vs. tenant fields:** vertical-pack fields and customer fields share this mechanism; system fields are seeded and locked.
- **Limits:** cap custom fields per tenant; maintain an index budget; expose a stable external `key`, never raw JSON paths.
- **Escalation path:** if JSONB indexing gets painful, switch to a typed `custom_field_value` table (still one schema). Schema-per-tenant is reserved for hard data-residency/regulatory isolation or dedicated-DB enterprise tiers — a deployment choice, not a custom-fields feature.

## 9. AI / ML / LLM Functions

Each function defines inputs, outputs, home module, and eval metric.

| # | Function | Technique (TS runtime) | Home | Eval |
|---|---|---|---|---|
| F1 | Entity / commitment / objection extraction | hosted LLM + JSON-schema output | `intelligence` | entity F1, commitment recall |
| F2 | Call/meeting/email summarization | hosted LLM, grounded + cited | `intelligence` | groundedness, citation accuracy |
| F3 | Sentiment / intent / stage inference | small classifier (ONNX in-process) + LLM fallback | `intelligence` | macro-F1, calibration (ECE) |
| F4 | Deal risk / win probability / engagement decay | GBDT exported to ONNX, served in-process | `intelligence` | AUC, calibration |
| F5 | Semantic recall / similar-deal / RAG | hosted embeddings + pgvector | `intelligence` | recall@k, nDCG |
| F6 | Next-best-action candidate generation | rules + LLM | `intelligence` | candidate coverage |
| F7 | Next-best-action ranking | learning-to-rank (ONNX) + rules | `intelligence` | top-3 hit rate, uplift |
| F8 | Draft generation (email/follow-up/quote note) | templated + grounded LLM | `action-runtime` | acceptance rate, edit distance |
| F9 | Cross-source entity resolution / dedupe | TS fuzzy match + ONNX classifier | `capture` | precision/recall on labeled pairs |
| F10 | Guardrails: PII/PHI detection, compliance filter, prompt-injection defense | hosted moderation/classification + TS rules | `policy` | detection recall, false-positive rate |
| F11 | Outcome attribution + drift detection | TS stats + eval pipeline | `learning` | attribution accuracy, drift alert latency |
| F12 | Multi-step tool-calling agent (approval-gated) | hosted LLM orchestration | `intelligence` + `action-runtime` | task success, unsafe-action rate = 0 |

**Model governance:** every function records `{ model, promptVersion, params, cost, latency }`; prompts and eval sets are versioned in `learning`; a function can only go live if its eval passes the gate for its tenant tier. LLM calls go through `gateway` (timeout, retry, fallback provider, per-tenant budget). Cost control: batch embeddings, cache summaries, small models in-process for high-volume scoring.

## 10. Interfaces (provider-owned contracts)

- `intelligence.extract(event) → ExtractedFacts[]`
- `intelligence.score(entity) → Scores`
- `intelligence.rank(dealId, candidates) → RankedAction[]`
- `intelligence.draft(action) → Draft`
- `policy.authorize(actor, action) → Decision`
- `policy.guard(payload) → GuardResult`
- `action-runtime.execute(action) → ActionResult` (idempotent, reversible)
- `record-graph.project(event) → State`, `record-graph.explain(field) → Provenance`
- `learning.attribute(actionId, outcome) → Attribution`

## 11. Success Criteria

- [ ] Record updates from email + calendar with no manual entry; provenance visible on every AI field.
- [ ] `explain(field)` returns source + confidence for 100% of AI-written fields.
- [ ] NBA queue ranks actions; top-3 hit rate beats a static-rules baseline by a measured margin on the reference dataset.
- [ ] Every external action passes `policy.authorize`; unsafe-action rate = 0 in eval.
- [ ] Approved actions execute and are reversible; rollback verified in integration tests.
- [ ] Event replay reconstructs identical projections.
- [ ] CPQ quote action works against at least one integrated CPQ SOR.
- [ ] AI eval suite runs in CI and blocks regressions.
- [ ] Runs on one small VM/container with one Postgres and no external queue/vector DB.

## 12. Out of Scope (Deferred)

- Native CPQ (catalog, pricing rules, quote docs) — integrate instead.
- Billing / invoicing — integration.
- Full marketing automation / campaign orchestration — integration.
- Autonomous (no-approval) execution — earned later per action type.
- Vertical packs beyond the B2B SaaS reference — later.
- Mobile clients — later.
- Self-hosted model serving for regulated tenants — deferred; adapter stays swappable.
- Kubernetes, Kafka/NATS, Redis, dedicated vector DB — explicitly not used in V1.

## 13. Decisions & Open Questions

**Resolved:**
1. **Language:** single — TypeScript end-to-end; no Python service. ✓
2. **Event/queue:** Postgres-backed (`pg-boss` + append-only `events` + `LISTEN/NOTIFY`). ✓
3. **Model providers:** hosted LLM + embedding APIs via gateway; self-hosting deferred. ✓
4. **Reference vertical:** B2B SaaS. ✓
5. **Tenancy:** shared schema + `tenant_id` + Postgres RLS. ✓
6. **NBA refresh:** event-driven incremental + scheduled batch in worker (no heavy real-time pipeline). ✓
7. **Infra footprint:** one app image, one Postgres; Docker Compose / single small VM. ✓
8. **Custom fields:** metadata registry + JSONB (or typed value table), shared schema — **no schema-per-tenant**. ✓
9. **Toolchain (upgraded):** pnpm 12.30.1, TypeScript 7.1.2, Vitest 5.1.2, zod 4.6.7, @types/node 26. Lint via **oxlint** 1.98 — `typescript-eslint` 8.x does not support TS 7 yet. ✓
10. **Auth:** JWT (HS256 via `jose`) + scrypt password hashing; `POST /api/v1/auth/login` issues tokens; dev header identity behind `AUTH_DEV_HEADERS` (disable in prod). Login/dashboard pages served by the API server. ✓

**Still open:**
- Which hosted LLM provider is primary/fallback, and which one is approved for the initial tenant tier?
- Primary CPQ SOR for the reference integration (Salesforce CPQ vs. HubSpot CPQ vs. other)?
