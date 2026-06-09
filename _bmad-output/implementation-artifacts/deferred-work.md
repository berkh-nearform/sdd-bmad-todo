# Deferred Work

Items deferred during code review — not blocking current story completion.

## Deferred from: code review of 1-1-scaffold-monorepo-packages (2026-06-08)

- **Graceful shutdown (SIGTERM/SIGINT)** — `packages/api/src/server.ts` has no signal handlers; acceptable for scaffold, needed before Docker/production (Story 1.4+).

- **Vite 8.x / TypeScript 6.x on web vs architecture 6.x/5.x targets** — Latest `create vite@latest` scaffold versions; architecture says "pin or verify during install."

- **Root workspace tooling (npm workspaces)** — Root `package.json` exists for `test:e2e` only; no npm workspaces yet; consider if monorepo coordination becomes painful.

- ~~**Fix broken `npm test` after ESM conversion**~~ — **Resolved in Story 1.5** (Vitest migration, co-located tests).

## Deferred from: code review of 1-2-database-schema-and-docker-db-service (2026-06-08)

- ~~**API autoload tests fail once Prisma plugin is exercised**~~ — **Resolved in Story 1.5** (removed full-app `test/helper.ts`; co-located isolated route tests only).
- **`POSTGRES_*` and `DATABASE_URL` can drift between env files** — Inherent to two-env approach (Docker Compose vs Prisma); add a note in README when convenient.
- **Empty/whitespace description accepted at persistence layer** — No min-length constraint in schema; Epic 2 validation layer owns this.
- **501+ char description errors from DB not API** — No app-level length guard yet; Epic 2 schemas/routes fix this.
- **No migration-readiness check on API startup** — Story 1.4 Docker entrypoint (`prisma migrate deploy`) handles this.
- **Port 5432 bound to all interfaces / local port conflict unhandled** — Acceptable for local dev; users can override with `POSTGRES_PORT` in env.
- **`DATABASE_URL` with special chars in password undocumented** — Documentation improvement; add URL-encoding note to `.env.example`.
- **`db:migrate` (prisma migrate dev) requires interactive terminal + shadow DB** — Expected behavior for a dev-only command.
- **Connection pool not configured** — Not needed for v1 single-developer setup.
- **Alpine volume permissions on rootless Docker** — Platform-specific edge case; not actionable in compose.
- **`node --watch` leaks Prisma connections on abrupt kill** — Dev environment only; acceptable.

## Deferred from: code review of 1-5-test-infrastructure-setup (2026-06-08)

- **Placeholder smoke uses title-only assertion** — Epic 4 Story 4.4 owns full user-journey E2E coverage.
- **Root `test:e2e` requires separate `e2e/` npm install** — Documented in README; minimal root `package.json` by design (Story 1.1 defer).
- **Production Docker image copies full dev `node_modules` including vitest** — Inherited from Story 1.4 Dockerfile pattern; optimize in dedicated image-hardening pass.

## Deferred from: code review of 1-3-health-check-api-endpoint (2026-06-08)

- **Isolated unit test does not exercise autoload wiring** — Spec forbids full-app test helper; Compose healthcheck covers production path.
- **Docker healthcheck validates HTTP only, not JSON body** — Story 1.4 scope; probe uses `wget` status check only.
- **Path variants (trailing slash, wrong method, case) return 404** — Standard Fastify defaults; probes use exact `GET /api/health`.
- **Stale `dist/` may retain removed scaffold routes** — Plain `tsc` does not prune orphans; Docker rebuilds from clean `COPY src`.
- **Health endpoint is HTTP liveness only, no DB readiness** — Intentional Story 1.3 scope; see also 1-4 deferred work.

## Deferred from: code review of 1-4-docker-compose-full-stack (2026-06-08)

