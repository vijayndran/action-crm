# Spec: integration-hub — V2

## Objective
Make the CRM composable: webhook subscriptions, signed outbound event delivery with retry, and Slack/Teams notifications for key events (deal risk, approval needed, quote accepted). Solves the market’s #2 buying criterion (integrations) and enables “work where reps work”.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest
- Depends on `platform-core` (event bus/outbox), `action-runtime`, `policy`
- Outbound HTTP (fetch) for webhooks; provider webhooks for Slack/Teams (or generic incoming webhook URL)

## Commands
```
Build:    pnpm turbo run build
Typecheck:pnpm turbo run typecheck
Test:     pnpm turbo run test
```

## Project Structure
```
packages/db/migrations/0055_integration_hub.sql        # webhook_subscriptions, outbound_deliveries
packages/db/src/repos/integrationHub.ts                # subscription + delivery CRUD
apps/server/src/integrationHub.ts                      # handlers + dispatcher
apps/server/src/index.ts                               # wire routes + event hooks
spec/SPEC-integration-hub.md                           # this file
```

## Code Style
- HMAC-signed payloads (`X-ActionCRM-Signature`), idempotent delivery key per event+subscription
- Retry with backoff (max attempts), dead-letter status; tenant-isolated, RLS

## API / Behavior
- `POST/GET/DELETE /api/v1/integrations/webhooks`: manage subscriptions (url, events[], secret, active).
- `GET /api/v1/integrations/deliveries`: delivery log/status for ops.
- Event emission: on deal stage change, action.approval_requested, quote.accepted, invoice.overdue -> enqueue deliveries to matching active subscriptions.
- Slack/Teams: subscription type `slack_webhook` posts formatted message (no OAuth in V2; incoming webhook URL).

## Boundaries
- **Always:** sign payloads; verify secrets never returned after create; tenant-isolate; retry safely (idempotent).
- **Ask first:** OAuth Slack/Teams app; inbound write connectors.
- **Never:** deliver to inactive subs; log secrets.

## Success Criteria
1. Subscription CRUD works; secret shown once on create.
2. Matching event creates delivery record and POSTs signed payload; failures retry then dead-letter.
3. Slack webhook subscription posts a message for approval/requested event.
4. Existing tests pass; unit tests for signature and retry.

## Out of Scope (Deferred)
- Full bidirectional Slack/Teams app OAuth.
- Marketplace connector catalog.

## Open Questions (resolved)
V2 uses incoming webhooks (simple, high value); full OAuth apps are V3.