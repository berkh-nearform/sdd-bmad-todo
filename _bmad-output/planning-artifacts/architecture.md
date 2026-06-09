---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - briefs/brief-sandbox-2026-06-05/brief.md
  - briefs/brief-sandbox-2026-06-05/addendum.md
  - briefs/brief-sandbox-2026-06-05/.decision-log.md
workflowType: architecture
project_name: sandbox
user_name: Berkh
date: 2026-06-05
lastStep: 8
status: complete
completedAt: 2026-06-05
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**

The Todo App v1 delivers a single-user, full-stack task manager with four core operations exposed via REST and a responsive web UI:

| Area | Requirements | Architectural implication |
|------|--------------|---------------------------|
| Data model | `Todo`: id, description (1–500 chars), completed (bool), createdAt (ISO 8601) | Single-table/collection schema; UUID or auto-increment IDs; server-set timestamps |
| API | CRUD on `/api/todos`; consistent JSON errors | Thin backend service layer; validation middleware; no auth gate in v1 |
| Frontend | SPA-like experience; add/toggle/delete without reload; active-only default view | Client-side state management; optimistic updates; client-side filter for completed |
| Completed visibility | Hidden by default; "Show completed" toggle; count optional | Pure client concern for toggle state; server returns full list |
| Delete | Hard delete only | Simple DELETE semantics; no soft-delete column |
| Error handling | Loading, empty, populated, error states; retry on network failure | Error boundary patterns; non-blocking global error banner |
| Accessibility | Keyboard-operable controls; labeled inputs | Semantic HTML; focus management on add/toggle |

Six user stories (US-1 through US-6) map to two deployable components: **API service** and **web client**, plus a **persistence layer**.

**Non-Functional Requirements:**

| NFR | Target | Drives |
|-----|--------|--------|
| Performance | Optimistic UI; API p95 < 300ms on Docker dev network | Lightweight stack; minimal round-trips; single-query list fetch |
| Reliability | Data survives refresh and container restart | Durable volume-backed database, not ephemeral container FS |
| Deployability | `docker compose up` runs frontend + backend + DB | Multi-service Compose file; documented env vars; health checks |
| Maintainability | Simple deps; clear folder structure | Conventional monorepo or paired repos; standard patterns |
| Security (v1) | Input sanitization; no secrets in client; auth hooks later | Validation layer; env-based config; nullable userId column (schema hook only) |
| Testability | API testable independent of UI | Integration tests against API; optional E2E later |
| Responsiveness | 320px–1920px viewports | Mobile-first CSS; no native app |

**Scale & Complexity:**

- **Primary domain:** Full-stack web (REST API + responsive SPA)
- **Complexity level:** Low
- **Estimated architectural components:** 3 runtime (web, API, database) + 1 orchestration (Docker Compose)
- **User scale (v1):** Single implicit user; no concurrency or tenancy concerns
- **Data volume:** Low; pagination deferred until ~200 items (documented trigger)

### Technical Constraints & Dependencies

**Confirmed product decisions (from decision log):**

- Docker Compose is the required deployment model
- Tech stack: no user preference — architecture selects in step 3 (no implicit DB bias)
- Completed todos hidden by default (client-side filter)
- Hard delete; 500-character description cap
- No authentication, offline mode, or real-time features in v1

**Explicit exclusions (shape architecture negatively — do not build):**

- User accounts, JWT, sessions, multi-user isolation
- Priorities, due dates, tags, subtasks, search, drag-and-drop reorder
- Offline/service-worker caching; i18n

**Future hooks (design for, do not implement):**

- Nullable `userId` on todos (schema hook only — v2 also needs middleware + row-level isolation)
- Auth middleware slot on API routes
- API versioning (`/api/v1/...`)
- Server-side pagination and optional `?completed=` filter when list grows

**Networking preference (from assumption audit):**

- Prefer **reverse-proxy pattern** (`/api` → backend) for single-origin deploy in Compose
- CORS configuration as dev fallback when frontend and API run on separate origins

**Data durability contract:**

- Named Docker volume for database persistence
- Document: `docker compose down` preserves data; `docker compose down -v` destroys it

### Cross-Cutting Concerns Identified

