# Ardhi Market — Development Setup Guide

## 1. Prerequisites

Ensure the following tools are installed on your machine:

- **Node.js** ≥ 20 (verified with `v24.13.1`) and **npm** (or **pnpm** if installed)
- **Python** ≥ 3.11 (verified with `3.13.5`) with `venv` and `pip`
- **Docker** (or Podman with Docker Compose compatibility) for local PostgreSQL + PostGIS

---

## 2. Database Setup (PostgreSQL + PostGIS)

1. Copy the root environment template:
   ```bash
   cp .env.example .env
   ```
2. Edit `.env` and set your local development credentials (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`).
3. Start the PostGIS database:
   ```bash
   docker compose up -d
   ```
4. Verify the container health and PostGIS extension:
   ```bash
   docker compose ps
   docker compose exec db psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "CREATE EXTENSION IF NOT EXISTS postgis; SELECT PostGIS_Full_Version();"
   ```
5. Stop the database when finished:
   ```bash
   docker compose down
   ```
   *(Persistent data is preserved in the `ardhi_market_pgdata` volume. Use `docker compose down -v` only if you want to wipe local data.)*

---

## 3. Backend Setup (FastAPI)

1. Navigate to `backend/` and create a virtual environment:
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Copy the environment template and ensure `DATABASE_URL` matches your root `.env` credentials:
   ```bash
   cp .env.example .env
   ```
4. Run the development server:
   ```bash
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```
5. Verify endpoints:
   - Liveness health check: `http://127.0.0.1:8000/api/health/`
   - Readiness (database) check: `http://127.0.0.1:8000/api/v1/health/ready`
   - OpenAPI Swagger UI: `http://127.0.0.1:8000/api/v1/docs`
   - OpenAPI JSON schema: `http://127.0.0.1:8000/api/v1/openapi.json`
6. Run backend tests:
   ```bash
   pytest
   ```
7. Alembic migration commands (for future phases when models are added):
   ```bash
   alembic current
   alembic upgrade head
   ```

---

## 4. Frontend Setup (Next.js)

1. Navigate to `frontend/` and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Copy the environment template:
   ```bash
   cp .env.example .env.local
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` (automatically routes to `/en` or `/sw`).
4. Verification commands:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```

