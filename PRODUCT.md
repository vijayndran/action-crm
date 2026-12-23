# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary audience is the **revenue team as a whole** — no single role is
primary. Co-equal users and their jobs:

- **Account executives (sellers)** — work deals without leaving the CRM to log
  activity; want ready drafts and explained blocks.
- **Sales managers (approvers)** — guard pricing discipline with full context
  (amount, deal, history) and a minimal bottleneck.
- **Executive viewers** — read pipeline/account health with read-only confidence.
- **Workspace administrators** — keep the workspace safe, unblock deals, reverse mistakes.

Full persona detail lives in `docs/UAT-PERSONAS.md`.

## Product Purpose

Action CRM is a CRM that takes the next step instead of only recording steps
already taken. Business context is captured automatically from email,
calendar, calls, and product events; a living record with per-field
provenance maintains itself; ranked next-best-actions are drafted for the
user; execution happens only through policy approval gates; outcomes feed
back to improve ranking.

Success looks like: a rep never manually logs a call, email, or meeting
note; every AI-generated field and action is traceable to a source and a
confidence score; the home surface is a ranked queue of actions, not a table
of records; approved actions execute end-to-end, are reversible, and are
audited.

## Positioning

**Approval-first automation.** A neighbouring CRM could not truthfully copy
this without giving up its core loop: the record builds itself (zero manual
logging), every field carries provenance, and nothing sends, quotes, or
discounts without a policy allow decision — large amounts require a second
person. The differentiator is not AI summarization bolted onto stale records;
it is trusted automation with a human gate.

## Operating Context

- B2B SaaS-shaped revenue workflows first (reference vertical pack), with
  vertical packs for schema/rules/actions per industry.
- Inbound/outbound email and calendar are the primary context sources;
  product-usage events join when connectors are configured.
- Quotes and pricing truth live in an external CPQ system of record;
  Action CRM invokes it through gated actions, never reimplements it.
- Runs as a lightweight web app: one TypeScript codebase, one PostgreSQL
  database (including pgvector), hosted model APIs, small-VM friendly.

## Capabilities and Constraints

Confirmed capabilities (engine phases A–H, all covered by automated tests):

- Multi-tenant SaaS with Postgres Row Level Security (fail-closed).
- Connectors for email/calendar (mock + Gmail/Google via fetch), raw
  artifact storage, deterministic normalization to canonical events.
- Append-only event log + pg-boss queue; replay reproduces the record.
- Projected living record: persons/accounts/deals/activities with per-field
  provenance (source, confidence, model, prompt version, lineage).
- Intelligence: extraction, grounded summarization, classification,
  embeddings/pgvector recall, deal scoring, next-best-action ranking —
  every function eval-gated in CI.
- Policy: fail-closed authorization, content guardrails (PII/PHI/prompt
  injection), approval gates, immutable audit log.
- Action runtime: idempotent execution (incl. idempotent send endpoint),
  rollback/compensation, CPQ adapter actions, draft generation.
- Learning: outcome attribution, drift detection, prompt versioning.
- Web UI: login (JWT + scrypt), Home, customizable Dashboard applets,
  Action inbox, Approvals, Pipeline, Accounts/People records, Activity,
  Help, Settings (brute-force lockout toggle).

Durable constraints (confirmed — future work must preserve):

- **Provenance everywhere** — no silent AI writes; every field explains itself.
- **Approval gates** — no external action executes without a policy allow;
  quotes > $100k and discounts > 20% need a second person (four-eyes, admins included).
- **Tenant isolation** — RLS fail-closed; cross-tenant reads return nothing.
- **Light ops** — single-language TypeScript (Node 22), one Postgres, no
  extra infra services; process state (e.g. lockout toggle) is in-memory by
  design, env-tunable.

Explicitly undecided / deferred: native CPQ, billing, marketing automation,
autonomous (no-approval) execution, signed multi-tenant login ambiguity
(same email in two tenants), persisted lockout preference.

Terminology: *action* (proposed/executed unit of work), *applet*
(customizable dashboard card), *provenance* (source + confidence + lineage
of a field value), *inbox suggestion* (ranked next-best-action).

## Brand Commitments

- Name: **Action CRM**. Headline promise on sign-in: "The CRM that takes the
  next step."
- Voice: plain language, sentence case, errors that name the problem and the
  fix. Security copy is blunt where it matters (e.g. lockout-off warning).
- No other identity assets (logo, imagery) exist yet; do not invent claims,
  testimonials, pricing, or benchmarks.

## Evidence on Hand

- `spec/SPEC-engine.md` + `spec/capability-map.md` — engine spec and module map.
- `docs/UI-UX-DESIGN.md` — UI/UX design record.
- `docs/UAT-PERSONAS.md` — personas, use cases, flows, UAT traces.
- Automated suites: package unit tests, intelligence eval gates (F1–F7),
  integration suites (tenancy, bus, gateway, replay, projection, policy,
  actions, auth, dashboard, UI API), UAT suites (persona flows, tenant
  boundaries, security hygiene SEC-01…18), and the full-loop E2E.
- Live demo tenant with dummy data (`dummy-data.sql`) for browser UAT.
- Absences to respect: no real customer testimonials, case studies, or
  production metrics — never fabricate them.

## Product Principles

1. **Approval before action** — automation proposes; humans dispose.
2. **Provenance over magic** — if the system can't show its source, it doesn't get to write.
3. **Zero logging** — capture is automatic; typing notes is a bug, not a workflow.
4. **Fail closed** — policy, RLS, and guardrails deny by default; exceptions are explicit and audited.
5. **Light by default** — one language, one database, boring infra that a small team can run.

## Accessibility & Inclusion

Baseline commitments already shipped: visible focus rings, labelled
controls, `role="status"` live regions, keyboard-operable navigation and
dashboard reorder, text-safe dynamic rendering (no HTML injection), AA-range
text contrast. No formal WCAG certification is claimed.
