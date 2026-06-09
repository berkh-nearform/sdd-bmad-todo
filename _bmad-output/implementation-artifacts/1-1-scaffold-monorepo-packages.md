---
baseline_commit: NO_VCS
---

# Story 1.1: Scaffold Monorepo Packages

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **developer**,
I want the monorepo initialized with web and API packages per architecture spec,
So that I have a consistent foundation for frontend and backend development.

## Acceptance Criteria

1. **Given** an empty project workspace at `{project-root}` (no `packages/` yet)
   **When** the architecture scaffold commands are run (Vite react-ts + Fastify TS)
   **Then** `packages/web` and `packages/api` exist with TypeScript strict mode and ESM configured
   **And** folder structure matches `architecture.md` (see File Structure Requirements below)
   **And** root `README.md` documents local dev commands

2. **Given** `packages/web` exists
   **When** I run `npm install && npm run dev` from `packages/web`
   **Then** Vite dev server starts on port 5173 with the default React template page

3. **Given** `packages/api` exists
   **When** I run `npm install && npm run dev` from `packages/api`
   **Then** Fastify dev server starts on port 3000 without errors

4. **Given** both packages are scaffolded
   **When** I inspect `tsconfig.json` in each package
   **Then** `"strict": true` is enabled and module resolution supports ESM (`"module": "ESNext"` or equivalent)

## Tasks / Subtasks