1. **Optimistic UI with rollback** — All mutating actions need client-side optimistic apply + server reconciliation; refetch-on-reconnect on network recovery
2. **API error contract** — Uniform `{ "error": "message" }` across 400/404/500; no stack traces to client
3. **Reverse proxy vs CORS** — Single-origin `/api` proxy preferred; env-injected API URL for dev flexibility
4. **Persistence across restarts** — Database data on named Docker volume
5. **Validation symmetry** — Description rules enforced server-side (mandatory); client validation is UX-only
6. **Auth-ready schema (layer 1 of 3)** — Nullable `userId` now; middleware and row-level isolation deferred to v2
7. **Scale hedge** — Full-list fetch acceptable v1; pagination trigger documented at ~200 items

### Assumption Audit Summary

**Validated:** Single-user v1, Docker Compose, hard delete, client-side completed filter, optimistic UI.

**Corrected:** `userId` ≠ full auth readiness; no implicit SQLite; full-list fetch needs documented scale trigger; proxy preferred over CORS-as-default.

## Starter Template Evaluation

### Primary Technology Domain

**Full-stack web** — decoupled SPA frontend + REST API backend + relational persistence, orchestrated via Docker Compose.

### Technical Preferences (Established)

| Preference | Decision | Source |
|------------|----------|--------|
| Languages | TypeScript (frontend + backend) | Architecture recommendation; no user objection |
| Frontend | React SPA | Matches PRD; optimistic UI patterns well-supported |
| Backend | Node.js + Fastify | Thin REST layer; native TS; JSON schema validation |
| ORM | Prisma 7.x | Type-safe queries; migrations; nullable `userId` hook |
| Database | PostgreSQL 17 | Durable Docker volume; production-grade; auth-ready |
| Deployment | Docker Compose | Confirmed product decision |
| API style | REST JSON | Per PRD contract (not tRPC/GraphQL) |

### Starter Options Considered

| Option | Command / Stack | Pros | Cons | Decision |
|--------|-----------------|------|------|----------|
| A | Vite react-ts + Fastify TS + Prisma + Postgres | REST-aligned; clean 3-service Compose; maintainable | Manual monorepo wiring | **Selected** |
| B | `npm create t3-app@7.40.0` | Typesafe monolith; batteries included | tRPC not REST; Next.js couples UI+API | Rejected |
| C | Vite + Express + Prisma | Familiar ecosystem | Heavier than needed for CRUD API | Rejected |
| D | Fastify serves static + API | Fewer containers | Weak dev UX (no Vite HMR in dev) | Rejected |

### Selected Starter: Vite React TypeScript + Fastify TypeScript + Prisma PostgreSQL

**Rationale for Selection:**

- Matches documented REST API contract and reverse-proxy deployment pattern
- Separates concerns for independent API testing (NFR: testability)
- PostgreSQL on named Docker volume satisfies data durability contract
- Prisma schema supports nullable `userId` without implementing auth in v1
- Stack is mainstream, well-documented, and appropriate for intermediate skill level

**Project Structure (proposed monorepo):**

```
todo-app/
├── docker-compose.yml
├── nginx/                  # optional: /api reverse proxy
├── packages/
│   ├── web/                # Vite + React + TypeScript
│   └── api/                # Fastify + Prisma + TypeScript
└── README.md
```

**Initialization Commands:**

```bash
# 1. Create monorepo root
mkdir todo-app && cd todo-app

# 2. Scaffold frontend (Vite + React + TypeScript)
npm create vite@latest packages/web -- --template react-ts
cd packages/web && npm install && cd ../..

# 3. Scaffold backend (Fastify + TypeScript)
npx fastify-cli generate packages/api --lang=ts
cd packages/api && npm install && cd ../..

# 4. Add Prisma to API package
cd packages/api
npm install prisma @prisma/client
npx prisma init --datasource-provider postgresql
cd ../..
```

**Architectural Decisions Provided by Starter:**

**Language & Runtime:**
- TypeScript strict mode on both packages
- Node.js 22 LTS in Docker images
- ESM modules (Fastify + Vite default)

**Styling Solution:**
- Vite react-ts ships with plain CSS modules
- Tailwind CSS added in implementation story (not in base scaffold)

