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

## Phase I — V2 market-driven modules (migrations 0027–0031)
- [x] I1: Auto-capture (ingest email/call/meeting → linked activity + pending field suggestions; review/apply/reject with provenance; idempotent re-ingest)
  - Verify: `tests/integration/v2.test.ts` auto-capture case; unit tests in `apps/server/src/v2.test.ts`
  - Files: `packages/db/migrations/0027_auto_capture.sql`, `packages/db/src/repos/autoCapture.ts`, `apps/server/src/index.ts`, `apps/server/src/v2.ts`
- [x] I2: Forecasting (weighted pipeline by stage/owner, month/quarter rollups, per-rep quotas, attainment, forecast snapshots)
  - Verify: integration forecasting case (weighted = 5400, attainment 35%)
  - Files: `0028_forecasting.sql`, `repos/forecasting.ts`, routes in `index.ts`
- [x] I3: Revenue intelligence (explainable deal health + risk signals, at-risk ranking, idempotent recommended follow-ups, forecast-risk vs quota)
  - Verify: integration revenue case (factors, deduped recommend, atRiskUsd)
  - Files: `0029_revenue_intelligence.sql`, `repos/revenueIntelligence.ts`, routes in `index.ts`
- [x] I4: Integration hub (webhook subscriptions, HMAC-signed deliveries, bounded retry → dead-letter, Slack incoming webhooks; events on stage change / approval requested / quote accepted / invoice overdue)
  - Verify: integration hub case against a local receiver (signature checked, slack text, dead-letter attempts=3, inactive sub skipped)
  - Files: `0030_integration_hub.sql`, `repos/integrationHub.ts`, dispatcher + hooks in `index.ts`
- [x] I5: Conversational actions (signed Slack commands summary/followup/log/approve/reject, identity linking, command audit; unmapped/bad signature rejected)
  - Verify: integration conversational case (signed commands, 401 bad sig/unmapped, 403 seller approve)
  - Files: `0031_conversational_actions.sql`, `repos/conversationalActions.ts`, routes in `index.ts`, parser in `v2.ts`
- [x] I6: V2 workspace UI (Capture review + Forecast & risk views; Settings: webhooks/deliveries/Slack identities)
  - Verify: page property tests + UI integration tests
  - Files: `apps/server/src/pages.ts`

## Phase J — Gamification, subscriptions, plan enforcement (migrations 0032–0033)
- [x] J1: Gamification — tenant opt-in flag, idempotent point awards (deal-close hook + activity hook + manual), quests with derived progress + claim rewards/badges, First Deal badge, leaderboard (monthly/lifetime, territory filter), territory takeover contests; 403 when disabled; UI view with admin tools, nav hidden unless enabled
  - Verify: `tests/integration/v3.test.ts` gamification case; unit tests in `apps/server/src/gamification.test.ts`
  - Files: `0032_gamification.sql`, `repos/gamification.ts`, `apps/server/src/gamification.ts`, routes + hooks in `index.ts`, UI in `pages.ts`
- [x] J2: Customer subscriptions — account/contract-linked records, MRR/ARR over active only, renewal flagging (<=30d), lifecycle trialing→active→past_due/cancelled with admin-only reactivation; UI view with MRR cards + create form
  - Verify: v3 subscriptions case; unit tests in `gamification.test.ts` (lifecycle section)
  - Files: `0033_subscriptions.sql`, `repos/subscriptions.ts`, `apps/server/src/subscriptions.ts`, routes/UI
- [x] J3: Plan enforcement — trial/pro/enterprise limits (users, active webhooks) enforced on `POST /api/v1/users` and webhook creation; `GET/PUT /api/v1/admin/plan`; Settings plan + users panel. (Self-signup already provisions a trial tenant + admin.)
  - Verify: v3 plan case (trial 403s, upgrade lifts limits)
  - Files: `index.ts` (PLAN_LIMITS + routes), `pages.ts` (plan-settings)

