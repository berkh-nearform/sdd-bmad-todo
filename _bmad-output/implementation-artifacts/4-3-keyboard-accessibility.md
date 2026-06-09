---
baseline_commit: 08c83b1f8af33ab3a75fb6884c04c5e5c714a177
---

# Story 4.3: Keyboard Accessibility

Status: done

## Story

As a **user**,
I want to operate the app with keyboard only,
So that I can work efficiently without a mouse.

## Acceptance Criteria

1. **Given** the app is loaded **When** I Tab through the interface **Then** add input, todo checkboxes, delete buttons, show-completed toggle, and error retry are focusable (FR26)
2. **And** all interactive controls have accessible labels
3. **And** Enter key submits new todo from add form

## Tasks / Subtasks

- [x] Audit keyboard accessibility against EXPERIENCE.md (AC: #1–#3)
  - [x] Map DOM tab order vs spec: add input → active checkboxes → show-completed → reveal checkboxes/delete → retry
  - [x] Note epic "submit button" — DESIGN.md mandates Enter-only submit (no visible Add button); add input is the submit control
  - [x] List gaps: focus rings, aria-label truncation, retry button focus
- [x] Harden accessible names in `TodoItem.tsx` (AC: #2)
  - [x] Truncate task description in `aria-label` to ~80 chars (EXPERIENCE.md)
  - [x] Delete button: `Delete task: {truncated description}`
- [x] Add focus-visible styles on keyboard controls (AC: #1)
  - [x] `TodoItem` checkbox: `focus-visible:ring-1 focus-visible:ring-[#404040]`
  - [x] `ErrorBanner` Try again button: match link-style focus ring pattern
- [x] Confirm Enter submit in `AddTodoForm` (AC: #3) — already implemented; keep tests green
- [x] Add keyboard navigation tests (AC: #1–#3)
  - [x] `App.test.tsx`: Tab through add input → active checkbox → show-completed → reveal controls
  - [x] `App.test.tsx`: Tab reaches Try again when error banner visible
  - [x] `ErrorBanner.test.tsx`: Try again is focusable via Tab
  - [x] `TodoItem.test.tsx`: long description truncates aria-label
- [x] Run `npm test` in `packages/web` — all tests pass

### Review Findings

- [x] [Review][Patch] `truncateForAria` uses `.slice()` on UTF-16 code units — fixed with `[...text].slice(0, maxLength).join('')` for code-point safety [packages/web/src/components/TodoItem.tsx:4-6]
- [x] [Review][Patch] Delete-button truncation test uses `'b'.repeat(80)` (exactly the limit, not truncated) — confirmed input was already `81`; no change needed [packages/web/src/components/TodoItem.test.tsx]
- [x] [Review][Patch] No test verifying exactly-80-char description is NOT truncated (fence-post boundary) — added [packages/web/src/components/TodoItem.test.tsx]
- [x] [Review][Patch] Tab-to-retry not tested for mutation-error case with populated list — added [packages/web/src/App.test.tsx]
- [x] [Review][Patch] Delete button focus ring uses `#DC2626` instead of spec `border-focus` `#404040` — fixed [packages/web/src/components/TodoItem.tsx:113]
- [x] [Review][Patch] `loadError ?? error` for banner message vs `loadError || error` for condition — fixed to `loadError || error || ''` [packages/web/src/App.tsx]
- [x] [Review][Defer] `isBeforeInDocument` with detached/disconnected node gives non-deterministic result — deferred, test helper runs in controlled jsdom environment; nodes always attached
- [x] [Review][Defer] `truncateForAria` has no null/undefined guard — deferred, `todo.description` is TypeScript `string` (non-nullable); API validates non-null at source

## Dev Notes

### Pre-implementation alert

**Much exists** from Stories 2.5–4.2:
- `AddTodoForm`: `aria-label`, Enter submit, `enterKeyHint="done"`
- `TodoItem`: checkbox + delete `aria-label`s
- `TodoList`: show-completed as `<button>` with `aria-expanded` / `aria-controls`
- `ErrorBanner`: `role="alert"`, Try again `<button>`
- `App.test.tsx`: Enter submit integration test

**Gaps for this story:**
- No Tab-order integration tests
- Checkbox and Try again lack explicit `focus-visible` rings (other controls have them)
- No aria-label truncation for long descriptions (~80 char UX rule)
- Epic AC mentions "submit button" but **DESIGN.md forbids visible Add button** — add input + Enter is the submit path

### UX behavioral rules (EXPERIENCE.md)

| Rule | Requirement |
|------|-------------|
| Tab order | add input → active rows → show completed → reveal rows → retry |
| Enter | submits new todo from add input |
| Checkboxes | `aria-label` with description snippet (max ~80 chars) |
| Show/hide | `<button>` styled as link |
| Delete | `"Delete task: {description}"` |
| Focus | visible on all controls (`border-focus` #404040) |

### Architecture compliance

| Rule | Requirement |
|------|-------------|
| Tests | Co-located `*.test.tsx`; `userEvent.tab()` for focus order |
| A11y | Native controls + aria labels; no a11y library required |

### Scope boundaries — do NOT implement

| Deferred to | Item |
|-------------|------|
| Story 4.4 | E2E keyboard journeys |
| Future | Skip links, roving tabindex, arrow-key list nav |

### References

- [Source: `_bmad-output/planning-artifacts/epics.md#Story 4.3`]
- [Source: `_bmad-output/planning-artifacts/ux-designs/ux-sandbox-2026-06-08/EXPERIENCE.md#Accessibility Floor`]
- [Source: `packages/web/src/components/TodoItem.tsx`]
- [Source: `packages/web/src/components/ErrorBanner.tsx`]

## Dev Agent Record

### Agent Model Used

Composer

### Debug Log References

### Implementation Plan

1. Audited tab order — DOM order already matches UX spec after Story 4.2 layout fix.
2. Added `truncateForAria` helper in `TodoItem` for checkbox and delete `aria-label`s (80 char limit).
3. Added `focus-visible` rings on checkbox and Try again button.
4. Added Tab-order integration tests in `App.test.tsx`, focus test in `ErrorBanner.test.tsx`, truncation tests in `TodoItem.test.tsx`.

### Completion Notes List

- ✅ Tab order verified: add input → active checkbox → show-completed → reveal controls → Try again on error
- ✅ Accessible names hardened with 80-char truncation on task labels
- ✅ Focus-visible rings on checkbox and error retry button
- ✅ Enter submit unchanged and covered by existing tests
- ✅ All 56 tests pass in `packages/web`

### File List

- packages/web/src/components/TodoItem.tsx (modified)
- packages/web/src/components/TodoItem.test.tsx (modified)
- packages/web/src/components/ErrorBanner.tsx (modified)
- packages/web/src/components/ErrorBanner.test.tsx (modified)
- packages/web/src/App.test.tsx (modified)

## Change Log

- 2026-06-09: Story 4.3 implemented — aria truncation, focus-visible rings, keyboard Tab tests (56/56 passing)
