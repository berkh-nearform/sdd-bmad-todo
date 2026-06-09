---
stepsCompleted: [1, 2, 3, 4]
status: complete
completedAt: 2026-06-05
inputDocuments:
  - briefs/brief-sandbox-2026-06-05/addendum.md
  - briefs/brief-sandbox-2026-06-05/brief.md
  - briefs/brief-sandbox-2026-06-05/.decision-log.md
  - architecture.md
  - prds/prd-sandbox-2026-06-08/prd.md
  - ux-designs/ux-sandbox-2026-06-08/DESIGN.md
  - ux-designs/ux-sandbox-2026-06-08/EXPERIENCE.md
---

# sandbox - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for sandbox (Todo App), decomposing the requirements from the PRD, UX Design (`ux-designs/ux-sandbox-2026-06-08/`), and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: On app load, display all active (incomplete) todos in a single list sorted by creation time descending
FR2: Show a loading indicator while todos are being fetched from the API
FR3: Show an empty state when there are zero active todos (even if completed todos exist)
FR4: Allow user to add a todo with a short text description via input and submit (button and/or Enter key)
FR5: Reject empty or whitespace-only descriptions with inline client feedback
FR6: Enforce description length of 1–500 characters (client UX validation + server authoritative validation)
FR7: Allow user to toggle a todo between complete and incomplete with a single action
FR8: When a todo is marked complete, remove it from the default active list view immediately
FR9: When a todo is uncompleted (from reveal view), return it to the active list
FR10: Visually distinguish completed todos in reveal view (strikethrough, muted color, or checkmark)
FR11: Allow user to hard-delete a todo they no longer need
FR12: Persist all todo changes server-side so state survives browser refresh
FR13: Provide a "Show completed" / "Hide completed" toggle to reveal or hide completed todos (hidden by default)
FR14: Optionally surface completed count on the toggle control (e.g. "Show completed (3)")
FR15: Show empty state with path to reveal completed items when all todos are completed
FR16: Display a non-blocking global error message when the API is unreachable, with retry affordance
FR17: Display inline validation errors for failed form input
FR18: Prevent unhandled exceptions from surfacing as blank screens
FR19: Expose `GET /api/todos` returning all todos as JSON array with camelCase fields
FR20: Expose `POST /api/todos` accepting `{ description }` and returning created todo with server-assigned id and createdAt
FR21: Expose `PATCH /api/todos/:id` for partial update (completed toggle and/or description edit)
FR22: Expose `DELETE /api/todos/:id` for hard delete returning 204
FR23: Expose `GET /api/health` for service health checks
FR24: Return consistent JSON error shape `{ "error": "message" }` with appropriate HTTP status codes (400, 404, 500)
FR25: Support responsive layout usable at viewport widths 320px–1920px
FR26: Provide keyboard-operable add, toggle, and delete controls with labeled inputs
FR27: Initialize monorepo project structure with separate frontend, backend, and test directories per architecture spec
FR28: Configure Vitest for unit tests in `packages/web` and `packages/api` with runnable test commands in each `package.json`
FR29: Configure Playwright for E2E tests at monorepo root or dedicated `e2e/` package with runnable test command
FR30: Write API integration tests for each endpoint (GET, POST, PATCH, DELETE, health) as endpoints are implemented
FR31: Write React component tests alongside each UI component as it is built
FR32: E2E tests must cover user journeys: create todo, complete todo, delete todo, empty state, and error handling (including show/hide completed)

### NonFunctional Requirements

