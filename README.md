# Todo App (todo-bmad)

Monorepo for the Todo App — a React frontend and Fastify API backend.

## Prerequisites

- Node.js 22+
- npm
- Docker (for full-stack run)

## Full stack with Docker

Run the complete app (db + API + web) with a single command:

```bash
docker compose up --build
```

Then open [http://localhost](http://localhost). The API is available at [http://localhost/api/health](http://localhost/api/health).

On subsequent runs (after the first build), omit `--build` for faster startup:

```bash
docker compose up
```

### Data persistence

```bash
# Stop containers — data is preserved in the todo_pg_data volume
docker compose down

# Stop containers AND destroy all data (volume deleted)
docker compose down -v
```

> **Note:** `docker compose down` alone keeps your todo data. Use `docker compose down -v` only when you want to start fresh.

## Local development

### Database (PostgreSQL)

Start the database container (required before API dev):

```bash
# From project root — --wait blocks until the db healthcheck passes
docker compose up -d db --wait
```

Copy environment variables and run migrations:

```bash
cp .env.example packages/api/.env   # or cp packages/api/.env.example packages/api/.env
cd packages/api
npm run db:deploy    # apply migrations to running db
```

### Web (Vite + React)

```bash
cd packages/web
npm install
npm run dev
```

Opens at [http://localhost:5173](http://localhost:5173). API calls are proxied to `localhost:3000` via Vite.

### API (Fastify + TypeScript)

```bash
cd packages/api
npm install
npm run dev
```

Starts the Fastify dev server at [http://localhost:3000](http://localhost:3000).

## Testing

### Unit tests (Vitest)

Run tests in each package:

```bash
cd packages/web && npm test
cd packages/api && npm test
```

Watch mode: `npm run test:watch` in either package.

Tests are co-located next to source (`src/**/*.test.ts` / `src/**/*.test.tsx`).

### E2E tests (Playwright)

Playwright lives in `e2e/`. Tests auto-detect a healthy stack at `http://localhost` and skip gracefully when it is not running (CI-safe):

```bash
# Install e2e dependencies (first time)
cd e2e && npm install && npx playwright install chromium

# Start the stack, then run E2E from project root
docker compose up -d --wait
npm run test:e2e

# Force skip even when the stack is up (e.g. CI unit-test job)
E2E_SKIP=1 npm run test:e2e
```

Full user-journey E2E coverage is added in Epic 4 (Story 4.4).

## Architecture reference

See [`_bmad-output/planning-artifacts/architecture.md`](_bmad-output/planning-artifacts/architecture.md) for the full technical design.

## Project structure

```
docker-compose.yml   # db + api + web services
package.json         # root scripts (test:e2e)
e2e/                 # Playwright E2E tests
.env.example         # DATABASE_URL and Postgres credentials
packages/
├── web/    # React + Vite frontend (nginx in Docker)
└── api/    # Fastify + TypeScript backend (Prisma)
```
