# Finance Tracker

A personal finance tracker: a FastAPI backend (`app/`) and a Next.js frontend (`web/`) covering a marketing site, auth, and a transactions dashboard.

## Language

**Transaction**:
A single money movement recorded by a user: either income or expense (its **kind**), with a category, a positive amount, a date, and an optional free-text description. The sign shown to the user comes from the kind, not the amount.
_Avoid_: Entry, record, payment (a payment is only one kind of expense)

**Theme**:
The user-facing color mode of the frontend: `light` or `dark`. With no stored preference, the OS `prefers-color-scheme` is read once on initial page load to pick the starting value — it is not tracked live afterward, before or after a user's first toggle. The first toggle click becomes an explicit, persisted override.
_Avoid_: Color scheme, mode, system theme (there is no persistent third "system" state, and no live OS tracking — OS preference is only a one-time initial default)
