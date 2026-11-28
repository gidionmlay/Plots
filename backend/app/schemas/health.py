"""Health and readiness response schemas."""

from typing import Literal

from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Application liveness response (does not claim database health)."""

    status: Literal["ok"]
    service: str


class ReadinessResponse(BaseModel):
    """Dependency readiness response reflecting live database verification."""

    status: Literal["ready", "not_ready"]
    service: str
    database: Literal["connected", "unavailable"]
    detail: str | None = None

