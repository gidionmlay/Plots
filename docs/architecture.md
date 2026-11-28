# Ardhi Market — System Architecture

## 1. Overview

Ardhi Market is a Tanzania-focused digital land marketplace and broker management platform structured as a **monorepo** with two independently executable and testable applications:

- **`frontend/`** — Next.js App Router (TypeScript, Tailwind CSS, shadcn/ui)
- **`backend/`** — FastAPI (Python, Pydantic, SQLAlchemy 2.0, Alembic, Pytest)
- **Database** — PostgreSQL 16 + PostGIS 3.4 (local development via Docker Compose)

```text
Real-Estate/
├── frontend/          # Independent Next.js App Router web application
├── backend/           # Independent FastAPI REST API application
├── docs/              # Architecture, design system, setup, API, and phase reports
├── .agents/           # Project context, rules, and Antigravity design/dev skills
├── AGENTS.md          # Project agent instructions
├── docker-compose.yml # Local PostgreSQL + PostGIS service
├── .env.example       # Root database environment template
└── README.md          # Monorepo entry documentation
```

## 2. Product Environments (Planned)

The architecture is designed to cleanly separate three future environments while sharing a single design system and API contract:

1. **Broker Workspace** — plot inventory, guided plot registration, indicative boundary drawing, media/document uploads, enquiry management, site visits.
2. **Public Marketplace** — searchable/filterable land discovery, map exploration, plot details, broker contact, inspection requests.
3. **Admin Dashboard** — broker verification review, listing moderation queues, reports, and audit logs.

Phase 0 establishes the technical foundations only; none of these product screens or business workflows are implemented yet.

## 3. Frontend Architecture (`frontend/`)

- **Framework:** Next.js App Router with strict TypeScript.
- **Rendering strategy:** Server Components by default; Client Components (`"use client"`) only where interactivity, browser APIs, or map canvases require them.
- **Directory responsibilities:**
  - `src/app/` — App Router entrypoints, root layout, locale-aware `[locale]` routes (`en`, `sw`), global CSS.
  - `src/components/ui/` — Foundational accessible UI primitives (shadcn/ui conventions).
  - `src/components/shared/` — Application-level shared UI components.
  - `src/features/` — Future domain feature modules (e.g., `plots`, `marketplace`, `moderation`).
  - `src/services/` — Typed API client and repository interfaces decoupling UI from data sources.
  - `src/mocks/` — Clearly labeled demonstration data implementing the same repository interfaces.
  - `src/i18n/` — English (`en`) and Swahili (`sw`) localization config, dictionaries, and loaders.
  - `src/types/` — Shared TypeScript domain and API contract types.
  - `src/config/` — Validated environment configuration (`NEXT_PUBLIC_API_BASE_URL`, data-source toggle).
  - `src/lib/` — Pure utility functions (class merging, formatting helpers).

## 4. Backend Architecture (`backend/`)

- **Framework:** FastAPI served via Uvicorn, versioned under `/api/v1`.
- **Layered separation of concerns:**
  - `app/api/v1/endpoints/` — HTTP transport layer (routing, status codes, dependency injection).
  - `app/schemas/` — Pydantic request/response contracts (also drives OpenAPI 3.1 schema).
  - `app/services/` — Business rules and orchestration (future phases).
  - `app/repositories/` — SQLAlchemy data-access layer (future phases).
  - `app/models/` — SQLAlchemy ORM models inheriting from `app.db.base.Base` (future phases).
  - `app/db/` — Engine, session dependency (`get_db`), declarative `Base` with naming conventions, connectivity check.
  - `app/core/` — Pydantic Settings configuration, structured logging, security baseline validation.

### SQLAlchemy Sync vs. Async Decision

Phase 0 uses **synchronous SQLAlchemy 2.0** with the **psycopg v3** driver (`postgresql+psycopg://`):

- Avoids mixing async drivers with Alembic's synchronous migration runner.
- Integrates cleanly with future `GeoAlchemy2` / PostGIS queries without async dialect edge cases.
- FastAPI automatically executes synchronous `def` path operations in a managed threadpool.

## 5. Database & Future Geospatial Architecture

- **Engine:** PostgreSQL 16 with PostGIS 3.4 (`postgis/postgis:16-3.4-alpine`).
- **Migrations:** Alembic configured in `backend/alembic/`, dynamically reading `DATABASE_URL` from `app.core.config.get_settings()` and discovering models from `app.db.base.Base.metadata`.
- **Spatial Reference System (planned for Phase 2+):**
  - Store plot boundary polygons in PostGIS `geometry(Polygon, 4326)` (WGS 84, longitude/latitude order per GeoJSON RFC 7946).
  - Compute approximate area in square metres using `ST_Area(geom::geography)` on the backend and `Turf.js` on the frontend for live drawing feedback.
  - Preserve full coordinate precision; never silently simplify or round submitted polygons.
- **Boundary Trust Model (mandatory across DB, API, and UI):**
  - Every plot geometry will carry an explicit `boundary_source` / verification state distinguishing:
    1. `broker_drawn` — indicative polygon drawn by broker (never presented as official cadastral survey).
    2. `survey_supported` — supporting survey document uploaded, pending review.
    3. `authoritatively_verified` — confirmed through an approved authoritative process.

## 6. Integration Boundaries

- The frontend never imports backend code or connects directly to PostgreSQL.
- All frontend-to-backend communication flows through `frontend/src/services/` using typed contracts aligned with FastAPI's OpenAPI specification at `/api/v1/openapi.json`.
- During the initial UI prototype, `frontend/src/mocks/` implements the same repository interface so switching to live FastAPI endpoints requires no UI rewrites.

