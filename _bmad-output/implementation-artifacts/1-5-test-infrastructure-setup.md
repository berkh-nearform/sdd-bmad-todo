---
baseline_commit: NO_VCS
---

# Story 1.5: Test Infrastructure Setup

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a **developer**,
I want Vitest and Playwright configured from project start,
so that I can write tests alongside feature implementation.

## Acceptance Criteria

1. **Given** web and api packages exist
   **When** I run `npm test` in `packages/web` and `packages/api`
   **Then** Vitest runs successfully (at least one passing placeholder test per package)
   **And** Playwright is configured in `e2e/` with `npm run test:e2e` command
   **And** `package.json` in each package includes documented test scripts
   **And** test folder structure supports co-located `*.test.ts` / `*.test.tsx` files (FR28, FR29, NFR11)

## Tasks / Subtasks

- [x] Configure Vitest in `packages/web` (AC: #1)
  - [x] Install `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` as devDependencies
  - [x] Add `vitest.config.ts` with `environment: 'jsdom'`, `globals: true`, include `src/**/*.test.tsx`
  - [x] Add `"test": "vitest run"` and `"test:watch": "vitest"` scripts to `packages/web/package.json`
  - [x] Create co-located placeholder `packages/web/src/App.test.tsx` — render `<App />`, assert visible heading text (e.g. `Get started`)
  - [x] Add Vitest asset mock in `vitest.config.ts` for static imports (`*.png`, `*.svg`) — `App.tsx` imports image assets; tests fail without mock
  - [x] Verify `npm test` passes in `packages/web`
- [x] Configure Vitest in `packages/api` (AC: #1)
  - [x] Install `vitest` as devDependency
  - [x] Add `vitest.config.ts` with `environment: 'node'`, include `src/**/*.test.ts`
  - [x] Replace `node --test` script with `"test": "vitest run"` and add `"test:watch": "vitest"`
  - [x] Migrate `packages/api/test/routes/health.test.ts` → `packages/api/src/routes/health.test.ts` (co-located per architecture)
  - [x] Update import in migrated test: `import health from './health.js'` (same directory — drop `../../src/routes/` prefix)
  - [x] Delete entire `packages/api/test/` directory after migration — `test/helper.ts` is incorrectly picked up as a test file by node:test today
  - [x] Remove unused devDependencies after migration if confirmed unused: `ts-node`, `c8` (keep `tsx` if used elsewhere)
  - [x] Verify migrated health test passes via `npm test` in `packages/api`
- [x] Configure Playwright E2E at monorepo root (AC: #1)
  - [x] Create `e2e/` directory with `playwright.config.ts` and `package.json`
  - [x] Install `@playwright/test` in `e2e/` and run `npx playwright install chromium` (document in README)
  - [x] Add placeholder spec `e2e/smoke.spec.ts` — use `test.skip(!process.env.E2E_READY, 'Set E2E_READY=1 and run docker compose up first')` so `npm run test:e2e` passes in CI without running stack; real E2E journeys deferred to Story 4.4
  - [x] Add root `package.json` with `"test:e2e": "npm run test --prefix e2e"` script (or equivalent documented command)
  - [x] Document in README: E2E requires `docker compose up` (or dev servers) before running
- [x] Update documentation and sprint tracking (AC: #1)
  - [x] Update `README.md` — add Testing section with `npm test` per package and `npm run test:e2e` from root
  - [x] Remove story 1.5 from "Coming soon" table
  - [x] Update `deferred-work.md` — mark ESM/test items as resolved when complete

### Review Findings

- [x] [Review][Patch] Co-located test files compile into `dist/` and break Fastify autoload on local start [`packages/api/tsconfig.json`]
- [x] [Review][Patch] `E2E_READY` truthy check runs tests when set to `"0"` or `"false"` [`e2e/smoke.spec.ts:3`]
- [x] [Review][Patch] Add autoload `ignoreFilter` for `*.test.*` / `*.spec.*` as defense in depth [`packages/api/src/app.ts:44`]
- [x] [Review][Defer] Placeholder smoke uses title-only assertion — full journeys deferred to Story 4.4 [`e2e/smoke.spec.ts:5`] — deferred, pre-existing scope
- [x] [Review][Defer] Root `test:e2e` requires separate `cd e2e && npm install` — documented in README for v1 [`package.json`] — deferred, acceptable for minimal root package
- [x] [Review][Defer] Production Docker image copies full dev `node_modules` including vitest — inherited from Story 1.4 [`packages/api/Dockerfile:18`] — deferred, pre-existing

## Dev Notes

### Current State — Read Before Touching

**packages/web/package.json** has NO `test` script and NO Vitest dependencies. Vite 8 + React 19 + TypeScript 6 scaffold.

**packages/api/package.json** uses Node built-in test runner (NOT Vitest):
```json
"test": "npm run build:ts && tsc -p test/tsconfig.json && node --test --import tsx/esm \"test/**/*.ts\""
```
This currently **passes** (2 tests: helper.ts auto-run + health.test.ts). Story 1.5 replaces this with Vitest per epic AC.

**Existing API test:** `packages/api/test/routes/health.test.ts` — isolated Fastify instance, no DB. **Migrate** to `packages/api/src/routes/health.test.ts`. Do NOT rewrite test logic — change import to `./health.js` and swap `node:test` imports for `vitest` (`describe`, `it`, `expect`, `afterEach` instead of `t.after`).

Migrated test skeleton:
```typescript
import { describe, it, expect, afterEach } from 'vitest'
import Fastify, { type FastifyInstance } from 'fastify'
import health from './health.js'

describe('GET /api/health', () => {
  let app: FastifyInstance

  afterEach(async () => {
    await app?.close()
  })

  it('returns 200 with { status: "ok" }', async () => {
    app = Fastify({ logger: false })
    await app.register(health)
    await app.ready()

    const res = await app.inject({ method: 'GET', url: '/api/health' })
    expect(res.statusCode).toBe(200)
    expect(JSON.parse(res.payload)).toEqual({ status: 'ok' })
  })
})
```

**packages/api/test/helper.ts** — loads full app via `src/app.js` including Prisma plugin (requires `DATABASE_URL`). Per `deferred-work.md`, full-app autoload tests were deferred. Do NOT migrate helper.ts to Vitest unless you add DATABASE_URL mocking — **delete or leave behind**; co-located route tests use isolated plugin registration (health pattern).

**No root `package.json`** exists today. Create minimal root package.json for `test:e2e` orchestration only — do NOT add npm workspaces unless required (deferred from Story 1.1 review).

### Epic vs Architecture — Vitest on API

| Source | API test runner |
|--------|-----------------|
| Epics AC (Story 1.5) | **Vitest** in both `packages/web` and `packages/api` |
| architecture.md (line 196) | Vitest (web) + Node test runner (api) |

**Follow epics AC** — Vitest in both packages. FR28 explicitly requires Vitest in api package.

### Vitest Config — packages/api (ESM)

API is ESM (`"type": "module"`, `module: NodeNext`). Vitest config:

```typescript
// packages/api/vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
```

**ESM imports in tests:** Keep `.js` extension when importing from `src/` (e.g. `import health from './health.js'` in `health.test.ts` co-located in routes/).

**Prisma / full-app tests:** Health test registers ONLY the health plugin — no DATABASE_URL needed. Future route tests that need DB should use testcontainers or mock — out of scope for this story.

### Vitest Config — packages/web

```typescript
// packages/web/vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
```

Create minimal `packages/web/src/test/setup.ts` with `@testing-library/jest-dom/vitest` import.

**Asset mocking** (required — `App.tsx` imports `./assets/hero.png` and SVGs):
```typescript
// vitest.config.ts — add to defineConfig
test: {
  // ...
},
assetsInclude: [], // default
// OR use inline mock:
```
Preferred approach — add to `vitest.config.ts`:
```typescript
test: {
  server: {
    deps: { inline: ['@testing-library/react'] },
  },
},
```
And create `packages/web/src/test/setup.ts`:
```typescript
import '@testing-library/jest-dom/vitest'
```
Add file mock plugin or use Vitest `vi.mock` for assets in test file. Simplest: configure in `vitest.config.ts`:
```typescript
plugins: [
  react(),
  {
    name: 'mock-static-assets',
    resolveId(id) {
      if (/\.(png|svg|jpg|jpeg|gif|webp)$/.test(id)) return id
    },
    load(id) {
      if (/\.(png|svg|jpg|jpeg|gif|webp)$/.test(id)) return 'export default "mock"'
    },
  },
],
```

Placeholder test:
```tsx
// packages/web/src/App.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the scaffold heading', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /get started/i })).toBeInTheDocument()
  })
})
```

### Playwright — e2e/ Structure

```
e2e/
├── package.json          # { "scripts": { "test": "playwright test" } }
├── playwright.config.ts
└── smoke.spec.ts         # placeholder — full journeys in Epic 4
```

**playwright.config.ts** essentials:
- `testDir: '.'`
- `use.baseURL: 'http://localhost'` (nginx via docker compose)
- `webServer` optional — prefer documenting manual `docker compose up` prerequisite for v1

**Root package.json** (minimal):
```json
{
  "name": "sandbox",
  "private": true,
  "scripts": {
    "test:e2e": "npm run test --prefix e2e"
  }
}
```

Placeholder smoke test can use `test.skip(!process.env.E2E_READY, 'requires docker compose up')` or document that E2E is infrastructure-only until Epic 4.

### Scope Boundaries — Do NOT Implement in This Story

| Deferred to | Item |
|-------------|------|
| Epic 2+ | Todo API integration tests, component tests for TodoList/AddTodoForm |
| Epic 4 | Full E2E journeys (create, complete, delete, empty, error, show/hide) |
| Future | Coverage thresholds, CI pipeline, testcontainers for DB |
| Out of scope | Migrating `test/helper.ts` full-app autoload pattern to Vitest |

Do NOT add real todo CRUD E2E tests — placeholder smoke only.
Do NOT remove `tsx` devDependency from api unless unused after Vitest migration.
Do NOT change Dockerfiles or docker-compose.yml for test infrastructure.

### Deferred Work Items — Resolve in This Story

From `_bmad-output/implementation-artifacts/deferred-work.md`:

1. **Fix broken `npm test` after ESM conversion** (Story 1.1 review) — addressed by Vitest migration
2. **API autoload tests fail once Prisma plugin is exercised** (Story 1.2 review) — resolved by NOT using full-app helper; co-located isolated tests only

### Previous Story Learnings

From Story 1.3:
- Health test pattern: isolated Fastify + single plugin, `app.inject()`, no DB
- ESM `.js` extensions required in imports from src

From Story 1.4:
- Full stack runs at `http://localhost` (port 80) via docker compose
- API health at `http://localhost/api/health` or `http://localhost:3000/api/health` locally
- Playwright baseURL should target port 80 when using docker compose

### Architecture Compliance

| Rule | Requirement |
|------|-------------|
| Co-located tests | `*.test.ts` / `*.test.tsx` next to source in `src/` |
| Web test runner | Vitest |
| API test runner | Vitest (per epics; overrides architecture's node:test note) |
| E2E | Playwright at `e2e/` |
| Test scripts | `npm test` in each package; `npm run test:e2e` at root |
| NFR11 | Test infrastructure in Epic 1 — not deferred |

### References

- [Source: `_bmad-output/planning-artifacts/epics.md#Story 1.5`]
- [Source: `_bmad-output/planning-artifacts/architecture.md#File Structure Rules`]
- [Source: `_bmad-output/planning-artifacts/epics.md#FR28`, `#FR29`, `#NFR11`]
- [Source: `packages/api/test/routes/health.test.ts` — migrate, do not rewrite]
- [Source: `packages/api/package.json` — current test script to replace]
- [Source: `_bmad-output/implementation-artifacts/deferred-work.md`]
- [Source: `_bmad-output/implementation-artifacts/1-3-health-check-api-endpoint.md#Test Location and Pattern`]
- [Source: `_bmad-output/implementation-artifacts/1-4-docker-compose-full-stack.md#Validation`]

## Dev Agent Record

### Agent Model Used

Composer (Cursor AI)

### Debug Log References

- Removed `tsx`, `ts-node`, `c8` from api devDependencies — only used by old node:test script
- Playwright smoke skipped by default; `npm run test:e2e` exits 0 with 1 skipped test

### Completion Notes List

- Vitest configured in `packages/web` with jsdom, Testing Library, static asset mock plugin, and `App.test.tsx` placeholder
- Vitest configured in `packages/api`; health test migrated to co-located `src/routes/health.test.ts`
- Deleted legacy `packages/api/test/` directory (helper.ts, health.test.ts, test/tsconfig.json)
- Playwright configured in `e2e/` with opt-in smoke spec via `E2E_READY=1`
- Root `package.json` added with `test:e2e` script
- README Testing section added; deferred-work ESM/test items marked resolved
- All tests pass: web (1), api (1), e2e (1 skipped)
- **Code review patches:** excluded `*.test.ts`/`*.spec.ts` from api tsconfig; added autoload `ignoreFilter` for test/spec files; fixed `E2E_READY` strict `=== '1'` check

### File List

- `package.json` (created — root test:e2e script)
- `e2e/package.json` (created)
- `e2e/package-lock.json` (created)
- `e2e/playwright.config.ts` (created)
- `e2e/smoke.spec.ts` (created; updated — strict E2E_READY check)
- `packages/web/vitest.config.ts` (created)
- `packages/web/src/test/setup.ts` (created)
- `packages/web/src/App.test.tsx` (created)
- `packages/web/package.json` (updated — vitest deps and test scripts)
- `packages/web/package-lock.json` (updated)
- `packages/api/vitest.config.ts` (created)
- `packages/api/src/routes/health.test.ts` (created — migrated from test/)
- `packages/api/package.json` (updated — vitest, removed node:test deps)
- `packages/api/package-lock.json` (updated)
- `packages/api/test/routes/health.test.ts` (deleted)
- `packages/api/test/helper.ts` (deleted)
- `packages/api/test/tsconfig.json` (deleted)
- `README.md` (updated — Testing section, project structure)
- `_bmad-output/implementation-artifacts/deferred-work.md` (updated — resolved items)
- `packages/api/tsconfig.json` (updated — exclude test files from build)
- `packages/api/src/app.ts` (updated — autoload ignoreFilter for test/spec files)

## Change Log

- 2026-06-08: Story 1.5 created — Vitest (web + api), Playwright e2e/, co-located test migration
- 2026-06-08: Story validated — added asset mock guidance, health test migration skeleton, E2E skip pattern, test/helper.ts cleanup note
- 2026-06-08: Story 1.5 implemented — Vitest both packages, Playwright e2e/, health test migrated, docs updated
- 2026-06-08: Code review patches applied — tsconfig test exclude, autoload ignorePattern, E2E_READY strict check