## Phase K — Collaboration, routing, portal expansion, PWA (migrations 0034–0036)
- [x] K1: Knowledge base — dedicated articles table, draft/publish/archive lifecycle, search; portal Help Center consumes published only
  - Verify: v4 knowledge case; Files: `0034_knowledge_chatter_territory.sql`, `repos/knowledge.ts`, routes + `#knowledge` view
- [x] K2: Chatter — record posts, comments, @mention parsing/resolution, follows + feed + mentions; `#chatter` view
  - Verify: v4 chatter case; unit tests in `collab.test.ts`
- [x] K3: Territory management — JSON criteria matcher, auto-assign owner+territoryId on account/lead create+patch, reps, manual assign, rep-scoped account list; Settings panel
  - Verify: v4 territory case; unit tests in `collab.test.ts`
- [x] K4: Omnichannel routing + SLA — queues with response/resolution targets, priority rules (user/queue/round-robin) evaluated on case creation, SLA records with breach-on-read, manual assign; Settings panel
  - Verify: v4 omnichannel case; unit tests in `collab.test.ts`
- [x] K5: Customer portal expansion — profile read + pending-review change requests (admin approve applies), quotes list/detail/respond (accept/decline, expiry + terminal guards, accepts emit quote.accepted), documents by email match, knowledge search/detail; public pages under `/portal/*`. Also fixed pre-existing bug: portal tenant resolution queried the RLS app pool (admin pool now).
  - Verify: v4 portal cases
- [x] K6: PWA shell — manifest + icon + service worker (shell/API cache, offline write queue for activities/actions/chatter with background-sync replay), registered from the app page
  - Verify: v4 PWA case (assets served, manifest linked)
- [x] K7: Vertical pack selection — `GET /meta/packs`, `PUT /admin/pack` (validates + seeds pack fields); Settings selector. All four packs were already defined/tested as data.
  - Verify: v4 packs case; `packages/vertical-packs` tests
- [x] K8: Integration suite parallelism — per-file tenant/email/seed-ID isolation for the 9 seed-sharing suites + migrate-once global setup + worker cap; suite passes in parallel (~30s vs ~254s serial)
  - Verify: `pnpm --filter @engine/server run test:integration` (default parallel) green on a fresh DB

## Phase L — Vendor/partner portals, Einstein AI, CPQ layer, SSO (migrations 0037–0040)
- [x] L1: Vendor portal — separate vendor users + server sessions (HS256 JWT, hashed session tokens), catalog (admin-created rows, vendor updates own price/stock/active), vendor invoices (submitted→approved→paid), purchase orders (sent→acknowledged→shipped→invoiced); `/vendor-portal` page
  - Verify: v5 vendor case (ownership 404s, transition 409s, logout invalidates)
- [x] L2: Partner portal — registration/login, deal registrations (admin approve creates + links a CRM deal), MDF lifecycle pending→approved→paid; `/partner-portal` page
  - Verify: v5 partner case
- [x] L3: Einstein AI — ai_scores table; heuristic lead scoring, win probability (intelligence scorer), next-best-action (intelligence ranker) with stored factors; latest-scores endpoint; batch compute; Forecast view AI card
  - Verify: v5 einstein case; unit tests in `portal-ai.test.ts`
- [x] L4: CPQ integration layer — per-tenant config (API key never returned), generate_quote / apply_discount (policy threshold auto-approve) / route_for_approval as idempotent action-runtime actions
  - Verify: v5 cpq case
- [x] L5: SSO (OIDC) — env-gated authorize/callback, RS256 id_token verification vs JWKS, signed state, find-or-create user (plan limit enforced), app JWT via fragment redirect; login page SSO button
  - Verify: v5 SSO case against a mock IdP (JWKS + token endpoints); unit tests in `portal-ai.test.ts`

## Phase M — Deferred-item completion (migrations 0041–0042)
- [x] M1: Portal account security — email verification tokens, enumeration-safe password reset (revokes sessions), TOTP MFA with replay protection for vendor + partner; registration sends verification email (env-gated enforcement)
  - Verify: v6 vendor security case (planted-token reset/verify, MFA enroll→confirm→challenge→replay→disable)
