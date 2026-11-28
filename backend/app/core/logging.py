"""Structured logging baseline for the Ardhi Market API."""

import logging
import sys


def configure_logging(level: str = "INFO") -> None:
    """Configure root application logging format and level."""
    logging.basicConfig(
        level=getattr(logging, level.upper(), logging.INFO),
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
        stream=sys.stdout,
        force=True,
    )

