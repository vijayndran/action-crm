# Action CRM - Feature Inventory

Status legend: **Built** (implemented and verified), **Partial** (works, known limits), **Stub** (interface only / dev mock), **Gap** (design shows it, not built).

## 1. Core engine (product core, tenant-agnostic)

| Feature | Status | Notes |
|---|---|---|
| Record graph: entities + field values with provenance | Built | Every field carries source, confidence, model, prompt version, observed time |
| `explain(field)` API | Built | Source + confidence for 100% of AI-written fields |
| Versioning / supersede semantics | Built | Old values retained in lineage; current view = no successor |
| Entity resolution / dedupe | Built | Conservative merge with precision/recall gate |
| Append-only event log + replay | Built | Replay reproduces the identical event sequence |
| Projections | Built | Events project to current state |
| Normalizer (raw -> canonical events) | Built | Schema-validated, deterministic |
| Deal scoring (win probability, risk, decay) | Built | Transparent logistic prior; calibrated, bounded, monotone (property-tested) |
| NBA candidate generation + ranking | Built | Includes follow-up, proposal, champion, renewal (60-day watch), churn-save |
| Extraction / summarization / classification | Built | Eval harness with gates |
| Embeddings + pgvector search | Built | |
| LLM gateway (provider-agnostic) | Built | Logs model, prompt version, cost, latency |
| Grounded draft generation | Built | Contact-personalized, no internal amounts, deterministic template fallback |
| Feedback capture + outcome attribution | Built | Outcomes ledger drives win rate |
| Drift monitoring + prompt/model versioning | Built | |

## 2. Backend and data

