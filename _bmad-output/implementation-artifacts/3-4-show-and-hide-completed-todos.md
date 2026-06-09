---
baseline_commit: 23449371c7f7d920d6df28c683b3f126d993295a
---

# Story 3.4: Show and Hide Completed Todos

Status: done

## Story

As a **user**,
I want completed tasks hidden by default with an option to reveal them,
So that my active list stays clean.

## Acceptance Criteria

1. **Given** completed todos exist **When** the app loads **Then** completed todos are not visible in the default list (FR13, UX-DR3)
2. **When** I click "Show completed (N)" **Then** completed todos appear with strikethrough or muted styling and checked checkbox (FR10, FR14, UX-DR4)
3. **When** I click "Hide completed" **Then** completed todos are hidden again
4. **When** all todos are completed **Then** empty state offers path to reveal completed items (FR15)
5. **And** toggle state is client-side only (not persisted to server)
6. **And** `TodoList.tsx` tests cover show/hide and count display (FR31)

## Tasks / Subtasks

- [x] Add `showCompleted` toggle state to `useTodos.ts` (AC: #5)
  - [x] `showCompleted` boolean, default false
  - [x] `toggleShowCompleted` callback; no API call
- [x] Update `TodoItem.tsx` completed-row styling (AC: #2)
  - [x] Muted `#737373` text + `line-through` when `todo.completed`
- [x] Refactor `TodoList.tsx` for active/completed sections + toggle (AC: #1–#4, #6)
  - [x] Accept `activeTodos`, `completedTodos`, `completedCount`, `showCompleted`, `onToggleShowCompleted`
  - [x] Empty state: "No tasks yet" vs "All clear." + show link when all completed
  - [x] Button-as-link: "Show completed (n)" / "Hide completed"
- [x] Wire `App.tsx` to split active/completed lists and pass toggle props (AC: #1–#4)
- [x] Add `TodoList.test.tsx` coverage for show/hide and count (AC: #6)
- [x] Update `App.test.tsx` integration tests for toggle flow (AC: #1–#3)
- [x] Run `npm test` in `packages/web` — all tests pass

## Dev Notes

### Pre-implementation alert

**Existing from Stories 2.4–3.3:**
- `App.tsx` filters `!todo.completed` for default active view
- `TodoList` renders active todos only; empty state is generic
- Architecture specifies `showCompleted` in `useTodos.ts`

**Gaps for this story:**
- No client-side `showCompleted` state
- No completed-row styling in `TodoItem`
- No show/hide toggle or "All clear." empty variant
- No TodoList tests for reveal flow

### UX behavioral rules (EXPERIENCE.md)

| State | Behavior |
|-------|----------|
| Reveal collapsed | Completed hidden; link when count > 0 |
| Reveal expanded | Completed block below actives; strikethrough + muted |
| Empty — all cleared | `"All clear."` + `Show completed (n)` |
| Toggle | `<button>` styled as link; client-side only |

### Architecture compliance

| Rule | Requirement |
|------|-------------|
| State | `showCompleted` in `useTodos.ts` |
| Components | `TodoList.tsx` owns toggle + sections; `TodoItem.tsx` styles completed rows |
| API | No API on toggle — filter client-side only |

### Scope boundaries — do NOT implement

| Deferred to | Item |
|-------------|------|
| Story 3.5 | Uncomplete and delete from reveal view |
| Epic 4 | E2E show/hide journey |

### References

- [Source: `_bmad-output/planning-artifacts/epics.md#Story 3.4`]
- [Source: `_bmad-output/planning-artifacts/architecture.md#Show completed`]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-sandbox-2026-06-08/EXPERIENCE.md`]

## Dev Agent Record

### Agent Model Used

Composer

### Debug Log References

### Implementation Plan

- Add showCompleted state to useTodos
- Style completed rows in TodoItem
- Refactor TodoList for dual sections, empty variants, and toggle control
- Wire App and add tests

### Completion Notes List

- Added `showCompleted` / `toggleShowCompleted` to `useTodos` — client-side only, no API
- `TodoItem` applies muted strikethrough styling when `todo.completed`
- `TodoList` renders active + optional completed sections, "All clear." empty variant, and button-as-link toggle with count
- `App` splits active/completed lists excluding fading items from completed section
- Added 4 TodoList tests + 2 App integration tests; `npm test` 33/33 pass

### File List

- `packages/web/src/hooks/useTodos.ts` (updated — showCompleted toggle)
- `packages/web/src/components/TodoItem.tsx` (updated — completed row styling)
- `packages/web/src/components/TodoList.tsx` (updated — reveal sections + toggle)
- `packages/web/src/components/TodoList.test.tsx` (updated — show/hide tests)
- `packages/web/src/App.tsx` (updated — wire active/completed split)
- `packages/web/src/App.test.tsx` (updated — toggle integration tests)

## Change Log

- 2026-06-09: Story 3.4 implemented — show/hide completed toggle with All clear empty state
- 2026-06-09: Code review patches applied — a11y on toggle, disabled completed checkboxes, stronger reveal/hide tests

### Review Findings

- [x] [Review][Patch] ShowCompletedToggle missing aria-expanded for reveal state [TodoList.tsx:32]
- [x] [Review][Patch] Toggle button lacks focus-visible styling [TodoList.tsx:35]
- [x] [Review][Patch] Completed rows in reveal view keep enabled checkbox (misleading until Story 3.5) [TodoItem.tsx:73]
- [x] [Review][Patch] Tests omit checked-checkbox and muted-color assertions on reveal [TodoList.test.tsx:84, App.test.tsx:119]
- [x] [Review][Patch] TodoList hide test only asserts callback, not DOM collapse [TodoList.test.tsx:105]

- [x] [Review][Defer] showCompleted stays true if completed count drops to zero [useTodos.ts:106] — deferred, edge case; toggle hidden when count 0
- [x] [Review][Defer] "All clear." skipped when reveal expanded with all todos done [TodoList.tsx:80] — deferred, expanded view shows completed list instead
- [x] [Review][Defer] Toggle count excludes fading completions [App.tsx:24] — deferred, fade animation timing quirk
- [x] [Review][Defer] Completing last active while expanded skips All clear moment [TodoList.tsx:80] — deferred, UX edge case
- [x] [Review][Defer] Completed styling applies during fade in active section [TodoItem.tsx:82] — deferred, brief visual during 150ms fade
- [x] [Review][Defer] Refetch error hides cached list and toggle [TodoList.tsx:59] — deferred, pre-existing load-error pattern
