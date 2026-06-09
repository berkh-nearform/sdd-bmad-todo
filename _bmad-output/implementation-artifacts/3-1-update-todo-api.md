---
baseline_commit: NO_VCS
---

# Story 3.1: Update Todo API

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **user**,
I want to mark todos complete or incomplete via the API,
So that my progress is saved.

## Acceptance Criteria

1. **Given** a todo exists with `completed: false` **When** `PATCH /api/todos/:id` with `{ "completed": true }` **Then** HTTP 200 with updated todo (FR7, FR21)
2. **Given** a completed todo **When** `PATCH /api/todos/:id` with `{ "completed": false }` **Then** HTTP 200 with updated todo (toggle back works)
3. **Given** unknown id **When** PATCH **Then** HTTP 404 `{ "error": "Todo not found" }` (FR24)
4. **Given** invalid body (empty `{}`) **When** PATCH **Then** HTTP 400 (FR30)
5. **And** integration tests cover toggle complete, toggle incomplete, not-found, invalid body (FR30)
6. **And** Postman contract validation for PATCH added to collection (NFR13 pattern from Stories 1.3/2.1/2.2)

## Tasks / Subtasks

- [x] Verify existing `PATCH /api/todos/:id` in `packages/api/src/routes/todos.ts` meets AC (AC: #1–#4)
  - [x] Do NOT rewrite if behavior matches — extend tests and Postman only
  - [x] Handler uses `findUnique` → 404, then `update` with partial `{ completed, description }`
  - [x] Response via `serializeTodo` — camelCase, no `userId`
- [x] Extend `packages/api/src/routes/todos.test.ts` PATCH tests (AC: #5)
  - [x] Add: toggle `completed: false` on previously completed todo (AC #2) — **missing today**
  - [x] Existing: toggle to true, 404, empty body — keep passing
  - [x] Mock Prisma pattern: `createMockPrisma()`, isolated Fastify, `app.decorate('prisma', ...)`
- [x] Add Postman requests to `packages/api/postman/sandbox-api.postman_collection.json` (AC: #6)
  - [x] PATCH complete success (201→200 flow: POST todo then PATCH `{ completed: true }`)
  - [x] PATCH uncomplete `{ completed: false }`
  - [x] PATCH unknown id → 404
  - [x] Run `npm run test:contract` in `packages/api` — all assertions pass
- [x] Run `npm test` in `packages/api` — all tests pass

### Review Findings

- [x] [Review][Decision] No Postman PATCH 400 contract test — resolved 2026-06-09: decided to add; "PATCH :id — invalid body" item added; Newman 27/27 assertions pass.
- [x] [Review][Patch] Assert `findUnique` called with expected args in new toggle-to-false test — resolved 2026-06-09: `expect(prisma.todo.findUnique).toHaveBeenCalledWith({ where: { id: todoId } })` added [`packages/api/src/routes/todos.test.ts`]
- [x] [Review][Patch] PATCH 400 test does not assert response body error shape — resolved 2026-06-09: `expect(JSON.parse(res.payload)).toEqual({ error: 'Bad Request' })` added (Fastify schema error serialized through errorResponseSchema) [`packages/api/src/routes/todos.test.ts`]
- [x] [Review][Patch] Postman Item 2 prerequest inner PATCH-to-complete has no error guard — resolved 2026-06-09: `pm.expect(res2.code).to.eql(200, 'Setup PATCH to complete failed')` added [`packages/api/postman/sandbox-api.postman_collection.json`]
- [x] [Review][Patch] Postman Items 1 and 2 share `patchTodoId` collection variable — resolved 2026-06-09: renamed to `patchCompleteTodoId` / `patchUncompleteTodoId` [`packages/api/postman/sandbox-api.postman_collection.json`]
- [x] [Review][Patch] Content-Type assertion missing from Postman Items 2 (uncomplete) and 3 (not-found) — resolved 2026-06-09: Content-Type assertions added to both items [`packages/api/postman/sandbox-api.postman_collection.json`]
- [x] [Review][Patch] Postman Items 1 and 2 never verify `todo.id` matches the created resource — resolved 2026-06-09: `pm.expect(todo.id).to.eql(pm.collectionVariables.get(...))` added to both [`packages/api/postman/sandbox-api.postman_collection.json`]
- [x] [Review][Defer] New PATCH toggle-to-false test is a copy-paste clone of toggle-to-true with two values flipped [`packages/api/src/routes/todos.test.ts`] — deferred, pre-existing pattern
- [x] [Review][Defer] No type-coercion test for non-boolean `completed` values — pre-existing handler gap [`packages/api/src/routes/todos.ts`] — deferred, pre-existing
- [x] [Review][Defer] No test for malformed UUID `:id` path parameter — out of story scope [`packages/api/src/routes/todos.ts`] — deferred, pre-existing
- [x] [Review][Defer] No test for extra/unknown PATCH body fields (mass-assignment concern) — pre-existing handler behavior — deferred, pre-existing
- [x] [Review][Defer] No idempotency test (PATCH same `completed` state) — out of story scope — deferred, out-of-scope
- [x] [Review][Defer] Hardcoded not-found UUID `00000000-0000-4000-8000-000000000099` could exist in persistent DB — environment-specific [`packages/api/postman/sandbox-api.postman_collection.json`] — deferred, acceptable for local contract tests
- [x] [Review][Defer] `prisma as never` type escape and identical setup boilerplate in three `describe` blocks — pre-existing pattern [`packages/api/src/routes/todos.test.ts`] — deferred, pre-existing

## Dev Notes

### ⚠️ Pre-implementation alert — read before coding

**`PATCH /api/todos/:id` already exists** in `packages/api/src/routes/todos.ts` (lines 68–116), delivered alongside Stories 2.1/2.2. Current tests in `todos.test.ts` cover:

| Case | Status |
|------|--------|
| Toggle `completed: true` | ✅ tested |
| 404 not found | ✅ tested |
| Empty body `{}` → 400 | ✅ tested |
| Toggle `completed: false` | ❌ **not tested** |
| Postman PATCH contract | ❌ **missing** |

**This story is primarily verification + gap-fill**, not greenfield implementation. Do not duplicate the route or move files.

### Current PATCH handler (preserve)

```typescript
fastify.patch<{ Params: { id: string }; Body: UpdateTodoBody }>(
  '/api/todos/:id',
  {
    schema: {
      params: { type: 'object', properties: { id: { type: 'string', format: 'uuid' } }, required: ['id'] },
      body: updateTodoBodySchema,
      response: { 200: todoResponseSchema, 400: errorResponseSchema, 404: errorResponseSchema },
    },
  },
  async (request, reply) => {
    // validates description if present; findUnique → 404; update partial fields; serializeTodo
  }
)
```

`updateTodoBodySchema` (`packages/api/src/schemas/todo.ts`): `{ completed?: boolean, description?: string }` with `minProperties: 1`.

### Test pattern (match Epic 2 stories)

```typescript
const todoId = '550e8400-e29b-41d4-a716-446655440001'
prisma.todo.findUnique.mockResolvedValue({ id: todoId, completed: true, ... })
prisma.todo.update.mockResolvedValue({ id: todoId, completed: false, ... })
const res = await app.inject({ method: 'PATCH', url: `/api/todos/${todoId}`, payload: { completed: false } })
expect(res.statusCode).toBe(200)
expect(JSON.parse(res.payload).completed).toBe(false)
```

Use valid UUID in tests — Fastify schema validates param format.

### Postman pattern (follow Stories 2.1/2.2)

Add under `Todos` folder in `sandbox-api.postman_collection.json`. Use `{{baseUrl}}` from `local.postman_environment.json`. For success flow, POST a todo first in prerequest or use a known id from prior request.

Validate:
- 200 response shape (camelCase keys, no userId)
- 404 error shape `{ error: "Todo not found" }`

### Scope boundaries — do NOT implement in this story

| Deferred to | Item |
|-------------|------|
| Story 3.2 | DELETE /api/todos/:id |
| Story 3.3 | Web optimistic complete UI (already wired in useTodos — do not change) |
| Story 3.4 | Show/hide completed toggle |
| Epic 4 | Global error recovery polish |

Do not add description-update tests unless needed for AC — epic AC focuses on `completed` toggle.

### Architecture compliance

| Rule | Requirement |
|------|-------------|
| Route | `PATCH /api/todos/:id` in `packages/api/src/routes/todos.ts` |
| Response | 200 + `serializeTodo` shape |
| Errors | `{ error: string }` via `sendError` |
| Tests | Co-located Vitest in `src/routes/todos.test.ts`, mocked Prisma |
| Contract | Newman via `npm run test:contract` |

### Previous story intelligence (Epic 2)

- Code review pattern: add Postman coverage for every new/changed endpoint (NFR13)
- Mock Prisma isolated tests are project standard — no live DB in route tests
- Variable shadowing in GET was fixed (`rows` not `todos`) — keep naming clear in any edits
- `packages/web` already calls `updateTodo` from `useTodos.completeTodo` — API must remain stable

### References

- [Source: `_bmad-output/planning-artifacts/epics.md#Story 3.1`]
- [Source: `_bmad-output/planning-artifacts/architecture.md#API Endpoints`]
- [Source: `packages/api/src/routes/todos.ts` — existing PATCH handler]
- [Source: `packages/api/src/routes/todos.test.ts` — existing PATCH tests]
- [Source: `_bmad-output/implementation-artifacts/2-2-create-todo-api.md` — Postman/NFR13 pattern]

## Dev Agent Record

### Agent Model Used

Composer

### Debug Log References

### Implementation Plan

- Verified existing PATCH handler in `todos.ts` satisfies AC #1–#4 without modification
- Added missing Vitest case for toggle `completed: false` (AC #2)
- Added three Postman PATCH contract requests with prerequest setup flows (AC #6)

### Completion Notes List

- PATCH handler pre-existed from Epic 2 — no route changes required
- Added `returns 200 with updated todo when toggling completed to false` test; renamed complete test for clarity
- Postman: PATCH complete (POST→PATCH flow), PATCH uncomplete (POST→PATCH complete→PATCH false), PATCH not-found
- `npm test`: 12/12 Vitest tests pass
- `npm run test:contract`: 22/22 Newman assertions pass

### File List

- `packages/api/src/routes/todos.test.ts` (updated — PATCH toggle-to-false test)
- `packages/api/postman/sandbox-api.postman_collection.json` (updated — 3 PATCH contract requests)

## Change Log

- 2026-06-09: Story 3.1 created — PATCH verification + test/Postman gap-fill (handler pre-exists from Epic 2)
- 2026-06-09: Story 3.1 implemented — toggle-false test + Postman PATCH contracts; Vitest 12/12, Newman 22/22 pass
- 2026-06-09: Code review complete — 7 patches applied (findUnique assertion, 400 body, Postman variable isolation, Content-Type, todo.id verification, 400 contract); Vitest 12/12, Newman 27/27 pass
