# Dark/Light Theme Toggle — Plan

**Spec:** `docs/features/dark-light-theme-toggle/spec.md`

## Context

Prior art reused:

- **Context-provider pattern**: `web/lib/auth.tsx` (`AuthProvider`/`useAuth`, `createContext` + hook) is the established shape for shared client state. A new `ThemeProvider`/`useTheme` in `web/lib/theme.tsx` follows the same shape, nested in `web/app/providers.tsx` alongside `AuthProvider`.
- **Inline pre-hydration script**: `web/app/layout.tsx` already injects a `<head>` script toggling `.dark` on `<html>` from `prefers-color-scheme`, with `suppressHydrationWarning` already on `<html>` to tolerate it. This slice extends that script rather than replacing the mechanism.
- **Tailwind dark wiring**: `web/app/globals.css`'s `@custom-variant dark` + `.dark` token block already makes the whole app's Tailwind classes respond to `.dark` on `<html>`. No Tailwind config changes needed — only the landing page's hand-scoped `.landing` palette needs new dark values (per ADR 0001).
- **Contrast audit**: `web/lib/contrast.ts` (`contrastRatio`, `relativeLuminance`) and `web/lib/contrast.test.ts`'s `extractBlock`/`extractVars` CSS-parsing helpers are reused as-is to audit the new landing dark block — no new audit tooling.
- **Breakpoint-split chrome**: `AppShell.tsx` composes `Sidebar` (desktop, `md:flex`) and `TopBar` (mobile, `md:hidden`) — both mounted simultaneously, so the toggle must live in both and read from the same shared context to stay in sync.

## Approach

**State lives in a `ThemeProvider` context, not local component state.** `Sidebar`, `TopBar`, and `LandingHeader` all render the same `ThemeToggle` component, which calls `useTheme()`. Since `Sidebar`/`TopBar` are both always mounted (just CSS-hidden at different breakpoints), a shared context is the only way a click in one immediately updates the other's icon.

**Avoiding SSR hydration mismatch on the toggle's icon.** The inline script already decides the *class* on `<html>` before React hydrates, but the `ThemeProvider`'s React state can't know that class during server rendering (no `document` on the server) without mismatching the client's first paint. Standard fix: `ThemeProvider` tracks a `mounted` boolean (`false` until a `useEffect` runs), and `ThemeToggle` renders an inert placeholder (same dimensions, `aria-hidden`, no icon) until `mounted` is `true`, then swaps to the real Sun/Moon button. This is the same trick libraries like `next-themes` use, applied by hand per this project's "no new theme dependency" decision.

**Script becomes preference-aware, not just OS-aware.** `colorSchemeScript` in `layout.tsx` gains a first step: read `localStorage.getItem('theme')`. If set (`'light'` or `'dark'`), apply it directly. If unset, read `matchMedia('(prefers-color-scheme: dark)')` once and apply it — but, unlike the original pre-feature script, never register a `change` listener, with or without a stored preference. (Revised during code review: the original plan kept the `matchMedia` listener alive until the first toggle. That let the DOM's `.dark` class drift out of sync with `ThemeProvider`'s React state — which is seeded once on mount and never re-read — with no single source of truth once the listener fired. Dropping the listener keeps OS preference as a one-time initial default without a live-sync mechanism to desync.)

**`ThemeProvider` owns the toggle action**, not the script. On mount, it reads the already-applied class off `document.documentElement` (set by the script) to initialize state, rather than re-deriving it — avoiding a second source of truth. `toggleTheme()`:
1. Flips `theme` state.
2. Toggles the `dark` class on `document.documentElement`.
3. Sets `document.documentElement.style.colorScheme`.
4. Writes `localStorage.setItem('theme', ...)`.

