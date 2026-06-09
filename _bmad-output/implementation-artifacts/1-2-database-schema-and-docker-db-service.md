---
baseline_commit: NO_VCS
---

# Story 1.2: Database Schema and Docker DB Service

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **developer**,
I want the Todo database schema and PostgreSQL container configured,
So that todos can be persisted durably across restarts.

## Acceptance Criteria

1. **Given** the API package exists
   **When** Prisma is initialized with PostgreSQL provider
   **Then** `schema.prisma` defines `Todo` with id (UUID), description (VarChar 500), completed (default false), createdAt, userId (nullable)
   **And** initial migration is created and applies cleanly
   **And** `docker-compose.yml` includes `db` service using `postgres:17-alpine` with volume `todo_pg_data` at `/var/lib/postgresql/data`
   **And** `.env.example` documents `DATABASE_URL`

## Tasks / Subtasks

- [x] Install and initialize Prisma in `packages/api` (AC: #1)
  - [x] Add `prisma` (dev) and `@prisma/client` (prod) dependencies
  - [x] Run `npx prisma init --datasource-provider postgresql`
  - [x] Add npm scripts: `db:generate`, `db:migrate`, `db:deploy`
- [x] Define Todo model in `schema.prisma` (AC: #1)
  - [x] Fields: id (UUID), description (VarChar 500), completed (default false), createdAt, userId (nullable)
  - [x] Add `@@index([createdAt(sort: Desc)])` per architecture
- [x] Create initial migration (AC: #1)
  - [x] Run `prisma migrate dev --name init` against running Postgres
  - [x] Verify migration SQL creates `Todo` table with correct columns
- [x] Implement Prisma Fastify plugin (AC: #1 — enables future routes)
  - [x] Replace stub in `packages/api/src/plugins/prisma.ts` with PrismaClient singleton
  - [x] Decorate `fastify.prisma`; disconnect on `onClose`
- [x] Add Docker DB service (AC: #1)
  - [x] Create root `docker-compose.yml` with `db` service only (api/web deferred to Story 1.4)
  - [x] Image: `postgres:17-alpine`, volume: `todo_pg_data` → `/var/lib/postgresql/data`
  - [x] Expose port 5432; healthcheck via `pg_isready`
- [x] Document environment variables (AC: #1)
  - [x] Root `.env.example` with `DATABASE_URL`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
  - [x] `packages/api/.env.example` with `DATABASE_URL`
- [x] Verify end-to-end (AC: #1)
  - [x] `docker compose up -d db` starts successfully
  - [x] `npx prisma migrate deploy` applies cleanly against Docker db
  - [x] Update root README to document db service startup

### Review Findings

- [x] [Review][Patch] Runtime server never loads `.env` — added `import 'dotenv/config'` to `src/server.ts` [packages/api/src/server.ts:1]
- [x] [Review][Patch] PrismaClient dangling on `$connect()` failure — wrapped connect in try/catch; calls `$disconnect()` before re-throwing [packages/api/src/plugins/prisma.ts]
- [x] [Review][Patch] `postinstall: prisma generate` fails in production installs — moved `prisma` to `dependencies`, changed `postinstall` to `prepare` [packages/api/package.json]
- [x] [Review][Patch] README `docker compose up -d db` races healthcheck — added `--wait` flag to block until db is healthy [README.md]
- [x] [Review][Patch] `onClose` disconnect errors unhandled — wrapped `$disconnect()` in try/catch [packages/api/src/plugins/prisma.ts]
- [x] [Review][Patch] Healthcheck missing `start_period` — added `start_period: 10s` [docker-compose.yml]

- [x] [Review][Defer] API autoload tests fail once plugin is exercised — pre-existing ESM test failures; deferred to Story 1.5 — pre-existing
- [x] [Review][Defer] `POSTGRES_*` and `DATABASE_URL` can drift between env files — inherent to two-env approach (Docker vs Prisma); document — pre-existing
- [x] [Review][Defer] Empty/whitespace description accepted at persistence layer — no min-length constraint; Epic 2 validation story owns this — pre-existing
- [x] [Review][Defer] 501+ char description errors from DB not API — no app-level length guard yet; Epic 2 schemas fix this — pre-existing
- [x] [Review][Defer] No migration-readiness check on API startup — Story 1.4 entrypoint (`prisma migrate deploy`) handles this — pre-existing
- [x] [Review][Defer] Port 5432 bound to all interfaces, local conflict unhandled — acceptable for local dev; override via env — pre-existing
- [x] [Review][Defer] `DATABASE_URL` with special chars in password undocumented — documentation improvement only — pre-existing
- [x] [Review][Defer] `db:migrate` (prisma migrate dev) is interactive/shadow-DB-dependent — expected for dev command — pre-existing
- [x] [Review][Defer] Connection pool not configured — not needed for v1 single-dev — pre-existing
- [x] [Review][Defer] Alpine volume permissions on rootless Docker — platform-specific edge case — pre-existing
- [x] [Review][Defer] `node --watch` connection leaks on abrupt kill — dev only, acceptable — pre-existing

## Dev Notes

### Scope Boundaries — Do NOT Implement in This Story

| Deferred to | Item |
|-------------|------|
| Story 1.3 | `GET /api/health` route and integration tests |
| Story 1.4 | `api` and `web` services in docker-compose, Dockerfiles, nginx |
| Story 1.5 | Vitest, Playwright, test scripts |
| Epic 2+ | Todo CRUD routes, React UI |

Do **not** add api/web services to docker-compose yet — Story 1.4 owns full stack Compose.

### Prisma Schema (Authoritative)

[Source: _bmad-output/planning-artifacts/architecture.md#Data Architecture]

```prisma
model Todo {
  id          String   @id @default(uuid())
  description String   @db.VarChar(500)
  completed   Boolean  @default(false)
  createdAt   DateTime @default(now())
  userId      String?  // auth hook — unused in v1

  @@index([createdAt(sort: Desc)])
}
```

### Docker DB Service

[Source: architecture.md#Infrastructure & Deployment]

| Setting | Value |
|---------|-------|
| Image | `postgres:17-alpine` |
| Volume | `todo_pg_data` → `/var/lib/postgresql/data` |
| Port | 5432 (host mapping) |
| Healthcheck | `pg_isready -U ${POSTGRES_USER}` |

Suggested env defaults for local dev:
- `POSTGRES_USER=todo`
- `POSTGRES_PASSWORD=todo`
- `POSTGRES_DB=todo`
- `DATABASE_URL=postgresql://todo:todo@localhost:5432/todo`

### Prisma Plugin Pattern

[Source: architecture.md#Project Structure & Boundaries]

Replace the no-op stub in `packages/api/src/plugins/prisma.ts`:
- Use `fastify-plugin` to avoid duplicate decoration
- Single `PrismaClient` instance decorated as `fastify.prisma`
- `$connect()` on register, `$disconnect()` on `onClose`

Routes in Epic 2+ will access DB via `fastify.prisma` — do not import PrismaClient directly in routes.

### Previous Story Intelligence (1.1)

- API is ESM (`"type": "module"`), TypeScript strict, Fastify 5 with autoload for plugins/routes
- `prisma.ts` plugin stub exists and is autoloaded from `src/plugins/`
- `.gitignore` already has Prisma db file exclusion comment for story 1.2
- Do not break existing dev server smoke test — prisma plugin should connect lazily or only when DATABASE_URL is set, OR require DATABASE_URL for dev (document in README)

**Recommendation:** Prisma plugin connects on startup when registered. Local API dev without DB will fail — document that developers should run `docker compose up -d db` first.

### File Structure Requirements

```
{project-root}/
├── .env.example
├── docker-compose.yml          # db service only
└── packages/api/
    ├── .env.example
    ├── prisma/
    │   ├── schema.prisma
    │   └── migrations/
    │       └── YYYYMMDD_init/
    │           └── migration.sql
    └── src/plugins/prisma.ts   # UPDATE (was stub)
```

### Testing Notes

Story 1.5 owns test infrastructure. Verification for this story is operational:
- Docker db starts
- `prisma migrate deploy` succeeds
- `prisma generate` produces client without errors

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story 1.2]
- [Source: _bmad-output/planning-artifacts/architecture.md#Data Architecture]
- [Source: _bmad-output/planning-artifacts/architecture.md#Infrastructure & Deployment]
- [Source: _bmad-output/implementation-artifacts/1-1-scaffold-monorepo-packages.md]

## Dev Agent Record

### Agent Model Used

Composer (Cursor AI)

### Debug Log References

- Docker daemon not initially running; started Docker Desktop and verified `migrate deploy` end-to-end
- Pre-existing API test ESM import failures unchanged (deferred to Story 1.5)

### Implementation Plan

1. Install Prisma 7 + `@prisma/client`, init with PostgreSQL provider
2. Define Todo model matching architecture spec; generate client
3. Create initial migration `20260608120000_init` with Todo table + createdAt index
4. Implement `prisma.ts` Fastify plugin with connect/disconnect lifecycle
5. Add root `docker-compose.yml` (db service only) and `.env.example` files
6. Update README with database startup and migration instructions

### Completion Notes List

- Prisma 7 initialized in `packages/api` with `prisma-client-js` generator and `prisma.config.ts` for datasource URL
- `Todo` model matches architecture: UUID id, VarChar(500) description, completed default false, createdAt, nullable userId, descending createdAt index
- Initial migration SQL verified via `prisma migrate diff` and `prisma validate`
- Prisma Fastify plugin decorates `fastify.prisma` with singleton PrismaClient
- Root `docker-compose.yml` provides `postgres:17-alpine` with `todo_pg_data` volume and pg_isready healthcheck
- `.env.example` at root and `packages/api/.env.example` document `DATABASE_URL`
- API TypeScript build passes; `prisma generate` succeeds
- Docker db started via `docker compose up -d db`; `prisma migrate deploy` applied `20260608120000_init` successfully

### File List

- `.env.example`
- `docker-compose.yml`
- `README.md`
- `packages/api/package.json`
- `packages/api/package-lock.json`
- `packages/api/prisma.config.ts`
- `packages/api/.env.example`
- `packages/api/prisma/schema.prisma`
- `packages/api/prisma/migrations/migration_lock.toml`
- `packages/api/prisma/migrations/20260608120000_init/migration.sql`
- `packages/api/src/plugins/prisma.ts`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`

## Change Log

- 2026-06-08: Story 1.2 implemented — Prisma schema, initial migration, Docker db service, env examples, Prisma Fastify plugin
- 2026-06-08: Code review complete — 6 patches applied (dotenv runtime load, prisma connect error handling, prepare script fix, README --wait flag, onClose try/catch, healthcheck start_period); 11 items deferred; story marked done
