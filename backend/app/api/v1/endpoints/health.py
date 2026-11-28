"""Health and readiness endpoints."""

from fastapi import APIRouter, Response, status

from app.core.config import get_settings
from app.db.session import check_database_connection
from app.schemas.health import ReadinessResponse

router = APIRouter(prefix="/health", tags=["health"])


@router.get(
    "/ready",
    response_model=ReadinessResponse,
    summary="Readiness check (verifies database connectivity)",
)
def readiness_check(response: Response) -> ReadinessResponse:
    """Check whether required backend dependencies (PostgreSQL) are reachable."""
    settings = get_settings()
    connected, error = check_database_connection()
    if not connected:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return ReadinessResponse(
            status="not_ready",
            service=settings.service_name,
            database="unavailable",
            detail="Database connection failed." if settings.environment == "production" else error,
        )

    return ReadinessResponse(
        status="ready",
        service=settings.service_name,
        database="connected",
    )

