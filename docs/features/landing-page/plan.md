# FT-47 — Landing Page Implementation Plan

## Context

Today `/` is served by `app/(app)/page.tsx` (the Overview dashboard) and the `(app)` layout bounces anonymous users to `/login`. This ticket adds a **public marketing landing at `/`** and relocates the dashboard to `/dashboard`. Frontend-only — **no backend change**.

Spec: `docs/features/landing-page/spec.md`. Design source (authoritative for exact values): `docs/features/landing-page/finance-tracker-landing-spec.md` + `option-d-landing.dc.html`, both committed in this feature folder.

**Prior art reused:**
- Route groups each with their own `layout.tsx`: `app/(app)/layout.tsx`, `app/(auth)/layout.tsx`. The landing gets a **`(marketing)` group** the same way — its layout is the natural, isolated home for the landing's fonts and light-only wrapper, and the group's parentheses keep the URL at `/`.
- `next/font/google` wired through CSS variables in `app/layout.tsx` (IBM Plex). The landing fonts follow the same mechanism, scoped to the marketing layout.
- Server-wrapper-over-client-body + `export const instant = false` (`web/CLAUDE.md`, `app/(app)/page.tsx`). The landing page is a Server Component; only its header is a client child.
- Global `AuthProvider` (`app/providers.tsx`) → `useAuth()` is available to the landing header with no restructuring (verified).
- Brand wordmark in `Sidebar.tsx`/`TopBar.tsx` is **plain text, not a link** — so there is no app-logo `href="/"` to repoint.

**Every `/` reference that must change** (grep-confirmed — these are the complete set):
- `components/nav/navItems.ts:10` — `{ href: '/', label: 'Overview' }`
- `app/(auth)/layout.tsx:13` — `router.replace('/')`
- `app/(auth)/login/LoginForm.tsx:36` — `router.push('/')`
- `app/(auth)/signup/SignupForm.tsx:43` — `router.push('/')`
- Tests asserting these / mocking `usePathname → '/'`: `Sidebar.test.tsx` (href + pathname), `AppShell.test.tsx`, `MobileDrawer.test.tsx`, `(app)/layout.test.tsx`, `(auth)/layout.test.tsx`, `LoginForm.test.tsx` (2), `SignupForm.test.tsx` (2).

The `(app)/layout.tsx` anonymous-redirect target stays `/login` (unchanged) — a logged-out deep-link to the app still goes to login, per spec.

## Approach & divergences from the spec

1. **`(marketing)` route group, not a bare top-level `app/page.tsx`.** The spec said "a top-level `app/page.tsx`"; the plan puts the landing in `app/(marketing)/` with its own `layout.tsx`. Same URL (`/`), but matches the existing group-with-layout pattern and gives a clean, isolated place to scope the landing's fonts and wrapper without touching the root layout. Only one group defines `/` (the `(app)` root page is being removed), so there is no route collision.

2. **Plain global CSS for the landing, not a CSS Module and not Tailwind.** The app uses Tailwind v4, but the landing is a deliberate palette/type island with many one-off `clamp()`/hex values — Tailwind arbitrary-value soup would be unreadable at this volume, and pure inline styles (as in the mockup) can't express `:hover`. The original plan was a colocated `landing.module.css`; **this doesn't work** — this project's Turbopack config (`next.config.ts`) routes every `*.css`, including `*.module.css`, through `@tailwindcss/turbopack`, which strips CSS-module scoping. The built CSS came out with unhashed, global selectors while the component's `styles.*` import was `undefined`, so nothing applied (discovered when the shipped page rendered completely unstyled). Fixed by using a **plain global `landing.css`**, with every single rule hand-scoped under a `.landing` wrapper class (`.landing .heroTitle { ... }`) and literal string class names in JSX instead of a `styles` object. Isolation guarantee is unchanged — nothing under `.landing` references an app token, so the root `.dark` class still can't reach it.

3. **`export const instant = false` on the landing page.** The landing renders a client header that reads `useAuth()`; under `cacheComponents`, client-auth-dependent pages can be dropped by instant-nav validation (same failure class noted for gated pages). Setting `instant = false` on `(marketing)/page.tsx` keeps it stable. Confirm during implementation that the build is clean.

4. **One type system, not two.** The original plan loaded Bricolage Grotesque for *all* landing text and DM Mono for all landing numbers — a deliberate design island per the mockup. Post-implementation design review flagged this as a real UX problem: a visitor clicking "Sign up" would land on what reads as a different product, since the app uses IBM Plex Sans/Mono everywhere. Resolved by narrowing Bricolage (weight 800 only) to exactly the hero `h1` and the two section `h2`s, and switching everything else on the landing — logo, nav, buttons, feature titles, body copy, footer, and every number — to the app's own IBM Plex variables, inherited for free from the root layout's `<html>` (no need to load IBM Plex again in the marketing layout). DM Mono is dropped from the codebase entirely.