| Feature | Status | Notes |
|---|---|---|
| Fastify API, ~45 route groups | Built | Tenant-scoped by default; explicit public allowlist |
| Postgres with forced RLS on tenant tables | Built | Cross-tenant reads returned zero rows in tests |
| Multi-tenant auth (JWT) | Built | 8h expiry |
| Action runtime: idempotent execution | Built | Unique (tenant, idempotency key): at most one send per request |
| Rollback / reversibility | Built | |
| Policy engine (fail-closed) | Built | Role rules; $100k quote / 20% discount thresholds |
| Approval gates | Built | Proposed -> approved/rejected -> executed |
| Audit ledger | Built | Append-only (no UPDATE/DELETE in code), seq-ordered, integrity check, CSV export |
| CPQ adapter (quote / discount / approval) | Built | |
| Products, orders, invoices, payments, refunds, shipments | Built | Server-side pricing; order numbers; payment gateway webhooks |
| Campaigns (one action per recipient) | Built | Approver-gated, send-time confirm |
| Calls + telephony webhook + screen pop | Built | Mock/Twilio providers |
| Email/calendar connector (ingest) | Built | OAuth + webhook ingestion |
| Inbox suggestion materialization | Built | Incremental refresh (changed deals only), policy-aware watch window |
| Read cache (3s TTL, write-invalidated) | Built | Warm reads ~30ms |
| PostgreSQL field projection on hot endpoints | Built | Cold reads 2-8x faster after projection |
| pg-boss event bus + optional background worker | Built | Worker refreshes inboxes off-request and delivers due report digests by email (`ENABLE_WORKER=true`); manual trigger `POST /api/v1/admin/digests/process` |
| Saved reports + report builder + forecast projection | Built | |
| Forecasting v2: weighted pipeline by stage/owner, period rollups, quotas, attainment, snapshots | Built | `GET /api/v1/forecast/pipeline|attainment|quotas|snapshots`; stage probabilities 10/25/50/75/100 |
| Revenue intelligence: explainable deal health + risk signals, at-risk ranking, recommended actions, forecast-risk | Built | `GET /api/v1/revenue/deal-health|at-risk|forecast-risk`, `POST /api/v1/revenue/actions/recommend` (proposed, idempotent) |
| Auto-capture: ingest email/call/meeting, linked activity, proposed field updates with provenance, review/apply/reject | Built | `POST /api/v1/capture/ingest`, `GET /api/v1/capture/suggestions`, apply/reject; never auto-applies |
| Integration hub: webhook subscriptions, HMAC-signed deliveries with retry/dead-letter, Slack/Teams incoming webhooks | Built | `POST/GET/DELETE /api/v1/integrations/webhooks`, deliveries + retry; emits on stage change, approval requested, quote accepted, invoice overdue |
| Conversational actions: signed Slack commands (summary/followup/log/approve/reject), identity linking, command audit | Built | `POST /api/v1/integrations/slack/commands`, `POST/GET/DELETE /api/v1/integrations/identities` |
| Gamification: points (deal-close/activity/manual), quests, badges, leaderboard, territory contests | Built | Opt-in per-tenant flag (403 when disabled); idempotent awards; First Deal badge automatic; monthly/lifetime leaderboard reset per tenant |
| Customer subscriptions: MRR/ARR, lifecycle transitions, renewal flagging | Built | Linked to account + contract entities; active-only MRR; admin-only reactivation from cancelled |
| Workspace plan enforcement (trial/pro/enterprise) | Built | Trial 5 users/1 webhook, Pro 50/10, Enterprise unlimited; enforced on `POST /api/v1/users` and webhook creation; `GET/PUT /api/v1/admin/plan` |
| Knowledge base (articles, publish/archive, search) | Built | Dedicated table; draft→published→archived; published articles feed the customer portal Help Center |
| Chatter (posts, comments, @mentions, follows, feed) | Built | Record-scoped threads; @email/@handle mentions create mention records; authors auto-follow; feed = followed records |
| Territory management (criteria, reps, auto-assignment) | Built | JSON criteria (equals/contains/gte/lte) evaluated on account/lead create+patch; first match stamps territoryId + owner; rep-scoped account endpoint |
| Omnichannel routing + SLA (queues, rules, breach tracking) | Built | Priority-ordered rules (user/queue/round-robin) on case creation; SLA clocks from queue targets; breach computed on read; manual assign endpoint |
| Customer portal: quotes/documents/knowledge/profile | Built | Email-matched access (no visual auth in V1 by design); quote accept/decline with expiry + terminal-state guards; profile changes pending-review via admin queue |
| Vertical pack selection | Built | All 4 packs defined (B2B SaaS, Agency, Fintech, Field Service); `GET /meta/packs`, `PUT /admin/pack` seeds pack fields |
| PWA shell (manifest, service worker, offline queue) | Built | Installable manifest + icon; SW caches shell/API GETs; offline write queue (activities/actions/chatter) with background-sync replay |
| Vendor portal (auth, catalog, invoices, purchase orders) | Built | Separate vendor JWT + server sessions; vendors update only their catalog rows, submit invoices (submitted→approved→paid), acknowledge/ship POs; admin catalog/PO creation + invoice review |
| Partner portal (registration, deal registration, MDF) | Built | Partner JWT auth; deals registered→approved (creates linked CRM deal) /rejected; MDF pending→approved→paid |
| Einstein AI scores (lead score, win probability, next-best-action) | Built | Heuristic, explainable factors stored per score; batch compute; forecast view shows recent scores |
| CPQ integration layer (config + gated actions) | Built | Per-tenant CPQ config (key never returned); generate_quote / apply_discount (threshold auto-approve) / route_for_approval via action-runtime with idempotency |
| SSO (OIDC) sign-in + provisioning | Built | Authorization-code flow, RS256 id_token verified against JWKS, signed state; find-or-create user in tenant (plan limit applies); env-gated (`SSO_ISSUER_URL/CLIENT_ID/CLIENT_SECRET`), 503 when unconfigured |
| SAML 2.0 SSO (SP metadata, login, ACS) | Built | `@node-saml/node-saml` SP; signature enforced when `SAML_IDP_CERT` set (`SAML_ALLOW_UNSIGNED=true` dev-only escape hatch); same find-or-create provisioning; metadata at `/api/v1/auth/saml/metadata` |
| Portal account security (verify, reset, TOTP MFA) | Built | Vendor + partner: email verification tokens, enumeration-safe password reset (revokes sessions), TOTP MFA with replay protection, env-gated verification requirement |
| Vendor catalog ops (CSV import, price approvals) | Built | Own-SKU updates only; >20% price moves pend for admin approval |
| Partner commissions | Built | Tier rates (gold 10% / silver 7% / bronze 5%) on approved deals; earned when linked CRM deal closes |
| KB versions, ratings, attachments | Built | Pre-edit snapshots with history endpoint; helpful/not-helpful ratings; attachment URLs |
| Territory hierarchy, quotas, transfer | Built | Parent/child territories with subtree rollups; per-period quotas + attainment; account transfer between territories |
| Omnichannel least-busy + SLA escalation | Built | `least_busy` assignee picks fewest-open-cases candidate; admin escalation creates idempotent `escalate_risk` actions for breached cases |
| Einstein real-time rescore | Built | Win-probability + next-best-action recomputed on every deal stage change |
| Portal quote signing + document control | Built | Typed-name signatures recorded per quote; document download logging, expiry filtering/enforcement (410) |
| Record shares + inbound sync | Built | Additive per-record user shares (CRUD + shared-with-me); key-authenticated inbound upsert by external source/id (`CRM_SYNC_KEY`, tenant via portal param) |
| CPQ HTTP routing | Built | Per-tenant external CPQ endpoint from config (falls back to mock when unset); tenant resolved from the quoted deal |
| Refresh tokens (rotating, reuse-detecting) | Built | Login/signup/SSO issue 30-day refresh tokens (hashed at rest); rotation on use; replay of a rotated token revokes all user tokens; password change/reset revokes all |
| Field-service work orders | Built | Work-order entity with technician scheduling, double-booking conflict detection (409 with conflicting id), status lifecycle, dispatch-by-day grouping, calendar integration, `#workorders` view |
| Capture earned autonomy | Built | Per-tenant auto-apply allowlist + confidence threshold (`GET/PUT /api/v1/admin/capture-policy`); applied suggestions carry provenance + audit |
| Work-order parts inventory | Built | Parts CRUD, attach quantities to work orders, stock deducted on completion (insufficient stock blocks completion) |
| KB publish approval + ratings | Built | draft→pending_review→published (approvers only from review); helpful ratings with summaries |
| Chatter groups + hashtags | Built | Groups with membership-gated posting/feed inclusion; hashtag extraction + tag search |
| Territory hierarchy/quota/transfer | Built | Parent/child territories with subtree rollups, per-period quotas + attainment, account transfer |
| Omnichannel skill routing + SLA escalation | Built | `skill` assignees matched by queue-type skill tag (least busy wins); admin escalation creates idempotent follow-ups for breached SLAs |
| Einstein narrative | Built | Evidence-based deal/lead summary from latest scores (model via gateway when configured, template fallback) |
| Portal quote counter-offers | Built | Customers propose totals/messages; admin accept applies the price, reject closes |
| Auto-response + breach emails | Built | Portal lead/contact submissions and quote counter-offers acknowledged by email; SLA escalation emails the case owner (best-effort, never blocks the request) |
| KB view analytics | Built | Portal article reads increment `view_count`; surfaced in the internal Knowledge table |
| Document version history | Built | Per-field lineage (value/source/confidence/model/observed) via `GET /api/v1/documents/:id/history`, rendered in the Documents view |
| Campaign send throttle | Built | Optional per-minute cap per campaign; approval sends up to the rolling-minute allowance and defers the rest (re-approve to continue) |
| Projects & tasks | Built | Project/task entities with status/priority/assignee/due dates; project detail aggregates task counts |
| Calendar | Built | Month aggregation across activities, case dues, task dues, and expected deal closes |
| Studio (custom field builder) | Built | Field-def CRUD per record type (admin), values set via `PATCH /records/:id/fields` with provenance; defs now enforced on write — type checks (number/date/bool), enum options, and `required` on module-record create |
| Security groups (restrictive ACL) | Built | Groups + members; grouped records readable only by members/owner/admins on detail endpoints |
| Customer portal auth | Built | Contact-linked accounts with verification, reset, TOTP MFA, sessions; session-scoped portal APIs with legacy email-match fallback |
| CSV import: contacts, accounts, deals | Built | Header auto-mapping for Salesforce, HubSpot, Dynamics, Pipedrive, Zoho, Freshsales exports; dry-run; dedupe; import provenance |
| Per-tenant policy settings (renewal watch days, churn-save) | Built | Persisted and read by the inbox engine |
| Per-tenant localization (LIoN) | Built | 10 ASEAN country profiles; locale-aware number/date/time formatting; USD remains the stored unit |
| Rep quotas | Built | Admin-managed, drives attainment |
| Report digests | Built | Daily/weekly schedules delivered through notifications |
| Sample-data onboarding | Built | Idempotent, includes renewal fields |