NFR1: UI updates must feel immediate via optimistic updates with rollback on API failure
NFR2: API p95 response time < 300ms on Docker dev network under normal load
NFR3: Minimize dependencies and maintain clear folder structure for maintainability
NFR4: Todo data must persist across browser refresh and container restart (durable storage)
NFR5: Application must run via `docker compose up` with documented setup
NFR6: Server-side input validation is mandatory; client validation is UX-only
NFR7: API endpoints must be testable independently of the UI
NFR8: Sanitize and validate input; no secrets in client bundle; prepare auth hooks for v2
NFR9: Schema must include nullable `userId` column as auth hook (unused in v1)
NFR10: English-only UI in v1; no offline mode; no real-time sync
NFR11: Test infrastructure (Vitest + Playwright) must be set up in Epic 1 — not deferred to post-MVP
NFR12: Integration and component tests are written alongside implementation, not as a separate late phase
NFR13: API contracts validated via Postman MCP (or equivalent) during backend development
NFR14: Frontend debugging and inspection supported via Chrome DevTools MCP during UI development
NFR15: E2E automation supported via Playwright MCP for browser interaction validation

### Additional Requirements

- **Starter scaffold (Epic 1 Story 1):** Initialize monorepo with Vite react-ts (`packages/web`), Fastify TypeScript (`packages/api`), Prisma 7.8.0 + PostgreSQL 17-alpine
- Docker Compose with services: `db`, `api`, `web`; named volume `todo_pg_data` mounted at `/var/lib/postgresql/data`
- Nginx reverse proxy in production: `/api/*` → api:3000; static assets for web
- Vite dev proxy: `/api` → `localhost:3000`
- Prisma `Todo` model: id (UUID), description (VarChar 500), completed (bool), createdAt, userId (nullable)
- Run `prisma migrate deploy` on API container start
- Fastify plugin pattern for routes in `packages/api/src/routes/`
- JSON Schema validation in `packages/api/src/schemas/`
- All fetch calls through `packages/web/src/api/todos.ts` — no direct fetch in components
- All todo state in `useTodos` hook — optimistic CRUD with rollback
- camelCase JSON throughout; no response wrapper (`{ data: ... }`)
- DELETE returns 204 empty body; create returns 201
- Tailwind CSS v4 via `@tailwindcss/vite` for styling
- **Project Setup (Epic 1):** AI-assisted monorepo scaffold — frontend (`packages/web`), backend (`packages/api`), tests (`e2e/` or root `tests/`)
- **Test infrastructure (Epic 1, not deferred):** Vitest for unit tests (web + api); Playwright for E2E; `test` scripts in `package.json` for each package
- Co-located `*.test.ts` / `*.test.tsx` next to source; API integration tests in `packages/api/src/routes/*.test.ts`
- **Backend QA:** Write integration tests per endpoint as built; validate API contracts with Postman MCP
- **Frontend QA:** Write component tests per component as built; use Chrome DevTools MCP for debug/inspect during development
- **E2E QA:** Playwright tests for all story journeys; use Playwright MCP to automate browser interactions
- E2E coverage minimum: create todo, complete todo, delete todo, empty state, error handling, show/hide completed
- Multi-stage Dockerfiles for api (node:22-alpine) and web (nginx:alpine)
- `.env.example` at root and per-package; never commit `.env`
- Document: `docker compose down` preserves data; `docker compose down -v` destroys it

### UX Design Requirements

**Canonical UX spec:** `ux-designs/ux-sandbox-2026-06-08/` — `DESIGN.md` (visual identity) + `EXPERIENCE.md` (behavior, states, flows). Status: **final** (2026-06-08). Spines win on conflict with PRD addendum UX summary.

