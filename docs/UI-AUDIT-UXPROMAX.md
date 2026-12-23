# UI Audit — ui-ux-pro-max (Priority 1–10)

Date: 2026-12-21 · Target: Action CRM web app (`apps/server/src/pages.ts`, live at http://localhost:3000)
Method: skill rule categories + live DOM measurements (Chrome, signed-in seller session)

## Verdict by category

| # | Category | Impact | Verdict | Evidence |
|---|---|---|---|---|
| 1 | Accessibility | CRITICAL | **Partial → fixed** | Contrast measured: muted/paper 5.06:1, muted/card 5.43:1, ink/card 17.28:1, white/primary 7.10:1 — all ≥ AA. All visible inputs labelled. Focus rings present. Gaps fixed this pass: skip link, reduced-motion, focus-not-obscured (scroll-margin under sticky topbar). Multiple `<h1>` exist but only one view is visible at a time (hidden views are `display:none`). |
| 2 | Touch & Interaction | CRITICAL | **Partial → fixed** | Min button height measured 24px (WCAG 2.2 AA floor met, 44px best practice missed); sidebar nav gap 4px (< 8px rule). Fixed: 44px min-height on buttons/nav/icon buttons, 8px nav gap, `touch-action: manipulation`. Loading states disable buttons ✓. |
| 3 | Performance | HIGH | **Pass (hardened)** | No images/fonts/external requests; inline critical CSS; system fonts (no FOIT). Async lists had no reserved space → min-heights added (CLS). Lists are small (no virtualization needed yet). |
| 4 | Style Selection | HIGH | **Pass** | One token system (Ledger Blue / Signal Amber / Ink) used consistently; no emoji icons (deliberate text-first nav — SVG icon set remains a future enhancement, not a defect). No mixed style metaphors. |
| 5 | Layout & Responsive | HIGH | **Pass (1 fix)** | Viewport meta ✓, zero horizontal scroll at desktop width ✓, breakpoints 860px/640px systematic. Fix applied: composer inputs bumped to 16px (iOS zoom rule). |
| 6 | Typography & Color | MEDIUM | **Pass (1 fix)** | Semantic tokens via `:root` vars; line-height 1.5 body ✓. Fix applied: tabular numerals on stats/tables/scores. A few raw hex literals remain for sidebar text shades (documented in DESIGN.md). |
| 7 | Animation | MEDIUM | **Partial → fixed** | Only 0.15s state transitions (switch, sidebar) — transform/background only, no width/height animation ✓. Missing reduced-motion handling → media query added. |
| 8 | Forms & Feedback | MEDIUM | **Partial → fixed** | Labels everywhere, errors near actions, helper hints present. Fix applied: validation now moves focus to the first invalid field (`aria-invalid` already set). |
| 9 | Navigation Patterns | HIGH | **Pass** | Predictable hash routing with back button (record), deep links (`#inbox/<dealId>`), `aria-current`, per-view titles. 10 nav items is above the ≤5 guideline but grouped Home/Work/Settings-style by the sidebar; accepted for an ops tool. |
| 10 | Charts & Data | LOW | **Pass** | No charts; score bars are decorative (`aria-hidden`) with text equivalents (integer + band). Colour never carries meaning alone (chips have text). |

## Fixes shipped in this audit pass

1. Skip-to-content link + `main#main-content`.
2. `@media (prefers-reduced-motion: reduce)` disables transitions.
3. 44px minimum height on buttons/nav/icon buttons/sign-out/back/menu; nav gap 4→8px.
4. `scroll-margin-top` under the sticky top bar (focus-not-obscured).
5. `touch-action: manipulation` (tap delay).
6. Composer inputs at 16px.
7. Reserved min-heights on async list containers (CLS).
8. Tabular numerals on stats, record table, score meta.
9. Applet titles are real `<h3>` headings.
10. Composer validation focuses the first invalid field.

## Remaining (accepted, tracked)

- SVG icon set (text-first nav is a deliberate product choice; revisit if space tightens).
- Desktop-first CSS (max-width breakpoints) rather than mobile-first authoring.
- Multiple static `<h1>`s (one per view; only one visible — switch to `<h2>` per view if SR heading-rotor complaints arise).
- In-memory lockout toggle state (process-local by design).
