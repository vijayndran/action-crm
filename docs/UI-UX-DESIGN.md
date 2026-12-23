# UI/UX Design — Action CRM V1

Status: implemented (this document + shipped UI)
Companion: `docs/UAT-PERSONAS.md`

## 1. Product idea (one line)

A CRM that does the next step: the record builds itself, the next action is
drafted for you, and nothing sends without approval.

## 2. Information architecture

```
Login ──► Home (default landing)
            ├─ Dashboard (customizable applet grid)
            ├─ Action inbox (ranked next-best-actions → draft → send)
            ├─ Approvals (quotes/discounts awaiting a decision)
            ├─ Pipeline (deals by stage)
            ├─ Accounts ──► Account record (fields + provenance)
            └─ Settings (admin only: sign-in security)
```

Left sidebar = primary navigation (with live count badges on Inbox/Approvals).
Sticky top bar = current section title + signed-in user + Sign out.
Mobile: sidebar collapses off-canvas behind the Menu button.

## 3. Design tokens

| Token | Value | Use |
|---|---|---|
| `--ink` | `#0f1b2d` | Sidebar, headings, primary text |
| `--ink-soft` | `#22374f` | Sidebar hover |
| `--paper` | `#f6f7f9` | App background |
| `--card` | `#ffffff` | Cards, rows, top bar |
| `--line` | `#d9dee6` | Borders, dividers |
| `--primary` | `#2456a6` | Actions, active nav, links |
| `--accent` | `#e8a33d` | Focus rings, badges, brand ticks only |
| `--muted` | `#5b6b82` | Secondary text, metadata |
| `--error` / `--ok` | `#b42318` / `#157347` | Errors / success |

Type: Georgia serif for the login brand headline only; system sans everywhere
else (fast, native, accessible). One accent colour, spent on focus + counts —
everything else stays quiet. Buttons say exactly what happens ("Send email",
"Sign out"); errors say what went wrong and how to fix it.

## 4. Screens

### Login
Split screen: brand panel (promise + three proofs) / quiet sign-in form.
Demo hint shown until real onboarding exists. Uniform credential errors.

### Home (default after sign-in)
Answers "what needs me today?" in five seconds:
- Time-aware greeting + date
- Three stat cards: suggested actions · pending approvals · open pipeline value
- **Focus now**: top 3 ranked inbox suggestions with one-click jump to draft
- Quick actions into Inbox / Approvals / Pipeline (no dead buttons)

### Dashboard (customizable applets)
A personal grid. Every card is an **applet** (see §5). Users add, remove, and
reorder applets; layout persists per user+tenant. Role-gated applets (sign-in
security) only appear for admins.

### Action inbox
Ranked suggestions (score bar shown). "Draft & send" opens a composer —
recipient prefilled from the deal contact, subject/body drafted from deal
facts only (nothing invented), fully editable, then Send executes through
policy (guardrails + approval rules) exactly once.

### Approvals
Proposed actions with type/status/amount summary. Approvers/admins get
Approve/Reject; anyone authorized can Execute; server enforces either way and
the UI surfaces the server's reason verbatim.

### Pipeline
Five stage columns (B2B SaaS pipeline). Moving a deal uses the stage picker,
which records an audited `update_stage` action with provenance.

### Account record
Every field in one table: value, source, confidence, model+prompt version,
updated-at, version count (lineage length). "Why does it think this?" is
always one click away — the product's trust surface.

### Settings (admin)
Workspace controls. V1: brute-force lockout switch (see UAT notes).

## 5. Applet system

Catalog (`GET /api/v1/applets`), span 1 (narrow) or 2 (wide):

| id | Title | Span | Roles | Data |
|---|---|---|---|---|
| `inbox-preview` | Action inbox | 2 | all | top inbox suggestions |
| `approvals-pending` | Pending approvals | 1 | all | proposed actions |
| `pipeline-snapshot` | Pipeline | 2 | all | stage counts + value |
| `top-deals` | Largest deals | 1 | all | deals by amount |
| `recent-actions` | Recent actions | 2 | all | latest action statuses |
| `model-usage` | Model usage | 1 | all | calls + cost, 7 days |
| `lockout-status` | Sign-in security | 1 | admin | lockout state + link |

Customization rules:
- Add from the catalog menu ("Add applet"); remove with ×; reorder with ↑/↓.
- Layout persists per user (`user_dashboards`, RLS-scoped) via `PUT /api/v1/me/dashboard`.
- Unknown applet ids or role-forbidden applets are rejected (`400`) server-side.
- Defaults differ by role (admins get the security applet by default).
- Roadmap: drag-to-reorder, resize, shared/team dashboards, per-applet filters.

## 6. States & accessibility

- Every async view has loading / empty / error states with a next action.
- Empty states invite the first action ("New accounts will appear here as
  email is captured") instead of dead ends.
- Visible focus (amber ring), labelled controls, `role="status"` for async
  feedback, keyboard-operable nav/reorder (buttons, not drag-only).
- Text never injected as HTML — all dynamic content set via `textContent`.

## 7. Out of scope (later)

Accounts/deals creation forms, global search, notifications, drag-resize
applets, shared dashboards, dark mode, mobile app.
