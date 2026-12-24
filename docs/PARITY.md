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
| Campaigns | Campaigns + Detail + engagement events + opt-outs + email templates + per-minute send throttle | Done | `#campaigns`, `#campaign/<id>` |
| Email marketing (templates, unsubscribe page) | Templates + signed unsubscribe landing page + opt-out list/API | Done | `/unsubscribe`, `/api/v1/optouts`, `#campaigns` |
| Workflow | Workflow v2: entity scoping, operators, daily/weekly scheduled rules with idempotent actions | Done | Settings, `workflow_rules` |
| Reports (AOR) | Reports builder (multi-dimension grouping) + saved reports + dashboards/charts + scheduled digests | Done | `#reports`, `#dashboard` |
| Studio / Module Builder | Custom field builder (CRUD API + Settings panel) on `custom_field_defs`; values set via records PATCH with provenance | Done | Settings → Studio, `/api/v1/studio/fields` |
| Import / Export | CSV import (accounts/contacts/deals), CSV exports everywhere | Done | Settings, toolbar exports |
| Users / Roles | Users, roles (admin/approver/seller/viewer), quotas, 2FA, plan-limited provisioning, OIDC + SAML SSO | Done | Settings |
| Security Groups (per-record ACL) | Security groups + members; records stamped with a group are readable only by members/owner/admins (detail endpoints); additive shares remain for grants | Done | Settings → Security groups, `/api/v1/security-groups` |
| Email (inbound) | Email/calendar ingest connector | Done | `packages/connectors` |
| Email (outbound) | Provider adapter (needs credentials) | Partial | `EMAIL_API_URL` |
| Portal | Customer portal with real auth (register/login/MFA/reset/verify, session-scoped data) + legacy email-match fallback; lead/contact intake, quotes (respond/sign), documents (download log/expiry), knowledge, profile (pending-review changes) | Done | `/portal`, `/portal/quotes`, `/portal/documents`, `/portal/knowledge`, `/portal/profile` |
| Knowledge Base | Knowledge articles (internal CRUD + publish) consumed by portal Help Center; Help guides in-app | Done | `#knowledge`, `/portal/knowledge` |
| Projects / Tasks | Projects + tasks (status/priority/assignee/due dates, linked accounts) | Done | `#projects`, `/api/v1/projects`, `/api/v1/tasks` |
| Calendar | Month calendar aggregating activities, case dues, task dues, expected deal closes | Done | `#calendar`, `/api/v1/calendar` |
| Audit / History | Append-only audit ledger | Done | `#audit` |
| Forecasts | Reports forecast + weighted series | Done | `#reports` |
| Invoices / Orders / Payments | Orders module (richer than SuiteCRM) | Done | `#orders` |

## Next steps in order
All six previously-listed parity gaps are closed (campaign throttle, Projects/Tasks, Calendar, Studio builder, restrictive security groups, customer portal auth). Remaining known limits live in FEATURES.md (external integrations: payment collection, carrier/ERP connectors, push notifications, ML training) rather than SuiteCRM module parity.

## Beyond SuiteCRM parity (implemented, no SuiteCRM equivalent row)
Approval-first action engine with provenance, auto-capture review queue, forecasting/quota attainment, revenue intelligence (deal health), Einstein AI scores, integration hub (signed webhooks), conversational Slack actions, gamification, customer subscriptions (MRR/ARR), territories, omnichannel routing + SLA, chatter, knowledge base, vendor portal, partner portal, CPQ integration layer, PWA shell, OIDC + SAML SSO, plan enforcement.
