# Ardhi Market (Prototype)

A broker-first digital land marketplace and broker management platform for Tanzania, structured as an independently maintainable **Next.js + FastAPI + PostgreSQL/PostGIS** monorepo.

> **Current Stage:** Phase 0 — Technical Foundation. Product screens, authentication, and geospatial editing workflows are intentionally deferred to subsequent phases.

---

## Monorepo Architecture

```text
Real-Estate/
├── frontend/          # Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, EN/SW i18n
├── backend/           # FastAPI, Pydantic, SQLAlchemy 2.0, Alembic, Pytest
├── docs/              # Architecture, design system, setup, API conventions, phase reports
├── .agents/           # Project context, rules, and Antigravity UI/UX design skills
├── AGENTS.md          # Project agent instructions
├── docker-compose.yml # Local PostgreSQL 16 + PostGIS 3.4 development service
└── .env.example       # Root database environment variables template
```

## Technology Stack

- **Frontend:** Next.js `16.4.6` (App Router), React `19.3.0`, TypeScript (strict), Tailwind CSS `4.3.3`, shadcn/ui conventions, Plus Jakarta Sans & Inter, English (`en`) + Swahili (`sw`) localization.
- **Backend:** Python `3.13.5`, FastAPI `0.165.0`, Pydantic `2.14.4`, SQLAlchemy `2.1.9`, Alembic `1.20.1`, Psycopg `3.3.9`, Uvicorn `0.55.0`, Pytest `8.4.2`.
- **Database:** PostgreSQL `16.4` + PostGIS `3.4.3` via Docker Compose (`postgis/postgis:16-3.4-alpine`).

---

## Quick Start

### Prerequisites
- Node.js ≥ 20 and npm (or pnpm)
- Python ≥ 3.11 with `venv` and `pip`
- Docker (or Podman with Docker Compose compatibility)

### 1. Database (PostgreSQL + PostGIS)
```bash
cp .env.example .env
docker compose up -d
# Stop database (preserves persistent volume ardhi_market_pgdata):
docker compose down
```
*(Default local host port is `127.0.0.1:5433` to avoid colliding with a host PostgreSQL service on `5432`.)*

### 2. Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
- Liveness check: `http://127.0.0.1:8000/api/health/`
- Readiness (DB) check: `http://127.0.0.1:8000/api/v1/health/ready`
- OpenAPI Docs: `http://127.0.0.1:8000/api/v1/docs`
- Run tests: `pytest`

### 3. Frontend (Next.js)
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```
- App URL: `http://localhost:3000` (redirects to `/en`; Swahili at `/sw`)
- Verification commands:
  ```bash
  npm run typecheck
  npm run lint
  npm run build
  ```

---

## Documentation

- [docs/architecture.md](docs/architecture.md) — Monorepo, backend/frontend layering, and future PostGIS spatial architecture
- [docs/design-system.md](docs/design-system.md) — Brand palette, WCAG AA semantic tokens, typography, spacing, and accessibility
- [docs/development-setup.md](docs/development-setup.md) — Detailed environment and database setup guide
- [docs/api-conventions.md](docs/api-conventions.md) — API versioning, error envelopes, OpenAPI, and mock/API repository boundary
- [docs/phase-0-report.md](docs/phase-0-report.md) — Verified Phase 0 completion report

## Antigravity Project Kit & Safeguards

Project-scoped agent instructions live in `AGENTS.md`, `.agents/project-context.md`, `.agents/rules/design-implementation.md`, and `.agents/skills/` (`product-discovery-to-ux`, `visual-direction-and-brand-system`, `design-system-and-components`, `land-marketplace-ui-implementation`, `geospatial-plot-editor-ux`, `ui-accessibility-and-design-qa`).

Key product safeguards:
- Broker-drawn polygons are **indicative only**, never official cadastral boundaries.
- Never imply legal ownership, title validity, or survey certification without an authoritative process.
- Sample demonstration records are explicitly flagged (`isDemoData: true`) and separated from UI components.