**Transition**: a single rule in `globals.css` — `*, *::before, *::after { transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease; }` — placed near the existing `:focus-visible`/reduced-motion rules. The sweep's existing `@media (prefers-reduced-motion: reduce)` block already forces `transition-duration: 0.01ms !important` on `*`, so it overrides this automatically; no new reduced-motion code needed. This is broad by design (global-rule-first, consistent with the sweep's own approach) rather than hand-tuning per component.

**Landing dark palette**: a new `.dark .landing { ... }` block appended to `landing.css` (selector matches the ancestor `.dark` on `<html>`, since `.landing` itself never gets a `.dark` class). Each variable gets an independently-chosen dark value (not reused from the app's tokens), authored to the same AA target as the light block, per ADR 0001.

## Files

**New:**
- `web/lib/theme.tsx` — `ThemeProvider`, `useTheme()` hook (`theme`, `mounted`, `toggleTheme`).
- `web/lib/theme.test.ts` — provider/hook behavior: initial state mirrors `document.documentElement`'s class, `toggleTheme` flips class + `colorScheme` + `localStorage`, `mounted` starts `false` and becomes `true` after mount.
- `web/components/ui/ThemeToggle.tsx` — shared Sun/Moon icon button; placeholder render while `!mounted`.
- `web/components/ui/ThemeToggle.test.tsx` — renders placeholder before mount, correct icon/`aria-label` after mount, click calls `toggleTheme` and flips icon/label.

**Edited:**
- `web/app/layout.tsx` — `colorSchemeScript` reads `localStorage` first, as described above.
- `web/app/providers.tsx` — nest `ThemeProvider` (outermost, before `QueryClientProvider`, since it has no dependency on query/auth state).
- `web/app/globals.css` — add `color-scheme: light;` to `:root`, `color-scheme: dark;` to `.dark`, and the global transition rule.
- `web/app/(marketing)/landing.css` — add `.dark .landing { ... }` block with new dark values.
- `web/components/nav/Sidebar.tsx` — render `<ThemeToggle />` near `LogoutButton`.
- `web/components/nav/TopBar.tsx` — render `<ThemeToggle />` next to the `Menu` button.
- `web/app/(marketing)/LandingHeader.tsx` — render `<ThemeToggle />` in `authBlock`.
- `web/lib/contrast.test.ts` — extend to extract the new `.dark .landing` block and assert AA for each landing dark token, mirroring the existing light `describe('landing token contrast (light)', ...)` block.

## Commit breakdown

1. `feat: add ThemeProvider and useTheme hook` — `web/lib/theme.tsx` + `theme.test.ts`, wired into `providers.tsx`. No UI yet.
2. `feat: add ThemeToggle component and wire into nav` — `ThemeToggle.tsx` + test, added to `Sidebar`/`TopBar`/`LandingHeader`.
3. `feat: make inline color-scheme script respect stored preference` — `layout.tsx` script update + `color-scheme` CSS property.
4. `feat: add theme-switch transition` — the global `transition` rule in `globals.css` (reuses existing reduced-motion rule, no new logic).
5. `feat: add landing page dark palette with AA contrast audit` — `landing.css` dark block + `contrast.test.ts` extension, including any value adjustments needed to pass AA.

## Verification

- `npm test` (Vitest + RTL) after each commit — all new/existing tests green, including the extended `contrast.test.ts`.
- Manual QA (jsdom can't verify real paint/media-query behavior):
  - Fresh browser profile with OS set to dark: app and landing page load in dark mode with no toggle interaction.
  - Click toggle in `Sidebar`, confirm `TopBar`'s icon updates immediately (and vice versa at narrow viewport).
  - Reload after toggling: preference persists and no longer follows OS `prefers-color-scheme` changes.
  - Keyboard-only: tab to toggle, activate with Enter/Space, visible focus indicator present (regression check against FT-42).
  - `prefers-reduced-motion: reduce` enabled: theme switch is instant, no visible transition.
  - Native `<input type="date">` / `<select>` in both themes reflect `color-scheme` (browser-chrome-dependent, Chromium/Firefox at minimum).
