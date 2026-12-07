# Web in Docker Compose — Plan

**Ticket:** FT-52 · **Branch:** `FT-52_web-in-docker-compose` · Spec: [`spec.md`](./spec.md)

## Approach
Compose is a shared "clone and run" path, not a dev loop, so `web` is a self-contained image: source copied in, `npm ci` at build time, `next dev` at runtime. There's no bind mount, no Compose Watch and no polling. Code changes are picked up with `docker compose up --build`.

`next dev` was chosen over `next build` + `next start` for simplicity: `NEXT_PUBLIC_API_URL` stays a runtime `environment:` value instead of a build arg. The cost is that each page compiles on first visit.

## File changes

### New: `web/Dockerfile`
- `FROM node:24-slim` (matches CI's Node 24).
- `WORKDIR /app`. Copy `package.json` and `package-lock.json`, `RUN npm ci`, then `COPY . .`.
- `EXPOSE 3000`. `CMD ["npm", "run", "dev"]`. `next dev` binds `0.0.0.0:3000` by default (per the Next 16.4.5 CLI docs), so no `-H` flag is needed.

### New: `web/.dockerignore`
`node_modules`, `.next`, `.env*`, `coverage`, `tsconfig.tsbuildinfo`, `.git`. This keeps the host's macOS binaries and `.env.local` out of the image.

### `docker-compose.yml`
- Rename the service `app` → `api`. Nothing else changes in it.
- Add `web`:
  - `build: ./web`, `ports: "3000:3000"`, `depends_on: [api]`.
  - `environment: NEXT_PUBLIC_API_URL: http://localhost:8000` (browser-reachable), with a one-line comment that it must be browser-reachable (not `api:8000`).

### `.github/workflows/ci.yml`
Add a `docker-build-web` job ("Docker build (web)") that runs `docker build -t finance-tracker-web:ci web`. Rename the existing `docker-build` job to `docker-build-api` ("Docker build (API)", image `finance-tracker-api:ci`) so the two match. `main` has no branch protection, so no required check depends on the old name.

### `README.md` — "Running with Docker"
- Command: `docker compose up --build`. Say that it starts the API on 8000 and the web app on 3000.
- No web env setup step: compose sets `NEXT_PUBLIC_API_URL` itself.
- Replace the hot-reload line. The API still hot-reloads (bind mount). `web` needs `--build` to pick up changes. For active development, run both natively.
- Note that after the `app` → `api` rename, an old `app` container needs `docker compose up --remove-orphans`.
- Fix the "Frontend Setup" prerequisite: `Node.js 20+` → `Node.js 24`, to match CI and the image.

### Root `CLAUDE.md`
Layout line: `docker-compose.yml` runs the API and web (`docker compose up --build`). The API reads `api/.env`.

### Unchanged
- `web/` app code, `next.config.ts`, `lib/api.ts`.
- API code, CORS and auth: the browser still talks to `localhost:3000` and `localhost:8000`.
- Native dev (`npm run dev`, `uv run app/main.py`).

## Commits
1. `[FT-52] docs: add spec and plan for web in docker compose`
2. `[FT-52] feat: add web Dockerfile and .dockerignore`
3. `[FT-52] feat: add web service to docker compose` (includes the `app` → `api` rename)
4. `[FT-52] chore: build web image in CI`
5. `[FT-52] docs: update README and CLAUDE.md for compose web service`

## Verification
- `docker build web` from the root.
- Stop any native servers on 3000 and 8000. Run `docker compose up --build --remove-orphans`:
  - `api` is on 8000 (`/docs` loads) and `web` is on 3000.
  - The `web` logs show no oxide/lightningcss native-binary errors.
  - Playwright: sign up, log in, and the dashboard and transactions pages load data.
- Stop compose. Run `npm run dev` natively once to confirm it still works.
- The CI `docker-build-web` job passes on the PR.
- If `exec format error` shows up on the Debian-based `node:24-slim`, it's the known Docker Desktop issue (prune images and containers), not the code.
