"""Security configuration foundations.

NOTE: Authentication and authorization are explicitly out of scope for Phase 0.
This module defines configuration validation hooks and constants that future
authentication phases will build upon without exposing secrets in code.
"""

from app.core.config import Settings

DEFAULT_DEV_SECRET_PLACEHOLDER = "change-me-in-env-before-auth-phase"


def validate_security_baseline(settings: Settings) -> None:
    """Reject insecure placeholder secrets outside local development and test."""
    if settings.environment in {"staging", "production"} and (
        settings.secret_key == DEFAULT_DEV_SECRET_PLACEHOLDER
        or "change_me" in settings.secret_key.lower()
        or "replace-with" in settings.secret_key.lower()
    ):
        raise ValueError(
            "A secure SECRET_KEY must be configured via environment variables "
            f"for the '{settings.environment}' environment."
        )

