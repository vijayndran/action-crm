# Implementation Plan: Action CRM Engine — V1

Source spec: `spec/SPEC-engine.md`
Capability map: `spec/capability-map.md`

## Approach

Build the loop vertically as early as possible: get one thin end-to-end path (email in → record update → one NBA → one approved action → outcome) working against the B2B SaaS reference vertical, then deepen each module. Avoid building all of any single module before the loop closes.

## Phases & Checkpoints

### Phase A — Foundation (`platform-core`)
- Tenancy, auth, config, event bus, Postgres, migration harness, observability, model registry.
- **Checkpoint A:** a tenant can be created; an event published and consumed with trace + cost logged.

### Phase B — Ingest (`connectors` + `capture`)
- Email + calendar connectors (OAuth), raw artifact storage, normalizer, entity resolution (F9).
- Append-only event log.
- **Checkpoint B:** forwarded email produces normalized events and resolved entities on replay.

### Phase C — Living record (`record-graph`)
- Projections, per-field provenance + confidence, versioning, `explain(field)`.
- **Checkpoint C:** record updates from events; every field explains its source; replay is deterministic.

### Phase D — Intelligence (`intelligence`)
- F1 extraction, F2 summarization, F3 stage/sentiment, F5 embeddings, F4 scoring, F6/F7 NBA ranking.
- **Checkpoint D:** extraction F1 and NBA top-3 hit rate meet eval gate on reference dataset.

### Phase E — Control (`policy`)
- Permissions, F10 guardrails, approval gates, audit, reversibility rules.
- **Checkpoint E:** unsafe-action rate = 0 on eval; every external action blocked unless authorized.

### Phase F — Act (`action-runtime`)
- Action library, executor, idempotency, rollback, draft generation (F8), CPQ adapter actions.
- **Checkpoint F:** draft → approve → send → rollback works end-to-end; CPQ quote against one SOR.

### Phase G — Learn (`learning`)
- Feedback capture, outcome attribution (F11), eval harness in CI, drift monitoring, prompt/model versioning.
- **Checkpoint G:** outcomes feed attribution; ranker improves on replay; eval blocks a planted regression.

### Phase H — Reference vertical (`vertical-packs`)
- B2B SaaS pack: schema, action library, rules, eval set. Agent orchestration (F12) behind approval.
- **Checkpoint H:** full E2E scenario passes; success criteria in spec §11 all green.

## Dependency graph

```
A → B → C → D → E → F → G
                 └──────┴→ H (after F; G in parallel)
```
Policy (E) can start after A in parallel with B–D because it depends only on `platform-core`; it must land before F.

## Risks & Mitigation

| Risk | Impact | Mitigation |
|---|---|---|
| Extraction quality too low → garbage record | High | Eval-gate F1 early (Checkpoint D); human-correction as training signal |
| Hallucinated actions / unsafe writes | High | Policy gate mandatory; autonomy off by default; unsafe-action eval |
| Entity resolution errors compound | High | Labeled pair eval (F9); conservative merge + manual split |
| CPQ integration complexity | Med | Adapter behind action contract; start with one SOR |
| Event-sourcing complexity slows V1 | Med | Keep projections simple; replay determinism test as guard |
| Model cost/latency | Med | Gateway caching, batching, per-tenant budgets, trace cost |
| Scope creep into CPQ/billing | Med | Deferred list enforced; integrations only |

## Parallelization

- After A: B/C/D (data path) and E (policy) run in parallel.
- After F: G and H run in parallel.
- Within D: F5 embeddings can start as soon as C lands.

## Verification gates

- Every phase: unit + contract tests green; trace + cost emitted.
- D and G: AI eval suite green (blocking).
- F: rollback + idempotency integration tests green.
- H: full E2E + all spec success criteria.

## Rollout

- Internal dogfood tenant → design-partner tenant (B2B SaaS) → general availability of the reference pack.
- Feature flags per module and per action type; autonomy per action type off by default.
