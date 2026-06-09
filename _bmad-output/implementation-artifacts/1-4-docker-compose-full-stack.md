---
baseline_commit: NO_VCS
---

# Story 1.4: Docker Compose Full Stack

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user**,
I want to run the entire application with one command,
so that I can use the todo app without manual service orchestration.

## Acceptance Criteria

1. **Given** Docker is installed
   **When** I run `docker compose up` from project root
   **Then** `db`, `api`, and `web` services start successfully with health-check dependencies
   **And** API runs `prisma migrate deploy` on container start
   **And** web serves via nginx with `/api` proxied to api:3000
   **And** README documents `docker compose up`, `docker compose down`, and `docker compose down -v` data implications
   **And** todos persist after `docker compose down` and restart (NFR4, NFR5)

## Tasks / Subtasks

- [x] Create `packages/api/Dockerfile` (multi-stage: build → node:22-alpine) (AC: #1)
  - [x] Stage 1 (builder): node:22-alpine, copy package*.json + prisma.config.ts + prisma/, run npm ci, copy tsconfig.json + src/, run `npm run build:ts && npx prisma generate`
  - [x] Stage 2 (runtime): node:22-alpine, copy node_modules + dist + package.json + prisma.config.ts + prisma/ from builder, expose 3000, set NODE_ENV=production, CMD runs `npx prisma migrate deploy && node dist/server.js`
  - [x] Create `packages/api/.dockerignore` to exclude node_modules, .env, dist, test/, *.test.ts
- [x] Create `packages/web/Dockerfile` (multi-stage: vite build → nginx:alpine) (AC: #1)
  - [x] Stage 1 (builder): node:22-alpine, copy package*.json, run npm ci, copy rest of web package, run `npm run build`
  - [x] Stage 2 (runtime): nginx:alpine, copy built dist to /usr/share/nginx/html, copy nginx.conf to /etc/nginx/conf.d/default.conf, expose 80
  - [x] Create `packages/web/.dockerignore` to exclude node_modules, dist
- [x] Create `packages/web/nginx.conf` (container nginx config serving static + proxying /api) (AC: #1)
  - [x] `location /api/` proxies to `http://api:3000/api/` (using Docker service name)
  - [x] `location /` serves static files with `try_files $uri $uri/ /index.html` (SPA routing)
- [x] Update `docker-compose.yml` to add `api` and `web` services (AC: #1)
  - [x] `api` service: build packages/api, depends_on db (condition: service_healthy), environment includes DATABASE_URL, PORT, NODE_ENV, healthcheck hits /api/health
  - [x] `web` service: build packages/web, depends_on api (condition: service_healthy), port 80:80
  - [x] Existing `db` service and `todo_pg_data` volume remain unchanged (NFR5)
- [x] Update `vite.config.ts` to add `/api` proxy for local dev (AC: #1)
  - [x] Add `server.proxy: { '/api': 'http://localhost:3000' }` so `npm run dev` in packages/web works with local API
- [x] Update `README.md` to document full-stack commands (AC: #1)
  - [x] Add "Full stack with Docker" section with `docker compose up --build`, `docker compose up`, `docker compose down`, `docker compose down -v` with explanation of data persistence implications
  - [x] Update "Coming soon" table to remove story 1.4 (mark as done)
  - [x] Update project structure comment to reflect api+web services added

### Review Findings

- [x] [Review][Patch] Story File List missing Prisma 7 adapter changes [`packages/api/src/plugins/prisma.ts`, `packages/api/package.json`]
- [x] [Review][Patch] nginx only matches `/api/` — bare `/api` requests fall through to SPA [`packages/web/nginx.conf:7`]
- [x] [Review][Patch] Completion notes omit post-review bugfixes (Prisma adapter, healthcheck `127.0.0.1` fix) [`_bmad-output/implementation-artifacts/1-4-docker-compose-full-stack.md`]
- [x] [Review][Defer] Health endpoint does not verify DB connectivity [`packages/api/src/routes/health.ts:4`] — deferred, pre-existing (Story 1.3 scope: HTTP-only health)
- [x] [Review][Defer] `pino-pretty` logger enabled in production image [`packages/api/src/app.ts:14`] — deferred, pre-existing (explicitly out of story scope)
- [x] [Review][Defer] Runtime image copies full dev `node_modules` [`packages/api/Dockerfile:18`] — deferred, pre-existing (required to preserve generated Prisma client per story Dev Notes)
- [x] [Review][Defer] Todo persistence AC not end-to-end testable until Epic 2 [`packages/api/src/routes/todos.ts`] — deferred, pre-existing (infrastructure volume wired; CRUD not built yet)

## Dev Notes

### Current State — Read Before Touching

**docker-compose.yml** currently has only the `db` service and `todo_pg_data` volume. ADD the `api` and `web` services. Do NOT touch the existing `db` service definition.

**vite.config.ts** currently has no proxy. ADD server.proxy only. Do not change plugins.

**README.md** exists with local dev instructions. ADD a new Docker section and update the "Coming soon" table and structure description. Do not remove existing local dev instructions.

### Critical: prisma.config.ts Is NOT a TypeScript Source File

`packages/api/prisma.config.ts` is a Prisma CLI configuration file at the api package root. It is:
- NOT included in `tsconfig.json`'s `include: ["src/**/*.ts"]`
- NOT compiled by `tsc` (it goes into `dist/`)
- Read directly by Prisma CLI at runtime using its own TS loader

In the Dockerfile, copy `prisma.config.ts` to the runtime stage alongside `prisma/`. The Prisma CLI (`npx prisma migrate deploy`) reads it at startup via the `PRISMA_CONFIG` env var or auto-discovery.

```dockerfile
COPY prisma.config.ts ./
COPY prisma ./prisma
```

### Critical: Prisma Generate + ESM

- `npx prisma generate` must run during Docker build (after `npm ci`)
- The generated client lives in `node_modules/.prisma/client/` and `node_modules/@prisma/client/`
- Copy all of `node_modules` from builder to runtime stage to preserve the generated client
- Do NOT run `npm ci --omit=dev` in runtime stage — it would wipe the generated Prisma client and reinstall an unconfigured one

### Critical: DATABASE_URL in Docker Compose

In docker-compose.yml, the api service must use Docker service name `db` (not `localhost`):
```yaml
DATABASE_URL: postgresql://${POSTGRES_USER:-todo}:${POSTGRES_PASSWORD:-todo}@db:5432/${POSTGRES_DB:-todo}
```

The existing `.env.example` uses `localhost:5432` for local dev — that is correct for local dev but WRONG in Docker. Use inline environment in docker-compose.yml (do not copy .env into the container).

### Critical: pino-pretty in Production

`src/app.ts` has pino-pretty transport always enabled. Since node_modules is copied wholesale from the builder stage, pino-pretty WILL be available (it's a transitive dep or installed). Do not modify `app.ts` logger config — it's outside this story's scope.

### API Dockerfile — Full Example

```dockerfile
# packages/api/Dockerfile
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build:ts && npx prisma generate

FROM node:22-alpine
WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY package.json prisma.config.ts ./
COPY prisma ./prisma

EXPOSE 3000
ENV NODE_ENV=production
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]
```

### Web Dockerfile — Full Example

```dockerfile
# packages/web/Dockerfile
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

### packages/web/nginx.conf — Full Content

```nginx
server {
    listen 80;

    root /usr/share/nginx/html;
    index index.html;

    location /api/ {
        proxy_pass http://api:3000/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Note: `proxy_pass http://api:3000/api/` — the trailing slash on both sides is REQUIRED. Without it nginx won't strip the `/api/` prefix correctly.

### docker-compose.yml — api and web Services to ADD

```yaml
  api:
    build:
      context: ./packages/api
      dockerfile: Dockerfile
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER:-todo}:${POSTGRES_PASSWORD:-todo}@db:5432/${POSTGRES_DB:-todo}
      PORT: 3000
      NODE_ENV: production
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD-SHELL", "wget -qO- http://localhost:3000/api/health || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 30s

  web:
    build:
      context: ./packages/web
      dockerfile: Dockerfile
    restart: unless-stopped
    ports:
      - "80:80"
    depends_on:
      api:
        condition: service_healthy
```

Use `wget` (not `curl`) for the health check — wget is available on alpine images by default; curl is not.

### Scope Boundaries — Do NOT Implement in This Story

| Deferred to | Item |
|-------------|------|
| Story 1.5 | Vitest setup, Playwright, test infrastructure |
| Epic 2+ | Todo CRUD routes, UI components |
| Epic 4 | Responsive layout, accessibility, keyboard nav |

Do NOT add nginx service as a separate Docker Compose service — the web container IS nginx. Do NOT create `nginx/default.conf` at the project root — the nginx config lives in `packages/web/nginx.conf`.

### Validation — Manual docker compose test

After implementation, validate by running:
```bash
docker compose up --build
# Visit http://localhost (port 80)
# Check http://localhost/api/health → { "status": "ok" }
docker compose down
docker compose up   # data should persist
docker compose down -v  # destroys data
```

No automated unit tests for Dockerfiles. Validation is manual.

### .dockerignore Files

**packages/api/.dockerignore:**
```
node_modules
dist
.env
test
*.test.ts
```

**packages/web/.dockerignore:**
```
node_modules
dist
.env
```

### Architecture Compliance

| Rule | Requirement |
|------|-------------|
| DB image | `postgres:17-alpine` (already correct) |
| API image | `node:22-alpine` |
| Web image | `nginx:alpine` |
| Volume | `todo_pg_data` (already exists) |
| Healthcheck | `pg_isready` on db (already done); `/api/health` on api; depends_on on web |
| Port | API 3000:3000, Web 80:80 |
| Migration | `prisma migrate deploy` on api startup |
| Proxy | `/api/` → `api:3000` in nginx.conf |

### Previous Story Learnings

From Story 1.3:
- API package uses ESM (`"type": "module"`)
- TypeScript compiles with `module: NodeNext`, `moduleResolution: NodeNext`
- Test runner uses `tsx@4.22.4` (not ts-node — ts-node is broken on Node.js 26)
- The `build:ts` script is just `tsc` — it outputs to `dist/`

### References

- [Source: `_bmad-output/planning-artifacts/architecture.md#Infrastructure & Deployment`]
- [Source: `_bmad-output/planning-artifacts/architecture.md#Project Structure & Boundaries`]
- [Source: `_bmad-output/planning-artifacts/epics.md#Story 1.4`]
- [Source: `docker-compose.yml` — existing db service to preserve]
- [Source: `packages/api/src/server.ts` — port config via resolvePort()]
- [Source: `packages/api/prisma.config.ts` — Prisma CLI config]
- [Source: `packages/api/tsconfig.json` — outDir: dist, includes only src/**]
- [Source: `_bmad-output/implementation-artifacts/1-3-health-check-api-endpoint.md#Dev Notes`]

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6 (Cursor AI)

### Debug Log References

- No automated tests for Dockerfile/compose validation (manual `docker compose up` required per story scope)
- pino-pretty available in runtime image because all node_modules are copied from builder stage

### Completion Notes List

- `packages/api/Dockerfile`: multi-stage build (node:22-alpine builder → node:22-alpine runtime); copies node_modules from builder to preserve generated Prisma client; CMD runs `prisma migrate deploy && node dist/server.js`
- `packages/api/.dockerignore`: excludes node_modules, dist, .env, test/, *.test.ts
- `packages/web/Dockerfile`: multi-stage build (node:22-alpine builder → nginx:alpine runtime); copies Vite dist + nginx.conf
- `packages/web/.dockerignore`: excludes node_modules, dist, .env
- `packages/web/nginx.conf`: serves static files from `/usr/share/nginx/html`, proxies `/api/` to `http://api:3000/api/` (Docker service name), redirects bare `/api` to `/api/`, SPA fallback via `try_files`
- `docker-compose.yml`: added `api` service (depends_on db healthy, healthcheck on /api/health using wget) and `web` service (depends_on api healthy, port 80:80); existing db service and todo_pg_data volume unchanged
- `packages/web/vite.config.ts`: added `server.proxy: { '/api': 'http://localhost:3000' }` for local dev
- `README.md`: added "Full stack with Docker" section with docker compose up/down/down -v instructions and data persistence explanation; updated Coming soon table; updated project structure description
- **Post-review bugfix:** Prisma 7 requires driver adapter — added `@prisma/adapter-pg` + `pg` to `packages/api/package.json`; updated `packages/api/src/plugins/prisma.ts` to use `PrismaPg` adapter (API crashed on `new PrismaClient()` without adapter)
- **Post-review bugfix:** API healthcheck changed from `localhost` to `127.0.0.1` in `docker-compose.yml` — Alpine resolves `localhost` to IPv6 (`::1`) while server listens on IPv4 only, causing permanent unhealthy status

### File List

- `packages/api/Dockerfile` (created — multi-stage API build)
- `packages/api/.dockerignore` (created)
- `packages/api/src/plugins/prisma.ts` (updated — Prisma 7 `PrismaPg` adapter required for Docker/local runtime)
- `packages/api/package.json` (updated — added `@prisma/adapter-pg`, `pg`, `@types/pg`)
- `packages/api/package-lock.json` (updated — new Prisma/pg dependencies)
- `packages/web/Dockerfile` (created — multi-stage web build → nginx)
- `packages/web/.dockerignore` (created)
- `packages/web/nginx.conf` (created — nginx container config with /api proxy and `/api` redirect)
- `docker-compose.yml` (updated — added api and web services; healthcheck uses 127.0.0.1)
- `packages/web/vite.config.ts` (updated — added /api proxy for local dev)
- `README.md` (updated — docker compose full-stack section)

## Change Log

- 2026-06-08: Story 1.4 created — Docker Compose full stack (api + web services, Dockerfiles, nginx)
- 2026-06-08: Story 1.4 implemented — Dockerfiles for api (node:22-alpine) and web (nginx:alpine), nginx.conf with /api proxy, docker-compose.yml updated with api+web services and health-check dependencies, vite proxy added, README updated
- 2026-06-08: Code review patches applied — nginx `/api` redirect, story File List/completion notes updated; Prisma adapter and healthcheck fixes documented