- **Health endpoint does not verify DB connectivity** — Story 1.3 scope: HTTP-only health check; Compose `db` service has separate `pg_isready` healthcheck.
- **`pino-pretty` logger enabled in production image** — Explicitly out of Story 1.4 scope per Dev Notes; address in a future logging/polish story.
- **Runtime image copies full dev `node_modules`** — Required to preserve generated Prisma client per story Dev Notes; optimize in a dedicated image-hardening pass.
- **Todo persistence AC not end-to-end testable until Epic 2** — `todo_pg_data` volume is wired; CRUD routes and UI not built yet.

## Deferred from: code review of 2-1-list-todos-api (2026-06-09)

- **Tests use mocked Prisma, not live DB** — Project convention from Stories 1.3/1.5; isolated route tests with mocked prisma.
- **Unbounded `findMany` with no pagination** — architecture.md v1 returns all todos; pagination deferred until ~200 items.
- **No explicit error handler on `findMany` failure** — Fastify default 500; consistent with other routes in project.
- **POST/PATCH handlers in same file as GET** — Stories 2-2 and 3-1 scope delivered together; separate story files track acceptance.
- **No auth or userId filtering on list** — v1 single-user app; userId always null per schema.

## Deferred from: code review of 2-2-create-todo-api (2026-06-09)

- **Schema vs handler validation split** — handler enforces semantics after trim; consistent with PATCH pattern.
- **Fastify schema validation errors vs sendError shape differ** — missing body uses Fastify default; business validation uses `{ error }`; project-wide pattern.
- **No try/catch on prisma.todo.create** — DB failures surface as 500; consistent with other routes.

## Deferred from: code review of 2-3-todo-api-client-and-use-todos-hook (2026-06-09)

- **Hook exposes addTodo and completeTodo beyond Story 2.3 minimal surface** — Stories 2.5/3.x scope delivered together with 2.4 wiring.
- **No standalone unit tests for api/todos.ts** — hook tests mock API module; parseJsonResponse paths covered indirectly.

## Deferred from: code review of 2-4-todo-list-with-loading-and-empty-states (2026-06-09)

- **onComplete checkbox wired in TodoList** — Story 3.x optimistic complete scope; present for early wiring.

## Deferred from: code review of 2-5-add-todo-form (2026-06-09)

- **App uses addTodo instead of refetch after POST** — optimistic prepend satisfies FR4; story task wording outdated.

## Deferred from: code review of 3-1-update-todo-api (2026-06-09)

- **New toggle-to-false test is a copy-paste clone** — two values flipped from toggle-to-true; no new scenario exercised; pre-existing test pattern.
- **No type-coercion test for non-boolean `completed` values** — pre-existing handler gap; `completed: "true"`, `null`, `1` are untested.
- **No test for malformed UUID `:id` param** — pre-existing; `PATCH /api/todos/not-a-uuid` behavior undefined in tests.
- **No test for extra/unknown PATCH body fields** — mass-assignment concern; pre-existing handler behavior.
- **No idempotency test** — PATCH same `completed` state (e.g., already true → true); out of story scope.
- **Hardcoded not-found UUID `00000000-0000-4000-8000-000000000099`** — could exist in persistent/shared DB; acceptable for local contract tests.
- **`prisma as never` type escape + identical `describe` boilerplate** — pre-existing pattern across all route test files.

## Deferred from: code review of 3-2-delete-todo-api (2026-06-09)

- **TOCTOU race between findUnique and delete** — pre-existing PATCH pattern; acceptable for v1 single-user app.
- **No try/catch around Prisma calls on DELETE** — pre-existing across all routes; Epic 4 error recovery scope.
- **No auth/ownership check before delete** — v1 has no auth (nullable userId unused).
- **Malformed UUID param untested on DELETE** — pre-existing from Story 3.1.
- **Hardcoded not-found UUID may exist in persistent DB** — acceptable for local contract tests (Story 3.1).
- **No test for prisma.todo.delete rejection** — pre-existing error-handling gap across routes.
- **Postman prerequest uses callback sendRequest** — pre-existing pattern; Newman 32/32 pass.
- **Second DELETE on same id returns 404 not 204** — out of scope; matches PATCH not-found semantics.

## Deferred from: code review of 3-3-complete-todo-with-optimistic-ui (2026-06-09)