**Build Tooling:**
- Vite 6.x for frontend dev server and production bundle
- `tsc` + Fastify for API build
- Multi-stage Dockerfiles per package

**Testing Framework:**
- Not included in base scaffolds — add Vitest (web) + Node test runner (api) in implementation

**Code Organization:**
- Monorepo with `packages/web` and `packages/api`
- Fastify plugin pattern for routes (`/api/todos`)
- Prisma client singleton in API package
- React component-based UI with hooks for todo state

**Development Experience:**
- `packages/web`: `npm run dev` → Vite HMR on :5173
- `packages/api`: `npm run dev` → Fastify on :3000
- `docker compose up` for integrated stack with Postgres + optional nginx proxy

**Docker Compose Services:**

| Service | Image / build | Port | Volume |
|---------|---------------|------|--------|
| `db` | postgres:17-alpine | 5432 | `todo_pg_data` |
| `api` | Dockerfile (packages/api) | 3000 | — |
| `web` | Dockerfile (packages/web) | 80 (nginx) or 5173 (dev) | — |

**Note:** Project initialization using these commands should be the first implementation story.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Monorepo layout: `packages/web` + `packages/api`
- PostgreSQL 17-alpine with Prisma 7.8.0 ORM
- REST API contract on `/api/todos` (Fastify v5)
- Docker Compose with persistent volume `todo_pg_data`
- Nginx reverse proxy: `/api` → api:3000, `/` → static web assets

**Important Decisions (Shape Architecture):**
- Client-side state via React hooks (no global store)
- Optimistic UI with rollback on API failure
- Server validation via Fastify JSON Schema + Prisma
- Completed todos filtered client-side; show/hide toggle in local state
- Tailwind CSS for responsive layout

**Deferred Decisions (Post-MVP):**
- JWT authentication and row-level isolation
- Server-side pagination and `?completed=` filter
- CI/CD pipeline (GitHub Actions)
- Structured logging / APM
- E2E test suite (Playwright)

### Data Architecture

| Decision | Choice | Version | Rationale |
|----------|--------|---------|-----------|
| Database | PostgreSQL | 17.10-alpine (Docker) | Durable volume; auth-ready; Prisma first-class support |
| ORM | Prisma | 7.8.0 | Type-safe queries; migrations; nullable `userId` |
| Schema | Single `Todo` model | — | Matches PRD; sort by `createdAt` desc |
| Migrations | Prisma Migrate | — | Version-controlled schema; `prisma migrate deploy` in Docker entrypoint |
| Validation | Fastify JSON Schema + Prisma | — | Server is source of truth; 1–500 char descriptions |
| Caching | None v1 | — | Low data volume |
| Soft delete | Hard delete only | — | Product decision |

**Prisma schema (v1):**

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

### Authentication & Security

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Authentication | None v1 | Product scope |
| Authorization | None v1 | Single implicit user |
| API security | `@fastify/helmet` headers | Baseline HTTP security |
| CORS | Enabled for dev (`localhost:5173`); nginx proxy in prod | Single-origin in production |
| Input validation | Fastify schema on all write routes | Prevent injection / oversized payloads |
| Secrets | `DATABASE_URL` via env / Compose secrets | Never in client bundle |

**Auth hook (v2 placeholder):** Fastify `preHandler` hook slot on `/api/*` routes — no-op in v1.

### API & Communication Patterns

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Style | REST JSON | PRD contract |
| Framework | Fastify | 5.8.5; native TS; schema validation |
| Error format | `{ "error": "string" }` | PRD convention |
| Status codes | 200/201 success; 400 validation; 404 not found; 500 server | REST standard |
| List endpoint | `GET /api/todos` returns all; client filters | Simple v1; pagination at ~200 items |
| Versioning | `/api/todos` (no version prefix v1) | Add `/api/v1/` in v2 |
| Documentation | Inline README + optional OpenAPI | Deferred unless needed |

### Frontend Architecture

