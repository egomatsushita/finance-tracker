# Responsive QA — Plan

**Ticket:** FT-49 · **Branch:** `FT-49_responsive-qa` · Spec: [`spec.md`](./spec.md)

## Context

Second design pass on the responsive-QA spec. Prior art found in `web/`:

- **`AppShell` is the drawer pattern to mirror** (`components/nav/AppShell.tsx`). It owns `drawerOpen` via `useState`, toggles it from the hamburger, and — key detail — runs a `matchMedia('(min-width: 768px)')` effect that force-closes the drawer when the viewport crosses to desktop, so a drawer left open on mobile doesn't linger hidden when the user rotates/resizes. `TopBar` renders the hamburger with `aria-label="Toggle navigation menu"` + `aria-expanded`; `MobileDrawer` renders the overlay (`fixed inset-0 z-50 md:hidden`, `bg-ink/40` backdrop, Escape listener, `onClose` on backdrop + link click). We mirror these mechanics, not the components themselves (ADR 0001: landing keeps its own presentation system).
- **`MobileDrawer.test.tsx`** is the test template: closed→renders nothing, open→renders links, and `onClose` fires on link click / backdrop click / Escape. The landing drawer test mirrors these cases.
- **`LandingHeader` is already `'use client'`** and already calls `useAuth` for the conditional auth block — so adding `useState` + a hamburger costs no new client boundary. It is its own shell (no separate marketing `AppShell`), so the drawer state lives directly in `LandingHeader`.
- **Breakpoint = 768px** everywhere in the app shell (`md:hidden`/`md:flex`, and the `matchMedia` literal). Landing reuses the same cutoff. Since `landing.css` is desktop-authored with **zero** existing `@media` queries, we add desktop-first overrides gated on `@media (max-width: 767.98px)` (the exact complement of Tailwind's `md` = `min-width: 768px`, no 1px gap).
- **`lucide-react`** is already a dependency (`Menu` icon used in `TopBar`); the landing hamburger reuses `Menu`.

## Approach

Three independent changes. The landing drawer and header styling use **landing's own CSS system** (scoped `.landing` classes + `var(--navy)`/`var(--surface)` landing tokens), not the app's Tailwind tokens, per ADR 0001. Visibility swaps are CSS media queries in `landing.css`; React-level behavior (drawer state, ARIA, conditional auth content) is unit-tested, and the CSS breakpoint swap is manual QA (jsdom can't evaluate media queries — called out in the spec's Testing Guidelines).

### 1. ProductPreview sidebar → single active-item label below `md`

No new component, no JS. In `ProductPreview.tsx`, add one element at the top of `.previewMain` (before `.previewHeader`): a `previewContextLabel` showing `WORKSPACE / {PREVIEW_NAV[0]}` (the active item — same source the `navItemActive` row already uses, so it stays in sync if the data changes). It carries `aria-hidden="true"` like the sidebar it stands in for.

In `landing.css`, under `@media (max-width: 767.98px)`:
- `.landing .previewSidebar { display: none }` — the full decorative nav list drops out.
- `.landing .previewContextLabel { display: flex }` — the compact label appears.

Above `md`, `.previewContextLabel` is `display: none` (default rule) and the sidebar renders unchanged. Net result: desktop is byte-for-byte identical; mobile shows one context line above the KPI row instead of a six-item stack.

### 2. `LandingMobileDrawer` component (new)

New file `app/(marketing)/LandingMobileDrawer.tsx`, marketing-only. Props: `{ isOpen, onClose, user }` (passing `user` keeps the auth-conditional rendering in one place — the drawer shows the same `Log in`/`Sign up` vs `Go to dashboard` branch the desktop header does). Mirrors `MobileDrawer` mechanics:
- `useEffect` Escape listener (copied shape from `MobileDrawer`), returns `null` when `!isOpen`.
- Backdrop div with `data-testid="landing-mobile-drawer-backdrop"` calling `onClose`.
- Panel contains: the `Features` link, then the auth action(s). Every link calls `onClose` on click (mirrors `onLinkClick`).
- Styled with landing classes (`drawerBackdrop`, `drawer`, reusing `navLink`/`loginLink`/`btnPrimarySm`). The whole overlay is `@media (min-width: 768px) { display: none }` so it can never show on desktop even if state is stale.

New CSS in `landing.css`: `.landing .drawerBackdrop` (fixed inset-0, `var(--navy)`/40 scrim, z-index above header), `.landing .drawer` (fixed, left, column of links, `var(--surface)` bg, padding, shadow).

### 3. `LandingHeader` hamburger wiring + header media rules

In `LandingHeader.tsx`:
- Add `const [drawerOpen, setDrawerOpen] = useState(false)`.
- Add the **same** `matchMedia('(min-width: 768px)')` auto-close effect as `AppShell` (resize to desktop closes the drawer).
- Add a hamburger `<button className="menuButton">` with `aria-label="Toggle navigation menu"` + `aria-expanded={drawerOpen}`, rendering lucide `Menu`. It sits in the header next to `ThemeToggle`.
- `ThemeToggle` stays in the header row (visible on both mobile and desktop, mirroring `TopBar`).
- Render `<LandingMobileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} user={user} />`.

In `landing.css`, under `@media (max-width: 767.98px)`:
- `.landing .nav`, `.landing .authBlock` → `display: none` (their content now lives in the drawer).
- `.landing .menuButton` → `display: inline-flex` (hidden by default above `md`).
- Remove `flex-wrap: wrap` reliance for the mobile case — with `nav`/`authBlock` hidden, the header row is just wordmark + toggle + hamburger, which never wraps. (Leave the desktop `.header` rule untouched.)

The `menuButton` default rule (desktop) is `display: none`; it only appears in the mobile media block.

## Files

**New**
- `app/(marketing)/LandingMobileDrawer.tsx`
- `app/(marketing)/LandingMobileDrawer.test.tsx`

**Edited**
- `app/(marketing)/ProductPreview.tsx` — add `previewContextLabel`
- `app/(marketing)/ProductPreview.test.tsx` — assert the label renders with the active item
- `app/(marketing)/LandingHeader.tsx` — hamburger, drawer state, matchMedia effect, render drawer
- `app/(marketing)/LandingHeader.test.tsx` — hamburger present, toggle opens/closes drawer, drawer auth content matches state
- `app/(marketing)/landing.css` — mobile media block (header, drawer, preview sidebar/label)

## Commit breakdown

1. **ProductPreview mobile context label** — `ProductPreview.tsx` + test + the `previewSidebar`/`previewContextLabel` CSS block. Self-contained, no dependency on the drawer work.
2. **LandingMobileDrawer component** — new component + test + its `drawer`/`drawerBackdrop` CSS. Standalone; not yet wired.
3. **LandingHeader hamburger wiring** — `LandingHeader.tsx` + test + the header mobile-media CSS. Consumes commit 2.

(The spec+plan docs commit is made by this planning step, ahead of the three above.)

## Verification

- `npm test` green, including new cases in all three `*.test.tsx` files.
- Manual QA (Playwright / resize) at **320, 500, 768, 1024, 1280px**:
  - Header never wraps to a second line at any width.
  - Below 768: wordmark + ThemeToggle + hamburger only; tap opens the drawer with `Features` + the correct auth action; Escape, backdrop, and link-click all close it; the drawer never appears at ≥768.
  - At ≥768: header unchanged from today (no hamburger in view).
  - Below 768: ProductPreview shows the single `WORKSPACE / Dashboard` line above the KPIs, not the six-item list; at ≥768 the full sidebar is unchanged.
  - No regression to `previewCharts`, `featuresRow`, footer.
- Close Playwright when done.

## Divergences from spec

- **ProductPreview "not rendered" below `md`** — the spec's acceptance says the extra nav items are "not rendered." The plan hides them via CSS (`display: none`) rather than conditionally omitting them from the DOM, because the sidebar is already `aria-hidden` decorative chrome and CSS-driven show/hide is the landing page's established, test-light idiom (the breakpoint swap is manual QA either way). Visually identical to the spec's intent; avoids adding JS/`matchMedia` to a purely decorative element.
