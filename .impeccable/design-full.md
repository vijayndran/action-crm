---
name: Action CRM
description: The glass ledger — approval-first CRM where every field shows its source
colors:
  ink: "#0f1b2d"
  ink-soft: "#22374f"
  paper: "#f6f7f9"
  card: "#ffffff"
  line: "#d9dee6"
  ledger-blue: "#2456a6"
  ledger-blue-deep: "#1c4587"
  signal-amber: "#e8a33d"
  muted: "#5b6b82"
  error: "#b42318"
  ok: "#157347"
typography:
  display:
    fontFamily: "Georgia, 'Times New Roman', serif"
    fontSize: "clamp(34px, 4.5vw, 56px)"
    fontWeight: 600
    lineHeight: 1.12
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "36px"
components:
  button-primary:
    backgroundColor: "{colors.ledger-blue}"
    textColor: "{colors.card}"
    rounded: "{rounded.sm}"
    padding: "9px 16px"
  button-primary-hover:
    backgroundColor: "{colors.ledger-blue-deep}"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "9px 16px"
  chip:
    backgroundColor: "#e8eef7"
    textColor: "{colors.ledger-blue-deep}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  input-text:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
  nav-item:
    backgroundColor: "{colors.ink}"
    textColor: "#aebfd6"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
  nav-item-active:
    backgroundColor: "{colors.ledger-blue}"
    textColor: "{colors.card}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "16px 18px"
---

# Design System: Action CRM

## Overview

**Creative North Star: "The Glass Ledger"**

Action CRM is a glass ledger: every entry can be traced to its source, and every consequential action waits for a human signature before it posts. Warm, editorial, and confident — the interface reads like a well-kept book rather than a dashboard of dials.

The serif login headline is the one expressive moment; inside the product, sans-serif clarity takes over and layout does the talking. Colour is rationed: ledger blue for decisions, signal amber only where attention is earned (focus, counts, the brand tick).

Rejected references: generic SaaS template chrome (interchangeable admin kits), glassmorphism, dark-mode-by-default dashboards, and any surface that hides where a value came from.

**Key Characteristics:**

- Provenance visible by default — source, confidence, and lineage beside every AI-written value
- Approval before action — consequence is staged, reviewed, and confirmed, never one stray click
- Quiet surfaces, loud only at decision points — one primary action per view
- Plain words over system codes — labels a seller would say out loud

## Colors

A rationed palette: deep ink structure, one decision blue, one signal amber spent sparingly.

### Primary