- [x] M2: Vendor catalog ops — CSV import (own SKUs only), >20% price moves pend for admin approve/reject; partner commissions by tier on closed linked deals
  - Verify: v6 catalog import + commissions cases
- [x] M3: Collab deferred — KB version snapshots/history, ratings, attachments; chatter attachment URLs + mention emails; territory hierarchy (parent/subtree), quotas + attainment, transfer
  - Verify: v6 knowledge/territory cases; unit tests in `collab.test.ts`
- [x] M4: Omnichannel least-busy assignment + SLA escalation actions; Einstein real-time rescore on stage change
  - Verify: v6 omnichannel/einstein cases
- [x] M5: Portal signing + document download log/expiry (410), record shares (additive), inbound sync upsert (`CRM_SYNC_KEY`), CPQ HTTP routing with mock fallback
  - Verify: v6 portal/shares/sync/CPQ cases
- [x] M6: SAML 2.0 SP — metadata/login/ACS via @node-saml/node-saml, signed RelayState tenant binding, signature enforced with IdP cert (unsigned dev mode flagged), find-or-create via shared SSO provisioning
  - Verify: v6 SAML case against a properly signed mock response (xml-crypto test IdP)

## Phase N — SuiteCRM parity gaps (migration 0043)
- [x] N1: Campaign send throttle — per-campaign sends/minute cap enforced in the approval send loop (rolling window over executed actions); excess recipients defer to the next approval
- [x] N2: Projects & tasks — new entity types, CRUD + linkage counts, `#projects` view
- [x] N3: Calendar — `/api/v1/calendar?month=` aggregating activities/cases/tasks/deals; `#calendar` month grid
- [x] N4: Studio — custom-field-def CRUD (admin) + generic record custom-field PATCH with def validation; Settings builder panel
- [x] N5: Security groups — groups/members, record restriction stamp, enforcement on account/deal/case detail reads (members/owner/admins only)
- [x] N6: Customer portal auth — portal_users/sessions linked to person records; register/login/logout/me + reset/verify/MFA via shared portal-security loop; session-aware portal APIs with email-match fallback; portal landing auth card
  - Verify: `tests/integration/v7.test.ts` (all six gaps); full parallel suite green

## Phase O — Packs, refresh tokens, work orders (migration 0044)
- [x] O1: Distribution, Healthcare, and Logistics vertical packs (data + generic pack property tests cover them) — every FEATURES-listed pack now defined and selectable
- [x] O2: Refresh tokens — hashed rotating tokens issued at login/signup/SSO, reuse detection revokes all user tokens, password change/reset revokes all, SPA refresh-on-401 with single-flight + retry
  - Verify: v8 refresh case (rotation, reuse kill-all, logout revoke)
- [x] O3: Field-service work orders — work_order entity, scheduling with double-booking conflict detection, status lifecycle (scheduled→dispatched→in_progress→completed/cancelled), dispatch-by-day grouping, calendar kind, `#workorders` view
  - Verify: v8 work-order case (conflict 409, transitions, dispatch, calendar)

## Phase P — Deferred completion (migrations 0045–0046)
- [x] P1: Earned-autonomy capture auto-apply — per-tenant field allowlist + confidence threshold; applied suggestions carry provenance + audit; admin policy endpoints + Settings panel
- [x] P2: Work-order parts inventory — parts CRUD, attach quantities, stock deducted on completion (insufficient stock blocks)
- [x] P3: KB publish approval (draft→pending_review→published, approver-gated), version history, ratings, attachments
- [x] P4: Chatter groups (membership-gated posts/feed) + hashtags (extract/search); mention emails + attachment URLs from Phase K follow-through
- [x] P5: Territory hierarchy (parent/subtree), per-period quotas + attainment rollups, account transfer
- [x] P6: Omnichannel skill routing (queue-type skill, least-busy) + SLA escalation actions + queue case lists; Einstein narrative endpoint (gateway model or template fallback)
- [x] P7: Portal quote counter-offers (submit/decide; accept applies proposed total); CPQ external HTTP routing with mock fallback
  - Verify: `tests/integration/v9.test.ts`; full parallel suite green (109 tests, worker cap 4 after connection-limit flakes at 8)

