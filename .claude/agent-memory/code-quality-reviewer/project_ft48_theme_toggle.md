---
name: project-ft48-theme-toggle
description: FT-48 dark/light theme toggle (web/lib/theme.tsx, colorSchemeScript.ts, ThemeToggle, landing.css dark palette) — second-pass review outcome
metadata:
  type: project
---

FT-48 adds `ThemeProvider`/`useTheme` (`web/lib/theme.tsx`), a pre-hydration inline script (`web/lib/colorSchemeScript.ts`), `ThemeToggle` wired into Sidebar/TopBar/LandingHeader, a global `*/::before/::after` color-transition rule in `globals.css`, and an independently-authored dark palette for the marketing landing page (`landing.css` `.dark .landing`) with a dedicated contrast audit (`contrast.test.ts`).

**Second-pass review (2026-12-01) found no new Major/Critical issues.** All three issues from the first pass were confirmed fixed:
1. Live `matchMedia` listener removed — OS preference read once via `colorSchemeScript.ts`, `ThemeProvider` seeds state from the DOM class (`readAppliedTheme()`) rather than re-reading `matchMedia`, so there is now a single source of truth after initial load. Covered by `colorSchemeScript.test.ts` (asserts `matchMedia` called exactly once) and `theme.test.tsx`.
2. Doc-comment cross-references between `theme.tsx` and `colorSchemeScript.ts` added, and the `--green`/`--green-solid` split in `landing.css` is explained inline.
3. `.previewCard`'s hardcoded `background: #ffffff` replaced with a `--surface` token (`#ffffff` light / `#151518` dark), and `contrast.test.ts` now has a dedicated `describe` block auditing navy/text-muted/gold-text/red/text-subtle against `landingDark.surface` specifically (not just the page background) — this is the right fix, confirmed by reading current `landing.css` and `contrast.test.ts`, not assumed from memory.

**Only a cosmetic doc nit found:** `docs/adr/0001-landing-page-own-dark-palette.md` labels this work "FT-42" in its body text, but the actual ticket/branch is FT-48 (FT-42 was the earlier accessibility-sweep branch, confirmed via `git log`/branch name). Not worth blocking on, but correct if touched again.

**Positive patterns worth reinforcing:**
- The universal `*, ::before, ::after { transition: ... }` rule in `globals.css` is safely overridden by the pre-existing `prefers-reduced-motion` block (same selector, `!important` + `0.01ms` duration) that was added in an earlier FT-42 commit — the two features compose correctly without the author needing to touch the reduced-motion rule again.
- `ThemeToggle` renders an `aria-hidden` inert placeholder sized to match the real button (`h-9 w-9`) before `mounted` flips true, avoiding layout shift and avoiding a hydration-mismatch flash — same pattern as the FT-36 `Input`/`Button` a11y conventions already in place.
- Every nav/landing component consuming `ThemeToggle` got a `vi.mock('@/lib/theme', ...)` test double rather than real context, keeping those tests focused — consistent with how `useAuth` is already mocked elsewhere in this codebase.
- `GLOSSARY.md` added a "Theme" entry with an explicit "Avoid: Color scheme, mode, system theme" note, correctly capturing that there's no live-tracked third "system" state — good domain-doc discipline per `docs/agents/domain.md`.

**Why:** First feature to add global theme state + a pre-hydration inline script in this codebase; the live-OS-sync footgun (issue #1 above) is the kind of bug worth remembering if any other "read browser capability once at boot" pattern shows up later (e.g. a hypothetical locale/timezone script).
**How to apply:** If `theme.tsx`/`colorSchemeScript.ts`/`landing.css`'s dark palette are touched again, re-verify current code rather than assuming these fixes are still intact — but as of this review they're solid and don't need re-flagging from scratch.
