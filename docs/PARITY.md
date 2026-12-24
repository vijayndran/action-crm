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
| Campaigns | Campaigns + Detail + engagement events + opt-outs | Partial | `#campaigns`, `#campaign/<id>` |
| Email marketing (templates, unsubscribe page) | Opt-out list + events API | Partial | `/api/v1/optouts` |
| Workflow | Workflow builder (tenant rules -> inbox suggestions) | Partial (v1) | Settings, `workflow_rules` |
| Reports (AOR) | Reports builder + saved reports + dashboards | Partial | `#reports` |
| Studio / Module Builder | Custom field defs, vertical packs | Partial | `custom_field_defs` |
| Import / Export | CSV import (accounts/contacts/deals), CSV exports everywhere | Done | Settings, toolbar exports |
| Users / Roles | Users, roles (admin/approver/seller/viewer), quotas, 2FA | Done | Settings |
| Security Groups (per-record ACL) | Tenant isolation (RLS) + role checks | Partial | - |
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
1. Campaigns: template library, unsubscribe landing page, per-campaign send throttle.
2. Reports: multi-column summaries, charts, scheduled report emails.
3. Workflow v2: scheduled triggers, more operators, per-module rules.
4. Portal: customer-facing case/quote view with separate contact auth.
5. Security groups: per-record ACL if a customer needs it.
