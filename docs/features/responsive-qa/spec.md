# Responsive QA — Spec

**Ticket:** FT-49
**Branch:** `FT-49_responsive-qa`

## Context

This is the third of the "polish pass" slices on the landing page, following the accessibility sweep (FT-42) and the dark/light theme toggle (FT-48), both merged. It covers only the landing page (`web/app/(marketing)/`).

Live testing across viewport widths (320–1024px) during grilling found:

- A real overflow bug: `LandingHeader`'s nav + auth block wraps onto an ugly second line below ~640px (confirmed broken at 500px and 375px; fine at 600px+, including iPad mini portrait at 768px and landscape at 1024px).
- `ProductPreview`'s sidebar-vs-main layout is **not** broken — `flex-wrap` already stacks the decorative sidebar above the main content cleanly at every width tested, with no squeeze zone. What needs to change there is a design simplification, not a layout fix (see below).
- A separate, real bug was found on the `/transactions` page (app shell `Sidebar` not reaching the page bottom + the "add transaction" modal causing content overflow, at iPad-mini-ish widths). This is **out of scope** — it lives in the app shell, not the landing page, and is tracked separately (not yet ticketed).

## Summary

Make the landing page hold together cleanly from phone to desktop widths, using the same single `md` (768px) breakpoint the app shell already uses for its mobile/desktop split (`TopBar`/`Sidebar`/`MobileDrawer`). Two changes: give `LandingHeader` a hamburger-triggered mobile drawer so its nav/auth content no longer wraps, and simplify `ProductPreview`'s decorative sidebar to a single-line active-item label below `md` instead of the full nav list.

## Functional Requirements

### LandingHeader mobile drawer

- Below `md`, `LandingHeader`'s `Features` nav link and auth actions (`Log in`/`Sign up`, or `Go to dashboard` when authed) move out of the header row and into a new drawer, triggered by a hamburger button.
- `ThemeToggle` stays visible in the collapsed header row next to the hamburger (mirrors `TopBar`'s layout, where `ThemeToggle` sits outside the drawer).
- At `md` and above, the header renders exactly as it does today — full row, no hamburger, no drawer.
- New component: `LandingMobileDrawer` (or similar name), marketing-only. It mirrors the app's `components/nav/MobileDrawer` mechanics — backdrop, Escape-to-close, `md:hidden` — but is a separate component, not imported/shared from `components/nav/`, consistent with ADR 0001's decision to keep the landing page's presentation system separate from the app shell's.
- The drawer closes when a link/action inside it is clicked (mirrors `MobileDrawer`'s `onLinkClick` behavior).
- The hamburger button has an `aria-label` and `aria-expanded` reflecting drawer state (mirrors `TopBar`'s toggle button).

### ProductPreview mobile sidebar

- Below `md`, the decorative `previewSidebar` (`WORKSPACE` + `Dashboard`/`Transactions`/`Categories`/`Reports`/`Settings`) no longer renders as a full stacked list above the main content.
- Instead, it collapses to a single plain-text label showing just the active item (e.g. `WORKSPACE / Dashboard`), positioned above the KPI row. It is not a dropdown or button — the sidebar is `aria-hidden` and purely decorative, so nothing about the mobile label should imply it's interactive or switchable.
- At `md` and above, `previewSidebar` renders exactly as it does today — the full nav list, side-by-side with main content.

## Possible Edge Cases

- The landing page has zero existing `@media` queries today — all current fluid behavior comes from `flex-wrap`/`flex-basis`. The new `md` rules introduced here are the first explicit breakpoint usage in `landing.css`; keep them scoped to the two changes above, not a general rewrite of the page's layout system.
- `ProductPreview`'s other sections (`previewCharts` — the net-per-month chart and top-categories panel) are confirmed working today via existing `flex-wrap` and are explicitly out of scope — no changes there.
- The `Features` 3-column row (`featuresRow`) is confirmed working today via existing `flex-wrap`/`flex-basis` and is out of scope.
- `LandingHeader`'s drawer content differs by auth state (`Log in`/`Sign up` vs `Go to dashboard`) — the drawer must reflect the same conditional logic the desktop header already has, not a hardcoded logged-out view.
- Drawer open state must reset (close) on navigation, so a user tapping `Go to dashboard` doesn't land on `/dashboard` with the marketing drawer state lingering in memory for when they navigate back.

## Acceptance Criteria

- [ ] At every width from 320px to 1280px, `LandingHeader` never wraps onto a second line.
- [ ] Below `md`, `LandingHeader` shows: wordmark, `ThemeToggle`, hamburger button. Tapping the hamburger opens `LandingMobileDrawer` with the `Features` link and the correct auth action for the current auth state; Escape and backdrop click close it; clicking a link/action inside closes it.
- [ ] At `md` and above, `LandingHeader` shows the full row as it does today, with no hamburger/drawer in the DOM (or hidden, consistent with how `TopBar`/`Sidebar` do it).
- [ ] Below `md`, `ProductPreview` shows a single-line `WORKSPACE / Dashboard`-style label instead of the full nav list; the rest of the nav items are not rendered.
- [ ] At `md` and above, `ProductPreview` shows the full nav list exactly as it does today.
- [ ] No regression to `previewCharts`, `featuresRow`, or any other section of the landing page.

## Open Questions

- None blocking.

## Testing Guidelines

- Frontend work is TDD (Vitest + RTL), same discipline as the backend.
- `LandingHeader.test.tsx` and `ProductPreview.test.tsx` already exist and should gain cases for: hamburger presence/absence, drawer open/close (click, Escape, backdrop, link-click), and the collapsed-label vs. full-list rendering — mirroring the existing `MobileDrawer.test.tsx` patterns where applicable.
- jsdom doesn't evaluate real CSS media queries, so the `md` breakpoint split itself (visual show/hide via CSS) is a manual QA step (Playwright or browser resize), not a unit test; what's unit-testable is the React-level behavior (drawer state, conditional content, ARIA attributes).
- Manual QA pass across at least 320px, 500px, 768px, and 1024px widths is part of acceptance.
