# Spec for Transactions Mobile Cards

branch: FT-50_transactions-mobile-cards

## Summary
Below the `md` breakpoint (768px), the transactions page shows each transaction as a compact card in a list instead of a horizontally scrolling table row. At `md` and above, the existing table is unchanged. This is a presentational change confined to `TransactionsTable.tsx`; `TransactionsClient.tsx`, the transactions query, and sort/filter/pagination behavior are unaffected.

## Functional Requirements
- `TransactionsTable` renders both layouts and switches with CSS only: the card list is visible below `md` (`md:hidden`), the table from `md` up (`hidden md:block`). No JS media-query branching.
- The card list is semantic `<ul>`/`<li>` markup, one item per transaction.
- Each card has two lines:
  - Line 1: category icon + category label (left), signed amount coloured by kind (right).
  - Line 2: date · description (left, description truncated with an ellipsis), edit and delete icon buttons (right).
- When a transaction has no description, line 2 shows the date only (no `—` placeholder).
- Edit and delete buttons are always visible on the card, with ~44px tap targets, and keep the same `aria-label`s as the table.
- A mobile-only "Date ↓/↑" sort toggle sits above the card list, reflects the current `sortDir`, and calls the existing `onToggleSort`.
- `TransactionsTable` props are unchanged.
- The table layout at `md` and above is visually and behaviorally unchanged.

## Possible Edge Cases
- Long descriptions must truncate on a single line and never push the action buttons off-card or cause horizontal scroll, down to 320px wide.
- Large amounts (e.g. `1,000,000.00`) must stay on one line without overlapping the category label.
- Empty result set: no regression in how the page renders when there are zero rows.
- Behavior around the breakpoint: check 767px, 768px, and a band above it (e.g. 818px, 868px) so the table's own overflow doesn't disagree with the switch point.

## Acceptance Criteria
- At widths below 768px, transactions render as cards with no horizontal scroll.
- At 768px and above, current table behavior is unchanged.
- The mobile sort toggle flips sort direction just as the table's Date header does.
- Edit and delete on a card call back with that card's transaction.
- Existing `TransactionsTable.test.tsx` tests still pass (scoped to the table); new tests cover the card list.
- Playwright screenshots at 375px and 768px confirm the visual switch.

## Open Questions
- None.

## Testing Guidelines
Extend `web/app/(app)/transactions/TransactionsTable.test.tsx` (Vitest + RTL). Since both layouts exist in the DOM, scope existing tests to `within(screen.getByRole('table'))` and new tests to `within(screen.getByRole('list'))`:
- Card shows category label, signed amount, and description.
- Card shows the date alone when the description is `null`.
- Mobile sort toggle calls `onToggleSort`.
- Card edit/delete buttons call `onEdit`/`onDelete` with the right transaction.
