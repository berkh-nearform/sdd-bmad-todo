# PRD Addendum — Todo App

Technical and delivery detail that supports architecture and implementation. The PRD (`prd.md`) owns product capabilities; this file owns HOW-level constraints already decided or extracted from prior artifacts.

---

## API Contract Summary

Full specification: `../architecture.md`. Product FRs: PRD §4.7 (FR-16 … FR-21).

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/todos` | List all todos; client filters active vs completed |
| `POST` | `/api/todos` | Create; body `{ "description": "..." }` |
| `PATCH` | `/api/todos/:id` | Partial update (completed, description) |
| `DELETE` | `/api/todos/:id` | Hard delete |
| `GET` | `/api/health` | Service health |

**Conventions:** camelCase JSON; no response wrapper; DELETE → 204 empty body; create → 201; errors `{ "error": "message" }`.

### Todo Data Model

```json
{
  "id": "string (UUID, server-generated)",
  "description": "string, 1–500 chars",
  "completed": "boolean, default false",
  "createdAt": "ISO 8601, server-set on create"
}
```

**v2 hook:** nullable `userId` on Todo record (unused in v1).

---

## UX Summary

_No formal UX spec. Extracted from brief addendum §6 and epics UX-DRs._

| ID | Requirement |
|----|-------------|
| UX-1 | Hierarchy: minimal title → add input (primary) → list → global error banner |
| UX-2 | Default list: active only; complete removes from active without reload |
| UX-3 | "Show completed" / "Hide completed" — client-side toggle |
| UX-4 | Reveal view: strikethrough/muted/checkbox; uncomplete + delete available |
| UX-5 | Empty copy: *"No tasks yet. Add one above to get started."* (or equivalent) |
| UX-6 | Error copy: *"Could not reach the server. Check your connection and try again."* + retry |
| UX-7 | Mobile-first; usable at 320px |

---

## Delivery & Test Constraints (from epics/architecture)

These map to epics FR27–FR32 and Epic 1 — not end-user product features.

- Monorepo: `packages/web` (Vite react-ts), `packages/api` (Fastify TS), `e2e/` or root tests
- Vitest: unit tests in web + api packages
- Playwright: E2E at root; covers create, complete, delete, empty, error, show/hide completed
- Co-located tests alongside implementation
- Docker Compose: `db`, `api`, `web`; `docker compose up` documented
- Prisma + PostgreSQL; migrations on API start

---

## Future Considerations (architecture hooks)

- Auth middleware slot on API routes
- Versioned API prefix (`/api/v1/...`)
- Pagination on `GET /api/todos` when list grows

---

## PRD ↔ Epics FR Mapping

| PRD FR | Epics FR(s) | Notes |
|--------|-------------|-------|
| FR-1 | FR1 | Active list on load |
| FR-2 | FR2 | Loading |
| FR-3 | FR3, FR15 | Empty state |
| FR-4 | FR4, FR12 | Add + persist |
| FR-5 | FR5, FR17 | Validation |
| FR-6 | FR6 | Length limit |
| FR-7 | FR7 | Toggle |
| FR-8 | FR8 | Hide on complete |
| FR-9 | FR9 | Uncomplete |
| FR-10 | FR10 | Completed styling |
| FR-11 | FR11 | Delete |
| FR-12 | FR13 | Show/hide |
| FR-13 | FR14 | Count optional |
| FR-14 | FR16 | Global error |
| FR-15 | FR18 | No blank screens |
| FR-16 | FR19 | GET todos |
| FR-17 | FR20 | POST |
| FR-18 | FR21 | PATCH |
| FR-19 | FR22 | DELETE |
| FR-20 | FR23 | Health |
| FR-21 | FR24 | Error shape |
| FR-22 | FR25 | Responsive |
| FR-23 | FR26 | Keyboard a11y |
| FR-24 | FR12 | Persistence |
| — | FR27–FR32 | Test/scaffold — epics only |
