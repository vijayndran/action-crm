# Deployment Guide

How to run Action CRM outside a dev machine. The app is a single Node process (Fastify) plus Postgres with pgvector; there is no other required service.

## Topologies

| Topology | Use for | Shape |
|---|---|---|
| Local dev | Development | `docker compose up -d` (Postgres) + `pnpm dev` |
| Single VM, Docker Compose | Pilots, SME production | `docker compose --profile app up -d` on one host |
| Managed Postgres + container host | Scale-ups | Postgres (any managed pgvector-capable PG16) + the `action-crm-app` image on Fly/Render/ECS/Cloud Run |
| Kubernetes | Enterprise / on-prem banks | Same image, Deployment + Service + Ingress, Postgres operator or managed PG |

## Configuration

Set these on every environment (see `.env.example`):

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | Yes | Admin connection - used by migrations/seeds and a few service-role lookups |
| `APP_DATABASE_URL` | Yes | RLS-subject role `engine_app` (created by migration 0002) |
| `JWT_SECRET` | **Yes in production** | The server refuses to sign tokens without it when `NODE_ENV=production` |
| `PORT` | No | Default 3000 |
| `AUTH_DEV_HEADERS` | No | Off by default in production; never enable there |
| `EMAIL_API_URL` / `EMAIL_API_KEY` / `EMAIL_FROM` | For real email | Without it, sends log to the console |
| `PUBLIC_BASE_URL` | No | Base URL embedded in unsubscribe links (default `http://localhost:<PORT>`) |
| `RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW_MS` | No | Default 600 requests / 60s per tenant+IP |
| `ENABLE_WORKER` | No | Turns on the pg-boss worker (inbox refresh every 5 min) |
| `LOG_LEVEL` | No | Structured logging level (`info` default, disabled in tests) |

## Docker deployment

```bash
# Build and start Postgres + app
docker compose --profile app up -d

# Apply migrations once per deploy (from the app image)
docker compose run --rm app node packages/db/dist/migrate.js

# Optional: seed demo data
docker compose run --rm app node scripts/seed-uav-tenant.mjs
```

The image is built from the repo `Dockerfile` (monorepo build with pnpm + turbo). The compose `app` service joins the Postgres network, so the DB host is `postgres:5432` inside the network (the host port 55432 is only for local clients).

## Reverse proxy and TLS

Terminate TLS at a proxy and forward to the app port. Minimal Caddy config:

```
crm.example.com {
  reverse_proxy 127.0.0.1:3000
}
```

The app already sets security headers (CSP, frame-deny, nosniff, referrer, permissions policy). Keep the proxy's request-body limits in line with the API (default Fastify limit).

## Health, metrics, and logs

- `GET /health` - liveness (`{"ok":true}`)
- `GET /metrics` - in-process request/error/latency counters per route (scrape with Prometheus)
- Logs go to stdout as structured logs (`LOG_LEVEL` controls verbosity)

## Backups and restore

```powershell
# Back up (pg_dump custom format, prunes to the newest 14 by default)
.\scripts\backup-postgres.ps1 -OutDir D:\backups -Keep 30

# Restore
pg_restore --clean --if-exists -d action_crm D:\backups\action_crm-<stamp>.dump
```

Schedule the backup script (Windows Task Scheduler or cron with `pg_dump`). Restore drills quarterly; a backup that was never restored is a hope, not a backup.

## Scaling notes

- Horizontal scaling is safe: each process keeps only a 3-second read cache and a rate-limit window; both are per-process by design.
- Run the worker on **one** instance only (`ENABLE_WORKER=true` there), or it will duplicate inbox-refresh jobs (idempotent, but wasteful).
- Heavy report endpoints aggregate in the process; for very large tenants consider a read replica for `APP_DATABASE_URL`.
- Token revocation is checked with a 15-second cache - keep instances' clocks in sync (NTP).

## Data residency

Tenants are fully isolated at the database level (RLS). For ASEAN deployments - Malaysia (PDPA), Singapore (PDPA), Indonesia (PDPC), Vietnam, Thailand - run Postgres in the target country/region and point the app at it; nothing leaves the database except outbound email through your configured provider. Per-tenant locale profiles (LIoN) cover number/date/time formatting for all 10 ASEAN countries.

## Rollback

1. Keep the previous image tag; `docker compose up -d` with the old tag rolls back the app.
2. Migrations are forward-only - take a backup before deploying a release that adds migrations.
3. The audit ledger is append-only; no rollback of the app ever rewrites history.