## 3. Workspace UI (sales/product UI)

| Screen | Status | Notes |
|---|---|---|
| Login (+ MFA step, password reset) | Built | |
| Home | Built | Focus queue, stage rail, quick actions |
| Dashboard | Built | KPI strip, trend, SLA, stage provenance, top accounts, customizable applets |
| Accounts + Account Detail | Built | Export, segment pills, owner/health/last activity, provenance, edit modal |
| Action Inbox | Built | Master-detail, categories, search, AI draft, review-before-send |
| Approvals (+ approved / rejected / all) | Built | Bulk selection, provenance panel, confirm gate |
| Pipeline + Deal Detail | Built | Board/list, owner filter, stage bar, simulator link |
| Deal Desk Simulator | Built | Real policy engine; submits real quote actions |
| Orders (All / Fulfillment / Billing) | Built | Provisioning checklist, invoice ledger |
| Campaigns + Campaign Detail | Built | Attribution, engagement ledger |
| Calls | Built | Ledger, call brief, live list, coaching signals |
| People | Built | Buying groups, KPIs, CSV import |
| Activity | Built | Merged stream (touchpoints + ledger events), filters, log note |
| Audit Log | Built | Category/severity filters, inspector, verify integrity, export |
| Reports (Detail / Executive brief / Deal desk) | Built | Team filter, quotas, digest, forecast series, bottlenecks |
| Capture review | Built | Pending auto-captured field updates with evidence/confidence, Apply/Reject, nav badge |
| Forecast & risk | Built | Period-weighted pipeline by stage, won/quota attainment, at-risk deals with health factors, recommend follow-ups |
| Settings: Integrations & webhooks + Slack identities | Built | Subscription CRUD (secret shown once), deliveries + retry, identity linking (admin) |
| Gamification | Built | Points, quests with claim flow, badges, leaderboard, territory contests; admin settings/quest/contest creation; nav hidden unless tenant enables it |
| Subscriptions | Built | MRR/ARR cards, renewals next 30 days, create form (account/contract-linked), lifecycle status actions |
| Settings: Workspace plan + users | Built | Plan switch with usage, user list, invite/create user (admin) |
| Knowledge | Built | Search/filter, draft create, publish/archive, article reader |
| Chatter | Built | Followed-record feed, mentions of you, record threads with inline comments |
| Settings: territories, queues/rules/SLA, portal changes, pack | Built | Territory CRUD + reps + manual assign; queue/rule builders + SLA table; portal profile-change approve/reject; pack selector |
| Customer portal pages | Built | `/portal/quotes`, `/portal/documents`, `/portal/knowledge`, `/portal/profile` (email-matched public pages) |
| Vendor portal page | Built | `/vendor-portal` — register/login, catalog editing, invoice submission + status, PO acknowledge/ship |
| Partner portal page | Built | `/partner-portal` — register/login, deal registration, MDF requests |
| Help & Documentation | Built | 11 guides, topics, search, shortcuts, workspace support panel |
| Notifications, command palette, keyboard shortcuts | Built | `/`, Ctrl/Cmd+K, G-then-P/I, C, Esc |
| Sign-in lockout UI | Built | Persistent, admin toggle |
| Settings: profile security, quotas, migration, locale, Deal Desk policy | Built | Password change + TOTP 2FA |