| Decision | Choice | Version | Rationale |
|----------|--------|---------|-----------|
| Framework | React SPA | 19.x (via Vite template) | Starter scaffold |
| Build | Vite | 6.x | Fast HMR |
| State | `useState` + `useReducer` for todo list | — | No Redux for CRUD |
| Data fetching | Native `fetch` + custom hooks | — | No React Query dep for v1 |
| Optimistic UI | Local state update → API call → rollback on error | — | PRD NFR |
| Completed filter | `showCompleted` boolean in component state | — | Product decision |
| Styling | Tailwind CSS | v4 (`@tailwindcss/vite`) | Rapid responsive UI |
| Routing | Single page (no router) | — | One view in v1 |
| Dev proxy | Vite `server.proxy` `/api` → `localhost:3000` | — | Avoids CORS in dev |

### Infrastructure & Deployment

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Orchestration | Docker Compose | Product decision |
| Node runtime | node:22-alpine | LTS; matches Vite requirements |
| DB image | postgres:17-alpine | Mount at `/var/lib/postgresql/data` |
| Web prod | Multi-stage: Vite build → nginx:alpine | Serves static + proxies `/api` |
| API prod | Multi-stage: tsc build → node:22-alpine | Lean runtime image |
| Volume | `todo_pg_data` → db service | Data durability contract |
| Health checks | `pg_isready` on db; `/api/health` on api | Compose dependency ordering |
| Env config | `.env.example` + Compose env vars | `DATABASE_URL`, `NODE_ENV`, `PORT` |
| CI/CD | Deferred | Local Docker sufficient for v1 |
| Logging | Fastify built-in logger (pino) | Structured JSON in prod |

**docker-compose.yml services:**

```yaml
services:
  db:    # postgres:17-alpine, volume todo_pg_data
  api:   # build packages/api, depends_on db
  web:   # build packages/web (nginx), depends_on api
```

### Decision Impact Analysis

**Implementation Sequence:**
1. Scaffold monorepo (Vite web + Fastify api + Prisma)
2. Define Prisma schema + initial migration
3. Implement API routes + validation
4. Docker Compose + volume + health checks
5. React UI with optimistic CRUD + show/hide completed
6. Nginx reverse proxy for production Compose profile
7. README with `docker compose up` instructions

**Cross-Component Dependencies:**
- API cannot start without DB migration (`prisma migrate deploy`)
- Web dev depends on API running (or Vite proxy fails gracefully)
- Nginx config ties web + api into single origin
- Prisma `userId` column is inert until auth epic (v2)

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:** 12 areas where AI agents could make incompatible choices without these rules.

### Naming Patterns

**Database Naming Conventions (Prisma):**
- Model names: **PascalCase** singular — `Todo` (not `todos`, not `TODO`)
- Table mapping: Prisma default (`Todo` → `"Todo"` table) — do not use `@@map` unless required
- Column names: **camelCase** — `createdAt`, `userId` (Prisma convention)
- Primary key: `id` (String UUID via `@default(uuid())`)
- Indexes: `@@index([createdAt(sort: Desc)])` — no custom index names unless collision

**API Naming Conventions:**
- Resource paths: **plural nouns** — `/api/todos`, `/api/todos/:id`
- Route params: Fastify `:id` syntax — `/api/todos/:id`
- Health check: `GET /api/health` (not `/health`, not `/api/status`)
- JSON fields: **camelCase** — `id`, `description`, `completed`, `createdAt`
- No response wrapper — return todo object or array directly (not `{ data: ... }`)

**Code Naming Conventions:**

| Layer | Convention | Example |
|-------|------------|---------|
| React components | PascalCase file + export | `TodoList.tsx`, `TodoItem.tsx` |
| React hooks | camelCase, `use` prefix | `useTodos.ts` |
| API route files | kebab-case or camelCase plugin | `routes/todos.ts` |
| API handlers | camelCase | `getTodos`, `createTodo` |
| Types/Interfaces | PascalCase | `Todo`, `CreateTodoBody` |
| Constants | UPPER_SNAKE_CASE | `MAX_DESCRIPTION_LENGTH = 500` |
| CSS classes | Tailwind utilities (no custom BEM) | `className="flex items-center gap-2"` |

### Structure Patterns

**Project Organization:**

