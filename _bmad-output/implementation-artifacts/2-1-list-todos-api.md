---
baseline_commit: NO_VCS
---

# Story 2.1: List Todos API

Status: done

## Story

As a **user**,
I want the API to return all my todos,
So that the frontend can display my task list.

## Acceptance Criteria

1. **Given** todos exist in the database **When** `GET /api/todos` **Then** HTTP 200 JSON array sorted by `createdAt` desc with camelCase fields; `userId` omitted (FR19, FR30)

## Tasks / Subtasks

- [x] Implement `GET /api/todos` in `packages/api/src/routes/todos.ts`
- [x] Add `serializeTodo` helper omitting `userId`
- [x] Integration tests: empty and populated cases in `todos.test.ts`

### Review Findings

- [x] [Review][Patch] Add `GET /api/todos` to Postman collection [`packages/api/postman/sandbox-api.postman_collection.json`] — resolved 2026-06-09: Newman 5/5 assertions pass for GET /api/todos.

- [x] [Review][Patch] Assert multi-item `createdAt` desc sort in response body [`packages/api/src/routes/todos.test.ts`] — resolved 2026-06-09: test mocks two todos with different createdAt and asserts response order.

- [x] [Review][Patch] Explicitly assert `userId` omitted from response keys [`packages/api/src/routes/todos.test.ts`] — resolved 2026-06-09: asserts exact key set and `not.toHaveProperty('userId')`.

- [x] [Review][Patch] Rename shadowed variable in GET handler [`packages/api/src/routes/todos.ts:34-37`] — resolved 2026-06-09: inner variable renamed to `rows`.

- [x] [Review][Defer] Tests use mocked Prisma, not live DB [`packages/api/src/routes/todos.test.ts`] — project convention from Stories 1.3/1.5; isolated route tests with mocked prisma — deferred, pre-existing

- [x] [Review][Defer] Unbounded `findMany` with no pagination [`packages/api/src/routes/todos.ts:34-36`] — architecture.md specifies v1 returns all todos; pagination deferred until ~200 items — deferred, pre-existing

- [x] [Review][Defer] No explicit error handler on `findMany` failure [`packages/api/src/routes/todos.ts:34-37`] — Fastify default 500; consistent with other routes in project — deferred, pre-existing

- [x] [Review][Defer] POST/PATCH handlers in same file as GET [`packages/api/src/routes/todos.ts:41-116`] — Stories 2-2 and 3-1 scope delivered together; separate story files track acceptance — deferred, pre-existing

- [x] [Review][Defer] No auth or userId filtering on list [`packages/api/src/routes/todos.ts`] — v1 single-user app; userId always null per schema — deferred, pre-existing

## Dev Agent Record

### Completion Notes

- GET route with Prisma `findMany` ordered by `createdAt` desc
- Response shape: `{ id, description, completed, createdAt ISO }`
- Tests use mocked Prisma (isolated, no DB)

### File List

- `packages/api/src/routes/todos.ts`
- `packages/api/src/routes/todos.test.ts`
- `packages/api/src/lib/todo-serializer.ts`
- `packages/api/src/schemas/todo.ts`

- `packages/api/postman/sandbox-api.postman_collection.json` (updated — GET /api/todos contract tests)

## Change Log

- 2026-06-08: Story 2.1 implemented — GET /api/todos with tests
- 2026-06-09: Code review complete — patches applied, Postman contract validated (8/8 assertions), marked done
