# Transactions Mobile Cards — Plan

**Ticket:** FT-50 · **Branch:** `FT-50_transactions-mobile-cards` · Spec: [`spec.md`](./spec.md)

## Context

Second design pass on the spec. Prior art found in `web/`:

- **The dashboard's recent-transactions list is the card pattern to use** (`app/(app)/dashboard/OverviewClient.tsx`, lines 173–200). It's already a `<ul className="divide-y divide-muted-border">` whose `<li>` holds a round category icon (`h-8 w-8 rounded-full bg-muted-border/60`), a `min-w-0` column with a truncated label and an `text-xs text-muted-text` date, and a `shrink-0 font-mono` signed amount. The mobile card copies this look so the two lists match, and adds line-2 description and actions.
- **The empty state is handled upstream.** `TransactionsClient` renders its own empty message when `rows.length === 0` and only mounts `TransactionsTable` when there are rows. The spec's "zero rows" edge case needs no work in the table.
- **Breakpoint = `md` (768px)**, the same as the app shell (`md:hidden` / `hidden md:block`).
- **jsdom ignores Tailwind classes**, so both layouts are present and "visible" in tests. Every query must be scoped with `within(...)`. This matters for the existing sort test: `getByRole('button', { name: /date/i })` would match both the table header and the new mobile toggle.

## Approach

One file changes (`TransactionsTable.tsx`), plus its test. The props stay the same, and `TransactionsClient` is untouched.

### Component structure

`TransactionsTable` returns a fragment with two siblings:

1. **Mobile block**: `<div className="md:hidden">`
   - **Sort toggle row**: a right-aligned `<button type="button">` showing "Date" plus `ArrowUp`/`ArrowDown` (the same `SortIcon` the header uses), with `aria-label="Sort by date, {newest|oldest} first"`, calling `onToggleSort`. It uses the same muted styling as the table header button.
   - **Card list**: `<ul className="divide-y divide-muted-border rounded-2xl border border-muted-border bg-surface">`, the same border, background and radius as the table container, so both layouts look like one surface.
2. **Desktop block**: the existing table wrapper with `hidden md:block` added to its classes. Otherwise nothing changes.

### Card (`<li>`), `px-4 py-3`

- **Line 1** (`flex items-center justify-between gap-2`): category icon in a circle with the label (`min-w-0`, label `truncate`) on the left, signed amount (`shrink-0 font-mono`, `text-income`/`text-expense`) on the right.
- **Line 2** (`flex items-center justify-between gap-2`):
  - Left (`min-w-0 truncate text-xs text-muted-text`): `formatDate(...)`, then ` · {description}` only when `description` is non-null. It's a single truncating span, so a long description gets an ellipsis and can't push the actions off the card.
  - Right (`flex shrink-0`): edit and delete buttons, each `h-11 w-11 inline-flex items-center justify-center` (44px tap target) with the same icon sizes, hover colours and `aria-label`s as the table.
- The icon column is indented on line 2 (`pl-10`, the icon width plus the gap) so the date lines up under the category label, like the dashboard list.

### Small internal extraction

The signed-amount markup (`+`/`−` prefix, kind colour, `formatMoney`) would appear twice in this file. Extract a file-private `SignedAmount({ transaction, className })` component, used by both the table cell and the card. The dashboard's copy stays as it is, since the dashboard is out of scope.

## Files

**Edited**
- `web/app/(app)/transactions/TransactionsTable.tsx`: mobile block, `hidden md:block` on the table wrapper, `SignedAmount` helper.
- `web/app/(app)/transactions/TransactionsTable.test.tsx`: scope the existing tests to the table and add the card-list tests.
- `GLOSSARY.md`: **Transaction** entry (written during grilling).

## Commit breakdown

0. **Docs**: `spec.md` + `plan.md` + `GLOSSARY.md` in one commit.
1. **Scope existing table tests**: wrap the three existing tests' queries in `within(screen.getByRole('table'))`. This is a test-only refactor, so the tests stay green. It goes in its own commit so commit 2's diff is purely the new behavior.
2. **Mobile card list (TDD)**: write the failing card-list tests first, then implement the mobile block, the `hidden md:block` wrapper and `SignedAmount`. New tests, all scoped to `within(screen.getByRole('list'))`:
   - each card shows category label, signed amount and description
   - a card with `description: null` shows the date and no ` · ` separator
   - the mobile sort toggle calls `onToggleSort`
   - card edit/delete call `onEdit`/`onDelete` with that card's transaction

## Verification

- `npm test` green.
- Playwright on `/transactions` (logged in with the seeded dev user), screenshots at **320, 375, 767, 768, 818, 868, 1024px**:
  - Below 768: cards with no horizontal scroll, long descriptions truncated, the edit and delete buttons fully on-card, the sort toggle working, and large amounts not overlapping the category.
  - At 768 and above: the table looks the same as on `main`. Check the 768 → 868 band in case the table's own `overflow-x-auto` behaves differently right above the breakpoint.
- Confirm layout with screenshots, not `scrollWidth`.
- Close Playwright when done.

## Divergences from spec

- None. The spec's "empty result set" edge case is already covered by `TransactionsClient`, which never mounts the table with zero rows, so nothing is added for it.
