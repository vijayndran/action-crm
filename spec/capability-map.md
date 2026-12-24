# Capability Map: Action CRM Engine

Status: approved
Version: V1

The engine is one horizontal loop — *capture → living record → next-best-action → execute with approval → learn* — decomposed into independently testable modules. Module ids are stable and never renamed mid-initiative.

## Modules

| Module id | Responsibility | Depends on |
|---|---|---|
| `platform-core` | Auth, tenancy, data store, API gateway, event bus, observability, model registry | — |
| `connectors` | Comms + SOR integrations: email, calendar, telephony, product events, vertical SORs, CPQ | `platform-core` |
| `capture` | Ingest, normalize, dedupe, entity resolution; append-only event log | `connectors` |
| `record-graph` | Living record: entities, relationships, per-field provenance + confidence, versioning | `capture` |
| `intelligence` | Extraction, enrichment, scoring, summarization, embeddings/RAG, NBA ranking, LLM orchestration | `record-graph` |
| `policy` | Permissions, compliance guardrails, approval gates, reversibility rules, audit | `platform-core` |
| `action-runtime` | Action library + execution (draft/send/book/update/quote), idempotency, rollback | `intelligence`, `record-graph`, `policy` |
| `learning` | Feedback capture, outcome attribution, eval harness, prompt/model improvement, drift | `action-runtime`, `intelligence` |
| `vertical-packs` | Per-vertical schema + action library + rules + eval sets | `record-graph`, `action-runtime`, `policy` |
| `gamification` | Quests/goals, points, badges, leaderboards, territory takeover contests | `record-graph`, `action-runtime`, `policy` |

## Dependency direction

```
platform-core
 ├─ connectors → capture → record-graph → intelligence
 ├─ policy
 └──────────────┴────────────────────────┴─ action-runtime
├─ learning
                                                  ├─ gamification
                                                  └─ vertical-packs
```

No cycles. Interfaces live at the boundary of the *provider* module (e.g. the `intelligence` spec owns its model-serving contract).

## Build order

1. `platform-core`
2. `connectors`
3. `capture`
4. `record-graph`
5. `intelligence`
6. `policy`
7. `action-runtime`
8. `learning`
9. `gamification` (after `record-graph` + `action-runtime` + `policy`)
10. `vertical-packs` (in parallel once `action-runtime` lands)

## Scoping decisions

- **CPQ is an integration, not native.** `connectors` integrates the customer's CPQ system of record; `action-runtime` exposes `generate_quote`, `apply_discount`, `route_for_approval` as gated actions. Native CPQ is deferred.
- **B2B-first**, with vertical packs layered on. One reference vertical pack (B2B SaaS) proves the loop in V1.
- **Human-in-loop by default.** Autonomy is earned per action type via `learning` + `policy`.
- **Event-sourced record.** Append-only log is the source of truth; the living record is a projection.
