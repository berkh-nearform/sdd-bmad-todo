---
baseline_commit: NO_VCS
---

# Story 3.2: Delete Todo API

Status: done

## Story

As a **user**,
I want to permanently delete a todo via the API,
So that removed tasks do not return.

## Acceptance Criteria

1. **Given** a todo exists **When** `DELETE /api/todos/:id` **Then** HTTP 204 with empty body (FR11, FR22)
2. **Given** a deleted todo **When** `GET /api/todos` **Then** the deleted todo is not in the response
3. **Given** unknown id **When** DELETE **Then** HTTP 404 `{ "error": "Todo not found" }` (FR24)
4. **And** integration tests cover success (204) and not-found (404) (FR30)
5. **And** Postman contract validation for DELETE added to collection (NFR13)

## Tasks / Subtasks

- [x] Add `DELETE /api/todos/:id` handler to `packages/api/src/routes/todos.ts` (AC: #1–#3)
  - [x] Route: `fastify.delete<{ Params: { id: string } }>('/api/todos/:id', ...)` with UUID param schema
  - [x] Handler: `findUnique` → 404 if not found; `delete` then `reply.status(204).send()`
  - [x] Response schema: 204 (empty), 404 `errorResponseSchema`
  - [x] Add `delete` mock to `createMockPrisma()` in `todos.test.ts`
- [x] Add Vitest tests for DELETE in `packages/api/src/routes/todos.test.ts` (AC: #4)
  - [x] `returns 204 with empty body on success`
  - [x] `returns 404 when todo does not exist`
  - [x] Assert `prisma.todo.findUnique` called with `{ where: { id } }`
  - [x] Assert `prisma.todo.delete` called with `{ where: { id } }` on success path
  - [x] Assert `prisma.todo.delete` NOT called on not-found path
- [x] Add Postman DELETE requests to `packages/api/postman/sandbox-api.postman_collection.json` (AC: #5)
  - [x] `DELETE /api/todos/:id — success`: prerequest POST todo, DELETE it, assert 204 + empty body
  - [x] `DELETE /api/todos/:id — not found`: unknown UUID → 404 + `{ error: "Todo not found" }`
  - [x] Run `npm run test:contract` in `packages/api` — all assertions pass
- [x] Run `npm test` in `packages/api` — all tests pass

### Review Findings

- [x] [Review][Patch] Postman DELETE success missing GET verification for AC2 [`packages/api/postman/sandbox-api.postman_collection.json:469-480`] — resolved 2026-06-09: added async GET follow-up asserting `deleteTodoId` absent from list; Newman 33/33 pass
- [x] [Review][Defer] TOCTOU race between findUnique and delete [`packages/api/src/routes/todos.ts:136-142`] — deferred, pre-existing PATCH pattern
- [x] [Review][Defer] No try/catch around Prisma calls on DELETE [`packages/api/src/routes/todos.ts:136-142`] — deferred, pre-existing across all routes
- [x] [Review][Defer] No auth/ownership check before delete [`packages/api/src/routes/todos.ts:135-143`] — deferred, v1 has no auth (nullable userId unused)
- [x] [Review][Defer] Malformed UUID param untested on DELETE [`packages/api/src/routes/todos.test.ts`] — deferred, pre-existing from Story 3.1
- [x] [Review][Defer] Hardcoded not-found UUID may exist in persistent DB [`packages/api/postman/sandbox-api.postman_collection.json:491`] — deferred, acceptable for local contract tests (Story 3.1)
- [x] [Review][Defer] No test for prisma.todo.delete rejection [`packages/api/src/routes/todos.test.ts`] — deferred, pre-existing error-handling gap
- [x] [Review][Defer] Postman prerequest uses callback sendRequest (async ordering) [`packages/api/postman/sandbox-api.postman_collection.json:452-465`] — deferred, pre-existing pattern; Newman 32/32 pass
- [x] [Review][Defer] Second DELETE on same id returns 404 not 204 [`packages/api/src/routes/todos.ts:136-140`] — deferred, out of scope; matches PATCH not-found semantics

## Dev Notes

### Architecture compliance

| Rule | Requirement |
|------|-------------|
| Route | `DELETE /api/todos/:id` in `packages/api/src/routes/todos.ts` |
| Response | 204 empty body on success; 404 `{ error: "Todo not found" }` |
| Errors | `{ error: string }` via `sendError` |
| Tests | Co-located Vitest in `src/routes/todos.test.ts`, mocked Prisma |
| Contract | Newman via `npm run test:contract` |

### Handler shape (follow PATCH pattern)

```typescript
fastify.delete<{ Params: { id: string } }>(
  '/api/todos/:id',
  {
    schema: {
      params: { type: 'object', properties: { id: { type: 'string', format: 'uuid' } }, required: ['id'] },
      response: { 204: { type: 'null' }, 404: errorResponseSchema },
    },
  },
  async (request, reply) => {
    const existing = await fastify.prisma.todo.findUnique({ where: { id: request.params.id } })
    if (!existing) {
      return sendError(reply, 404, 'Todo not found')
    }
    await fastify.prisma.todo.delete({ where: { id: request.params.id } })
    return reply.status(204).send()
  }
)
```

### Test pattern (match existing describe blocks)

```typescript
describe('DELETE /api/todos/:id', () => {
  // same beforeEach/afterEach pattern as PATCH
  // createMockPrisma() must include todo.delete: vi.fn()
})
```

Use valid UUID `550e8400-e29b-41d4-a716-446655440002` to avoid collision with PATCH tests.

### Postman pattern (follow Story 3.1)

- Success: prerequest POSTs a todo, stores id in `deleteTodoId`, DELETE request uses that id
- Not-found: hardcoded UUID `00000000-0000-4000-8000-000000000099` (same as PATCH not-found)
- Assert: 204 + empty body for success; 404 + `{ error: "Todo not found" }` + Content-Type for not-found

### Scope boundaries — do NOT implement in this story

| Deferred to | Item |
|-------------|------|
| Story 3.3 | Web optimistic complete UI |
| Story 3.5 | Delete from reveal view UI |
| Epic 4 | Global error recovery polish |

### References

- [Source: `_bmad-output/planning-artifacts/epics.md#Story 3.2`]
- [Source: `_bmad-output/planning-artifacts/architecture.md#API Endpoints`]
- [Source: `packages/api/src/routes/todos.ts` — existing PATCH handler to mirror]
- [Source: `packages/api/src/routes/todos.test.ts` — existing test patterns]
- [Source: `_bmad-output/implementation-artifacts/3-1-update-todo-api.md` — Postman/NFR13 pattern]

## Dev Agent Record

### Agent Model Used

Sonnet 4.6

### Debug Log References

### Implementation Plan

- Greenfield DELETE handler mirroring PATCH: `findUnique` → 404, `delete` → 204
- Add `delete` vi.fn() to `createMockPrisma`; new describe block with 2 tests
- Two Postman items: success (POST→DELETE flow) and not-found

### Completion Notes List

- DELETE handler greenfield implementation mirroring PATCH pattern: `findUnique` → 404, `delete` → 204
- Added `delete: vi.fn()` to `createMockPrisma()`; new `describe('DELETE /api/todos/:id')` block with 2 tests
- Tests assert `findUnique` called with correct id, `delete` called on success, `delete` NOT called on 404
- Postman: success (POST→DELETE flow, 204 + empty body), not-found (hardcoded UUID, 404 + error shape)
- `npm test`: 14/14 Vitest tests pass (12 existing + 2 new DELETE tests)
- `npm run test:contract`: 32/32 Newman assertions pass (27 existing + 5 new DELETE assertions)
- Code review 2026-06-09: added Postman GET follow-up on DELETE success to verify AC2 (todo absent from list); Newman 33/33 pass

### File List

- `packages/api/src/routes/todos.ts` (updated — DELETE /api/todos/:id handler)
- `packages/api/src/routes/todos.test.ts` (updated — delete mock + DELETE describe block)
- `packages/api/postman/sandbox-api.postman_collection.json` (updated — 2 DELETE contract requests)

## Change Log

- 2026-06-09: Story 3.2 created — DELETE /api/todos/:id greenfield implementation
- 2026-06-09: Story 3.2 implemented — DELETE handler + 2 Vitest tests + 2 Postman contracts; Vitest 14/14, Newman 32/32 pass
- 2026-06-09: Code review — 1 patch applied (Postman AC2 GET verification); Newman 33/33 pass; story marked done
