# Spec for Landing Page

branch: FT-47_landing-page

Reference material (ported from Claude Desktop, committed into this feature folder):
`docs/features/landing-page/finance-tracker-landing-spec.md` (design spec — fonts, colours, type scale, section order, sample numbers) and `docs/features/landing-page/option-d-landing.dc.html` (the mockup markup/inline styles). The design spec is authoritative for exact values; this spec governs how it lands in the app.

## Summary

Today `/` renders the authenticated Overview dashboard (`(app)/page.tsx` → `OverviewClient`) and bounces anonymous users to `/login`. This ticket introduces a **public marketing landing page at `/`** and relocates the dashboard to `/dashboard`. The landing is a **self-contained, light-only visual world**: it uses Bricolage Grotesque + DM Mono and a hardcoded navy/green/gold hex palette, scoped to the landing route only, leaving the app's IBM Plex + semantic-token theme and its light/dark behaviour untouched. The product-preview "dashboard" and every figure on the page are static marketing illustration — no API calls, no real data. The header is auth-aware (via the global `useAuth()`): "Log in / Sign up" when logged out, a single "Go to dashboard" when logged in. No backend change.

## Functional Requirements

### Routing restructure (flat, all authenticated pages stay in the `(app)` route group)

- **Move the Overview page**: `(app)/page.tsx` → `(app)/dashboard/page.tsx` (URL `/` → `/dashboard`), carrying its colocated test (`(app)/page.test.tsx` → `(app)/dashboard/page.test.tsx`) and preserving the Server-wrapper-over-client-body pattern (`export const instant = false`, renders `OverviewClient`). `/transactions` and `/profile` keep their current URLs — route-group parentheses mean `(app)` never appears in any URL, so these are flat siblings, not nested under `/dashboard`.
- **Nav item** (`web/components/nav/navItems.ts`): rename the label **Overview → Dashboard** and change its `href` from `/` to `/dashboard`. Component file/symbol names (e.g. `OverviewClient`) stay as-is — internal only.
- **`(app)/layout.tsx`** anonymous redirect: **unchanged** — a logged-out user who deep-links to any authenticated URL (`/dashboard`, `/transactions`, `/profile`) is still sent to `/login` (they are clearly trying to reach the app).
- **`(auth)/layout.tsx`** logged-in redirect: change target `/` → `/dashboard`.
- **Post-auth success redirects**: wherever the login and signup flows push to `/` on success, change to `/dashboard`.
- **Audit every other internal `/` reference** (sidebar/header logo link, any `router.push('/')`, `Link href="/"`, logout target) and repoint the ones that meant "the dashboard/home of the app" to `/dashboard`. The only thing that should still target `/` is a deliberate link to the public landing.
- **New public landing at `/`**: a top-level `app/page.tsx` (outside the `(app)` and `(auth)` groups), publicly rendered. It is a Server Component that exports `metadata` and renders the landing composition; the auth-aware header is a client child that reads `useAuth()`. The ESLint ban on `'use client'` in `page.tsx` applies only to the `(app)`/`(auth)` groups, so a client header component here is allowed — but keep the page shell itself a Server Component.

### Landing visual isolation

- **Fonts**: add Bricolage Grotesque (weights 400/600/800) and DM Mono (weights 400/500) via `next/font/google`, defined in a landing-scoped module and applied through CSS variables on the landing's own root wrapper (with an explicit `font-family` that overrides the body's `font-sans`). Do **not** touch the root layout's IBM Plex setup. Numbers use DM Mono with `font-variant-numeric: tabular-nums`.
- **Colours**: use the hardcoded hex palette from the design spec (navy `#0F1E33`, green `#0B6B57`, gold variants, red `#B4463F`, etc.) directly — **not** the app's semantic tokens (`brand`/`income`/`expense`). Because the landing never uses token classes, the root layout's `.dark` class cannot recolour it, so it renders **light always**, regardless of the visitor's OS colour-scheme.
- The styling technique (inline styles ported from the mockup vs. a colocated CSS module vs. Tailwind arbitrary values) is a plan-stage decision; whatever is chosen must keep the exact values from the design spec and must not leak into the app or inherit from it.

### Landing components (bespoke, under the landing route; no dependency on `components/ui/`)