```
todo-app/
├── docker-compose.yml
├── .env.example
├── README.md
├── nginx/
│   └── default.conf
└── packages/
    ├── api/
    │   ├── prisma/
    │   │   ├── schema.prisma
    │   │   └── migrations/
    │   ├── src/
    │   │   ├── app.ts
    │   │   ├── plugins/
    │   │   │   └── prisma.ts
    │   │   ├── routes/
    │   │   │   ├── health.ts
    │   │   │   └── todos.ts
    │   │   ├── schemas/
    │   │   │   └── todo.ts
    │   │   └── lib/
    │   │       └── errors.ts
    │   ├── Dockerfile
    │   ├── package.json
    │   └── tsconfig.json
    └── web/
        ├── src/
        │   ├── App.tsx
        │   ├── main.tsx
        │   ├── components/
        │   │   ├── TodoList.tsx
        │   │   ├── TodoItem.tsx
        │   │   ├── AddTodoForm.tsx
        │   │   └── ErrorBanner.tsx
        │   ├── hooks/
        │   │   └── useTodos.ts
        │   ├── api/
        │   │   └── todos.ts
        │   └── types/
        │       └── todo.ts
        ├── Dockerfile
        ├── nginx.conf
        ├── package.json
        └── vite.config.ts
```

**File Structure Rules:**
- Tests: co-located `*.test.ts` next to source (not separate `tests/` tree)
- Shared types: duplicate `Todo` interface in `packages/web/src/types/` — no shared package for v1
- Env files: `.env.example` at root AND per-package; never commit `.env`
- Prisma schema: only in `packages/api/prisma/`

### Format Patterns

**API Response Formats:**

| Scenario | Status | Body |
|----------|--------|------|
| List todos | 200 | `Todo[]` |
| Create todo | 201 | `Todo` |
| Update todo | 200 | `Todo` |
| Delete todo | 204 | empty body |
| Validation error | 400 | `{ "error": "Description is required" }` |
| Not found | 404 | `{ "error": "Todo not found" }` |
| Server error | 500 | `{ "error": "Internal server error" }` |

**Data Exchange Formats:**
- Dates: **ISO 8601 strings** in JSON — `"2026-06-05T12:00:00.000Z"`
- Booleans: `true`/`false` (never `1`/`0`)
- Null: explicit `null` for optional fields; omit `userId` in v1 responses
- IDs: UUID strings (never numeric auto-increment in API responses)

**Todo type (shared contract):**

```typescript
interface Todo {
  id: string;
  description: string;
  completed: boolean;
  createdAt: string; // ISO 8601
}
```

### Communication Patterns

**State Management (Frontend):**
- Single source of truth: `useTodos` hook holds `todos`, `isLoading`, `error`, `showCompleted`
- Immutable updates only — spread/copy arrays, never mutate in place
- Optimistic flow: update local → API call → reconcile on success → rollback on failure
- Filter completed: `todos.filter(t => showCompleted ? t.completed : !t.completed)` for display

**API Client (`packages/web/src/api/todos.ts`):**
- All fetch calls through this module — components never call `fetch` directly
- Base URL: empty string (Vite proxy / nginx `/api`)
- Always set `Content-Type: application/json` on writes
- Parse errors: read `{ error }` from non-2xx responses

### Process Patterns

**Error Handling:**

| Layer | Pattern |
|-------|---------|
| API routes | try/catch → `reply.status(code).send({ error: message })` |
| API validation | Fastify schema → 400 with first error message |
| Frontend global | `ErrorBanner` bound to `error` from `useTodos` |
| Frontend inline | Field validation on add form |
| Logging | API logs full error server-side; client shows user-safe message only |

**Loading State Patterns:**
- `isLoading` in `useTodos` — true only on initial fetch
- Mutations use optimistic UI, not global loading spinner
- Retry: `refetch()` from `useTodos`; ErrorBanner has "Try again"

### Enforcement Guidelines

**All AI Agents MUST:**
- Use camelCase JSON fields matching the `Todo` interface
- Return `{ "error": "string" }` for all API errors
- Place API routes in `packages/api/src/routes/`
- Place React components in `packages/web/src/components/`
- Use `useTodos` for all todo state
- Run `prisma migrate dev` for schema changes
- Use `GET /api/health` for health checks

### Pattern Examples

