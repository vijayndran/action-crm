# Action CRM

An approval-first CRM engine: records build themselves from captured email, calendar, and activity, every field carries provenance (source, confidence, model, version lineage), and the system proposes the next best action - but nothing leaves the building without policy checks and human approval.

## Highlights

- **Glass-box records** - every AI-written value is explainable (`explain(field)`): source, confidence, model, prompt version, and superseded lineage.
- **Approval-first actions** - fail-closed policy engine (roles, $100k quote / 20% discount thresholds), approval gates with review confirmation, idempotent execution, rollback, and an append-only audit ledger.
- **Action inbox** - ranked next-best-action suggestions with reasons, AI-drafted replies personalized to the contact, review-before-send, and content guardrails (PII, prompt injection).
- **Workflow + campaigns** - rule-based workflows (entity scoping, operators, daily/weekly schedules with idempotent action creation), email campaigns with templates, opt-outs, and signed unsubscribe links.
- **V2 modules** - auto-capture (email/call/meeting ingest → linked activity + review-before-apply field suggestions with provenance), explainable forecasting (weighted pipeline, quotas, attainment, snapshots), revenue intelligence (deal-health factors, at-risk ranking, recommended follow-ups), integration hub (HMAC-signed webhooks with retry/dead-letter, Slack/Teams notifications), and conversational Slack commands (summary/followup/log/approve behind the same policy gates).
- **Portal** - public lead/contact submission (`/portal`) with tenant-resolved intake.
- **Vertical packs** - B2B SaaS, Agency & Professional Services, Fintech & Insurance Broker, Field Service & Assets - schema fields, action libraries, discount matrices, and declarative suggestion rules as data, not forks.
- **ASEAN localization (LIoN)** - per-tenant country profiles (10 ASEAN countries) for number, date, and time formatting.
- **Multi-tenant Postgres** with forced row-level security; every query tenant-scoped by default.

See [FEATURES.md](./FEATURES.md) for the full inventory and [DESIGN.md](./DESIGN.md) for the design system.

## Repository layout

```
apps/server          Fastify API + the single-page workspace UI
packages/
  contracts          Shared schemas (TenantId, etc.)
  db                 Postgres access, repositories, migrations, seeds
  platform-core      Auth (JWT, MFA), tenancy, LLM gateway, event bus, rate limiting
  record-graph       Projections, explain(field), versioning
  capture            Normalizer, entity resolution, event log
  intelligence       Scoring, NBA ranking, extraction, embeddings
  policy             Authorization, approval gates, guardrails
  action-runtime     Action executor, rollback, draft generation
  connectors         Email/calendar, CPQ, payments (Stripe/mock), telephony (Twilio/mock)
  learning           Outcome attribution, eval harness, drift
  vertical-packs     Pack format + B2B SaaS / Agency / Fintech / Field Service packs
tests/               integration / e2e / uat suites
scripts/             demo seeding, backups
docs/, spec/, tasks/ design and planning documents
```

## Quickstart

Prerequisites: Node >= 22.18, pnpm 10+, Docker (for Postgres).

```bash
# 1. Database
docker compose up -d          # Postgres + pgvector on localhost:55432

# 2. Install and build
pnpm install
pnpm build

# 3. Migrate
pnpm --filter @engine/db migrate   # reads DATABASE_URL; see .env.example

# 4. Demo data (AeroSpan Drones tenant, deterministic and re-runnable)
node scripts/seed-uav-tenant.mjs

# 5. Run
node apps/server/dist/index.js   # http://localhost:3000
```

Demo logins (after seeding): `vp@aerospan.demo` (admin), `manager01..10@aerospan.demo` (approver), `seller01..50@aerospan.demo` (seller) - password `password123`. The acme demo tenant uses `demo@acme.com` / `password123`.

## Configuration

Copy `.env.example` and set:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Admin/superuser connection (migrations, seeds) |
| `APP_DATABASE_URL` | RLS-subject application role (`engine_app`, created by migration 0002) |
| `PORT` | HTTP port (default 3000) |
| `JWT_SECRET` | Token signing secret - **required in production** |
| `AUTH_DEV_HEADERS` | Identity-header fallback; off by default in production |
| `LOGIN_LOCKOUT_ENABLED` | Brute-force lockout (also togglable by admins) |
| `EMAIL_API_URL` / `EMAIL_API_KEY` / `EMAIL_FROM` | Outbound email provider (dev console sender when unset) |
| `PUBLIC_BASE_URL` | Base URL used in unsubscribe links (default `http://localhost:<PORT>`) |
| `RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW_MS` | API rate limiting (default 600/min per tenant+IP) |
| `ENABLE_WORKER` | Background worker for inbox refresh (pg-boss) |
| `LOG_LEVEL` | Structured log level |

## Testing

```bash
pnpm build
pnpm test        # unit + property tests across all packages
pnpm lint
pnpm typecheck
```

Integration suites run against a live database when `DATABASE_URL` and `APP_DATABASE_URL` are set:

```bash
pnpm --filter @engine/server run test:integration
pnpm test:e2e
```

## Docker and deployment

The repo ships a `Dockerfile` and a compose `app` profile. Full instructions - topologies, configuration, TLS, backups, scaling, data residency - are in [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md).

## Operations

- Backups: `scripts/backup-postgres.ps1` (pg_dump, custom format, retention pruning)
- Metrics: `GET /metrics` (process counters), `GET /health`
- Invariant probe: `scripts/invariant-probe.sql` (data integrity checks via psql)
