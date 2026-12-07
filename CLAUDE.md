# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

- `api/` — FastAPI backend (uv, SQLAlchemy, Alembic). Rules in `api/CLAUDE.md`.
- `web/` — Next.js frontend. Rules in `web/CLAUDE.md`.
- `docker-compose.yml` — runs the API and web from the repo root (`docker compose up --build`); the API reads `api/.env`.

## Coding Preferences

- Use minimal project dependencies where possible.
- Use `git switch -c` to create new branches, not `git checkout`.

## Agent skills

### Feature workflow

The staged flow for building a feature (grill → spec → plan → implement → review → PR → retro), with gates and conventions, is in `docs/WORKFLOW.md`.

### Domain docs

Single-context: one `GLOSSARY.md` + `docs/adr/` at the repo root, created lazily by `/domain-modeling` (reached via `/grill-with-docs`). See `docs/agents/domain.md`.