- `LandingHeader` (client, auth-aware), `Hero`, `ProductPreview`, `Features`, `FinalCta`, `LandingFooter`.
- All preview numbers live as **static constants** (the KPI figures, the Jun–Nov net series, the income/expense bars, the top-category list and shares — keep them together and consistent per the design spec's "Sample numbers" section).
- Decorative controls in the product preview (the Month / 6 months / Year toggle, the sidebar nav items, the SVG chart) are **non-interactive** presentation only.
- **CTAs / links**: "Start tracking free" and "Sign up" → `/signup`; "Log in" → `/login`; "Explore features" → `#features`. When `useAuth()` has a user, the header's auth block collapses to a single **"Go to dashboard" → `/dashboard`** link (the body CTAs still point to `/signup`).

### SEO metadata

- The landing `page.tsx` exports Next.js `metadata` with a landing-specific `title` (e.g. "Finance Tracker — Know where your money goes"), a one-line `description` drawn from the hero, and text-only Open Graph tags. No OG image (the page uses no image files).

## Possible Edge Cases

- **Logged-in visitor at `/`**: sees the full landing (no redirect) with the header showing "Go to dashboard". The body CTAs still say "Start tracking free" — acceptable; the page is marketing, the header is the escape hatch.
- **Auth still loading**: `useAuth()` exposes a `loading` flag before `GET /users/me` resolves. The header must not flicker between states jarringly — pick one stable rendering during `loading` (see Open Questions) and avoid layout shift when `user` resolves.
- **Dark OS mode**: with the browser/OS in dark mode (root `<html>` gets `.dark`), the landing must still render in its light palette — verify the `.dark` class does not bleed in through any inherited token.
- **Font bleed (both directions)**: the landing's Bricolage/DM Mono must not leak into the app, and the app's IBM Plex (`font-sans` on `<body>`) must not override the landing's fonts.
- **Narrow viewport (375px)**: the mockup degrades via `flex-wrap` + `clamp()`; verify no horizontal overflow/scroll — headings shrink and columns stack, nothing spills.
- **Stale internal links**: any missed `/` reference that meant "the dashboard" would now land users on the marketing page instead of the app — the audit above must be exhaustive.
- **Deep-link while logged out** to `/dashboard`/`/transactions`/`/profile` → `/login` (unchanged), not the landing.

## Acceptance Criteria

- Visiting `/` **logged out** shows the landing with a "Log in" (`/login`) and "Sign up" (`/signup`) header.
- Visiting `/` **logged in** shows the landing with a "Go to dashboard" (`/dashboard`) header and no redirect.
- The Overview dashboard renders at **`/dashboard`**; `/transactions` and `/profile` are unchanged; the nav label reads **Dashboard**.
- A logged-out deep-link to any authenticated URL redirects to `/login`; a logged-in visit to `/login` or `/signup` redirects to `/dashboard`; a successful login/signup lands on `/dashboard`.
- The landing renders in its light palette and Bricolage/DM Mono fonts even when the OS is in dark mode; the rest of the app still uses IBM Plex and its light/dark tokens.
- Hero `h1`, the `#features` section, and the primary CTAs with correct `href`s are present; the product-preview figures match the design spec.
- No horizontal scroll at a 375px viewport.
- The landing exports landing-specific `metadata`/Open Graph tags.
- `npm run build`, `npm run lint`, `npm run test` (web) and `uv run pytest` all pass — no backend change is expected.

## Open Questions

- **Header rendering during auth `loading`**: show the logged-out CTAs ("Log in / Sign up") until `useAuth()` resolves, then swap to "Go to dashboard" if a user is present? Recommend yes — simplest, and the swap only affects returning authenticated visitors; keep the auth block a fixed width/height so the swap causes no layout shift. (Alternative: render a neutral placeholder until resolved to avoid any swap.)
- **Styling technique** (inline styles vs. colocated CSS module vs. Tailwind arbitrary values): plan-stage decision; recommend whichever reproduces the design spec's exact values with the least ceremony while guaranteeing isolation. Lean toward a colocated CSS module / inline styles mirroring the mockup.
- **Backend untouched**: confirm this is purely frontend (no new endpoint, no schema change). Recommend yes.

## Testing Guidelines

Create frontend tests (Vitest + React Testing Library, TDD — write failing tests first per the FT-36+ convention). Keep them behavioural and thin; do not snapshot the sample figures.

- **`LandingHeader`**: with `useAuth()` mocked to `user: null`, renders "Log in" (`href="/login"`) and "Sign up" (`href="/signup"`); with a user present, renders "Go to dashboard" (`href="/dashboard"`) and not the logged-out pair.
- **Landing page**: renders the hero `h1`, a `#features` landmark, and the primary CTAs with correct `href`s ("Start tracking free" → `/signup`, "Explore features" → `#features`).
- **Routing**: the relocated dashboard test passes at `(app)/dashboard/page.test.tsx`; update/extend the `(auth)` layout test to assert logged-in users are redirected to `/dashboard` (not `/`); confirm login/signup success redirects target `/dashboard`.
- Verify (manually or via an existing harness) no horizontal overflow at 375px and that the landing stays light under a simulated dark colour scheme — no hard assertion needed if impractical, but note it in the verification step.