- **ErrorBanner Retry refetches list instead of retrying failed mutation** — Epic 4 error recovery scope; user must re-check checkbox after failure.
- **refetch does not reconcile pendingCompleteIds/fadingCompleteIds** — Edge case when refetch runs during in-flight complete; out of story scope.
- **No validation when updateTodo returns completed:false** — Defensive server-trust assumption; server bug would cause incorrect fade flow.

## Deferred from: code review of 3-4-show-and-hide-completed-todos (2026-06-09)

- **showCompleted stays true if completed count drops to zero** — Edge case; toggle hidden when count is 0 anyway.
- **"All clear." skipped when reveal expanded with all todos done** — Expanded view shows completed list; intentional alternate layout.
- **Toggle count excludes fading completions** — Brief desync during 150ms fade animation.
- **Completing last active while expanded skips All clear moment** — UX edge case when reveal already open.
- **Completed styling applies during fade in active section** — Brief strikethrough on fading row before section move.
- **Refetch error hides cached list and toggle** — Pre-existing load-error pattern from Story 2.4.

## Deferred from: code review of 4-1-error-recovery-and-resilience (2026-06-09)

- **ErrorBoundary unit tests** — single-branch class component below 70% meaningful coverage threshold; behavior is implicitly exercised at integration level.
- **Retry-also-fails path untested** — incremental edge case; existing `shows error banner when API is unreachable` test covers the failure display path.
- **Try again button no in-flight guard** — rapid clicks on the retry button fire concurrent `refetch()` calls with no debounce or disabled state; pre-existing useTodos architecture concern.
- **`window.location.reload()` untestable in jsdom** — ErrorBoundary reload button cannot be meaningfully unit-tested in the current jsdom test environment; acceptable limitation.
- **ErrorBoundary fallback has no outer catch** — if the fallback render itself throws, no secondary boundary catches it; very low risk for this app's fallback UI.
- **Layout/color-token duplication in ErrorBoundary fallback** — fallback duplicates the App shell `min-h-screen bg-[#FAFAFA]` wrapper and hardcoded error colors; pre-existing pattern.

## Deferred from: code review of 4-4-end-to-end-journey-validation (2026-06-09)

- **beforeEach cleanup lacks response status validation** — `request.get('/api/todos')` does not check `res.ok()` before parsing JSON; non-2xx or malformed body would crash setup. Low risk when E2E stack is healthy per API contract.

## Deferred from: code review of 4-2-responsive-layout-and-visual-polish and 4-3-keyboard-accessibility (2026-06-09)

- **Hardcoded hex color tokens** — `#A3A3A3`, `#E5E5E5`, `#171717` etc. are inline strings across component and test files; no shared design-token module. Pre-existing pattern; consolidation deferred to future.
- **`isBeforeInDocument` test helper not shared** — defined at module level in `App.test.tsx` only; would need to be duplicated if other test files need DOM-order assertions. No current defect.
- **`isBeforeInDocument` with disconnected nodes** — `compareDocumentPosition` result for detached nodes is implementation-specific; no guard added. Test helper runs in controlled jsdom; nodes always attached.
- **`truncateForAria` no null/undefined guard** — `todo.description` typed as non-nullable `string`; TypeScript and API validation prevent null at runtime. Defensive guard not added.

## Deferred from: code review of 3-5-uncomplete-and-delete-from-reveal-view (2026-06-09)

- **`uncompleteTodo` waits for API before state update** — Pending opacity provides feedback; AC does not require optimistic uncomplete.
- **`deleteTodo` rollback may mis-order if concurrent mutations during slow DELETE** — v1 single-user; unlikely race.
- **Narrow ref/state window allows delete during in-flight uncomplete** — UI disables both via `isPending` in normal use.
- **No `useTodos` unit tests for `uncompleteTodo`/`deleteTodo`** — App integration + TodoItem tests satisfy FR31.
- **`showCompleted` stays true when last completed todo deleted** — Same edge case as Story 3.4.
- **`localeCompare` sort for ISO dates in delete rollback** — Pre-existing App.tsx pattern.
