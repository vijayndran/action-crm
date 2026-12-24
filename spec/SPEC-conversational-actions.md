# Spec: conversational-actions — V2

## Objective
Let reps act from where they work (Slack/email) via safe, confirmed commands: log a note, create follow-up, approve/reject, view deal summary. Commands map to action-runtime/policy and respect approval gates — “conversational UI, governed execution”.

## Tech Stack
- PostgreSQL, TypeScript/Node, Vitest
- Depends on `integration-hub` (Slack webhook/inbound endpoint), `action-runtime`, `policy`, `platform-core` (auth mapping)

## Commands
```
Build:    pnpm turbo run build
Typecheck:pnpm turbo run typecheck
Test:     pnpm turbo run test
```

## Project Structure
```
packages/db/migrations/0031_conversational_actions.sql  # linked_identities, command_audit
packages/db/src/repos/conversationalActions.ts
apps/server/src/conversationalActions.ts                # command parser + handlers
apps/server/src/index.ts                                # wire routes
spec/SPEC-conversational-actions.md                     # this file
```

## Code Style
- Explicit command grammar (no free-form destructive actions in V2); confirm-before-execute for writes
- Identity link: Slack user/email -> CRM user; reject if unmapped
- All executions go through action-runtime/policy; audit logged

## API / Behavior
- `POST /api/v1/integrations/slack/commands` (signed): parse commands like `approve <id>`, `followup <deal> <when>`, `log <deal> <note>`, `summary <deal>`.
- Read commands (summary) return immediately; write commands create a proposed/confirmed action and reply with result.
- `POST/GET /api/v1/integrations/identities`: admin links external identity to CRM user.

## Boundaries
- **Always:** verify Slack signature; map identity; enforce policy/approval; audit every command.
- **Ask first:** free-form LLM command parsing; auto-execute without confirmation.
- **Never:** execute unmapped identity; bypass approvals.

## Success Criteria
1. Signed Slack command `summary` returns deal summary for a mapped user.
2. `followup` creates a proposed action (idempotent) and confirms; `approve` approves an existing pending action if authorized.
3. Unmapped or bad-signature requests rejected.
4. Existing tests pass; unit tests for parser + auth mapping.

## Out of Scope (Deferred)
- Natural-language free-form agent (V3, behind stricter guardrails).
- MS Teams full app (Slack/webhook first).

## Open Questions (resolved)
V2 uses deterministic command parsing + confirmation; NLU can layer on later.