**Good — Create todo API client:**
```typescript
export async function createTodo(description: string): Promise<Todo> {
  const res = await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description }),
  });
  if (!res.ok) {
    const { error } = await res.json();
    throw new Error(error);
  }
  return res.json();
}
```

**Anti-Patterns (AVOID):**
- `{ data: todos }` response wrapper
- `snake_case` JSON fields (`created_at`)
- Direct `fetch` in React components
- Mutating state: `todos.push(newTodo)`
- Soft delete with `deletedAt` column
- `GET /todos` without `/api` prefix

## Project Structure & Boundaries

### Complete Project Directory Structure

```
todo-app/
├── .gitignore
├── .env.example                          # DATABASE_URL, POSTGRES_*, API_PORT
├── docker-compose.yml                    # db + api + web services
├── README.md                             # docker compose up instructions
├── nginx/
│   └── default.conf                      # prod: /api proxy + static root
└── packages/
    ├── api/
    │   ├── .env.example
    │   ├── .gitignore
    │   ├── Dockerfile                    # multi-stage: build → node:22-alpine
    │   ├── package.json
    │   ├── tsconfig.json
    │   ├── prisma/
    │   │   ├── schema.prisma             # Todo model
    │   │   └── migrations/
    │   │       └── 20260605_init/
    │   │           └── migration.sql
    │   └── src/
    │       ├── app.ts                    # Fastify bootstrap, register plugins/routes
    │       ├── server.ts                 # Entry: listen on PORT
    │       ├── plugins/
    │       │   └── prisma.ts             # PrismaClient singleton, decorate fastify
    │       ├── routes/
    │       │   ├── health.ts             # GET /api/health
    │       │   └── todos.ts              # CRUD /api/todos
    │       ├── schemas/
    │       │   └── todo.ts               # JSON Schema: create, update, params
    │       └── lib/
    │           ├── errors.ts             # toErrorResponse helper
    │           └── validation.ts         # description length check
    └── web/
        ├── .env.example
        ├── .gitignore
        ├── Dockerfile                    # multi-stage: vite build → nginx:alpine
        ├── index.html
        ├── nginx.conf                    # container nginx config (prod)
        ├── package.json
        ├── tsconfig.json
        ├── tsconfig.app.json
        ├── tsconfig.node.json
        ├── vite.config.ts                # proxy /api → api:3000
        └── src/
            ├── main.tsx
            ├── App.tsx                   # layout: header, AddTodoForm, TodoList, ErrorBanner
            ├── index.css                 # Tailwind imports
            ├── api/
            │   └── todos.ts              # fetch wrappers: list, create, update, delete
            ├── hooks/
            │   └── useTodos.ts           # state, optimistic CRUD, refetch, showCompleted
            ├── types/
            │   └── todo.ts               # Todo interface
            └── components/
                ├── AddTodoForm.tsx       # input + submit, client validation
                ├── TodoList.tsx          # filtered list, empty state, show-completed toggle
                ├── TodoItem.tsx          # checkbox, description, delete button
                └── ErrorBanner.tsx       # global error + retry
```

### Architectural Boundaries

**API Boundaries:**

| Boundary | Owner | Contract |
|----------|-------|----------|
| HTTP ingress (prod) | nginx `default.conf` | `/api/*` → `api:3000`; `/*` → static |
| HTTP ingress (dev) | Vite proxy | `/api/*` → `localhost:3000` |
| Route handlers | `packages/api/src/routes/` | REST only; no business logic in `app.ts` |
| Data access | `packages/api/src/plugins/prisma.ts` | Only routes touch `fastify.prisma` |
| Validation | `packages/api/src/schemas/` | Fastify JSON Schema; routes reference schemas |
| Auth (v2) | `packages/api/src/plugins/auth.ts` | **Not created in v1** — hook slot in `app.ts` commented |

**External API Endpoints:**

| Method | Path | Handler file |
|--------|------|--------------|
| GET | `/api/health` | `routes/health.ts` |
| GET | `/api/todos` | `routes/todos.ts` |
| POST | `/api/todos` | `routes/todos.ts` |
| PATCH | `/api/todos/:id` | `routes/todos.ts` |
| DELETE | `/api/todos/:id` | `routes/todos.ts` |

