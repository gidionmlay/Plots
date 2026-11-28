"""Tests for health and readiness endpoints."""

from fastapi.testclient import TestClient


def test_health_endpoint_returns_ok(client: TestClient) -> None:
    """GET /api/health/ returns exact expected liveness payload."""
    response = client.get("/api/health/")
    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "ardhi-market-api",
    }


def test_readiness_endpoint_reports_unavailable_when_db_unreachable(
    client: TestClient, monkeypatch
) -> None:
    """GET /api/v1/health/ready returns 503 when database check fails."""
    monkeypatch.setattr(
        "app.api.v1.endpoints.health.check_database_connection",
        lambda: (False, "connection refused"),
    )
    response = client.get("/api/v1/health/ready")
    assert response.status_code == 503
    payload = response.json()
    assert payload["status"] == "not_ready"
    assert payload["database"] == "unavailable"


def test_readiness_endpoint_reports_ready_when_db_connected(
    client: TestClient, monkeypatch
) -> None:
    """GET /api/v1/health/ready returns 200 when database check succeeds."""
    monkeypatch.setattr(
        "app.api.v1.endpoints.health.check_database_connection",
        lambda: (True, None),
    )
    response = client.get("/api/v1/health/ready")
    assert response.status_code == 200
    assert response.json() == {
        "status": "ready",
        "service": "ardhi-market-api",
        "database": "connected",
        "detail": None,
    }

