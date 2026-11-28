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

2. **CSS Module for the landing, not Tailwind.** The app uses Tailwind v4, but the landing is a deliberate styling island: a bespoke palette (not the app's semantic tokens), many one-off `clamp()`/hex values, and hover + the overall isolation requirement. Pure inline styles (as in the mockup) can't express `:hover` or keep values DRY, and Tailwind arbitrary-value soup would be unreadable at this volume. A colocated `landing.module.css` scopes the palette as CSS custom properties on the `.landing` wrapper, applies the landing fonts via `font-family`, and renders light-only (it never references app tokens, so the root `.dark` class can't recolour it). This is called out as an intentional divergence from the app's Tailwind convention.

3. **`export const instant = false` on the landing page.** The landing renders a client header that reads `useAuth()`; under `cacheComponents`, client-auth-dependent pages can be dropped by instant-nav validation (same failure class noted for gated pages). Setting `instant = false` on `(marketing)/page.tsx` keeps it stable. Confirm during implementation that the build is clean.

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
- `app/(marketing)/layout.tsx` — Server layout; defines `Bricolage_Grotesque` (400/600/800) + `DM_Mono` (400/500) via `next/font/google` as `--font-bricolage` / `--font-dm-mono`; renders `children` inside the `.landing` wrapper class carrying those font variables.
- `app/(marketing)/landing.module.css` — `.landing` wrapper: local CSS custom properties for the full palette (navy/green/gold/red/borders per the design spec), `font-family: var(--font-bricolage)`, explicit light background; `.num` → `var(--font-dm-mono)` + `tabular-nums`; type scale (`clamp()`), button/pill styles with `:hover`, the feature-column rules, and the `flex-wrap` responsive behaviour.
- `app/(marketing)/page.tsx` — Server Component; `export const instant = false`; exports landing `metadata` (title "Finance Tracker — Know where your money goes", hero-derived description, text-only Open Graph); composes the sections.
- `app/(marketing)/landingData.ts` — static constants: KPI figures, Jun–Nov net series + SVG path data, income/expense bars, top-category list + shares (kept together, matching the design spec's "Sample numbers").
- `app/(marketing)/LandingHeader.tsx` — `'use client'`; `useAuth()`; logged-out → "Log in" (`/login`) + "Sign up" (`/signup`); logged-in → single "Go to dashboard" (`/dashboard`); during `loading` shows the logged-out pair in a fixed-size auth block (no layout shift on resolve).
- `app/(marketing)/Hero.tsx`, `ProductPreview.tsx`, `Features.tsx`, `FinalCta.tsx`, `LandingFooter.tsx` — presentational sections (no `components/ui/` dependency). `ProductPreview` renders the non-interactive mock dashboard (sidebar, Month/6mo/Year toggle, KPIs, inline-SVG net line, top categories) from `landingData.ts`.
- Tests: `LandingHeader.test.tsx`, `page.test.tsx` (colocated in `(marketing)/`).

## Commit breakdown (one concern each)

1. **docs**: `spec.md` + `plan.md` + the two moved design artifacts (this commit).
2. **Relocate dashboard to `/dashboard`**: move the four Overview files; repoint `navItems`, `(auth)` layout, login/signup redirects; update all affected tests first (TDD red → green). After this, `/` 404s until commit 4 — acceptable mid-branch. All suites green.
3. **Marketing scaffold + isolation**: `(marketing)/layout.tsx`, `landing.module.css` (palette vars, fonts, light-only base), and a minimal `(marketing)/page.tsx` with `metadata` + `instant = false` rendering a placeholder — `/` resolves again, fonts/isolation verified in the browser.
4. **`LandingHeader` (auth-aware)**: write `LandingHeader.test.tsx` first (logged-out pair vs. "Go to dashboard"), then the component; wire into the page.
5. **Landing sections**: `landingData.ts`, `Hero`/`ProductPreview`/`Features`/`FinalCta`/`LandingFooter`, assemble in `page.tsx`; add `page.test.tsx` (hero `h1`, `#features` landmark, CTA `href`s). Final responsive/overflow + light-under-dark verification.

## Verification

- `npm run test`, `npm run lint`, `npm run build` (in `web/`) all green. `uv run pytest` green (backend untouched — run once to confirm no incidental breakage).
- Manual (ask before driving Playwright; user usually has servers up): load `/` logged out → Log in/Sign up header; logged in → "Go to dashboard", no redirect; `/dashboard` renders the Overview; logged-out deep-link to `/dashboard` → `/login`; login/signup success → `/dashboard`.
- Resize to 375px: no horizontal scroll. Emulate dark OS color scheme: landing stays light; the rest of the app still toggles dark and uses IBM Plex.