**Component Boundaries (Frontend):**

| Component | Responsibility | Does NOT |
|-----------|----------------|----------|
| `App.tsx` | Layout composition | Hold todo state |
| `useTodos` | All todo state + API orchestration | Render UI |
| `AddTodoForm` | Input + submit event | Call fetch directly |
| `TodoList` | Filter display + empty state + toggle | Mutate todos |
| `TodoItem` | Single item UI + emit actions | Own fetch logic |
| `ErrorBanner` | Display `error` + trigger `refetch` | Parse API responses |
| `api/todos.ts` | HTTP calls only | Hold React state |

**Data Boundaries:**

| Layer | Access | Rule |
|-------|--------|------|
| PostgreSQL | Prisma only | No raw SQL in routes |
| Prisma schema | `packages/api/prisma/` | Migrations version-controlled |
| Client state | `useTodos` hook | Full list in memory; filter for display |
| `userId` column | Exists but unused | Never written in v1; never returned in API |

### Requirements to Structure Mapping

| FR / Story | API files | Web files |
|------------|-----------|-----------|
| Data model | `prisma/schema.prisma` | `types/todo.ts` |
| List todos (US-1) | `routes/todos.ts` GET | `useTodos.ts`, `TodoList.tsx` |
| Add todo (US-2) | `routes/todos.ts` POST, `schemas/todo.ts` | `AddTodoForm.tsx`, `api/todos.ts` |
| Toggle complete (US-3) | `routes/todos.ts` PATCH | `TodoItem.tsx`, `useTodos.ts` |
| Delete (US-4) | `routes/todos.ts` DELETE | `TodoItem.tsx`, `useTodos.ts` |
| Show/hide completed (US-5) | — (client-only) | `useTodos.ts`, `TodoList.tsx` |
| Error recovery (US-6) | `lib/errors.ts` | `ErrorBanner.tsx`, `useTodos.ts` |
| Docker deploy | `docker-compose.yml`, Dockerfiles, `nginx/` | `vite.config.ts` proxy |

**Cross-Cutting Concerns:**

| Concern | Location |
|---------|----------|
| Error format | `api/src/lib/errors.ts` + `web/src/api/todos.ts` |
| Validation (500 char) | `api/src/schemas/todo.ts` + `api/src/lib/validation.ts` + `AddTodoForm.tsx` |
| Optimistic UI | `web/src/hooks/useTodos.ts` only |
| Health checks | `api/src/routes/health.ts` + `docker-compose.yml` |
| Env config | root `.env.example`, per-package `.env.example` |

### Integration Points

**Internal Communication:**
```
Browser → [nginx|vite proxy] → Fastify API → Prisma → PostgreSQL
Browser → useTodos → api/todos.ts → fetch('/api/todos') → same path
```

**External Integrations:** None in v1.

**Data Flow:**
1. **Initial load:** `useTodos` → `GET /api/todos` → Prisma `findMany` → sort `createdAt desc` → render active only
2. **Create:** optimistic append → `POST /api/todos` → reconcile id/timestamp → or rollback
3. **Toggle:** optimistic map → `PATCH /api/todos/:id` → or rollback
4. **Delete:** optimistic filter → `DELETE /api/todos/:id` → or rollback
5. **Show completed:** toggle `showCompleted` in hook → re-filter (no API call)

### Development Workflow Integration

| Mode | Command | Services |
|------|---------|----------|
| Full stack | `docker compose up` | db + api + web (nginx) |
| API dev | `cd packages/api && npm run dev` | local api + compose db |
| Web dev | `cd packages/web && npm run dev` | Vite :5173, proxy to api :3000 |
| DB only | `docker compose up db` | postgres for local api dev |

**Build Process:**
- `packages/api`: `tsc` → `dist/` → Node in Docker
- `packages/web`: `vite build` → `dist/` → nginx in Docker
- `packages/api`: `prisma migrate deploy` on container start

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**
- Vite + React + Fastify + Prisma + PostgreSQL form a compatible TypeScript monorepo
- REST JSON contract consistent across API decisions, patterns, and structure
- Docker Compose services (db, api, web) align with nginx reverse-proxy decision
- No contradictory decisions (hard delete everywhere; no auth in v1; client-side completed filter)

