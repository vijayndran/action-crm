# UAT: Personas, Use Cases & Process Flows — Action CRM Engine V1

Status: executed (see run outcomes in the UAT report)
Scope note: the HTTP surface today is login + accounts read. Engine workflows
(capture → project → intelligence → approve → execute → outcome) are exercised
at service level by the UAT scripts (same code paths as the integrated E2E),
and auth/session behaviour is additionally verified in a real browser.

## 1. Personas

### P-ADMIN — Ava, Workspace Administrator · role: `admin`
- **Goals:** keep the workspace safe and moving; unblock deals; recover from mistakes.
- **Can:** everything a seller can, plus approve/reject actions, roll back executed
  actions, delete entities (policy), execute quotes/discounts (still four-eyes above thresholds).
- **Cannot:** bypass approval thresholds on large quotes/discounts; decide an action twice.
- **Frustrations:** silent mutations; untraceable changes; no audit trail.
- **Success:** every consequential action is attributable; mistakes are reversible.

### P-APPROVER — Aaron, Sales Manager · role: `approver`
- **Goals:** guard pricing discipline without becoming a bottleneck.
- **Can:** send/book/update like a seller; approve or reject proposed actions; roll back.
- **Cannot:** execute quote/discount actions above thresholds before approval (including his own).
- **Frustrations:** rubber-stamp fatigue; approvals without context (amount, deal, history).
- **Success:** exceptions reach him with amounts and reasons; decisions are final and audited.

### P-SELLER — Sara, Account Executive · role: `seller`
- **Goals:** work deals without leaving the CRM to log activity.
- **Can:** send email, book meetings, update stages; generate quotes ≤ $100k and discounts ≤ 20% without approval.
- **Cannot:** approve own exceptions, roll back, delete entities, view other tenants.
- **Frustrations:** CRM data entry; stale records; surprise blocks at send time.
- **Success:** record builds itself; drafts arrive ready; blocks explain themselves.

### P-VIEWER — Vic, Executive Viewer · role: `viewer`
- **Goals:** see pipeline/accounts health without changing anything.
- **Can:** sign in, list/view tenant accounts.
- **Cannot:** execute any external action.
- **Frustrations:** accidental edits; cluttered data.
- **Success:** read-only confidence; numbers open with one tap.

### P-SYSTEM — Automation (no human) · actor: bus consumers / schedulers
- **Goals:** ingest → normalize → project → enrich → rank, unattended and idempotently.
- **Can:** publish events, project records, score/rank, log model calls.
- **Cannot:** send customer-facing messages without a policy-approved action record.
- **Success:** replay reproduces the same record; duplicate delivery never duplicates effects.

### EXT-PROSPECT — Jane, Buyer (external)
- **Goals:** get pricing/demo, keep commitments visible.
- **Role in system:** drives capture; her emails become activities + person records with provenance.
- **Success:** nothing she agreed to ("will send pricing by Friday") is lost.

## 2. Use-case catalog

Authentication (all personas)
- **UC-01** Sign in with valid credentials lands on the dashboard with tenant accounts.
- **UC-02** Wrong password / unknown email shows one generic error (no user enumeration).
- **UC-03** Sign out clears the session; protected pages redirect to login.

Seller
- **UC-10** Send a drafted follow-up email (approved action) — sent exactly once on duplicate delivery.
- **UC-11** Generate a quote ≤ $100k — executes immediately via CPQ.
- **UC-12** Generate a quote > $100k — blocked until approval, then executes.
- **UC-13** Discount ≤ 20% executes; > 20% requires approval.
- **UC-14** Update deal stage — field changes with provenance; rollback restores it.

Approver
- **UC-20** Approve a pending exception; the underlying action can then execute.
- **UC-21** Reject an exception; execution stays blocked.
- **UC-22** Second decision on the same action is refused (decisions are final).

Admin
- **UC-30** `delete_entity` authorized for admin, denied for seller (policy level;
  runtime handler intentionally unsupported today — see Limitations).
- **UC-31** Large-quote four-eyes applies to admin too (no self-bypass).

Viewer
- **UC-40** Read tenant accounts via dashboard/API.
- **UC-41** Any mutation attempt (execute/authorize) is denied.

System / prospect loop
- **UC-50** Prospect email ingests → person + activity projected with provenance.
- **UC-51** Replay of stored artifacts reproduces identical canonical payloads.
- **UC-52** Outcome recorded ("replied") attributes credit to the executed action.

## 3. Process flows

