# Capability Map: Action CRM Engine

Status: approved
Version: V1 (core) + V2 extensions (built, migrations 0027–0048)

The engine is one horizontal loop - *capture -> living record -> next-best-action -> execute with approval -> learn* - decomposed into independently testable modules. Module ids are stable and never renamed mid-initiative.

## Modules

| Module id | Responsibility | Depends on | Version |
|---|---|---|---|
| `platform-core` | Auth, tenancy, data store, API gateway, event bus, observability, model registry | - | V1 |
| `connectors` | Comms + SOR integrations: email, calendar, telephony, product events, vertical SORs, CPQ | `platform-core` | V1 |
| `capture` | Ingest, normalize, dedupe, entity resolution; append-only event log | `connectors` | V1 |
| `record-graph` | Living record: entities, relationships, per-field provenance + confidence, versioning | `capture` | V1 |
| `intelligence` | Extraction, enrichment, scoring, summarization, embeddings/RAG, NBA ranking, LLM orchestration | `record-graph` | V1 |
| `policy` | Permissions, compliance guardrails, approval gates, reversibility rules, audit | `platform-core` | V1 |
| `action-runtime` | Action library + execution (draft/send/book/update/quote), idempotency, rollback | `intelligence`, `record-graph`, `policy` | V1 |
| `learning` | Feedback capture, outcome attribution, eval harness, prompt/model improvement, drift | `action-runtime`, `intelligence` | V1 |
| `vertical-packs` | Per-vertical schema + action library + rules + eval sets | `record-graph`, `action-runtime`, `policy` | V1 |
| `gamification` | Quests/goals, points, badges, leaderboards, territory takeover contests | `record-graph`, `action-runtime`, `policy` | V1 |
| `auto-capture` | Auto-log calls/emails/meetings; propose field updates with provenance; review/apply flow | `capture`, `record-graph`, `intelligence`, `policy` | V2 |
| `revenue-intelligence` | Explainable forecast, pipeline risk, deal slippage reasons, quota attainment, next actions | `record-graph`, `intelligence`, `action-runtime` | V2 |
| `integration-hub` | Webhooks, outbound events, Slack/Teams notifications, external connectors | `platform-core`, `action-runtime`, `policy` | V2 |
| `conversational-actions` | Slack/email/chat commands to log, approve, create follow-ups, and query CRM safely | `integration-hub`, `action-runtime`, `policy` | V2 |
| `forecasting` | Pipeline projections, quota attainment, rollup forecasts by period | `record-graph` | V2 |
| `alert-engine` | Scheduled reminder/dunning rules, SLA/risk alerts, idempotent action creation | `action-runtime`, `policy` | V2 |

## Dependency direction

```
platform-core
 |- connectors -> capture -> record-graph -> intelligence
 |- policy
 |                                      \- action-runtime
 |                                           |- learning
 |                                           |- gamification
 |                                           |- vertical-packs
 |                                           |- alert-engine
 |                                           \- revenue-intelligence
 |- integration-hub --------------------------/
 \- auto-capture (uses capture + record-graph + intelligence + policy)
    conversational-actions (uses integration-hub + action-runtime + policy)
```

No cycles. Interfaces live at the boundary of the *provider* module.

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
11. `auto-capture` (V2)
12. `integration-hub` (V2)
13. `alert-engine` (V2)
14. `forecasting` (V2)
15. `revenue-intelligence` (V2, after forecasting/intelligence/action-runtime)
16. `conversational-actions` (V2, after integration-hub)
17. `cpq-configurator` + `inventory` (native rules layer over connectors CPQ; stock ledger ties fulfill/PO-receive)
18. `segments` + `cadences` (saved audiences + multi-step sequences over record-graph)
19. `custom-modules` (tenant-defined record types over record-graph, Studio-governed fields)
20. `omnichannel-inbound` (connectors: WhatsApp-style webhook + live chat into one inbox; mobile = PWA)
21. `ml-scoring` (intelligence: logistic regression over labeled records, stored models, Einstein-compatible scores)

## Scoping decisions

- **CPQ is an integration, not native.** `connectors` integrates the customer's CPQ system of record; `action-runtime` exposes `generate_quote`, `apply_discount`, `route_for_approval` as gated actions. Update: a native configurator rules layer (`cpq-configurator`, build order 17) now sits in front of the external CPQ — bundle/required/incompatible rules evaluated locally, external pricing still routed when configured.
- **B2B-first**, with vertical packs layered on. One reference vertical pack (B2B SaaS) proves the loop in V1.
- **Human-in-loop by default.** Autonomy is earned per action type via `learning` + `policy`.
- **Event-sourced record.** Append-only log is the source of truth; the living record is a projection.
- **Gamification is opt-in per tenant.** Quests, points, badges, and leaderboards are enabled via a tenant flag; reps never see gamified UI unless their tenant opts in.
- **V2 priority is market-driven:** auto-capture, revenue intelligence, integrations, and safe conversational actions come before broader portal/CPQ expansion.