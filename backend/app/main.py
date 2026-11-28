"""Ardhi Market FastAPI application entrypoint."""

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.router import api_router
from app.core.config import Settings, get_settings
from app.core.logging import configure_logging
from app.core.security import validate_security_baseline
from app.schemas.health import HealthResponse


def create_app(custom_settings: Settings | None = None) -> FastAPI:
    """Create and configure the FastAPI application instance."""
    settings = custom_settings or get_settings()
    configure_logging(settings.log_level)
    validate_security_baseline(settings)

    app = FastAPI(
        title=settings.app_name,
        description=(
            "Backend REST API for Ardhi Market — Tanzania land marketplace "
            "and broker management platform."
        ),
        version=settings.app_version,
        openapi_url=f"{settings.api_v1_prefix}/openapi.json",
        docs_url=f"{settings.api_v1_prefix}/docs",
        redoc_url=f"{settings.api_v1_prefix}/redoc",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "Accept-Language"],
    )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            content={
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "Request validation failed.",
                    "details": exc.errors(),
                }
            },
        )

    @app.get(
        "/api/health/",
        response_model=HealthResponse,
        tags=["health"],
        summary="Application liveness health check",
    )
    def health_check() -> HealthResponse:
        """Confirm the API service process is running.

        Does not report database status; use /api/v1/health/ready for dependency checks.
        """
        return HealthResponse(status="ok", service=settings.service_name)

    app.include_router(api_router, prefix=settings.api_v1_prefix)

    return app


app = create_app()

