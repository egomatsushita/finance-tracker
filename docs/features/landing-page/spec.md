# Spec for Landing Page

branch: FT-47_landing-page

Reference material (ported from Claude Desktop, committed into this feature folder):
`docs/features/landing-page/finance-tracker-landing-spec.md` (design spec — fonts, colours, type scale, section order, sample numbers) and `docs/features/landing-page/option-d-landing.dc.html` (the mockup markup/inline styles). The design spec is authoritative for exact values; this spec governs how it lands in the app.

## Summary

Today `/` renders the authenticated Overview dashboard (`(app)/page.tsx` → `OverviewClient`) and bounces anonymous users to `/login`. This ticket introduces a **public marketing landing page at `/`** and relocates the dashboard to `/dashboard`. The landing is a **self-contained, light-only visual world** for colour and the *display* type only: a hardcoded navy/green/gold hex palette and Bricolage Grotesque reserved for the hero and two section headlines. Everywhere else — logo, nav, buttons, body copy, feature titles, footer, and every number — the landing shares the app's own type system (IBM Plex Sans / IBM Plex Mono) so a visitor clicking through to sign up doesn't land on what feels like a different product. The landing never uses the app's semantic colour tokens, so it renders light always regardless of OS colour scheme. The product-preview mock dashboard is illustrative data, but its Month / 6 months / Year toggle is a real, working control that swaps the preview's figures across three consistent datasets. The header is auth-aware (via the global `useAuth()`): "Log in / Sign up" when logged out, a single "Go to dashboard" when logged in. A deliberate logout now returns to this landing (not the bare login form), and the login/signup pages link their wordmark back to it. No backend change.

## Functional Requirements

### Routing restructure (flat, all authenticated pages stay in the `(app)` route group)

- **Move the Overview page**: `(app)/page.tsx` → `(app)/dashboard/page.tsx` (URL `/` → `/dashboard`), carrying its colocated test (`(app)/page.test.tsx` → `(app)/dashboard/page.test.tsx`) and preserving the Server-wrapper-over-client-body pattern (`export const instant = false`, renders `OverviewClient`). `/transactions` and `/profile` keep their current URLs — route-group parentheses mean `(app)` never appears in any URL, so these are flat siblings, not nested under `/dashboard`.
- **Nav item** (`web/components/nav/navItems.ts`): rename the label **Overview → Dashboard** and change its `href` from `/` to `/dashboard`. Component file/symbol names (e.g. `OverviewClient`) stay as-is — internal only.
- **`(app)/layout.tsx`** anonymous redirect: **unchanged** — a logged-out user who deep-links to any authenticated URL (`/dashboard`, `/transactions`, `/profile`) is still sent to `/login` (they are clearly trying to reach the app).
- **`(auth)/layout.tsx`** logged-in redirect: change target `/` → `/dashboard`.
- **Post-auth success redirects**: wherever the login and signup flows push to `/` on success, change to `/dashboard`.
- **Audit every other internal `/` reference** (sidebar/header logo link, any `router.push('/')`, `Link href="/"`, logout target) and repoint the ones that meant "the dashboard/home of the app" to `/dashboard`. The only thing that should still target `/` is a deliberate link to the public landing.
- **Logout destination**: a deliberate logout (`AppShell`'s `handleLogout`) hard-navigates to `/` (the landing), not `/login`. `/login` is reserved for forced session expiry (`lib/api.ts`'s `handleUnauthorized`) — that's a different intent (re-prove identity now) from a deliberate logout (return to the public front door).
- **Home link from auth pages**: the existing "Finance Tracker" wordmark on the login and signup pages becomes a link to `/`, so a visitor isn't stuck in the auth funnel with no way back to the landing.
- **New public landing at `/`**: a top-level `app/page.tsx` (outside the `(app)` and `(auth)` groups), publicly rendered. It is a Server Component that exports `metadata` and renders the landing composition; the auth-aware header is a client child that reads `useAuth()`. The ESLint ban on `'use client'` in `page.tsx` applies only to the `(app)`/`(auth)` groups, so a client header component here is allowed — but keep the page shell itself a Server Component.

### Landing visual isolation — colour and *display* type only, not a separate type system

