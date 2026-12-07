# Move Backend to api/ — Plan

**Ticket:** FT-51 · **Branch:** `FT-51_move-backend-to-api` · Spec: [`spec.md`](./spec.md)

## Reference map

### Moves (`git mv` into `api/`)
`app/`, `tests/`, `alembic/`, `alembic.ini`, `pyproject.toml`, `uv.lock`, `.python-version`, `Dockerfile`, `.dockerignore`, `.env.example`.

### Stays at the root
`docker-compose.yml`, `README.md`, `CLAUDE.md`, `GLOSSARY.md`, `docs/`, `.github/`, `.claude/`, `.gitignore` (its patterns aren't anchored to a folder).

### Must change or things break
- `.github/workflows/ci.yml`: `lint` and `test` jobs get `defaults.run.working-directory: api` and `python-version-file: api/.python-version`. `docker-build` builds from the `api` context.
- `docker-compose.yml`: `build: ./api`, `volumes: ./api:/app`, `env_file: api/.env`.

### Doc and agent paths
- `CLAUDE.md`: split. Backend commands, architecture and conventions move to `api/CLAUDE.md`.
- `README.md`: the layout bullet and the setup steps.
- `docs/agents/domain.md`: the folder tree.
- `docs/features/template.md`: `tests/` → `api/tests/`.
- `.claude/agents/branch-architect-review.md`, `.claude/agents/code-quality-reviewer.md`: `app/errors/` → `api/app/errors/`.

### Unchanged
- The pytest `pythonpath`/`testpaths`, the ruff `exclude` list and alembic's `prepend_sys_path`. They're relative to their config file, so they move with it.
- Python imports, and `alembic/env.py` (`from app.config...` works when run from `api/`).
- `web/`, which talks to the API only over HTTP.
- Past feature specs and plans, which are historical records.

### Local only (gitignored)
- Move `.env` and `finance.db` into `api/`.
- Delete the root `.venv` and run `uv sync` in `api/`.
- Ruff hook in `.claude/settings.local.json`: use `uv run --directory api ruff ...`.

## Commits
1. `[FT-51] docs: add spec and plan for moving backend into api/`
2. `[FT-51] refactor: move backend into api/` (moves + CI + compose)
3. `[FT-51] docs: split CLAUDE.md into root and api/`
4. `[FT-51] docs: update backend paths in README, docs and review agents`

## Verification
- From `api/`: `uv sync`, `uv run pytest`, `uv run ruff check .`
- From the root: `docker build api`, `docker compose build`
- Smoke test: `docker compose up`, hit `/docs`, then stop it.
- `git log --follow api/app/main.py`