## 4. Vertical-specific

| Feature | Status | Notes |
|---|---|---|
| Vertical pack framework (fields + actions + stage pipeline + discount matrix) | Built | Packs are data, not forks |
| B2B SaaS pack | Built | Seats, renewal date, MRR, churn risk, plan tier, ARR; renewal_quote + churn_save actions; discount approval matrix |
| UAV / field services demo tenant | Built | AeroSpan Drones: 5,000 accounts, 5,543 deals, territories, fleet products |
| Renewal War Room | Built | Renewal window KPIs, blockers, stakeholder playbook, escalation actions |
| Vertical packs beyond B2B SaaS | Built | Agency, Fintech & Insurance, Field Service, Distribution, Healthcare, and Logistics packs defined, tested, and tenant-selectable (`PUT /api/v1/admin/pack`) |

## 5. Workspace-admin specific (the SaaS customer's admin)

| Feature | Status |
|---|---|
| Roles: admin / approver / seller / viewer | Built |
| Brute-force lockout (persistent, DB-backed) | Built |
| Quotas editor | Built |
| Locale selector (ASEAN) | Built |
| Deal Desk policy editor (renewal watch, churn-save) | Built |
| Data migration tool (preview + import) | Built |
| Sample data loader | Built |
| Two-factor authentication enrollment/disable | Built |
| Password change / reset | Built |
| MFA enforced per user (self-service) | Built |

