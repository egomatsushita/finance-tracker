# Spec for web-in-docker-compose

branch: FT-52_web-in-docker-compose

## Summary
`docker compose up` from the repo root runs only the API. Add the Next.js frontend as a compose service so another developer can clone the repo and run the whole stack with one command. Compose is for onboarding and demos, not day-to-day development, which stays native (`uv run app/main.py`, `npm run dev`).

## Functional Requirements
- Rename the compose service `app` to `api`. Its behavior (build, bind mount, env, port 8000, migrate then start) stays the same.
- Add a `web` service built from a new `web/Dockerfile` (with a `web/.dockerignore`). It runs `next dev` on port 3000 and has `depends_on: api`.
- `web` has no bind mount. The source is copied into the image and dependencies are installed in the image. Code changes are picked up with `docker compose up --build`.
- The `web` image uses Node 24 to match CI.
- The browser reaches the API at `http://localhost:8000`, so `NEXT_PUBLIC_API_URL` inside the `web` container is `http://localhost:8000`, not `http://api:8000`. Compose sets it inline with `environment:`, with no `env_file`, so a fresh clone needs no `web/.env.local`.
- CI gets a job that builds `web/Dockerfile`. The existing backend job is renamed to `docker-build-api` so the two are named alike.
- The README "Running with Docker" section covers both services, and the root `CLAUDE.md` layout line says compose runs the API and web.

## Possible Edge Cases
- A host `web/node_modules` (macOS) or `.next` must not be copied into the image. The image installs its own Linux dependencies.
- `web/.env.local` must not be copied into the image.
- `web` starts before the API is ready. Pages fetch client-side, so the only effect is failed requests until the API is up, not a crash.
- Server Components that fetch would need a server-only URL (`http://api:8000`). No page does this today, so it's out of scope.
- Auth cookies and CORS: the browser still sees `localhost:3000` and `localhost:8000`, and the API's `cors_origins` default is `http://localhost:3000`. No changes are expected.
- An old `app` container from before the rename is left behind as an orphan.

## Acceptance Criteria
- `docker compose up --build` from the repo root starts `api` on 8000 and `web` on 3000.
- In a browser at `http://localhost:3000`: sign up, log in, and the dashboard and transactions pages load data from the API.
- `docker build web` succeeds, and the new CI job passes.
- Running natively (`npm run dev`, `uv run app/main.py`) still works unchanged.

## Open Questions
- None.

## Testing Guidelines
No new pytest or Vitest tests: this is infrastructure only, with no app code changes. Verify with:
- `docker compose up --build`, plus a Playwright smoke test of sign-up, log-in, dashboard and transactions at `localhost:3000`.
- The CI web docker-build job.
