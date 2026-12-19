"""Environment-injected settings for PostgreSQL 17 asyncpg pools, worker pool, and migrations."""

from __future__ import annotations

import os
from collections.abc import Mapping


class DatabaseSettings:
    def __init__(self, env: Mapping[str, str] = os.environ) -> None:
        self.database_url = env.get("DATABASE_URL", "").strip()
        self.worker_database_url = env.get("WORKER_DATABASE_URL", "").strip() or self.database_url
        self.migration_url = env.get("DATABASE_MIGRATION_URL", "").strip() or self.database_url
        self.pool_size = max(2, int(env.get("DB_POOL_SIZE", "15")))
        self.max_overflow = max(2, int(env.get("DB_MAX_OVERFLOW", "25")))
        self.statement_timeout_ms = max(1000, int(env.get("DB_STATEMENT_TIMEOUT_MS", "30000")))
        self.echo_sql = env.get("DB_ECHO_SQL", "false").strip().lower() == "true"