## 6. SaaS operator specific (whoever runs the deployment)

| Feature | Status | Notes |
|---|---|---|
| Migrations harness | Built | 48 migrations |
| Deterministic demo seeding | Built | scripts/seed-uav-tenant.mjs |
| Structured logging (LOG_LEVEL) | Built | Silent in tests |
| Process metrics endpoint (/metrics) | Built | Request/error/latency counters per route |
| Health endpoint | Built |
| Production auth guards | Built | JWT_SECRET required in production; dev identity headers off by default there |
| Tenant provisioning / self-signup | Built | `/api/v1/auth/signup` creates a trial workspace + admin; admins add team via `POST /api/v1/users` |
| Billing / subscription management / plan enforcement | Partial | Plan limits enforced (users/webhooks); customer subscription tracking built; payment collection not integrated |
| SSO / SAML | Built | OIDC + SAML 2.0 SP both env-gated; signature verification enforced with IdP cert (unsigned mode is dev-only) |
| Token revocation / refresh tokens | Built | Token-version revocation (migration 0020) + rotating refresh tokens with reuse detection (migration 0044); SPA auto-refreshes on 401 |
| API rate limiting beyond login | Built | Per tenant+IP fixed window on `/api/v1/*` (`RATE_LIMIT_MAX`/`RATE_LIMIT_WINDOW_MS`) |
| Backups / retention policy tooling | Partial | Manual `scripts/backup-postgres.ps1` (pg_dump custom format + retention pruning) exists; no scheduling, restore-drill automation, or retention-policy engine |

## 7. Security and compliance

| Feature | Status |
|---|---|
| Parameterized SQL (no string-built queries) | Built |
| Tenant isolation (RLS) | Built |
| Security headers (CSP, frame deny, nosniff, referrer, permissions) | Built |
| Content guardrails (PII, prompt injection) | Built |
| Append-only audit trail | Built |
| Password hashing + TOTP MFA + single-use reset tokens | Built |
| Review/confirm before irreversible actions | Built |
| Source IP in audit log | Gap (not collected in the write path) |
| SOC 2 / ISO 27001 reports | Gap (organizational) |

## 8. Integrations

| Integration | Status |
|---|---|
| Email/calendar ingest connector | Built |
| CPQ (internal) | Built |
| Stripe payment adapter | Built (needs credentials) |
| Twilio telephony adapter | Built (needs credentials) |
| Outbound email provider | Built (needs credentials) | HTTP provider via `EMAIL_API_URL`/`EMAIL_API_KEY` used by campaigns, digests, portal security, and notifications; dev console sender when unset |
| Salesforce/ERP sync | Partial | Generic inbound upsert sync + outbound signed webhooks + CPQ HTTP routing exist; native vendor-specific connectors (Salesforce/Oracle/NetSuite) do not |
| Outbound webhooks + Slack/Teams incoming webhooks (integration hub) | Built | Signed, retried, dead-lettered; secret returned once on create |
| Slack slash commands (conversational actions) | Built | Deterministic grammar + approval policy; full Slack/Teams OAuth app deferred |
| LLM providers | Built via gateway |

