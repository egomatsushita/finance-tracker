# Accessibility Sweep — Spec

**Ticket:** FT-42
**Branch:** `FT-42_accessibility-sweep`

## Context

This is the first of three independently-shippable PRs that make up the FT-42 "polish pass." The three slices ship in order:

1. **Accessibility sweep** (this spec) — focus states, reduced motion, contrast audit.
2. **Dark/light theme toggle** — follow-up PR.
3. **Responsive QA** — follow-up PR.

The slices are ordered so the a11y sweep lands first without touching the color system or layout, keeping it independent of the later two (which both edit `landing.css`). The README update (frontend run instructions) that was originally grouped under FT-42 is already done.

This spec covers only the accessibility sweep. It applies to the whole frontend (`web/`), not just the most recent pages.

## Summary

Bring the frontend up to a consistent, verifiable baseline of keyboard and visual accessibility: every interactive element shows a clear focus indicator, all motion respects `prefers-reduced-motion`, and every color token meets WCAG AA contrast against its paired background in both light and dark modes. The work is cross-cutting and global-rule-first — single shared rules rather than per-component styling — so that the later theme and responsive slices inherit the baseline automatically.

## Functional Requirements

### Focus indicators

- A single global `:focus-visible` style applies a clearly visible focus indicator (ring/outline) to every interactive element across the app: links, buttons, inputs, selects, and custom interactive controls (nav items, toggles, modal controls).
- The focus indicator must be visible in both light and dark mode and must not rely on color alone to the point of failing the 3:1 non-text contrast requirement against adjacent colors.
- `Input` and `Select` currently remove the native outline (`outline-none`) and only shift border color on focus. They must gain a visible focus indicator that meets the AA non-text contrast requirement — border-color-change alone is insufficient if the change doesn't meet 3:1.
- Keyboard focus (`:focus-visible`) is the target; a mouse click on a button should not necessarily paint a persistent ring (i.e. don't regress to always-on `:focus`).
- The landing page (`.landing`-scoped, in its own CSS system) is included: its interactive elements (nav links, login link, CTA buttons, preview toggle buttons, footer links) must also show a visible focus indicator.

### Reduced motion

- A single global `prefers-reduced-motion: reduce` rule disables or substantially shortens non-essential transitions and animations across the frontend.
- Covers at minimum the existing motion: `transition-colors` (`TopBar`, `LogoutButton`, `NavLinks`), `transition-opacity` (`Button`), `animate-spin` (Button loading spinner), `animate-pulse` (`Skeleton`).
- Essential motion that conveys state (e.g. a loading spinner indicating work in progress) may be reduced/slowed but need not be fully removed if removing it would hide meaningful feedback. The spinner should remain perceivable as "in progress" without relying on continuous fast rotation.

### Contrast audit

- Programmatically compute WCAG contrast ratios for every documented color token against the background(s) it is actually rendered on, in both light and dark mode.
- Scope: the app's 9 tokens (`--ground`, `--surface`, `--ink`, `--muted-text`, `--muted-border`, `--brand`, `--income`, `--expense`, `--highlight`) in both `:root` (light) and `.dark`, plus the landing page's palette (`landing.css`) in its current (light) form.
- Text/icon colors must meet AA: 4.5:1 for normal text, 3:1 for large text (≥24px, or ≥18.66px bold).
- Non-text UI colors that carry meaning or boundaries (borders used as the only delimiter, focus rings, chart/KPI accent colors used as the sole signal) must meet 3:1.
- Any token failing its target is adjusted to the nearest passing value that preserves the intended hue/brand feel. Adjustments are recorded (which token, old value, new value, measured ratio before/after).
- The audit is reproducible: a committed script or test computes the ratios so the result can be re-verified, not eyeballed.

## Possible Edge Cases

- A token is used on more than one background (e.g. `--muted-text` on both `--ground` and `--surface`); it must pass against every background it actually renders on, not just one.
- `--highlight` (gold `#c9a227`) is identical in light and dark; it must pass in both contexts or be split.
- The landing page's dark variant does not exist yet (that's slice 2) — this slice audits only the landing palette as it exists today (light). The theme slice will audit the new landing `.dark` values when it adds them.
- Focus-trap logic already exists in `Modal`; the new global focus-visible rule must not conflict with or be suppressed by the modal's `outline-none` panel styling — focusable controls inside the modal must still show the indicator.
- Disabled controls should not show a focus ring and are exempt from the text-contrast requirement (per WCAG, disabled elements have no contrast minimum).
- Chart/KPI colors conveying magnitude (e.g. landing's neutral spend bars) are decorative-adjacent; judge whether they carry meaning before holding them to 3:1.

## Acceptance Criteria

- [ ] Tabbing through every page (marketing, auth, dashboard, transactions, profile, design) shows a visible focus indicator on every interactive element, in both light and dark mode.
- [ ] `Input` and `Select` show a visible focus indicator that meets AA non-text contrast; the previous outline-removal regression is fixed.
- [ ] With OS "reduce motion" enabled, the listed transitions/animations are disabled or substantially shortened, and no essential state feedback is lost.
- [ ] A committed, re-runnable script/test reports the contrast ratio of every in-scope token against each background it renders on, for light and dark, and asserts AA compliance (4.5:1 text / 3:1 UI).
- [ ] Every previously-failing token is adjusted to pass; the adjustments (token, old → new, ratios) are documented.
- [ ] No visual regression to the intended brand look beyond the deliberate contrast fixes.

## Open Questions

- None blocking. Any token fix that materially shifts a brand color (not just a nudge) should be surfaced for sign-off during implementation rather than applied silently.

## Testing Guidelines

- Frontend work is TDD (Vitest + RTL), same discipline as the backend.
- The contrast audit is itself a test: a Vitest test that parses the token values and asserts AA ratios is preferable to a throwaway script, so it guards against future regressions.
- Component tests assert that `Input`/`Select` (and other fixed controls) carry the focus-visible styling and that the reduced-motion rule is present/applied, to the extent jsdom allows; where jsdom can't evaluate media queries or computed focus styling, cover the behavior with an explicit manual QA step rather than a brittle test.
- Manual keyboard-only pass across all route groups is part of acceptance (jsdom cannot fully verify `:focus-visible` painting).
- Do not add a new heavy a11y dependency unless it earns its place; `jest-axe`/`axe-core` is not currently installed and should only be introduced if the plan decides it's worth the dependency cost.