- [x] Initialize monorepo layout at project root (AC: #1)
  - [x] Create root `.gitignore` (node_modules, dist, .env, etc.)
  - [x] Do **not** create a nested `todo-app/` folder — scaffold directly under `{project-root}/packages/`
- [x] Scaffold `packages/web` with Vite react-ts (AC: #1, #2, #4)
  - [x] Run: `npm create vite@latest packages/web -- --template react-ts`
  - [x] Run `npm install` inside `packages/web`
  - [x] Verify strict TypeScript in `tsconfig.app.json` / `tsconfig.json`
  - [x] Create empty placeholder directories: `src/components/`, `src/hooks/`, `src/api/`, `src/types/`
  - [x] Add `.gitkeep` or minimal stub files so directories are tracked
- [x] Scaffold `packages/api` with Fastify TypeScript (AC: #1, #3, #4)
  - [x] Run: `npx fastify-cli generate packages/api --lang=ts`
  - [x] Run `npm install` inside `packages/api`
  - [x] Reorganize generated structure to match architecture (see Dev Notes)
  - [x] Create empty directories: `src/routes/`, `src/plugins/`, `src/schemas/`, `src/lib/`
- [x] Write root `README.md` with local dev commands (AC: #1)
  - [x] Document web dev: `cd packages/web && npm run dev`
  - [x] Document api dev: `cd packages/api && npm run dev`
  - [x] Note that Docker Compose, Prisma, and tests come in later stories (1.2–1.5)
- [x] Smoke-verify both dev servers start (AC: #2, #3)

### Review Findings

- [x] [Review][Decision] Web `tsconfig.json` AC4 compliance — **Resolved: accept Vite project-references pattern** (`strict` + ESM in `tsconfig.app.json` satisfies AC4 intent)

- [x] [Review][Decision] Remove fastify-cli scaffold extras? — **Resolved: keep all fastify-cli files** (`root.ts`, `example/`, `support.ts`, `sensible.ts` retained for smoke test)

- [x] [Review][Defer] Fix broken `npm test` — **Deferred to Story 1.5** (test infrastructure owns ESM test import fixes)

- [x] [Review][Patch] Fix import ordering in `app.ts` [packages/api/src/app.ts:1-6] — moved all imports above `__dirname` initialization

- [x] [Review][Patch] Validate `PORT` env var parsing [packages/api/src/server.ts:8] — added `resolvePort()` with explicit parse and range validation

- [x] [Review][Patch] API dev reload misses route/plugin changes [packages/api/package.json:16] — `dev:start` now uses `node --watch --watch-path=dist`

- [x] [Review][Patch] Restore dev logging [packages/api/src/app.ts:12] — restored pino-pretty transport in Fastify `options.logger`

- [x] [Review][Defer] Graceful shutdown (SIGTERM/SIGINT) [packages/api/src/server.ts] — deferred, production/Docker concern for later stories

- [x] [Review][Defer] Vite 8.x / TypeScript 6.x on web vs architecture 6.x/5.x targets [packages/web/package.json] — deferred, latest scaffold versions from `create vite@latest`

- [x] [Review][Defer] Root workspace tooling (npm workspaces) [project root] — deferred, not required by Story 1.1 acceptance criteria

## Dev Notes

### Scope Boundaries — Do NOT Implement in This Story

| Deferred to | Item |
|-------------|------|
| Story 1.2 | Prisma, `schema.prisma`, migrations, `db` Docker service, `DATABASE_URL` |
| Story 1.3 | `GET /api/health` route and integration tests |
| Story 1.4 | `docker-compose.yml`, Dockerfiles, nginx |
| Story 1.5 | Vitest, Playwright, test scripts |
| Epic 2+ | Tailwind CSS, React todo components, API CRUD routes, `useTodos` hook |

Installing Prisma during scaffold (even though architecture init commands mention it) **violates story scope** — Story 1.2 owns database setup.

Similarly, do **not** add Tailwind, nginx config, Docker files, or test frameworks yet.

### Epic Context

**Epic 1: Run the Todo App** — Users and developers can start the full application with `docker compose up` and a working health check; test infrastructure is ready from day one.

| Story | Title | Status after 1.1 |
|-------|-------|------------------|
| 1.1 | Scaffold Monorepo Packages | **this story** |
| 1.2 | Database Schema and Docker DB Service | next |
| 1.3 | Health Check API Endpoint | backlog |
| 1.4 | Docker Compose Full Stack | backlog |
| 1.5 | Test Infrastructure Setup | backlog |

**FRs covered by Epic 1:** FR23 (health — later), FR27 (monorepo), FR28–FR29 (tests — story 1.5)
**NFRs:** NFR3 (maintainability), NFR5 (docker — story 1.4), NFR11 (test infra — story 1.5)

### Project Root vs Architecture Placeholder Name

Architecture diagrams use `todo-app/` as the monorepo root name. This project's root is **`{project-root}`** (`sandbox`). All paths in this story are relative to the workspace root — **do not** create `todo-app/packages/...`.

### Scaffold Commands (Authoritative)

From [Source: _bmad-output/planning-artifacts/architecture.md#Starter Template Evaluation]:

```bash
# From project root ({project-root})

# 1. Web — Vite + React + TypeScript
npm create vite@latest packages/web -- --template react-ts
cd packages/web && npm install && cd ../..

# 2. API — Fastify + TypeScript
npx fastify-cli generate packages/api --lang=ts
cd packages/api && npm install && cd ../..
```

**Version targets** (from architecture — pin or verify during install):

| Package | Target | Notes |
|---------|--------|-------|
| Node.js | 22 LTS | Used in future Docker images |
| Vite | 6.x | Default from `create vite@latest` |
| React | 19.x | Ships with react-ts template |
| Fastify | 5.x | fastify-cli generates Fastify 5 |
| TypeScript | 5.x | Strict mode required |

### Fastify Scaffold → Architecture Alignment

`fastify-cli generate` produces an opinionated layout (often `app.ts`, `routes/` with autoload). Architecture expects:

```
packages/api/
├── src/
│   ├── app.ts              # Fastify bootstrap, register plugins/routes
│   ├── server.ts           # Entry: listen on PORT
│   ├── plugins/
│   │   └── prisma.ts       # (stub only — Story 1.2 implements)
│   ├── routes/
│   │   ├── health.ts       # (stub only — Story 1.3 implements)
│   │   └── todos.ts        # (stub only — Epic 2 implements)
│   ├── schemas/
│   │   └── todo.ts         # (empty/stub — Epic 2)
│   └── lib/
│       └── errors.ts       # (empty/stub — Epic 2)
├── package.json
└── tsconfig.json
```

**Required actions after `fastify-cli generate`:**

1. Ensure entry listens on `PORT` env var defaulting to `3000` [Source: architecture.md#Infrastructure]
2. Move/rename generated route files into `src/routes/` using Fastify **plugin pattern** (export default async function plugin)
3. Create stub files/directories listed above — empty exports or commented placeholders are fine
4. Keep ESM (`"type": "module"` in package.json if not already set by template)
5. Preserve `npm run dev` script from fastify-cli (uses `--watch`)

**Do not** implement route handlers beyond what fastify-cli generates for smoke test — health and todos come in later stories.

### Web Package Structure (Target)

```
packages/web/
├── src/
│   ├── main.tsx            # (from Vite template)
│   ├── App.tsx             # (from Vite template — keep default for now)
│   ├── index.css           # (from Vite template — Tailwind added later)
│   ├── components/         # empty — Epic 2+
│   ├── hooks/              # empty — Epic 2+
│   ├── api/                # empty — Epic 2+
│   └── types/              # empty — Epic 2+
├── index.html
├── vite.config.ts
├── package.json
└── tsconfig.json
```

Keep the default Vite welcome page for smoke test. Do **not** build todo UI in this story.

### TypeScript Strict + ESM Requirements

Both packages must have:

- `"strict": true` in tsconfig
- ESM module output (`"module": "ESNext"` or `"NodeNext"` with `"moduleResolution": "bundler"` for web)
- API package: ensure `"type": "module"` in `package.json` for ESM [Source: architecture.md — ESM modules default]

If fastify-cli template uses CommonJS, convert to ESM to match architecture.

### Root README Content (Minimum)

Include these sections:

1. **Project overview** — Todo App monorepo (sandbox)
2. **Prerequisites** — Node.js 22+, npm
3. **Local development**
   - Web: `cd packages/web && npm install && npm run dev` → http://localhost:5173
   - API: `cd packages/api && npm install && npm run dev` → http://localhost:3000
4. **Coming soon** — Docker Compose (story 1.4), database (1.2), tests (1.5)
5. **Architecture reference** — `_bmad-output/planning-artifacts/architecture.md`

### Naming Conventions (Enforce From Day One)

[Source: architecture.md#Naming Patterns]

| Layer | Convention | Example |
|-------|------------|---------|
| React components | PascalCase file | `TodoList.tsx` |
| React hooks | camelCase, `use` prefix | `useTodos.ts` |
| API route files | kebab or camelCase plugin | `routes/todos.ts` |
| Types | PascalCase | `Todo` |
| JSON fields (future) | camelCase | `createdAt` |

### Anti-Patterns to Avoid

[Source: architecture.md#Anti-Patterns]

- Creating duplicate nested project root (`todo-app/todo-app`)
- Installing Prisma, Tailwind, Vitest, or Playwright in this story
- Implementing `/api/todos` or `/api/health` routes (later stories)
- Using CommonJS in API when architecture specifies ESM
- Putting business logic outside `src/routes/` (future pattern)
- Skipping empty directory creation — later stories expect these paths to exist

### Project Structure Notes

- **Alignment:** Scaffold matches architecture monorepo layout at `packages/web` + `packages/api`
- **Variance:** Architecture also shows root `docker-compose.yml`, `nginx/`, `e2e/` — intentionally omitted until stories 1.4 and 1.5
- **No shared types package** in v1 — web duplicates `Todo` interface in `packages/web/src/types/` later [Source: architecture.md#Structure Patterns]

### References

- [Source: _bmad-output/planning-artifacts/epics.md#Story 1.1]
- [Source: _bmad-output/planning-artifacts/architecture.md#Starter Template Evaluation]
- [Source: _bmad-output/planning-artifacts/architecture.md#Project Structure & Boundaries]
- [Source: _bmad-output/planning-artifacts/architecture.md#Implementation Patterns]
- [Source: _bmad-output/planning-artifacts/prds/prd-sandbox-2026-06-08/addendum.md#Delivery & Test Constraints]

## Dev Agent Record

### Agent Model Used

Composer (Cursor AI)

### Debug Log References

- fastify-cli scaffold tests fail ESM import extension checks after `"type": "module"` conversion — deferred to Story 1.5 (test infrastructure)

### Implementation Plan

1. Scaffold web via `npm create vite@latest packages/web -- --template react-ts`
2. Scaffold api via `npx fastify-cli generate packages/api --lang=ts`
3. Convert API to ESM (`"type": "module"`, NodeNext tsconfig, `import.meta.url` for `__dirname`)
4. Add `src/server.ts` entry listening on `PORT` default 3000; update dev scripts to use `node --watch`
5. Create architecture stub files and web placeholder directories with `.gitkeep`
6. Smoke-verify: web :5173 HTTP 200, api :3000 returns `{"root":true}`

### Completion Notes List

- Monorepo scaffolded at `packages/web` and `packages/api` per architecture spec
- Web: Vite 8 + React 19, `"strict": true` in `tsconfig.app.json`, ESM via `"type": "module"`
- API: Fastify 5, ESM with NodeNext, `server.ts` entry on port 3000, stub plugins/routes/schemas/lib created
- Root README.md documents local dev commands and upcoming stories
- Smoke tests passed: Vite dev server on :5173, Fastify dev server on :3000
- Code review patches applied: import ordering, PORT validation, dev watch-path, pino-pretty logging

### File List

- `.gitignore`
- `README.md`
- `packages/web/` (Vite react-ts scaffold)
- `packages/web/tsconfig.app.json`
- `packages/web/src/components/.gitkeep`
- `packages/web/src/hooks/.gitkeep`
- `packages/web/src/api/.gitkeep`
- `packages/web/src/types/.gitkeep`
- `packages/api/` (Fastify TS scaffold)
- `packages/api/package.json`
- `packages/api/tsconfig.json`
- `packages/api/src/app.ts`
- `packages/api/src/server.ts`
- `packages/api/src/lib/port.ts`
- `packages/api/src/plugins/prisma.ts`
- `packages/api/src/routes/health.ts`
- `packages/api/src/routes/todos.ts`
- `packages/api/src/schemas/todo.ts`
- `packages/api/src/lib/errors.ts`

## Change Log

- 2026-06-08: Story 1.1 implemented — monorepo scaffold with web (Vite/React) and api (Fastify/TS) packages, root README, smoke-verified dev servers
- 2026-06-08: Code review complete — 4 patches applied, 3 items deferred, story marked done
