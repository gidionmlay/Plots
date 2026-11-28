"""Synchronous SQLAlchemy engine and session lifecycle management.

Synchronous SQLAlchemy 2.0 with psycopg v3 is chosen for Phase 0 to maintain
clean compatibility with Alembic migrations and future PostGIS/GeoAlchemy2 models
without unnecessary async driver complexity.
"""

from collections.abc import Generator

from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings

settings = get_settings()

engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,
    future=True,
)

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
)


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a scoped database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_database_connection() -> tuple[bool, str | None]:
    """Verify live database connectivity by executing SELECT 1.

    Returns a tuple of (is_connected, error_message).
    """
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return True, None
    except Exception as exc:  # noqa: BLE001
        return False, str(exc)