**F1 — Email-to-action loop**
```
Prospect email → connector (raw artifact stored)
  → normalizer (canonical event) → bus publish
  → projector (person + activity, provenance on every field)
  → intelligence (extract/classify/rank) → draft prepared
  → action proposed → policy authorize → execute (idempotent)
  → outcome recorded → attribution credit
```

**F2 — Approval-gated quote**
```
Seller creates generate_quote ($150k)
  → authorize(): roles ok, amount > $100k → requiresApproval
  → execute blocked ("approval required")
  → Approver decideApproval(approved) [audited]
  → execute allowed → CPQ createQuote → action executed [audited]
```

**F3 — Rollback**
```
Executed update_stage → approver/admin rollbackAction
  → previous field value restored as new version (history retained)
  → action status rolled_back [audited]; seller rollback denied
```

**F4 — Session flow**
```
GET / → /login → POST /api/v1/auth/login (uniform 401 on failure)
  → JWT (tenantId, sub, roles, 8h) → localStorage
  → GET /api/v1/accounts (Bearer) → RLS-scoped list
  → 401 (tampered/expired) → clear token → /login
```

**F5 — Tenant request path**
```
Bearer JWT → verify → RequestContext(tenantId)
  → withTenant(): BEGIN + set_config('app.tenant_id', …, local)
  → every query RLS-filtered (FORCE ROW LEVEL SECURITY, engine_app role)
  → foreign-tenant rows invisible (empty list / 404), never an error leak
```

## 4. UAT data

- **Tenant UAT** `e1111111-…` and **Tenant Other** `e2222222-…` (seed: `tests/uat/seed-uat.sql`):
  accounts *UAT Co* / *Other Co*, person *Jane UAT* (jane@uat.test), deal *UAT Deal*
  (stage=discovery, amountUsd=75000, with provenance).
- **Users** (created in script setup, scrypt-hashed):
  `admin@uat.test/admin-pw` [admin] · `approver@uat.test/approver-pw` [approver] ·
  `seller@uat.test/seller-pw` [seller] · `viewer@uat.test/viewer-pw` [viewer] ·
  `seller@other.test/other-pw` [seller, Other tenant].
- **Browser data** (`dummy-data.sql`, demo tenant): Acme Corp, Northwind Traders,
  Contoso Retail, Fabrikam Labs, Jane Doe; Other-tenant *Secret Corp* isolation probe.

## 5. Security test catalog (expected-secure behaviour)

| ID | Expectation |
|---|---|
| SEC-01 | Wrong password → 401 |
| SEC-02 | Unknown email → identical 401 message |
| SEC-03 | SQL-injection email payload → 401 (parameterized) |
| SEC-04 | Tampered JWT → 401 |
| SEC-05 | Token signed with wrong secret → 401 |
| SEC-06 | `alg=none` style token → 401 |
| SEC-07 | Login response exposes no password/hash fields |
| SEC-08 | JWT payload carries no password |
| SEC-09 | Repeated failed logins are throttled/locked (429/lockout) |
| SEC-10 | Responses carry security headers (nosniff/CSP) |
| SEC-11 | Prompt-injection/PII in an outbound body is blocked at execution |
| SEC-12 | Audit log cannot be UPDATEd by the app role |
| SEC-13 | With `AUTH_DEV_HEADERS=false`, header-only identity is rejected |
| SEC-14 | Stored password hashes use scrypt, never plaintext |
| SEC-15 | Cross-tenant reads return empty/404 (see tenant-boundaries suite) |

## 6. Traceability

| Area | Script |
|---|---|
| Persona flows (UC-01…52) | `tests/uat/persona-flows.test.ts` |
| Tenant boundaries (UC-60/F5) | `tests/uat/tenant-boundaries.test.ts` |
| Security hygiene (SEC-01…15) | `tests/uat/security.test.ts` |
| Browser role logins | CDP-driven run against live server (admin + viewer) |

## 7. Limitations & known gaps (test targets, not assumptions)

- HTTP API is read-mostly (login + accounts). Engine UAT therefore runs at service level.
- `delete_entity` is authorized for admin but has no runtime handler (fails closed).
- Same email in two tenants: login picks one row (no tenant slug in the login form).
- SEC-09/10/11 initially failed as findings (F-SEC-01…03); controls implemented
  afterwards — login lockout (5 failures → 15 min, 429 + Retry-After), security
  headers on every response, `guardText` gate in the email execution path.
  Full suite now green (10/10).
