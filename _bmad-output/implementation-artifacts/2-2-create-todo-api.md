---
baseline_commit: NO_VCS
---

# Story 2.2: Create Todo API

Status: done

## Story

As a **user**,
I want to create a todo via the API,
So that new tasks are saved persistently.

## Acceptance Criteria

1. **Given** API + DB **When** `POST /api/todos` with `{ description }` **Then** HTTP 201 with created todo; empty/whitespace → 400; >500 chars → 400 (FR6, FR20, FR24, FR30)

## Tasks / Subtasks

- [x] Implement `POST /api/todos` with trim + validation
- [x] Use `{ error: message }` shape via `sendError`
- [x] Tests: success, whitespace, over-length

### Review Findings

- [x] [Review][Patch] Add `POST /api/todos` to Postman collection — resolved 2026-06-09: 3 POST requests added; Newman 15/15 assertions pass.

- [x] [Review][Patch] Add trim-on-persist test — resolved 2026-06-09: `'  Buy milk  '` asserts trimmed response and create call args.

- [x] [Review][Patch] Add explicit empty-string test — resolved 2026-06-09: `{ description: '' }` → 400.

- [x] [Review][Defer] Schema vs handler validation split (empty string passes JSON schema) [`packages/api/src/schemas/todo.ts`] — handler enforces semantics after trim; consistent with PATCH pattern — deferred, pre-existing

- [x] [Review][Defer] Fastify schema validation errors vs sendError shape differ [`packages/api/src/routes/todos.ts`] — missing body uses Fastify default; business validation uses `{ error }`; project-wide pattern — deferred, pre-existing

- [x] [Review][Defer] No try/catch on prisma.todo.create [`packages/api/src/routes/todos.ts:61-64`] — DB failures surface as 500; consistent with other routes — deferred, pre-existing

## Dev Agent Record

### Completion Notes

- POST creates via Prisma; trims description before persist
- Handler validates empty and >500 after trim

### File List

- `packages/api/src/routes/todos.ts`
- `packages/api/src/routes/todos.test.ts`
- `packages/api/src/lib/errors.ts`
- `packages/api/src/schemas/todo.ts`

- `packages/api/postman/sandbox-api.postman_collection.json` (updated — POST /api/todos contract tests)

## Change Log

- 2026-06-08: Story 2.2 implemented — POST /api/todos with validation tests
- 2026-06-09: Code review complete — patches applied, Postman contract validated (15/15 assertions), marked done
