---
name: Action CRM
description: The glass ledger — approval-first CRM where every field shows its source
colors:
  primary: "#2456a6"
  on-primary: "#ffffff"
  primary-hover: "#2963bf"
  secondary: "#385da0"
  accent: "#adc6ff"
  neutral: "#f9f9ff"
  surface: "#ffffff"
  on-surface: "#0f172a"
  on-surface-variant: "#475569"
  surface-dim: "#f8fafc"
  surface-container: "#f1f5f9"
  background: "#ffffff"
  text-primary: "#0f172a"
  text-secondary: "#475569"
  text-muted: "#94a3b8"
  border: "#e2e8f0"
  outline: "#e2e8f0"
  border-subtle: "#f1f5f9"
  error: "#ef4444"
  success: "#10b981"
typography:
  display:
    fontFamily: "'Afacad Flux', sans-serif"
    fontSize: "clamp(34px, 4.5vw, 56px)"
    fontWeight: 600
    lineHeight: 1.12
  headline:
    fontFamily: "'Afacad Flux', sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "'Afacad Flux', sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "'Instrument Sans', sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Instrument Sans', sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  sm: "2px"
  DEFAULT: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
motion:
  fast:
    duration: "150ms"
    timingFunction: "ease-out"
  standard:
    duration: "250ms"
    timingFunction: "ease-in-out"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.DEFAULT}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface-container}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.DEFAULT}"
    padding: "8px 16px"
  chip:
    backgroundColor: "{colors.surface-container}"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    padding: "3px 10px"
  input-text:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.DEFAULT}"
    padding: "8px 12px"
  nav-item:
    backgroundColor: "{colors.on-surface}"
    textColor: "#aebfd6"
    rounded: "{rounded.lg}"
    padding: "10px 12px"
  nav-item-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.xl}"
    padding: "16px 18px"
---

# Design System: Action CRM

<!-- impeccable:design-map -->
Name: Action CRM
Colors: primary #2456a6, primary-hover #2963bf, secondary #385da0, accent #adc6ff, neutral #f9f9ff, surface #ffffff, text #0f172a, text-secondary #475569, muted #94a3b8, border #e2e8f0, surface-dim #f8fafc, surface-container #f1f5f9, error #ef4444, success #10b981
Fonts: Afacad Flux (display, headline, title); Instrument Sans (body, label)
Type sizes: display clamp(34px, 4.5vw, 56px), headline 28px, title 20px, body 16px, label 14px
Spacing: xs 4px, sm 8px, md 16px, lg 24px, xl 32px
Radius: sm 2px, DEFAULT 4px, md 6px, lg 8px, xl 12px, full 9999px
Motion: fast 150ms ease-out, standard 250ms ease-in-out
North Star: "The Glass Ledger"
Rules:
- The Signal Rule. Attention is marked, never action: warning tints and count badges only.
- The One Blue Rule. Primary Blue means "the next decision." Links, primary buttons, and the active nav item share it; nothing else competes with it.
- The Border Rule. Borders separate; shadows only move float.
Don't:
- Don't render raw engine codes (`multi_thread`, UUIDs, ISO timestamps) as user-facing labels.
- Don't give cards shadows — borders separate; shadows only move or float.
- Don't send, approve, or close anything without a review/confirm step.
- Don't fill large surfaces with accent or primary.
- Don't hide errors behind generic text — name the problem and the fix, with a way to retry.
Do:
- Do show source and confidence beside every AI-written value.
- Do reserve accent for focus rings and highlight callouts; badges for counts.
- Do name actions plainly in buttons ("Confirm send", "Sign out", "Review email").
- Do keep one primary action per view; everything else steps back.
- Do separate surfaces with 1px border tokens on surface tints.
Components (8): Primary Button, Secondary Button, Chip, Text Input, Navigation Item, Card, Switch, Fields Table (provenance)
Full: .impeccable/design-full.md (read a section when you need its detail)
