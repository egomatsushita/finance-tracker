---
name: project-ft47-landing-page
description: FT-47 landing page branch — plain global landing.css scoping technique and dashboard relocation patterns
metadata:
  type: project
---

FT-47 (`FT-47_landing-page`) added a public marketing landing at `/` and moved the
authenticated dashboard from `(app)/page.tsx` to `(app)/dashboard/page.tsx`.

**CSS scoping workaround**: this project's Turbopack config routes every `*.css`
(including `*.module.css`) through `@tailwindcss/turbopack`, which strips CSS-module
scoping — so `.module.css` files don't actually scope in this repo. The landing uses
a plain global stylesheet (`web/app/(marketing)/landing.css`) instead, with every
single rule manually prefixed `.landing .foo { ... }`. Verified by reading the full
file — isolation held, no bare/global selectors leaked. If a future diff adds a new
`.module.css` file expecting real scoping, flag it: it likely doesn't work here and a
`.landing`-style manual-prefix global stylesheet (or Tailwind) is the working pattern.

**Routing relocation audit pattern**: when a route moves (e.g. `/` → `/dashboard`),
check: nav items (`navItems.ts`), `(auth)` layout logged-in redirect, login/signup
success `router.push`, and all colocated tests mocking `usePathname`/asserting
`href`/`replace`/`push` targets. This branch's audit was exhaustive (grep-confirmed
in the plan) and the diff matched it with no stale `/` references left except the
intentional logo link to the public landing.

**Static marketing data percentages**: `landingData.ts` percentages for bar/fill
widths are normalized against a fixed local max (e.g. divide every category value by
the largest category's value) rather than against a total — this is correct for
mini-bar-chart scaling, not a bug, even though it looks like a magic-number duplication
at first glance.

No backend changes in this ticket — frontend-only, `web/` directory.

**Follow-up round (post design-review polish)**: `ProductPreview.tsx` became a
`'use client'` component with real `useState` range toggle (Month/6 months/Year),
backed by `landingData.ts`'s `RANGES` + `buildNetPaths()` (SVG path builder, safe on
equal-value series via `span = max - min || 1`, and on `n === 1` via a width/2
fallback — no live edge cases since the three datasets are hand-authored and always
4+ points). Accessibility held: `role="group"` + `aria-pressed` on toggle buttons,
`aria-label` built per-range via `netAriaLabel()`. Font system was unified in the
same pass — only Bricolage Grotesque (weight 800) loads for the three display
headlines in `(marketing)/layout.tsx`; everything else inherits the root layout's
IBM Plex variables, DM Mono fully removed, no stale references found. Logout
(`AppShell.tsx`) now hard-navigates to `/` (landing) instead of `/login`, kept
deliberately distinct from `lib/api.ts`'s `handleUnauthorized()` (session-expiry,
still `/login`) — both paths and their tests were updated consistently, no drift
found on a second pass.
