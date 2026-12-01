# Finance Tracker

A personal finance tracker: a FastAPI backend (`app/`) and a Next.js frontend (`web/`) covering a marketing site, auth, and a transactions dashboard.

## Language

**Theme**:
The user-facing color mode of the frontend: `light` or `dark`. Before a user ever toggles it, the OS `prefers-color-scheme` is used as the initial value; the first toggle click becomes an explicit, persisted override that no longer tracks OS changes.
_Avoid_: Color scheme, mode, system theme (there is no persistent third "system" state — OS preference is only an initial default)
