# Task List: Action CRM Engine — V1

Ordered by dependency. Each task is one focused session, ≤5 files, with acceptance + verification.

## Phase A — platform-core
- [x] A1: Monorepo scaffold (pnpm + turbo, tsconfig, oxlint, CI skeleton)
  - Acceptance: `pnpm turbo run build` passes on empty packages.
  - Verify: `pnpm turbo run build && pnpm turbo run lint`
  - Files: `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `.oxlintrc.json`, `.github/workflows/ci.yml`
- [x] A2: Postgres schema + migration harness + repositories
  - Acceptance: `pnpm --filter @engine/db migrate` creates core tables; seed loads.
  - Verify: `pnpm --filter @engine/db migrate && pnpm --filter @engine/db seed`
  - Files: `packages/db/**`
- [x] A3: Tenancy + auth middleware
  - Acceptance: requests scoped to tenant; cross-tenant access denied.
  - Verify: integration test `tests/integration/tenancy.test.ts`
  - Files: `packages/platform-core/**`, `apps/api/**`
- [x] A4: Event bus (Postgres/pg-boss) publish/consume + trace/cost logging
  - Acceptance: event round-trips with trace id; cost recorded.
  - Verify: `tests/integration/bus.test.ts`
  - Files: `packages/platform-core/bus/**`
- [x] A5: Model registry + LLM gateway adapter (provider-agnostic)
  - Acceptance: gateway routes to ≥1 provider; logs `{model,promptVersion,cost,latency}`.
  - Verify: `tests/integration/gateway.test.ts`
  - Files: `packages/platform-core/gateway/**`

## Phase B — connectors + capture
- [x] B1: Email connector (OAuth, webhook ingest)
  - Acceptance: forwarded email stored as raw artifact + emitted event.
  - Verify: mocked-provider integration test
  - Files: `packages/connectors/email/**`
- [x] B2: Calendar connector
  - Acceptance: events ingested as activities.
  - Verify: integration test
  - Files: `packages/connectors/calendar/**`
- [x] B3: Normalizer (raw → canonical events)
  - Acceptance: deterministic canonical events; schema-validated.
  - Verify: `tests/unit/normalizer.test.ts`
  - Files: `packages/capture/normalize/**`, `packages/contracts/**`
- [x] B4: Entity resolution / dedupe (F9)
  - Acceptance: precision/recall ≥ gate on labeled pairs; conservative merge.
  - Verify: `pnpm --filter @engine/capture test`
  - Files: `packages/capture/resolve/**`
- [x] B5: Append-only event log + replay
  - Acceptance: replay reproduces identical event sequence.
  - Verify: `tests/integration/replay.test.ts`
  - Files: `packages/capture/log/**`

## Phase C — record-graph
- [x] C1: Projections (entity + field-with-provenance)
  - Acceptance: events project to current state; fields carry provenance.
  - Verify: `tests/integration/projection.test.ts`
  - Files: `packages/record-graph/projections/**`
- [x] C2: `explain(field)` API
  - Acceptance: returns source+confidence for 100% of AI-written fields.
  - Verify: `tests/unit/explain.test.ts`
  - Files: `packages/record-graph/explain/**`
- [x] C3: Versioning + supersede semantics
  - Acceptance: new value supersedes old with lineage; old retained.
  - Verify: `tests/unit/versioning.test.ts`
  - Files: `packages/record-graph/versioning/**`

## Phase D — intelligence
- [x] D1: Extraction F1 (entities, commitments, objections)
  - Acceptance: entity F1 + commitment recall ≥ gate on golden set.
  - Verify: `pnpm --filter @engine/intelligence eval -- F1`
  - Files: `apps/ml/extract/**`
- [x] D2: Summarization F2 (grounded, cited)
  - Acceptance: groundedness ≥ gate; citations resolve.
  - Verify: `pnpm --filter @engine/intelligence eval -- F2`
  - Files: `apps/ml/summarize/**`
- [x] D3: Sentiment/intent/stage F3
  - Acceptance: macro-F1 ≥ gate; calibration ECE ≤ gate.
  - Verify: eval `-- F3`
  - Files: `apps/ml/classify/**`
- [x] D4: Embeddings + pgvector index (F5)
  - Acceptance: recall@k ≥ gate on query set.
  - Verify: eval `-- F5`
  - Files: `apps/ml/embed/**`, `packages/db/vector/**`
- [x] D5: Deal scoring F4 (win prob, risk, decay)
  - Acceptance: AUC ≥ gate; calibrated.
  - Verify: eval `-- F4`
  - Files: `apps/ml/score/**`
- [x] D6: NBA candidate gen + ranking F6/F7
  - Acceptance: top-3 hit rate beats static baseline by measured margin.
  - Verify: eval `-- F6,F7`
  - Files: `apps/ml/nba/**`

## Phase E — policy
- [x] E1: Permission model + `authorize`
  - Acceptance: every external action requires an allow decision.
  - Verify: `tests/unit/policy-authorize.test.ts`
  - Files: `packages/policy/authz/**`
- [x] E2: Guardrails F10 (PII/PHI, compliance, prompt-injection)
  - Acceptance: detection recall ≥ gate; unsafe-action rate = 0 on eval.
  - Verify: eval `-- F10`
  - Files: `packages/policy/guard/**`
- [x] E3: Approval gates + audit log
  - Acceptance: unapproved external writes blocked; audit immutable.
  - Verify: `tests/integration/approval.test.ts`
  - Files: `packages/policy/approval/**`

## Phase F — action-runtime
- [x] F1t: Action library + executor (idempotent)
  - Acceptance: duplicate delivery → single execution via idempotency key.
  - Verify: `tests/integration/idempotency.test.ts`
  - Files: `packages/action-runtime/exec/**`
- [x] F2t: Rollback / reversibility
  - Acceptance: executed action rolls back to prior state.
  - Verify: `tests/integration/rollback.test.ts`
  - Files: `packages/action-runtime/rollback/**`
- [x] F3t: Draft generation F8
  - Acceptance: acceptance-rate/edit-distance ≥ gate; grounded.
  - Verify: eval `-- F8`
  - Files: `apps/ml/draft/**`
- [x] F4t: CPQ adapter actions (quote/discount/approval)
  - Acceptance: `generate_quote` works against one CPQ SOR; gated by policy.
  - Verify: `tests/integration/cpq.test.ts`
  - Files: `packages/connectors/cpq/**`

## Phase G — learning
- [x] G1: Feedback capture + outcome attribution F11
  - Acceptance: outcomes attributed to actions with accuracy ≥ gate.
  - Verify: eval `-- F11`
  - Files: `packages/learning/attribute/**`
- [x] G2: Eval harness in CI (blocking)
  - Acceptance: planted regression fails CI.
  - Verify: CI run with injected regression
  - Files: `packages/learning/eval/**`, `.github/workflows/eval.yml`
- [x] G3: Drift monitoring + prompt/model versioning
  - Acceptance: drift alert fires on shifted distribution.
  - Verify: `tests/integration/drift.test.ts`
  - Files: `packages/learning/drift/**`

## Phase H — vertical-packs (B2B SaaS reference)
- [x] H1: B2B SaaS pack (schema + action library + rules + eval set)
  - Acceptance: pack loads; actions and rules resolve.
  - Verify: `tests/integration/pack-saas.test.ts`
  - Files: `packages/vertical-packs/b2b-saas/**`
- [x] H2: Agent orchestration F12 (approval-gated)
  - Acceptance: multi-step task completes; unsafe-action rate = 0.
  - Verify: eval `-- F12`
  - Files: `apps/ml/agent/**`
- [x] H3: Full E2E scenario
  - Acceptance: email → record → NBA → approved send → outcome → ranker update; all spec §11 criteria green.
  - Verify: `pnpm turbo run test:e2e`
  - Files: `tests/e2e/**`
