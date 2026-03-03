"""
Database configuration for the FastAPI backend.

This module sets up SQLAlchemy ORM connectivity for PostgreSQL and exposes:
- `engine`: core DB engine
- `SessionLocal`: session factory for request-scoped sessions
- `Base`: declarative base for ORM models
- `get_db()`: FastAPI dependency for session lifecycle management
"""

from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, Session
DATABASE_URL = "postgresql://postgres:post123@localhost:5432/women_health_db"


# PostgreSQL connection string.
# Replace YOUR_PASSWORD with the actual local PostgreSQL password.
DATABASE_URL = "postgresql://postgres:postgres123@127.0.0.1:5432/women_health_db"
print("DATABASE_URL =", DATABASE_URL)

# SQLAlchemy engine:
# - `pool_pre_ping=True` helps recover gracefully from stale connections.
# - `future=True` enables SQLAlchemy 2.x style behavior.
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    future=True,
)


# Session factory used to create independent DB sessions per request/task.
# - `autocommit=False`: explicit commits are required.
# - `autoflush=False`: flush only when needed for better control.
SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    future=True,
)


# Base class for all ORM models.
# Example model usage:
# class User(Base):
#     __tablename__ = "users"
#     ...
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency that provides a SQLAlchemy session per request.

    Usage:
        @app.get("/items")
        def list_items(db: Session = Depends(get_db)):
            ...

    Ensures session is always closed after request handling.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