5. **The preview toggle became a real control, not static chrome.** Spec'd as non-interactive presentation; design review flagged that a styled, labeled three-way toggle unavoidably reads as clickable, and a dead click is worse than no toggle. `landingData.ts` now holds three internally-consistent datasets (Month / 6 months / Year) plus a `buildNetPaths()` helper that generates the SVG line/area paths from a numeric series instead of hand-authored path strings. `ProductPreview` became a `'use client'` component holding the selected range in `useState`.

6. **Logout destination and an auth-page home link, added after initial implementation.** Design review raised that logout dropped users on the bare `/login` form rather than the new public landing, and that the login/signup pages had no way back to `/`. Resolved: `AppShell`'s `handleLogout` now hard-navigates to `/` instead of `/login` (forced session expiry in `lib/api.ts` still targets `/login` — different intent); the existing "Finance Tracker" wordmark `<h1>` on both auth forms is now wrapped in a `Link` to `/`.

## Files

### Moved (dashboard relocation)
- `app/(app)/page.tsx` → `app/(app)/dashboard/page.tsx`
- `app/(app)/OverviewClient.tsx` → `app/(app)/dashboard/OverviewClient.tsx`
- `app/(app)/OverviewClient.monthDelta.test.tsx` → `app/(app)/dashboard/OverviewClient.monthDelta.test.tsx`
- `app/(app)/page.test.tsx` → `app/(app)/dashboard/page.test.tsx`

  (`page.tsx` imports `./OverviewClient` relatively and the tests import relatively — all move together, imports unaffected. `OverviewClient` uses `@/lib/...` absolute imports. Verify at implementation that nothing outside `(app)/` imports `(app)/page` or `(app)/OverviewClient`.)
  `app/(app)/layout.tsx` + `layout.test.tsx` stay put — they wrap the whole group.

### Edited (routing repoint)
- `components/nav/navItems.ts` — first item → `{ href: '/dashboard', label: 'Dashboard', icon: Home }`.
- `app/(auth)/layout.tsx` — `router.replace('/')` → `router.replace('/dashboard')`.
- `app/(auth)/login/LoginForm.tsx` — `router.push('/')` → `router.push('/dashboard')`.
- `app/(auth)/signup/SignupForm.tsx` — `router.push('/')` → `router.push('/dashboard')`.
- Tests: update `Sidebar.test.tsx` (Dashboard label + `href='/dashboard'`, pathname mock), `AppShell.test.tsx`, `MobileDrawer.test.tsx`, `(app)/layout.test.tsx` (pathname `/` → `/dashboard`), `(auth)/layout.test.tsx` (`replace('/dashboard')`), `LoginForm.test.tsx` + `SignupForm.test.tsx` (`push('/dashboard')`).

