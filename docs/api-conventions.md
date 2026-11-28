# Ardhi Market — API & Integration Conventions

## 1. API Versioning

- All versioned REST endpoints live under **`/api/v1`**.
- The unversioned liveness endpoint is **`GET /api/health/`** and returns:
  ```json
  {
    "status": "ok",
    "service": "ardhi-market-api"
  }
  ```
- Dependency readiness is checked separately at **`GET /api/v1/health/ready`**, which verifies live database connectivity (`SELECT 1`) and returns HTTP `200` when connected or `503` when unavailable. The liveness endpoint never claims database health.

## 2. Request & Response Conventions

- **Format:** JSON (`application/json`) with UTF-8 encoding.
- **Field naming:** Language-neutral `snake_case` in backend Pydantic schemas and database columns. Never translate API field names or enum keys into Swahili/English UI copy; localize only in the frontend presentation layer.
- **Localization header:** Clients may send `Accept-Language: en` or `Accept-Language: sw` for future localized server messages.
- **Currency & Units:**
  - Prices are stored and transferred as integer TZS amounts (`asking_price_tzs`) to avoid floating-point rounding errors.
  - Areas are transferred in square metres (`approx_area_sqm`) with explicit `boundary_source` metadata.

## 3. Error Handling

Validation and API errors follow a predictable envelope:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "details": []
  }
}
```

- Avoid leaking stack traces or database credentials in production error responses.
- Return standard HTTP status codes (`400`, `401`, `403`, `404`, `409`, `422`, `500`, `503`).

## 4. OpenAPI Specification & Type Generation

- FastAPI automatically serves the OpenAPI 3.1 contract at:
  - JSON schema: `GET /api/v1/openapi.json`
  - Interactive Swagger UI: `GET /api/v1/docs`
  - ReDoc: `GET /api/v1/redoc`
- In subsequent phases, the frontend can generate TypeScript types directly from `/api/v1/openapi.json` (e.g., via `openapi-typescript`) so API contracts stay strictly synchronized.

## 5. Frontend Integration & Mock-Data Boundary

The frontend communicates with data sources strictly through `frontend/src/services/`:

1. **Centralized HTTP Client (`src/services/api-client.ts`):**
   - Reads `NEXT_PUBLIC_API_BASE_URL` from `src/config/env.ts` (never hardcoded).
   - Normalizes network failures and JSON error envelopes into a typed `ApiClientError`.
2. **Repository Interfaces (`src/services/repositories/`):**
   - Define typed contracts (e.g., `PlotRepository`) independent of transport or storage.
3. **Mock Implementation (`src/mocks/`):**
   - Implements the repository interface with clearly tagged `isDemoData: true` sample Tanzania records.
   - Selected via `NEXT_PUBLIC_DATA_SOURCE=mock` (default for initial prototype).
4. **API Implementation (`src/services/repositories/api-*.ts`):**
   - Implements the exact same interface over `apiClient` when `NEXT_PUBLIC_DATA_SOURCE=api`.
5. **UI Isolation:** Components in `src/app/`, `src/components/`, and `src/features/` never import from `src/mocks/` directly and never scatter raw `fetch()` calls.

