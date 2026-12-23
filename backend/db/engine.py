"""Async SQLAlchemy 2.0 + asyncpg engine, health ping, and session factory lifecycle."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from db.settings import DatabaseSettings


@dataclass(slots=True)
class DatabasePool:
    engine: Any
    session_factory: Any

    async def ping(self) -> bool:
        """Execute lightweight SELECT 1 health check against PostgreSQL."""
        from sqlalchemy import text

        try:
            async with self.engine.connect() as conn:
                await conn.execute(text("SELECT 1"))
            return True
        except Exception:
            return False

    async def close(self) -> None:
        await self.engine.dispose()


def create_database_pool(
    settings: DatabaseSettings | None = None,
    *,
    use_worker_url: bool = False,
) -> DatabasePool | None:
    """Create the async PostgreSQL engine; returns None when URL is unset."""
    cfg = settings or DatabaseSettings()
    url = cfg.worker_database_url if use_worker_url else cfg.database_url
    if not url:
        return None

    from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

    app_name = "lenz-research-worker" if use_worker_url else "lenz-research-backend"
    engine = create_async_engine(
        url,
        pool_size=cfg.pool_size,
        max_overflow=cfg.max_overflow,
        pool_pre_ping=True,
        echo=cfg.echo_sql,
        hide_parameters=True,  # an error message would otherwise carry document text into the logs
        connect_args={
            "server_settings": {
                "application_name": app_name,
                "statement_timeout": str(cfg.statement_timeout_ms),
            }
        },
    )
    session_factory = async_sessionmaker(
        bind=engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False,
    )
    return DatabasePool(engine=engine, session_factory=session_factory)