| ID | Requirement | UX spec reference |
|----|-------------|-------------------|
| UX-DR1 | Single-screen hierarchy — **no page title in v1**; add input primary (top); active list; global error banner when applicable | EXPERIENCE § IA; DESIGN § Layout |
| UX-DR2 | Default list shows **active todos only**; completing removes from active list without reload (Epic 3) | EXPERIENCE § State Patterns |
| UX-DR3 | "Show completed (n)" / "Hide completed" text link; client-side toggle only (Epic 3) | EXPERIENCE § Component Patterns |
| UX-DR4 | Reveal view: strikethrough + muted + checkbox; uncomplete + delete (Epic 3) | DESIGN § Todo row (completed) |
| UX-DR5 | Empty copy: **"No tasks yet. Add one above."**; all-cleared: **"All clear."** + reveal link | EXPERIENCE § Voice and Tone |
| UX-DR6 | Error copy: **"Could not reach the server. Check your connection and try again."** + Retry | DESIGN § Error banner |
| UX-DR7 | Mobile-first; 320px–1920px; centered **480px** max column | DESIGN § Layout & Spacing |
| UX-DR8 | Add input placeholder **"Add a task…"**; **Enter-only** submit (no Add button v1) | DESIGN § Add input; EXPERIENCE SD-3 |
| UX-DR9 | Near-monochrome palette; system fonts; no shadows; light mode only v1 | DESIGN.md frontmatter |

### FR Coverage Map

FR1: Epic 2 — Display active todos on load
FR2: Epic 2 — Loading indicator while fetching
FR3: Epic 2 — Empty state for zero active todos
FR4: Epic 2 — Add todo with description
FR5: Epic 2 — Reject whitespace-only input
FR6: Epic 2 — 500-character description limit
FR7: Epic 3 — Toggle complete/incomplete
FR8: Epic 3 — Hide completed from default list
FR9: Epic 3 — Uncomplete returns to active list
FR10: Epic 3 — Completed item styling in reveal view
FR11: Epic 3 — Hard delete todo
FR12: Epic 2 — Server persistence across refresh
FR13: Epic 3 — Show/hide completed toggle
FR14: Epic 3 — Completed count on toggle
FR15: Epic 3 — Empty state when all todos completed
FR16: Epic 4 — Global error message with retry
FR17: Epic 2 — Inline form validation errors
FR18: Epic 4 — No blank crash screens
FR19: Epic 2 — GET /api/todos
FR20: Epic 2 — POST /api/todos
FR21: Epic 3 — PATCH /api/todos/:id
FR22: Epic 3 — DELETE /api/todos/:id
FR23: Epic 1 — GET /api/health
FR24: Epic 2 — Consistent JSON error responses
FR25: Epic 4 — Responsive 320px–1920px layout
FR26: Epic 4 — Keyboard-operable controls
FR27: Epic 1 — Monorepo project structure
FR28: Epic 1 — Vitest configuration
FR29: Epic 1 — Playwright configuration
FR30: Epic 2 & 3 — API integration tests per endpoint
FR31: Epic 2, 3 & 4 — Component tests per UI component
FR32: Epic 4 — E2E user journey coverage

## Epic List

### Epic 1: Run the Todo App
Users and developers can start the full application with `docker compose up` and a working health check; test infrastructure (Vitest + Playwright) is ready from day one.
**FRs covered:** FR23, FR27, FR28, FR29
**NFRs covered:** NFR3, NFR5, NFR11

### Epic 2: Capture and Persist Tasks
Users can add tasks and see their active list immediately; data survives browser refresh.
**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6, FR12, FR17, FR19, FR20, FR24
**NFRs covered:** NFR4, NFR6, NFR7, NFR13

### Epic 3: Manage Task Lifecycle
Users can complete tasks (hidden from active list), reveal completed items when needed, and permanently delete tasks.
**FRs covered:** FR7, FR8, FR9, FR10, FR11, FR13, FR14, FR15, FR21, FR22
**NFRs covered:** NFR1
**UX-DRs covered:** UX-DR2, UX-DR3, UX-DR4

### Epic 4: Polished & Proven Experience
Users get a responsive, accessible app with clear error recovery; all core journeys are proven by automated tests.
**FRs covered:** FR16, FR18, FR25, FR26, FR32
**NFRs covered:** NFR2, NFR8, NFR12, NFR14, NFR15
**UX-DRs covered:** UX-DR1, UX-DR5, UX-DR6, UX-DR7

## Epic 1: Run the Todo App

Users and developers can start the full application with `docker compose up` and a working health check; test infrastructure (Vitest + Playwright) is ready from day one.