### New (landing)
- `app/(marketing)/layout.tsx` — Server layout; defines `Bricolage_Grotesque` (weight 800 only) via `next/font/google` as `--font-bricolage`; renders `children` inside a `landing` wrapper class. Body/number fonts are **not** loaded here — the marketing group reuses `--font-ibm-sans` / `--font-ibm-mono`, already set on `<html>` by the root layout.
- `app/(marketing)/landing.css` — plain global stylesheet (not a CSS Module — see divergence #2), every rule scoped under `.landing`: local CSS custom properties for the palette (navy/green/gold/red/borders per the design spec), `font-family: var(--font-ibm-sans)` as the base, `.landing .heroTitle/.featuresTitle/.finalCtaTitle` switched to `var(--font-bricolage)`, `.landing .num` on `var(--font-ibm-mono)` + `tabular-nums`; type scale (`clamp()`), button/pill styles with `:hover`, the feature-column rules, and the `flex-wrap` responsive behaviour.
- `app/(marketing)/page.tsx` — Server Component; `export const instant = false`; exports landing `metadata` (title "Finance Tracker — Know where your money goes", hero-derived description, text-only Open Graph); composes the sections.
- `app/(marketing)/landingData.ts` — three range-keyed datasets (`month` / `6months` / `year`), each with its own heading, KPIs, net series, and top categories; `buildNetPaths(values)` generates the SVG line/area path strings from a numeric series (maps min/max into the 600×160 viewBox) instead of hand-authored paths; `netAriaLabel()` builds the chart's `aria-label` per range.
- `app/(marketing)/LandingHeader.tsx` — `'use client'`; `useAuth()`; logged-out → "Log in" (`/login`) + "Sign up" (`/signup`); logged-in → single "Go to dashboard" (`/dashboard`); during `loading` shows the logged-out pair in a fixed-size auth block (no layout shift on resolve).
- `app/(marketing)/Hero.tsx`, `Features.tsx`, `FinalCta.tsx`, `LandingFooter.tsx` — presentational sections (no `components/ui/` dependency). `FinalCta` includes a trust-line note; `LandingFooter` carries Features/Log in links alongside the copyright.
- `app/(marketing)/ProductPreview.tsx` — `'use client'`; holds the selected `RangeKey` in `useState` (default `'6months'`); the Month/6 months/Year control is a real `role="group"` button set with `aria-pressed` per tab, driving the heading/KPIs/chart/top-categories from `landingData.ts`. The decorative sidebar nav stays `aria-hidden="true"`.
- Tests: `LandingHeader.test.tsx`, `ProductPreview.test.tsx` (defaults to 6-months; switching ranges updates figures and `aria-pressed`), `page.test.tsx` (colocated in `(marketing)/`).

### Edited (logout destination + auth home link, added after initial implementation — see divergence #6)
- `components/nav/AppShell.tsx` — `handleLogout`'s hard navigation target changes `/login` → `/`.
- `app/(auth)/login/LoginForm.tsx`, `app/(auth)/signup/SignupForm.tsx` — wrap the existing wordmark `<h1>` in `<Link href="/">`.
- Tests: `AppShell.test.tsx` (logout destination), `LoginForm.test.tsx` + `SignupForm.test.tsx` (new wordmark-link assertion; fixed two stale "navigates to /" descriptions left over from the dashboard relocation).

## Commit breakdown (one concern each — as actually shipped)

1. **docs**: `spec.md` + `plan.md` + the two moved design artifacts.
2. **Relocate dashboard to `/dashboard`**: move the four Overview files; repoint `navItems`, `(auth)` layout, login/signup redirects; update all affected tests first (TDD red → green). `/` 404s mid-branch until commit 3 — acceptable.
3. **Marketing scaffold + isolation**: `(marketing)/layout.tsx`, a CSS Module (later found broken — see commit 6), and a minimal `(marketing)/page.tsx` with `metadata` + `instant = false` — `/` resolves again.
4. **`LandingHeader` (auth-aware)**: `LandingHeader.test.tsx` first, then the component; wired into the page.
5. **Landing sections**: `landingData.ts`, `Hero`/`ProductPreview`/`Features`/`FinalCta`/`LandingFooter`, assembled in `page.tsx`; `page.test.tsx`.
6. **Fix: CSS Module → plain global CSS**: discovered the Turbopack gotcha (divergence #2) when the shipped page rendered unstyled; replaced `landing.module.css` with `landing.css`, literal class names.
7. **Code-review nits**: renamed the stale `Home` export on the relocated dashboard page to `DashboardPage`; destructured `FEATURES` instead of literal index access; `aria-hidden` on the preview's decorative chrome.
8. **Logout destination + auth home link** (divergence #6): `AppShell` logout → `/`; login/signup wordmark links to `/`.
9. **Design-review polish**: smaller hero so the preview clears the fold; navy (not red) category bars; feature-3 copy fix; final-CTA trust line; footer links.
10. **Preview toggle made functional** (divergence #5): `landingData.ts` restructured into three range datasets + `buildNetPaths()`; `ProductPreview` became stateful with a real button-group toggle; `ProductPreview.test.tsx` added.
11. **Font unification** (divergence #4): Bricolage narrowed to the three display headlines; body/numbers switched to the app's IBM Plex variables; DM Mono dropped.
12. **Comment pass**: trimmed comments down to non-obvious "why" only, removing ones that restated class names or were duplicated across files.
13. **Docs sync** (this commit): bring `spec.md`/`plan.md` in line with what actually shipped.

## Verification

- `npm run test` (169 tests), `npm run lint`, `npm run build` (in `web/`) all green after every commit above. `uv run pytest` green (backend untouched).
- Manual, via Playwright against the running dev server: `/` logged out → Log in/Sign up header; logged in → "Go to dashboard", no redirect; `/dashboard` renders the Overview; logged-out deep-link to `/dashboard` → `/login`; login/signup success → `/dashboard`; logout → `/`. 375px → no horizontal scroll. Dark OS colour scheme → landing stays light; rest of the app still toggles dark/IBM Plex. Preview toggle exercised across all three ranges.