## Phase Q - Worker digests, email flows, analytics (migration 0047)
- [x] Q1: Worker-driven digests - `processDueDigests()` in the pg-boss worker tick (email + last_sent_at stamp), tenant-scoped manual trigger for ops/tests
- [x] Q2: Auto-response emails - portal lead/contact submissions and quote counter-offers acknowledged (best-effort, never blocks the request); SLA escalation emails the case owner
- [x] Q3: KB view analytics - portal reads increment `view_count`, surfaced in the internal Knowledge table
- [x] Q4: Document version history - per-field lineage endpoint + History panel in the Documents view
  - Verify: `tests/integration/v10.test.ts` (mock mail capture); full parallel suite green (114 tests)

## Phase R - Completion batch (migrations 0048 + 0046 follow-up)
- [x] R1: Portal lead scoring + territory assignment on submission (portal + internal leads both scored)
- [x] R2: Portal KB ratings for customers (session or email-keyed, deduped) + KB analytics endpoint
- [x] R3: Alert escalation chains (delayed follow-up actions from scheduled rules, worker + manual trigger) + workflow rule templates; omnichannel supervisor queue view in Settings
- [x] R4: Document folders (CRUD, assign, list filter, Documents view filter + create)
- [x] R5: Dispatch route sequencing (nearest-neighbour over stop coordinates, scheduled-order fallback) + parts purchasing (stock receipt) and low-stock filter
  - Verify: `tests/integration/v11.test.ts`; full parallel suite green (119 tests; internal KB rating upsert adapted to partial unique indexes)

## Phase S - Zoho-gap closure (migrations 0049, 0050, 0051)
- [x] S3: CPQ configurator rules (`bundle_discount`/`required_product`/`incompatible`, `evaluateConfiguration`, `/cpq/configure`) + inventory ledger (stock tie-ins on fulfill/PO-receive/adjustments, backorders via 0051)
- [x] S2: Segments (saved conditions + evaluate) + cadences (multi-step enroll/process, worker tick, Settings UI)
- [x] S1: Custom modules (registry + generic records API honoring Studio defs, cascade delete, Settings UI)
- [x] S4: Omnichannel inbound (WhatsApp-style webhook w/ `OMNI_WEBHOOK_KEY` + chatter linking, public `/live-chat` widget, unified inbox timeline); mobile remains the installable PWA
- [x] S5: ML training - logistic regression (`trainLogistic`/`predictLogistic`), `ai_models` store, train/predict endpoints writing Einstein scores with feature contributions
  - Verify: `tests/integration/v12.test.ts` (segments/cadences/modules/omnichannel/ML) + `tests/integration/v13.test.ts` (CPQ/inventory/fulfill/backorder); full parallel suite green (129 tests, 30 files)

## Phase T - Quick-wins parity tier (migration 0052)
- [x] T1: Recycle bin - soft delete via `entities.deleted_at` (list/get/find filters exclude trashed), restore + permanent delete endpoints and Settings panel
- [x] T2: Record field history endpoint over the provenance model (`listEntityFieldHistory`, current-favoring tiebreak) + module-records History button
- [x] T3: Studio validation enforcement on writes - type/enum checks in `PATCH /records/:id/fields`, required-on-create for module records
- [x] T4: Forecast categories (pipeline/best_case/commit/closed/omitted) with per-deal override field and Forecast-view chips
- [x] T5: Price books (books + per-product entries, catalog comparison in UI)
- [x] T6: Mass update/delete/transfer (segment- or list-targeted, ≤500, validated) + duplicate scan/dismiss/merge (email/phone/name similarity, merge folds fields and trashes duplicates)
  - Verify: `tests/integration/v14.test.ts` (7 tests); unit `forecastCategories.test.ts` + `dedupe.test.ts`; full parallel suite green (136 tests, 31 files)