### Story 1.1: Scaffold Monorepo Packages

As a **developer**,
I want the monorepo initialized with web and API packages per architecture spec,
So that I have a consistent foundation for frontend and backend development.

**Acceptance Criteria:**

**Given** an empty `todo-app` directory
**When** I run the architecture scaffold commands (Vite react-ts + Fastify TS)
**Then** `packages/web` and `packages/api` exist with TypeScript strict mode and ESM configured
**And** folder structure matches `architecture.md` (routes/, plugins/, components/, hooks/, api/)
**And** root `README.md` documents local dev commands

### Story 1.2: Database Schema and Docker DB Service

As a **developer**,
I want the Todo database schema and PostgreSQL container configured,
So that todos can be persisted durably across restarts.

**Acceptance Criteria:**

**Given** the API package exists
**When** Prisma is initialized with PostgreSQL provider
**Then** `schema.prisma` defines `Todo` with id (UUID), description (VarChar 500), completed (default false), createdAt, userId (nullable)
**And** initial migration is created and applies cleanly
**And** `docker-compose.yml` includes `db` service using `postgres:17-alpine` with volume `todo_pg_data` at `/var/lib/postgresql/data`
**And** `.env.example` documents `DATABASE_URL`

### Story 1.3: Health Check API Endpoint

As a **developer**,
I want a health endpoint on the API,
So that I can verify the backend is running and Compose health checks can pass.

**Acceptance Criteria:**

**Given** the Fastify app is running
**When** I send `GET /api/health`
**Then** I receive HTTP 200 with JSON `{ "status": "ok" }`
**And** route lives in `packages/api/src/routes/health.ts` as a Fastify plugin
**And** integration test in `health.test.ts` passes via `npm test` in api package
**And** API contract validated with Postman MCP (NFR13)

### Story 1.4: Docker Compose Full Stack

As a **user**,
I want to run the entire application with one command,
So that I can use the todo app without manual service orchestration.

**Acceptance Criteria:**

**Given** Docker is installed
**When** I run `docker compose up` from project root
**Then** `db`, `api`, and `web` services start successfully with health-check dependencies
**And** API runs `prisma migrate deploy` on container start
**And** web serves via nginx with `/api` proxied to api:3000
**And** README documents `docker compose up`, `docker compose down`, and `docker compose down -v` data implications
**And** todos persist after `docker compose down` and restart (NFR4, NFR5)

### Story 1.5: Test Infrastructure Setup

As a **developer**,
I want Vitest and Playwright configured from project start,
So that I can write tests alongside feature implementation.

**Acceptance Criteria:**

**Given** web and api packages exist
**When** I run `npm test` in `packages/web` and `packages/api`
**Then** Vitest runs successfully (at least one passing placeholder test per package)
**And** Playwright is configured in `e2e/` (or root) with `npm run test:e2e` command
**And** `package.json` in each package includes documented test scripts
**And** test folder structure supports co-located `*.test.ts` / `*.test.tsx` files (FR28, FR29, NFR11)

## Epic 2: Capture and Persist Tasks

Users can add tasks and see their active list immediately; data survives browser refresh.

**UX reference:** `ux-designs/ux-sandbox-2026-06-08/` — Stories 2.4–2.5 implement Default List View + add input per `EXPERIENCE.md` and `DESIGN.md`.

### Story 2.1: List Todos API

As a **user**,
I want the API to return all my todos,
So that the frontend can display my task list.

**Acceptance Criteria:**

**Given** todos exist in the database
**When** I send `GET /api/todos`
**Then** I receive HTTP 200 with a JSON array of todos sorted by `createdAt` descending
**And** each todo has camelCase fields: `id`, `description`, `completed`, `createdAt` (ISO 8601)
**And** `userId` is omitted from v1 responses
**And** integration test covers empty array and populated array cases (FR19, FR30)
**And** API contract validated with Postman MCP

### Story 2.2: Create Todo API

