"""Shared Pytest fixtures for Ardhi Market API tests."""

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


@pytest.fixture
def test_settings() -> Settings:
    """Return isolated Settings instance for test execution."""
    return Settings(
        environment="test",
        debug=True,
        secret_key="test-secret-key-not-for-production",
        cors_origins="http://localhost:3000",
    )


@pytest.fixture
def client(test_settings: Settings) -> TestClient:
    """Return a FastAPI TestClient bound to an isolated app instance."""
    app = create_app(custom_settings=test_settings)
    return TestClient(app)