- **One type system across the product.** The landing reuses the app's IBM Plex Sans and IBM Plex Mono (inherited from the root layout's `next/font/google` CSS variables, already present on `<html>` — not reloaded) for everything: logo, nav, buttons, body copy, feature titles, footer, and every number (`font-variant-numeric: tabular-nums`). **Bricolage Grotesque** (weight 800 only — the one weight any of them use) is the single deliberate exception, scoped to exactly three elements: the hero `h1` and the two section `h2`s ("Built for the monthly check-in." / "Close the month with clarity."). It must not reach the logo, buttons, feature titles, or any other text — a visitor moving from the landing into the signup/login funnel should feel one consistent voice, not two.
- **Colours**: use the hardcoded hex palette from the design spec (navy `#0F1E33`, green `#0B6B57`, gold variants, red `#B4463F`, etc.) directly — **not** the app's semantic tokens (`brand`/`income`/`expense`). Because the landing never uses token classes, the root layout's `.dark` class cannot recolour it, so it renders **light always**, regardless of the visitor's OS colour-scheme.
- **Red is reserved for negative change**, not spend magnitude — the product-preview's "Top categories" bars are navy, not red; red appears only on the expenses KPI's delta (`+1.8% vs Oct`) and the income/expense comparison bars in Feature 2.
- The styling technique is **plain global CSS, hand-scoped under a single `.landing` wrapper class** (not a CSS Module, not Tailwind) — this project's Turbopack config routes every `*.css`, including `*.module.css`, through `@tailwindcss/turbopack`, which strips CSS-module scoping, so modules silently don't work here. Every rule lives under `.landing ...` so nothing leaks into the app and the app's tokens/`.dark` can't reach in.

### Landing components (bespoke, under the landing route; no dependency on `components/ui/`)

- `LandingHeader` (client, auth-aware), `Hero`, `ProductPreview` (client, stateful — see below), `Features`, `FinalCta`, `LandingFooter`.
- Preview figures live as **static illustrative datasets**, one per time range (Month / 6 months / Year), each internally consistent (KPIs, net trend series, top categories) — not wired to any API.
- **The Month / 6 months / Year toggle is a real, working control**, not static chrome: clicking a tab switches the preview's heading, KPIs, net-trend chart (and its `aria-label`), and top-categories list to that range's dataset. It's a proper button group (`role="group"`, `aria-pressed` per tab). The rest of the mock dashboard (sidebar nav items) stays non-interactive, static illustration, marked `aria-hidden` so screen readers don't announce it as real navigation.
- **CTAs / links**: "Start tracking free" and "Sign up" → `/signup`; "Log in" → `/login`; "Explore features" → `#features`. When `useAuth()` has a user, the header's auth block collapses to a single **"Go to dashboard" → `/dashboard`** link (the body CTAs still point to `/signup`). The final CTA includes a one-line trust note ("Free, no card needed · Your data stays private"); the footer carries Features / Log in links in addition to the copyright line.

### SEO metadata

- The landing `page.tsx` exports Next.js `metadata` with a landing-specific `title` (e.g. "Finance Tracker — Know where your money goes"), a one-line `description` drawn from the hero, and text-only Open Graph tags. No OG image (the page uses no image files).

## Possible Edge Cases

- **Logged-in visitor at `/`**: sees the full landing (no redirect) with the header showing "Go to dashboard". The body CTAs still say "Start tracking free" — acceptable; the page is marketing, the header is the escape hatch.
- **Auth still loading**: `useAuth()` exposes a `loading` flag before `GET /users/me` resolves. The header must not flicker between states jarringly — pick one stable rendering during `loading` (see Open Questions) and avoid layout shift when `user` resolves.
- **Dark OS mode**: with the browser/OS in dark mode (root `<html>` gets `.dark`), the landing must still render in its light palette — verify the `.dark` class does not bleed in through any inherited token.
- **Font bleed**: Bricolage must stay confined to the three display headlines — it must not reach the logo, nav, buttons, or feature titles, which should render in the app's own IBM Plex Sans.
- **Preview toggle at each range**: switching ranges must update the heading, all three KPIs, the net-trend chart (shape and its `aria-label`), and the top-categories figures together — never a partial update where one section shows a stale range.
- **Narrow viewport (375px)**: the mockup degrades via `flex-wrap` + `clamp()`; verify no horizontal overflow/scroll — headings shrink and columns stack, nothing spills.
- **Stale internal links**: any missed `/` reference that meant "the dashboard" would now land users on the marketing page instead of the app — the audit above must be exhaustive.
- **Deep-link while logged out** to `/dashboard`/`/transactions`/`/profile` → `/login` (unchanged), not the landing.