## 9. Developer and quality

| Feature | Status |
|---|---|
| Monorepo (pnpm + turbo), typecheck, lint (oxlint) | Built |
| Unit/integration/property test suites | Built | 24 turbo build+test tasks green |
| Property tests for every fixed bug class | Built | Inline-script parse, unique IDs, element refs, TOTP window, CSV round-trip, score bounds/monotonicity, draft safety, discount matrix, renewal candidates |
| API-wide property tests (unauth, tenant isolation, viewer authz) | Built |
| Inline-JS syntax gate (served HTML parses) | Built |
| Design system in DESIGN.md | Built |

## 10. Zoho-gap closure batch (migrations 0049–0051)

| Feature | Status | Notes |
|---|---|---|
| CPQ configurator rules | Built | `bundle_discount` (fires when trigger+target present), `required_product` (appends target at catalog price), `incompatible` (warning); admin CRUD in Settings, `POST /api/v1/cpq/configure` from the quote builder; external CPQ HTTP routing still supported |
| Inventory ledger | Built | `products.stock_quantity` + append-only `inventory_movements`; admin stock adjustments (strict, 409 when result < 0), PO receive increments, order fulfill deducts with backorders allowed negative (migration 0051); low-stock filter on purchase orders |
| Segments | Built | Saved conditions (`equals/contains/gte/lte`, AND semantics) over any record type; `POST /api/v1/segments/:id/evaluate` returns matching ids (≤500) |
| Cadences | Built | Multi-step sequences (email/task/call) with per-step delays; enroll by entity list or segment; worker tick + manual `POST /api/v1/cadences/process` creates approval-gated actions (email steps personalize `{{name}}`, skip when no recipient address) |
| Custom modules | Built | Admin-defined record types (key/label/layout) with generic records API (create/list/get/patch/delete) honoring Studio custom-field defs when present; deleting a module deletes its records; Settings panel |
| Omnichannel inbound | Built | WhatsApp-style signed-key webhook (`OMNI_WEBHOOK_KEY`, `x-omni-key`) creates conversations and links chatter posts to people by email; public live-chat widget page (`/live-chat`) with session + polling; unified inbox (`GET /api/v1/omnichannel/inbox`) merges chatter + omni messages; replies recorded as outbound messages (provider delivery needs credentials) |
| Mobile | Built (PWA) | Installable PWA (manifest + service worker) is the mobile experience; no native iOS/Android apps |
| ML scoring | Built | Logistic-regression training on labeled deals/leads (`POST /api/v1/einstein/models/train`, ≥3 per class, models stored in `ai_models`); `POST /api/v1/einstein/models/predict` writes `win_probability`/`lead_score` with per-feature contributions and supersedes heuristic scores when a model exists |

## 11. Quick-wins parity tier (migration 0052)

| Feature | Status | Notes |
|---|---|---|
| Recycle bin | Built | Module-record deletes soft-delete (`entities.deleted_at`); Settings panel lists trash with restore and permanent delete (admin); purging helper in repo |
| Record field history | Built | `GET /api/v1/records/:id/history` returns every field version (current + superseded) with provenance, newest first; History button on module records |
| Forecast categories | Built | Pipeline / Best Case / Commit / Closed / Omitted derived from stage + days-since-reply (`GET /api/v1/forecast/categories`), per-deal override via `PUT /deals/:id/forecast-category`; chips in Forecast view |
| Price books | Built | Named price books with per-product entry prices (Settings panel); entries list catalog price alongside book price |
| Mass operations | Built | `POST /api/v1/mass-update` (field validation vs Studio defs), `/mass-delete` (soft-delete to recycle bin), `/mass-transfer` (ownerId reassignment); targets by id list or segment, ≤500 |
| Duplicate management | Built | `GET /api/v1/duplicates?type=` clusters by email/phone/name similarity; dismiss persists per pair (excluded from future scans); merge folds missing fields into the primary record, retargets actions, and trashes duplicates |
