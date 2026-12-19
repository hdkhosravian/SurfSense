"""Transaction-scoped PostgreSQL Row-Level Security (RLS) session contexts."""

from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Any

from security_guard.validators import validate_safe_id


@asynccontextmanager
async def tenant_session(session_factory: Any, uid: str) -> AsyncIterator[Any]:
    """Open an async transaction bound to app.current_uid for NOBYPASSRLS enforcement."""
    safe_uid = validate_safe_id(uid, "uid")
    from sqlalchemy import text

    async with session_factory() as session:
        async with session.begin():
            # SET LOCAL scopes app.current_uid strictly to this transaction, safe with pooled connections.
            await session.execute(
                text("SELECT set_config('app.current_uid', :uid, true)"),
                {"uid": safe_uid},
            )
            yield session


@asynccontextmanager
async def worker_session(session_factory: Any) -> AsyncIterator[Any]:
    """Open an async transaction for the dedicated lenz_worker role (outbox drain & blob GC)."""
    async with session_factory() as session:
        async with session.begin():
            yield session
