# Dark/Light Theme Toggle — Spec

**Ticket:** FT-48
**Branch:** `FT-48_dark-light-theme-toggle`

## Context

This is the second of three independently-shippable PRs that make up the FT-42 "polish pass":

1. Accessibility sweep (FT-42, merged) — focus states, reduced motion, WCAG AA contrast audit.
2. **Dark/light theme toggle** (this spec) — the actual toggle, including a new dark variant for the landing page's `landing.css` palette.
3. Responsive QA — follow-up PR.

The sweep already wired up the app's `--color-*` tokens to a `.dark` class (`web/app/globals.css`, Tailwind v4 `@custom-variant dark`), and an inline `<head>` script in `web/app/layout.tsx` already toggles `.dark` on `<html>` based on `prefers-color-scheme`, with no user override or persistence. `landing.css` is a deliberately separate, hand-scoped palette (documented in `docs/adr/0001-landing-page-own-dark-palette.md`) with no dark values today.

## Summary

Add a user-controlled light/dark toggle, available from the app's `Sidebar`, `TopBar`, and the landing page's `LandingHeader`, backed by a shared, persisted preference. Give the landing page its own dark variant, contrast-audited to the same AA standard as the main app's tokens. No "system" mode is exposed as an ongoing option — OS preference is only the initial default before a user's first explicit choice.

## Functional Requirements

### Toggle behavior

- A single icon button (Sun in light mode, Moon in dark mode) cycles between Light and Dark on click. No third "System" state is exposed in the UI.
- Before any explicit choice has been made (no stored preference), the initial theme is derived from `prefers-color-scheme`, read once on page load — not kept in sync with live OS changes while the tab is open, before or after the first explicit choice. (Revised during implementation/code-review: the original spec described live OS tracking until the first toggle; that was dropped because it let the DOM's `.dark` class and React's theme state fall out of sync with no single source of truth. See `web/lib/colorSchemeScript.ts`.)
- The first click stores an explicit preference; from that point on, OS-level `prefers-color-scheme` changes no longer affect the app — the stored choice wins until the user toggles again.
- The preference is a single value shared across the landing page and the authenticated app (one storage key, one visual identity for the whole site).
- The toggle appears in `Sidebar` (desktop), `TopBar` (mobile), and `LandingHeader` (marketing). All toggles reflect and control the same shared state within a session.
- The `<button>` has an `aria-label` stating the action (e.g. "Switch to dark mode" / "Switch to light mode"), not just an icon, per the accessibility baseline from FT-42.
- Switching themes transitions (e.g. a short `background-color`/`color` transition) rather than flashing instantly. This reuses the sweep's existing global `prefers-reduced-motion` rule — no new motion-handling logic is needed.

### Landing page dark palette

- `landing.css` gains a full parallel dark variant (new dark values for `--navy`, `--text-secondary`, `--green`, `--gold-*`, `--red`, `--border*`, etc.), authored independently of the app's token values, per ADR 0001 — not a reuse of the app's `--color-*` tokens.
- The new landing dark values are contrast-audited to the same WCAG AA standard as the main app's tokens (4.5:1 text, 3:1 non-text/UI), using the same reusable approach as `web/lib/contrast.ts`.

### Native form controls

- `color-scheme: light` / `color-scheme: dark` is set alongside the `.dark` class application (both the initial inline script and the toggle action), so native form controls (date pickers, scrollbars, select dropdowns) also adapt.

## Possible Edge Cases

- A user has the app open in two tabs; toggling in one tab does not live-update the other tab. The other tab picks up the change on next navigation or reload. (No `storage` event listener in this slice.)
- `Sidebar` and `TopBar` may both be mounted at once (CSS-hidden at different breakpoints, not conditionally rendered) — both must reflect the same current theme and update together when either is clicked.
- A user with `prefers-reduced-motion` enabled gets the theme switch applied instantly (no transition), per the sweep's existing global rule — this should require no new code, only confirmation that the new transition is covered by the existing selector.
- First-time visitor with no stored preference and no OS preference signal (e.g. `matchMedia` unsupported) — falls back to light.

## Acceptance Criteria

- [ ] A visible icon toggle (Sun/Moon) exists in `Sidebar`, `TopBar`, and `LandingHeader`, each with an `aria-label` describing the action.
- [ ] A first-time visitor sees the theme matching their OS `prefers-color-scheme`; after their first toggle click, the choice persists across reloads and no longer follows OS changes.
- [ ] Toggling in any one of the three locations updates the whole app/landing page consistently within the same session.
- [ ] The landing page renders a complete, distinct dark palette (not the app's tokens) that passes the same AA contrast checks as the main app, reusing the `contrast.ts`-style audit approach.
- [ ] `color-scheme` is set correctly for both the OS-derived initial state and any explicit toggle, confirmed via a check of native control styling (e.g. date input, select) in both themes.
- [ ] Theme transitions are animated under normal settings and instant/undetectable under `prefers-reduced-motion: reduce`.
- [ ] No regression to existing focus-visible, reduced-motion, or contrast behavior established in FT-42's accessibility sweep.

## Open Questions

- None blocking.

## Testing Guidelines

- Frontend work is TDD (Vitest + RTL), same discipline as the backend and the accessibility sweep.
- The landing dark palette's contrast ratios should be covered by a reusable, re-runnable test (extending or mirroring `web/lib/contrast.test.ts`), not eyeballed.
- Component tests should cover: initial render reflecting OS preference (mocked `matchMedia`), toggle click updating the `aria-label`/icon and persisting to `localStorage`, and that a stored preference overrides `matchMedia` on next load.
- Where jsdom can't meaningfully verify actual visual transition/animation or native control `color-scheme` rendering, cover it with a manual QA step instead of a brittle test.
- Manual QA: keyboard-only toggle activation, OS dark/light switch before first interaction, and a visual pass on the landing page's new dark palette.
