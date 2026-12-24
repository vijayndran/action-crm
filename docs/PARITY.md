# SuiteCRM Parity Tracker

Goal: full module-suite parity with SuiteCRM, natively implemented in Action CRM's TypeScript/Postgres stack. Status legend: **Done**, **Partial**, **Planned**, **N/A** (out of scope on purpose).

| SuiteCRM module | Action CRM | Status | Where |
|---|---|---|---|
| Accounts | Accounts + Account Detail | Done | `#accounts`, `#account/<id>` |
| Contacts | People | Done | `#people`, `#people/import` |
| Leads | Leads (+ conversion) | Done | `#leads` |
| Targets | Targets (+ convert to lead) | Done | `#targets` |
| Opportunities | Deals + Pipeline + Deal Detail | Done | `#pipeline`, `#deal/<id>` |
| Quotes | Quotes (catalog-priced, lifecycle, approval routing) | Done | `#quotes` |
| Contracts | Contracts | Done | `#contracts` |
| Documents | Documents (metadata + links) | Done | `#documents` |
| Cases | Cases | Done | `#cases` |
| Calls | Calls | Done | `#calls` |
| Campaigns | Campaigns + Detail + engagement events + opt-outs + email templates (missing only: per-campaign send throttle) | Partial | `#campaigns`, `#campaign/<id>` |
| Email marketing (templates, unsubscribe page) | Templates + signed unsubscribe landing page + opt-out list/API | Done | `/unsubscribe`, `/api/v1/optouts`, `#campaigns` |
| Workflow | Workflow v2: entity scoping, operators, daily/weekly scheduled rules with idempotent actions | Done | Settings, `workflow_rules` |
| Reports (AOR) | Reports builder (multi-dimension grouping) + saved reports + dashboards/charts + scheduled digests | Done | `#reports`, `#dashboard` |
| Studio / Module Builder | Custom field defs seeded by vertical packs; no field-builder UI/API yet | Partial | `custom_field_defs`, Settings pack selector |
| Import / Export | CSV import (accounts/contacts/deals), CSV exports everywhere | Done | Settings, toolbar exports |
| Users / Roles | Users, roles (admin/approver/seller/viewer), quotas, 2FA, plan-limited provisioning, OIDC + SAML SSO | Done | Settings |
| Security Groups (per-record ACL) | Tenant isolation (RLS) + roles + additive record shares; no restrictive per-record ACL | Partial | `/api/v1/records/:id/shares` |
| Email (inbound) | Email/calendar ingest connector | Done | `packages/connectors` |
| Email (outbound) | Provider adapter (needs credentials) | Partial | `EMAIL_API_URL` |
| Portal | Customer portal: lead/contact intake, quotes (respond), documents, knowledge, profile (pending-review changes) | Done | `/portal`, `/portal/quotes`, `/portal/documents`, `/portal/knowledge`, `/portal/profile` |
| Knowledge Base | Knowledge articles (internal CRUD + publish) consumed by portal Help Center; Help guides in-app | Done | `#knowledge`, `/portal/knowledge` |
| Projects / Tasks | Activity entities only | Planned | - |
| Calendar | Activity entities only | Partial | `#activity` |
| Audit / History | Append-only audit ledger | Done | `#audit` |
| Forecasts | Reports forecast + weighted series | Done | `#reports` |
| Invoices / Orders / Payments | Orders module (richer than SuiteCRM) | Done | `#orders` |

## Next steps in order
1. Campaigns: per-campaign send throttle (last gap in campaign parity).
2. Projects / Tasks module (no entity type or UI yet — activities only).
3. Calendar view (activities exist; no calendar surface).
4. Studio: custom-field builder UI/API on top of `custom_field_defs`.
5. Security groups: restrictive per-record ACL (current shares are additive only).
6. Customer portal: real contact auth (passwords/sessions) to replace email-match access.

## Beyond SuiteCRM parity (implemented, no SuiteCRM equivalent row)
Approval-first action engine with provenance, auto-capture review queue, forecasting/quota attainment, revenue intelligence (deal health), Einstein AI scores, integration hub (signed webhooks), conversational Slack actions, gamification, customer subscriptions (MRR/ARR), territories, omnichannel routing + SLA, chatter, knowledge base, vendor portal, partner portal, CPQ integration layer, PWA shell, OIDC + SAML SSO, plan enforcement.
