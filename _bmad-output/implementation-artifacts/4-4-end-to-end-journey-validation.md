---
baseline_commit: 08c83b1f8af33ab3a75fb6884c04c5e5c714a177
---

# Story 4.4: End-to-End Journey Validation

Status: done

## Story

As a **developer**,
I want automated E2E tests covering all core user journeys,
So that we can prove the app works end-to-end before release.

## Acceptance Criteria

1. **Given** Playwright is configured and app runs via docker compose **When** E2E suite runs via `npm run test:e2e` **Then** tests pass for: create todo, complete todo (leaves active list), show/hide completed, delete todo, empty state, and API error recovery (FR32)
2. **And** E2E tests are independent and runnable in CI-local mode (NFR12) — each test cleans its own state via the REST API
3. **And** tests skip gracefully when `E2E_READY=1` is not set (following existing `smoke.spec.ts` pattern)

## Tasks / Subtasks

- [x] Update `e2e/playwright.config.ts` to production-ready settings (AC: #1)
  - [x] Add `timeout: 10000` (per-test), `expect.timeout: 5000` for reliable CI runs
  - [x] Add `retries: 1` for CI flakiness tolerance
  - [x] Keep `baseURL: 'http://localhost'` (Docker Compose nginx address)
- [x] Create `e2e/journeys.spec.ts` with full journey coverage (AC: #1, #2, #3)
  - [x] Add file-level skip guard: `test.skip(process.env.E2E_READY !== '1', 'Set E2E_READY=1 and run docker compose up first')`
  - [x] Add `beforeEach` helper: fetch all todos via `GET /api/todos`, delete each via `DELETE /api/todos/:id` (test isolation)
  - [x] Journey 1 — **Empty state**: load page with no todos, assert "No tasks yet. Add one above." is visible
  - [x] Journey 2 — **Create todo**: fill add input, press Enter, assert new todo text appears in active list
  - [x] Journey 3 — **Complete todo**: create todo, click its checkbox, assert it disappears from active list (optimistic fade), assert "All clear." or "Show completed (1)" appears
  - [x] Journey 4 — **Show/hide completed**: create and complete a todo, click "Show completed (1)", assert completed todo visible with strikethrough/muted styling; click "Hide completed", assert completed todo hidden
  - [x] Journey 5 — **Delete todo**: create and complete a todo, reveal completed, click Delete, assert todo no longer visible
  - [x] Journey 6 — **API error recovery**: use `page.route('/api/todos', route => route.fulfill({ status: 500, body: '{"error":"Server error"}' }))` on initial load, navigate to page, assert ErrorBanner message contains "Could not reach" and "Try again" button is visible
- [x] Run `npm run test:e2e` with `E2E_READY=1` (requires docker compose up) or verify tests skip cleanly without it (AC: #3)

### Review Findings

- [x] [Review][Patch] Journey 4 missing strikethrough/muted styling assertion [e2e/journeys.spec.ts:77]
- [x] [Review][Patch] Journey 6 expects "Could not reach" but 500 intercept yields "Server error" — test will fail when E2E_READY=1 [e2e/journeys.spec.ts:116-131]
- [x] [Review][Defer] beforeEach cleanup lacks response status validation [e2e/journeys.spec.ts:9-12] — deferred, API contract stable when Docker stack is up

## Dev Notes

### What already exists — do NOT recreate

| Path | State | Notes |
|------|-------|-------|
| `e2e/playwright.config.ts` | EXISTS — UPDATE only | `baseURL: 'http://localhost'`, `testDir: '.'`, `testMatch: '*.spec.ts'` |
| `e2e/smoke.spec.ts` | EXISTS — do NOT touch | Placeholder test with `E2E_READY=1` guard — leave as-is |
| `e2e/package.json` | EXISTS — do NOT touch | `"test": "playwright test"`, `@playwright/test: ^1.52.0` |
| Root `package.json` | EXISTS — do NOT touch | Already has `"test:e2e": "npm run test --prefix e2e"` |

### App behaviors the tests must exercise

| Journey | UI element | Expected behavior |
|---------|-----------|-------------------|
| Empty state | `<p>No tasks yet. Add one above.</p>` | Visible when no todos exist |
| Create todo | `<input placeholder="Add a task…">` → Enter | New todo appears in active list |
| Complete todo | `<input type="checkbox" aria-label="Task: ...">` | Item fades out of active list (200ms); "All clear." or "Show completed (1)" appears |
| Show completed | `<button aria-expanded="false">Show completed (N)</button>` | Reveals completed items with strikethrough; button text changes to "Hide completed" |
| Hide completed | `<button aria-expanded="true">Hide completed</button>` | Hides completed items |
| Delete todo | `<button>Delete</button>` (aria-label: "Delete task: ...") | Only visible in reveal view; removes todo permanently |
| Error recovery | `ErrorBanner` component | Shows "Could not reach the server. Check your connection and try again."; has "Try again" button |
| All-clear | `<p>All clear.</p>` | Appears when all todos completed, no active todos remain |

### Test isolation — critical pattern

Each test MUST start with a clean database. Use `beforeEach` with Playwright's request API:

```typescript
test.beforeEach(async ({ request }) => {
  const todos = await request.get('/api/todos')
  const data = await todos.json() as Array<{ id: string }>
  await Promise.all(data.map(t => request.delete(`/api/todos/${t.id}`)))
})
```

This uses the real REST API directly — no database driver needed.

### API error recovery test pattern

Use `page.route()` to intercept before navigating:

```typescript
await page.route('/api/todos', route =>
  route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"Server error"}' })
)
await page.goto('/')
// ErrorBanner should appear
await expect(page.getByText('Could not reach the server')).toBeVisible()
await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
```

### Complete todo timing — optimistic UI fade

The app uses a 200ms fade animation before removing the todo. Use `expect(...).not.toBeVisible()` with Playwright's default timeout (5s) rather than hard sleeps. The fade finishes before the timeout.

```typescript
const checkbox = page.getByRole('checkbox', { name: /Task: Buy milk/ })
await checkbox.click()
await expect(page.getByText('Buy milk')).not.toBeVisible()
```

### playwright.config.ts — minimal update

Only add timeout/retries — do NOT change `testDir`, `testMatch`, or `baseURL`:

```typescript
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  timeout: 10000,
  expect: { timeout: 5000 },
  retries: 1,
  use: {
    baseURL: 'http://localhost',
  },
})
```

### File to create

Only one new file: `e2e/journeys.spec.ts`. All other files already exist.

### Story 4.3 learnings applied here

- Aria labels on checkboxes follow pattern: `"Task: {truncated description}"` (max 80 chars)
- Delete button aria-label: `"Delete task: {truncated description}"`
- Show-completed toggle: `<button type="button" aria-expanded={showCompleted}>...</button>`

### Architecture compliance

| Rule | Requirement |
|------|-------------|
| E2E tests | In `e2e/` — NOT co-located with components (separate Playwright package) |
| No Vitest | Playwright is the test runner for E2E; do not import `@testing-library/react` in E2E tests |
| REST calls | Use `request` fixture (not direct fetch) in `beforeEach` for cleanup |

### Scope boundaries — do NOT implement

| Deferred | Item |
|----------|------|
| Future | Visual regression snapshots |
| Future | Mobile viewport Playwright tests (Story 4.2 covered in unit tests) |
| Future | CI/CD pipeline configuration |
| Future | Skip-link or screen-reader E2E accessibility tests |

### References

- [Source: `_bmad-output/planning-artifacts/epics.md#Story 4.4`]
- [Source: `e2e/playwright.config.ts`] — update in-place
- [Source: `e2e/smoke.spec.ts`] — leave unchanged
- [Source: `packages/web/src/App.tsx`] — layout and error banner wiring
- [Source: `packages/web/src/components/TodoItem.tsx`] — aria-label patterns

## Dev Agent Record

### Agent Model Used

Sonnet 4.6

### Debug Log References

None — implementation was straightforward.

### Implementation Plan

1. Updated `e2e/playwright.config.ts` to add `timeout`, `expect.timeout`, and `retries` for CI reliability.
2. Created `e2e/journeys.spec.ts` with file-level skip guard matching `smoke.spec.ts` pattern.
3. Added `beforeEach` using Playwright's `request` fixture to clean the database via REST API before each test.
4. Implemented 6 journey tests covering all FR32 requirements.
5. Used `page.route()` for the API error recovery test (no Docker service manipulation needed).
6. Verified `npm run test:e2e` exits 0 with all 7 tests skipped gracefully when `E2E_READY` is unset.

### Completion Notes List

- ✅ `e2e/playwright.config.ts` updated with timeout/retries for CI reliability
- ✅ `e2e/journeys.spec.ts` created — 6 journeys: empty state, create, complete, show/hide, delete, error recovery
- ✅ File-level `test.skip` guard matches existing `smoke.spec.ts` pattern — no browser launched without `E2E_READY=1`
- ✅ `beforeEach` cleans DB via REST API — tests are fully independent
- ✅ `npm run test:e2e` exits 0 with 7 skipped tests (no regression to smoke.spec.ts)
- ✅ All FR32 journeys covered: create todo, complete todo, show/hide completed, delete todo, empty state, API error recovery

### File List

- e2e/playwright.config.ts (modified)
- e2e/journeys.spec.ts (new)

## Change Log

- 2026-06-09: Story 4.4 implemented — E2E journey spec covering all FR32 journeys, graceful skip without E2E_READY=1
- 2026-06-09: Code review patches — Journey 4 styling assertions; Journey 6 uses route.abort for load-error copy