As a **user**,
I want to create a todo via the API,
So that new tasks are saved persistently.

**Acceptance Criteria:**

**Given** the API is running with database connected
**When** I send `POST /api/todos` with `{ "description": "Buy milk" }`
**Then** I receive HTTP 201 with the created todo including server-generated `id` and `createdAt`
**And** whitespace-only or empty description returns HTTP 400 with `{ "error": "..." }`
**And** description over 500 characters returns HTTP 400 (FR6, FR20, FR24, NFR6)
**And** integration tests cover success, empty, and over-length cases (FR30)

### Story 2.3: Todo API Client and useTodos Hook

As a **developer**,
I want a centralized API client and state hook,
So that components share consistent data fetching and state management.

**Acceptance Criteria:**

**Given** the web app is running with Vite proxy to API
**When** `useTodos` hook mounts
**Then** it fetches todos via `packages/web/src/api/todos.ts` (no direct fetch in components)
**And** hook exposes `todos`, `isLoading`, `error`, and `refetch()`
**And** `isLoading` is true only during initial fetch (FR2)
**And** unit tests cover hook initial load success and error paths

### Story 2.4: Todo List with Loading and Empty States

As a **user**,
I want to see my active todos when I open the app,
So that I immediately know what needs doing.

**Acceptance Criteria:**

**Given** the app is open
**When** todos are loading
**Then** a loading indicator is displayed (FR2)
**When** load completes with zero active todos
**Then** empty state shows **"No tasks yet. Add one above."** (FR3, UX-DR5)
**When** load completes with active todos
**Then** only incomplete todos are shown, sorted newest first (FR1)
**And** `TodoList.tsx` component tests cover loading, empty, and populated states (FR31)

### Story 2.5: Add Todo Form

As a **user**,
I want to add a task quickly with my keyboard,
So that I can capture work without friction.

**Acceptance Criteria:**

**Given** the add input is visible at top of page (UX-DR1, UX-DR8)
**When** I type a description and press Enter
**Then** the new todo appears in the active list without page reload (FR4, FR12)
**When** I submit whitespace-only input
**Then** inline validation message appears without API call (FR5, FR17)
**When** I submit over 500 characters
**Then** inline validation prevents submit (FR6)
**And** `AddTodoForm.tsx` component tests cover submit, Enter key, and validation (FR31)
**And** Chrome DevTools MCP used to verify form behavior during development (NFR14)

## Epic 3: Manage Task Lifecycle

Users can complete tasks (hidden from active list), reveal completed items when needed, and permanently delete tasks.

### Story 3.1: Update Todo API

As a **user**,
I want to mark todos complete or incomplete via the API,
So that my progress is saved.

**Acceptance Criteria:**

**Given** a todo exists with `completed: false`
**When** I send `PATCH /api/todos/:id` with `{ "completed": true }`
**Then** I receive HTTP 200 with updated todo
**And** toggling back to `{ "completed": false }` works (FR7, FR21)
**When** id does not exist
**Then** HTTP 404 with `{ "error": "Todo not found" }` (FR24)
**And** integration tests cover toggle, not-found, and invalid body (FR30)

### Story 3.2: Delete Todo API

As a **user**,
I want to permanently delete a todo via the API,
So that removed tasks do not return.

**Acceptance Criteria:**

**Given** a todo exists
**When** I send `DELETE /api/todos/:id`
**Then** I receive HTTP 204 with empty body (FR11, FR22)
**And** subsequent `GET /api/todos` does not include the deleted todo
**When** id does not exist
**Then** HTTP 404 with `{ "error": "Todo not found" }`
**And** integration test covers success and not-found (FR30)

### Story 3.3: Complete Todo with Optimistic UI

As a **user**,
I want to mark a task done and see it leave my active list instantly,
So that my list stays focused on what's left.

**Acceptance Criteria:**

