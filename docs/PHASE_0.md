# NeuralRetail

Local Phase 0 preview. All figures come from synthetic Northstar orders. The sample endpoint is public when enabled. Keep it on a development computer. No user uploads, accounts or live store data are supported.

## Run with Docker

From this directory run `docker compose up --build`. On a Linux Cloud computer that intercepts HTTPS, use `docker compose -f docker-compose.yml -f infrastructure/cloud-ca.yml up --build` to mount the host certificate bundle during dependency installation. Both services bind to localhost. Stop with `docker compose down`.

## Run directly

Use Node 24 and Python 3.12. In the first terminal run

```sh
cd backend
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements/dev.txt
ENABLE_SAMPLE=1 uvicorn app.main:app --port 8100
```

In a second terminal run

```sh
cd frontend
npm ci
API_ORIGIN=http://127.0.0.1:8100 npm run dev
```

Open http://localhost:3000 and http://localhost:8100/docs. The Next.js rewrite forwards only the sample endpoint to the backend. Set API_ORIGIN before building if the API runs elsewhere. The API reads environment variables directly. /health checks liveness and /ready checks whether the sample endpoint is enabled.

## Check the numbers

Choose a period and a sales channel, select a metric and toggle the trend table. Export downloads both periods. Each CSV row represents one order. Sum Revenue (USD) for each period, count distinct customer IDs and divide the period sum by its order count for average order value. Dollar calculations use integer cents. The chart compares equal-length periods ending June 30, 2026 and immediately before the selected period. This fixed retail fixture lives in backend/app/sample.py and defines no platform schema.

## Verify

- In backend with the environment active, run `python -m pytest -q`.
- In frontend run `npm run lint && npm run typecheck && API_ORIGIN=http://127.0.0.1:8100 npm run build && npm audit --omit=dev`.
- With both services running, use `python scripts/browser_check.py 3000` from the root in a test environment with Python Playwright and Chromium at /usr/bin/chromium.
- Run `docker compose config -q`. The CI workflow is in .github/workflows/ci.yml.

## Development boundaries

Use short feature branches and reviewed pull requests into main. The original documents are copied in docs. Their approval headers predate the user's confirmation. The detailed layout uses frontend/src/app. No remote has been configured.

The approved system-ui exception covers local previews only. Alurane and Srikonita Script assets and web rights still need verification. The local design uses UI UX Pro Max comparative chart guidance with the project palette. Cool Gray replaces low-contrast metadata on dark cards. Purple and teal distinguish series in the sample visualizations.

A real deployment requires a separate Supabase development project, Auth, tenant membership, RLS and isolation tests. Alembic expects DATABASE_URL using the postgresql+psycopg driver. No schema or migrations have been applied. Keep all secrets outside source control and client bundles.
