# Accessibility Sweep — Plan

**Ticket:** FT-42 · **Branch:** `FT-42_accessibility-sweep` · Spec: [`spec.md`](./spec.md)

## Context

Second design pass on the a11y-sweep spec. Prior art found in `web/`:

- **`matchMedia` stub already exists** in `vitest.setup.ts` (defaults to no-match / light). Reduced-motion tests reuse it via `vi.stubGlobal`; no new test harness needed.
- **Token system** lives entirely in `app/globals.css` (`:root` light, `.dark` dark, exposed to Tailwind v4 via `@theme inline`). The landing page has a **separate, isolated** palette in `app/(marketing)/landing.css` scoped under `.landing`. Both are plain CSS files on disk — a test can read and parse them.
- **`app/design/page.tsx`** documents each token's role (e.g. Ink = "Primary text", Muted text = "Secondary text", Muted border = "Borders / dividers"). This *is* the token→background pairing map the contrast audit needs — reuse it rather than re-deriving.
- **`lib/`** is flat: `foo.ts` + co-located `foo.test.ts` (see `format.ts`/`format.test.ts`). The contrast util follows the same shape.
- **Only two CSS animations exist**: `Button`'s `animate-spin` (loading spinner — essential state feedback) and `Skeleton`'s `animate-pulse` (decorative; the skeleton already announces loading via `role="status"` + `aria-label`). All other motion is `transition-*` (colors/opacity — non-essential).

## Approach

Three independent, global-rule-first changes. Each is one commit.

### 1. Contrast audit (data-first, so later focus-ring color is validated)

A pure helper `lib/contrast.ts` exports `relativeLuminance(hex)` and `contrastRatio(hexA, hexB)` (WCAG 2.x sRGB formula). A test `lib/contrast.test.ts` declares the pairing map explicitly — each foreground token against every background it actually renders on, for light and dark — and asserts the WCAG target (4.5:1 text, 3:1 non-text UI). Token hex values are read by parsing `globals.css` and `landing.css` from disk (regex over `--name: #hex`), so the test fails the moment a token regresses, not just today.

Pairing map (from `design/page.tsx` roles), per mode:
- `ink` on `ground` and on `surface` → 4.5:1
- `muted-text` on `ground` and on `surface` → 4.5:1
- `brand` on `surface` and on `ground` → 3:1 (interactive accent / used as text on buttons: white-on-brand also checked → 4.5:1)
- `income`, `expense` on `surface` and `ground` → 4.5:1 (used as amount text)
- `highlight` on `surface`/`ground` → judged as large-text KPI figure (3:1) and flagged for sign-off, since `#c9a227` is shared across both modes
- `muted-border` on `ground`/`surface` → 3:1 only where it is the sole delimiter
- Landing (light only, current palette): `navy`/`text-secondary`/`text-muted`/`text-subtle` on `#ffffff`; `green`/`gold-text`/`red` where used as text → 4.5:1; borders/accents → 3:1

Any failure is fixed by nudging the token to the nearest passing value preserving hue; the diff records old → new and measured ratios in the commit body. Material brand shifts (not nudges) are surfaced before applying.

**Divergence from spec:** spec allowed a "committed script." Plan upgrades this to a Vitest test (`lib/contrast.test.ts`) so it guards against regression permanently — matches the repo's TDD discipline and the spec's own Testing Guidelines preference.

### 2. Focus-visible indicator (one global rule + fix the two offenders)

Introduce a dedicated `--focus-ring` custom property in `globals.css` (`:root` and `.dark`) — decoupled from `--brand` so the ring color is one tunable, audited value — and a single global rule:

```
:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
```

`globals.css` loads app-wide via the root layout, so this rule reaches `.landing` elements too (the landing isolation is about *color tokens* and the `.dark` class, not DOM scoping); `--focus-ring` cascades from `:root` into `.landing`. `--focus-ring`'s 3:1 contrast against `ground`/`surface`/`navy` is asserted in the contrast test (commit 1's map gains the focus-ring rows).

Remove `outline-none` from `Input` and `Select` (the regression) so the global ring shows; keep `focus:border-brand` as a supplementary cue. All other interactive elements (Button, links, nav items, modal controls) already lack `outline-none` and inherit the ring automatically. Disabled controls get no ring (they are not focusable / `:focus-visible` won't match).

### 3. Reduced motion (global transition rule + decorative-animation opt-out)

One global rule in `globals.css`:

```
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after { transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
```

This neutralizes every `transition-*` (all non-essential here). Animations are handled at their source, because a blanket `animation` nuke cannot distinguish essential from decorative:
- `Skeleton`: add `motion-reduce:animate-none` (Tailwind v4 variant) — decorative pulse removed; `role="status"`/`aria-label="Loading"` still announces loading, so nothing is lost for reduced-motion users.
- `Button` spinner: **kept spinning** — a loading spinner is essential, meaningful feedback (WCAG 2.3.3 exempts essential motion). Documented in the commit body so it reads as deliberate, not an oversight.

**Divergence from spec:** spec said "a single global rule" covers animations too. Plan splits it: one global rule for transitions/scroll, per-component handling for the two animations, because the essential-vs-decorative distinction is a per-element judgment a global selector can't make. Net behavior matches the spec's stated intent (non-essential motion gone, essential motion preserved).

## Files

**New**
- `web/lib/contrast.ts` — `relativeLuminance`, `contrastRatio` helpers.
- `web/lib/contrast.test.ts` — pairing map + AA assertions; parses CSS token values from disk.

**Edited**
- `web/app/globals.css` — add `--focus-ring` (`:root` + `.dark`); global `:focus-visible` rule; global reduced-motion rule; any token value fixes from the audit.
- `web/app/(marketing)/landing.css` — any landing token value fixes from the audit (light palette only; dark variant is slice 2).
- `web/components/ui/Input.tsx` — drop `outline-none`; test for focus-visible styling.
- `web/components/ui/Select.tsx` — drop `outline-none` on the combobox button.
- `web/components/ui/Skeleton.tsx` — add `motion-reduce:animate-none` to the pulse.
- Component tests: `web/components/ui/Input.test.tsx`, `Select.test.tsx`, `Skeleton.test.tsx` (create if absent) asserting the fixed classes / absence of `outline-none`.

## Commit breakdown

0. **docs** — `spec.md` + `plan.md` together (this commit, per workflow gate). The README/GLOSSARY/ADR carried from grilling stay uncommitted for now; README is already-done item 4, and the ADR/GLOSSARY belong with the theme slice — they'll be committed on that branch, not here.
1. **a11y: audit token contrast and fix AA failures** — `lib/contrast.ts`, `lib/contrast.test.ts`, token fixes in `globals.css`/`landing.css`.
2. **a11y: add global focus-visible indicator** — `--focus-ring` + rule in `globals.css`, remove `outline-none` from `Input`/`Select`, component tests.
3. **a11y: respect prefers-reduced-motion** — global transition rule in `globals.css`, `motion-reduce:animate-none` on `Skeleton`, test.

## Verification

- `npm test` green, including the new `contrast.test.ts` asserting every pairing meets AA.
- `npm run lint` clean.
- Manual keyboard-only pass across all route groups (marketing, auth, dashboard, transactions, profile, design) in both light and dark: every interactive element shows the focus ring; `Input`/`Select` no longer swallow it. (jsdom can't paint `:focus-visible`, so this is manual per the spec.)
- Manual OS "reduce motion" pass: nav/button color transitions and skeleton pulse stop; the Button spinner still spins during a real submit.
- Manual check that no intended brand color visibly shifted beyond the documented contrast nudges.
