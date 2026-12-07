# Spec for move-backend-to-api

branch: FT-51_move-backend-to-api

## Summary
The project started as an API only, so the backend sits at the repo root. Now that `web/` holds the frontend, move the backend into `api/` so the root holds only shared files (compose, README, docs, CLAUDE.md, CI).

## Functional Requirements
- Backend files (`app/`, `tests/`, `alembic/`, `alembic.ini`, `pyproject.toml`, `uv.lock`, `.python-version`, `Dockerfile`, `.dockerignore`, `.env.example`) live under `api/`. Move them with `git mv` so history follows.
- CI lint, test and docker-build jobs run against `api/`.
- `docker compose up` from the repo root still builds and runs the API.
- Backend commands run from `api/` (`cd api && uv run ...` or `uv run --directory api ...`).
- `CLAUDE.md` is split: the root file keeps rules that apply to the whole repo, and `api/CLAUDE.md` holds the backend rules.
- README, `docs/agents/domain.md`, `docs/features/template.md` and the review agents point to the new paths.
- No code or behavior changes.

## Possible Edge Cases
- Untracked `.env` and the SQLite file are resolved relative to the working directory, so they must move to `api/` by hand.
- The ruff format-on-save hook (in the untracked `.claude/settings.local.json`) runs `uv run` from the root. It fails silently unless it's pointed at `api/`.
- The old root `.venv` is left behind. Recreate it with `uv sync` in `api/`.

## Acceptance Criteria
- `uv run pytest` and `uv run ruff check .` pass from `api/`.
- `docker build api` and `docker compose build` succeed from the root.
- `git log --follow api/app/main.py` shows the history from before the move.

## Open Questions
- None.

## Testing Guidelines
No new tests. The existing pytest suite and the Docker build are the verification.
