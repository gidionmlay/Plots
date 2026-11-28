"""Tests for FastAPI application initialization, OpenAPI, and configuration."""

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


def test_openapi_schema_is_served_under_v1(client: TestClient) -> None:
    """OpenAPI specification is available at /api/v1/openapi.json."""
    response = client.get("/api/v1/openapi.json")
    assert response.status_code == 200
    schema = response.json()
    assert schema["info"]["title"] == "Ardhi Market API"
    assert "/api/health/" in schema["paths"]
    assert "/api/v1/health/ready" in schema["paths"]


def test_cors_allows_configured_origin(client: TestClient) -> None:
    """CORS preflight returns allow-origin header for configured frontend origin."""
    response = client.options(
        "/api/health/",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:3000"


def test_api_prefix_validation() -> None:
    """Settings rejects api_v1_prefix that does not start with '/'."""
    with pytest.raises(ValueError, match="api_v1_prefix"):
        Settings(api_v1_prefix="api/v1")


def test_production_rejects_default_placeholder_secret() -> None:
    """Security baseline rejects placeholder SECRET_KEY in production."""
    bad_settings = Settings(environment="production")
    with pytest.raises(ValueError, match="SECRET_KEY"):
        create_app(custom_settings=bad_settings)