**Given** an active todo is displayed
**When** I click the complete checkbox
**Then** the item disappears from the default list immediately without page reload (FR8, UX-DR2, NFR1)
**And** API PATCH is called in background
**When** API fails
**Then** item reappears in active list and error is surfaced (rollback)
**And** after browser refresh, item remains completed and hidden from default view (FR12)
**And** `TodoItem.tsx` component tests cover toggle and rollback (FR31)

### Story 3.4: Show and Hide Completed Todos

As a **user**,
I want completed tasks hidden by default with an option to reveal them,
So that my active list stays clean.

**Acceptance Criteria:**

**Given** completed todos exist
**When** the app loads
**Then** completed todos are not visible in the default list (FR13, UX-DR3)
**When** I click "Show completed (N)"
**Then** completed todos appear with strikethrough or muted styling and checked checkbox (FR10, FR14, UX-DR4)
**When** I click "Hide completed"
**Then** completed todos are hidden again
**When** all todos are completed
**Then** empty state offers path to reveal completed items (FR15)
**And** toggle state is client-side only (not persisted to server)
**And** `TodoList.tsx` tests cover show/hide and count display (FR31)

### Story 3.5: Uncomplete and Delete from Reveal View

As a **user**,
I want to undo completion or delete tasks from the completed view,
So that I can correct mistakes or clean up finished work.

**Acceptance Criteria:**

**Given** completed todos are revealed
**When** I uncheck a completed todo
**Then** it returns to the active list (FR9)
**When** I delete a completed todo
**Then** it is permanently removed and does not return on refresh (FR11)
**And** optimistic UI with rollback applies to delete in reveal view (NFR1)
**And** `TodoItem.tsx` tests cover uncomplete and delete actions (FR31)

## Epic 4: Polished & Proven Experience

Users get a responsive, accessible app with clear error recovery; all core journeys are proven by automated tests.

### Story 4.1: Error Recovery and Resilience

As a **user**,
I want clear feedback when something goes wrong,
So that I know how to recover without the app breaking.

**Acceptance Criteria:**

**Given** the API is unreachable
**When** the app attempts to load or mutate todos
**Then** a non-blocking `ErrorBanner` displays message equivalent to "Could not reach the server. Check your connection and try again." (FR16, UX-DR6)
**And** a "Try again" button calls `refetch()` from `useTodos`
**And** no unhandled exception causes a blank screen (FR18)
**And** `ErrorBanner.tsx` component tests cover display and retry (FR31)

### Story 4.2: Responsive Layout and Visual Polish

As a **user**,
I want the app to work well on phone and desktop,
So that I can manage tasks anywhere.

**Acceptance Criteria:**

**Given** Tailwind CSS v4 is configured
**When** I view the app at 320px, 768px, and 1920px widths
**Then** layout remains usable with add form accessible and list readable (FR25, UX-DR7)
**And** page follows layout hierarchy: add input, list, error banner — no page title in v1 (UX-DR1)
**And** completed styling in reveal view uses strikethrough or reduced opacity (UX-DR4)

### Story 4.3: Keyboard Accessibility

As a **user**,
I want to operate the app with keyboard only,
So that I can work efficiently without a mouse.

**Acceptance Criteria:**

**Given** the app is loaded
**When** I Tab through the interface
**Then** add input, submit button, todo checkboxes, delete buttons, and show-completed toggle are focusable (FR26)
**And** all interactive controls have accessible labels
**And** Enter key submits new todo from add form

### Story 4.4: End-to-End Journey Validation

As a **developer**,
I want automated E2E tests covering all core user journeys,
So that we can prove the app works end-to-end before release.

**Acceptance Criteria:**

**Given** Playwright is configured and app runs via docker compose or test server
**When** E2E suite runs via `npm run test:e2e`
**Then** tests pass for: create todo, complete todo (leaves active list), show/hide completed, delete todo, empty state, and API error recovery (FR32)
**And** tests use Playwright MCP patterns for browser automation where applicable (NFR15)
**And** E2E tests are independent and runnable in CI-local mode (NFR12)