- **Ledger Blue** (#2456a6): Primary actions, active navigation, links, score bars. The colour of "do this next."
- **Ledger Blue Deep** (#1c4587): Hover/pressed state of Ledger Blue; chip text on pale tint.

### Secondary

- **Signal Amber** (#e8a33d): Attention only — focus rings, count badges, brand ticks on the login proofs, deep-link highlights. Never a fill for buttons or large surfaces.

### Neutral

- **Ink** (#0f1b2d): Sidebar ground, headings, primary text.
- **Ink Soft** (#22374f): Sidebar hover ground.
- **Paper** (#f6f7f9): App background.
- **Card** (#ffffff): Cards, rows, inputs, top bar.
- **Line** (#d9dee6): All borders and dividers.
- **Muted** (#5b6b82): Secondary text, metadata, hints.
- **Error** (#b42318): Destructive actions and error text.
- **Ok** (#157347): Success confirmations and executed-state chips.

### Named Rules

**The Signal Rule.** Signal Amber marks attention, never action: focus rings, badges, and brand ticks only. If amber fills a button, the hierarchy is wrong.

**The One Blue Rule.** Ledger Blue means "the next decision." Links, primary buttons, and the active nav item share it; nothing else competes with it.

## Typography

**Display Font:** Georgia, "Times New Roman", serif — the sign-in headline voice.
**Body Font:** System sans (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`) — every working surface.

The serif appears once, at the door. Inside, sans carries density without costume; weight and size do the hierarchy work.

### Hierarchy

- **Display** (Georgia, 600, clamp(34px, 4.5vw, 56px), 1.12): Sign-in headline only.
- **Headline** (sans, 700, 28px, 1.25): View titles (Accounts, Action inbox, Pipeline).
- **Title** (sans, 700, 20px, 1.3): Section heads inside views (composer, settings).
- **Body** (sans, 400, 16px, 1.5): Default text; composer and form inputs 15px.
- **Label** (sans, 600, 14px, 1.4): Form labels, buttons, nav items. Metadata drops to 13px muted.

## Layout

Sidebar-and-content shell: a 240px ink sidebar (sticky, full height) beside a scrolling content column with a sticky top bar (menu toggle on small screens, current view title, search, user + sign out). Content caps at 1080px with 24px gutters (36px top padding).

Breakpoints: `860px` collapses the sidebar off-canvas (hamburger in the top bar) and stacks the login split; `640px` relaxes wide applet spans to single column. Density is comfortable-operational: 16–18px card padding, 10–14px gaps, one primary action per card.

Grids: pipeline columns `repeat(auto-fit, minmax(190px, 1fr))`; dashboard applets `repeat(auto-fill, minmax(270px, 1fr))` with span-2 cards taking two tracks; account/action lists are single-column rows.

## Elevation & Depth

Mixed by policy: flat tonal layering is the default — 1px Line borders on Paper/Card tints do all separation work. Shadows appear only for things that physically move or float.

**Shadow Vocabulary:**

- Mobile drawer (`0 0 40px rgba(15,27,45,.4)`): the off-canvas sidebar when open on small screens.
- Switch knob (`0 1px 3px rgba(15,27,45,.35)`): the toggle thumb's grip shadow.

**The Border Rule.** Borders separate; shadows only move. If an element doesn't float or slide, it doesn't cast.

## Shapes

Gently curved and consistent: 8px on inputs and buttons, 10px on rows and small cards, 12px on cards and panels, full pills (999px) on chips, badges, and the switch track. Every bordered surface uses the same 1px Line stroke; no gradients, no glass, no clipped imagery. The switch thumb is a full circle (50%).

## Components

### Primary Button

The one decision per view: Ledger Blue ground, white 14px semibold label, 8px radius, 9px 16px padding. Hover deepens to Ledger Blue Deep; disabled drops to 55% opacity while work is in flight. Label names the action ("Confirm send", "Sign out").

### Secondary Button

White ground, 1px Line border, Ink text, same geometry as primary. The quiet alternative beside every primary ("Cancel", "Back to edit"); danger variant swaps text to Error red.

### Chip

Pill-shaped status label: pale ledger tint ground (#e8eef7), Ledger Blue Deep 12px bold text, 3px 10px padding. Variants: warn (amber tint #fbeecd, brown text) for high scores/pending risk; ok (green tint #e2f2e9) for executed state. Text always carries meaning — colour never acts alone.

### Text Input

White ground, 1px Line border, 8px radius, 10–12px padding, 15–16px text. Labels sit above fields at 14px semibold; focus ring is 3px Signal Amber (the Signal Rule applied). Invalid fields get `aria-invalid` plus a visible message, never colour alone.

### Navigation Item

Sidebar row: 10px 12px padding, 8px radius, muted steel text (#aebfd6) on Ink; hover lifts to Ink Soft with white text; active fills Ledger Blue. Count badges (Signal Amber pills) sit at the row's trailing edge. Labels are words, never icon-only.

### Card

White ground, 1px Line border, 12px radius, 16–18px padding. One idea per card: a deal suggestion, an applet, a stat. No nesting cards inside cards; groups separate by spacing and border, not shadow.

### Switch

52×30 pill track (Line-grey off, Ledger Blue on) with a white 24px thumb carrying the only small shadow in the system. The native checkbox is the hit target (opacity 0 overlay); focus draws the amber ring around the track.

### Fields Table (provenance)

The signature surface: full-width table on Card white, 13px muted header row on Paper, 14px cells with hairline row rules. Columns are Field / Value / Source / Confidence / Model / Updated / Versions — provenance is presented as ordinary columns, not a debug drawer.

## Do's and Don'ts

### Do:

- **Do** show source and confidence beside every AI-written value.
- **Do** reserve Signal Amber for focus rings, count badges, and brand ticks.
- **Do** name actions plainly in buttons ("Confirm send", "Sign out", "Review email").
- **Do** keep one primary action per view; everything else steps back.
- **Do** separate surfaces with 1px Line borders on Paper/Card tints.

### Don't:

- **Don't** render raw engine codes (`multi_thread`, UUIDs, ISO timestamps) as user-facing labels.
- **Don't** give cards shadows — borders separate; shadows only move or float.
- **Don't** send, approve, or close anything without a review/confirm step.
- **Don't** fill large surfaces with Signal Amber or Ledger Blue.
- **Don't** hide errors behind generic text — name the problem and the fix, with a way to retry.