## Acceptance Criteria

- Visiting `/` **logged out** shows the landing with a "Log in" (`/login`) and "Sign up" (`/signup`) header.
- Visiting `/` **logged in** shows the landing with a "Go to dashboard" (`/dashboard`) header and no redirect.
- The Overview dashboard renders at **`/dashboard`**; `/transactions` and `/profile` are unchanged; the nav label reads **Dashboard**.
- A logged-out deep-link to any authenticated URL redirects to `/login`; a logged-in visit to `/login` or `/signup` redirects to `/dashboard`; a successful login/signup lands on `/dashboard`.
- The landing renders in its light palette even when the OS is in dark mode; the rest of the app still uses IBM Plex and its light/dark tokens.
- The landing's logo, nav, buttons, body copy, feature titles, footer, and every number render in the app's IBM Plex Sans/Mono; only the hero `h1` and the two section `h2`s use Bricolage Grotesque.
- Hero `h1`, the `#features` section, and the primary CTAs with correct `href`s are present; the product-preview figures match the design spec.
- The product-preview's Month / 6 months / Year toggle actually switches the preview's heading, KPIs, chart, and top categories between three consistent datasets; the active tab is marked `aria-pressed`.
- A deliberate logout lands on `/` (the landing); the login and signup pages' wordmark links back to `/`.
- No horizontal scroll at a 375px viewport.
- The landing exports landing-specific `metadata`/Open Graph tags.
- `npm run build`, `npm run lint`, `npm run test` (web) and `uv run pytest` all pass — no backend change is expected.

## Open Questions (resolved)

- **Header rendering during auth `loading`**: resolved — show the logged-out CTAs ("Log in / Sign up") until `useAuth()` resolves, then swap to "Go to dashboard" if a user is present; the auth block holds a fixed size so there's no layout shift.
- **Styling technique**: resolved as plain global CSS scoped under `.landing` (not a CSS Module — this project's Turbopack config strips module scoping on every `*.css`; not Tailwind — the landing is a deliberate palette/type island with too many one-off values for utility classes to stay readable).
- **Backend untouched**: confirmed — purely frontend, no new endpoint or schema change.
- **Preview toggle interactivity**: originally spec'd as non-interactive chrome; resolved to make it a real, working control (see Functional Requirements) after design review — it's the page's best asset and a static-looking button invites clicks.

## Testing Guidelines

Create frontend tests (Vitest + React Testing Library, TDD — write failing tests first per the FT-36+ convention). Keep them behavioural and thin; do not snapshot the sample figures.

- **`LandingHeader`**: with `useAuth()` mocked to `user: null`, renders "Log in" (`href="/login"`) and "Sign up" (`href="/signup"`); with a user present, renders "Go to dashboard" (`href="/dashboard"`) and not the logged-out pair.
- **Landing page**: renders the hero `h1`, a `#features` landmark, and the primary CTAs with correct `href`s ("Start tracking free" → `/signup`, "Explore features" → `#features`).
- **Routing**: the relocated dashboard test passes at `(app)/dashboard/page.test.tsx`; update/extend the `(auth)` layout test to assert logged-in users are redirected to `/dashboard` (not `/`); confirm login/signup success redirects target `/dashboard`.
- **`ProductPreview`**: defaults to the 6-months range; clicking a different tab updates the heading/KPI figures/chart and marks that tab `aria-pressed`.
- **Logout / home link**: `AppShell`'s logout hard-navigates to `/`, not `/login`; the login and signup forms' wordmark link to `/`.
- Verify (manually or via an existing harness) no horizontal overflow at 375px and that the landing stays light under a simulated dark colour scheme — no hard assertion needed if impractical, but note it in the verification step.