**Pattern Consistency:**
- camelCase JSON matches Prisma schema field names
- Error shape `{ error: string }` documented in decisions, patterns, and examples
- File locations in structure match structure patterns
- Optimistic UI flow defined in patterns and reflected in `useTodos` boundary

**Structure Alignment:**
- Every API endpoint has a route file assignment
- Every user story maps to specific web + api files
- Integration points (proxy, nginx, Prisma) match deployment decisions

### Requirements Coverage Validation ✅

**User Story Coverage:**

| Story | Architectural Support | Status |
|-------|----------------------|--------|
| US-1 View todos | GET /api/todos + useTodos + TodoList | ✅ |
| US-2 Add todo | POST + AddTodoForm + validation | ✅ |
| US-3 Toggle complete | PATCH + optimistic useTodos | ✅ |
| US-4 Delete | DELETE hard + optimistic rollback | ✅ |
| US-5 Show/hide completed | showCompleted in useTodos | ✅ |
| US-6 Error recovery | ErrorBanner + errors.ts + refetch | ✅ |

**Functional Requirements Coverage:**
- CRUD API: Fastify routes + Prisma model ✅
- Data model (id, description, completed, createdAt): Prisma schema ✅
- 500-char validation: schema + validation.ts + AddTodoForm ✅
- Responsive UI: Tailwind + mobile-first decision ✅
- Empty/loading/error states: TodoList + useTodos + ErrorBanner ✅
- Docker deploy: compose + Dockerfiles + nginx ✅

**Non-Functional Requirements Coverage:**
- Optimistic UI + rollback: useTodos pattern ✅
- p95 < 300ms: lightweight stack, single-query list ✅
- Data durability: named volume `todo_pg_data` ✅
- Auth-ready schema: nullable userId, middleware slot documented ✅
- Testability: API separable from web; tests deferred to implementation ✅

### Implementation Readiness Validation ✅

**Decision Completeness:** All critical decisions documented with versions (Fastify 5.8.5, Prisma 7.8.0, Postgres 17-alpine, Vite 6.x, Node 22).

**Structure Completeness:** Full file tree with 30+ specific paths — no generic placeholders.

**Pattern Completeness:** Naming, format, state, error, and loading patterns with good/anti-pattern examples.

### Gap Analysis Results

**Critical Gaps:** None.

**Important Gaps (address during implementation):**
- Test files not scaffolded (`*.test.ts` co-located — add with first stories)
- Tailwind CSS v4 install step not in starter commands
- Formal UX spec absent — UI copy from addendum §6 serves as interim reference

**Nice-to-Have Gaps:**
- OpenAPI/Swagger via `@fastify/swagger`
- GitHub Actions CI pipeline
- `project-context.md` for AI agent persistent rules

### Validation Issues Addressed

No critical issues required resolution. Important gaps accepted as implementation-phase work items.

### Architecture Completeness Checklist

**Requirements Analysis**
- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped

**Architectural Decisions**
- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed

**Implementation Patterns**
- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented

**Project Structure**
- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION

**Confidence Level:** High

**Key Strengths:**
- Clear REST contract with concrete examples
- Explicit anti-patterns prevent common agent mistakes
- Complete file-level map from user stories to code
- Docker-first with data durability contract documented
- Option A stack is mainstream and well-scaffolded

**Areas for Future Enhancement:**
- Auth middleware + row-level isolation (v2)
- Server-side pagination at ~200 items
- CI/CD and E2E tests
- OpenAPI documentation

### Implementation Handoff

**AI Agent Guidelines:**
- Follow all architectural decisions exactly as documented
- Use implementation patterns consistently across all components
- Respect project structure and boundaries
- Refer to this document for all architectural questions

**First Implementation Priority:**
```bash
mkdir todo-app && cd todo-app
npm create vite@latest packages/web -- --template react-ts
npx fastify-cli generate packages/api --lang=ts
cd packages/api && npm install prisma @prisma/client && npx prisma init --datasource-provider postgresql
```
Then: Prisma schema → API routes → Docker Compose → React UI.
