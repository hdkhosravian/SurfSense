"""Async Alembic migration environment reading DATABASE_MIGRATION_URL or DATABASE_URL."""

from __future__ import annotations

import asyncio
import os
import re
from logging.config import fileConfig
from typing import Any

from alembic import context
from sqlalchemy import event, pool
from sqlalchemy.ext.asyncio import async_engine_from_config

from db.schema import Base

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def _migration_url() -> str:
    return (
        os.environ.get("DATABASE_MIGRATION_URL", "").strip()
        or os.environ.get("DATABASE_URL", "").strip()
    )


def run_migrations_offline() -> None:
    context.configure(
        url=_migration_url(),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def _run_script(cursor: Any, statement: str, parameters: Any, execution: Any) -> bool | None:
    """asyncpg prepares every statement and refuses scripts; send those over its simple protocol."""
    if parameters or not re.search(r";\s*\S", statement):
        return None
    cursor.execute("SELECT 1")  # opens the transaction, so the script commits or rolls back with it
    execution.root_connection.connection.dbapi_connection.run_async(lambda pg: pg.execute(statement))
    return True


def _run_sync_migrations(connection: object) -> None:
    context.configure(connection=connection, target_metadata=target_metadata)
    with context.begin_transaction():
        context.run_migrations()


async def run_migrations_online() -> None:
    cfg = config.get_section(config.config_ini_section) or {}
    cfg["sqlalchemy.url"] = _migration_url()
    connectable = async_engine_from_config(cfg, prefix="sqlalchemy.", poolclass=pool.NullPool)
    event.listen(connectable.sync_engine, "do_execute", _run_script)
    async with connectable.connect() as connection:
        await connection.run_sync(_run_sync_migrations)
    await connectable.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    asyncio.run(run_migrations_online())
