"""ARQ background tasks: 7-stage ingestion DAG, transactional Qdrant outbox drain, and 24h blob GC."""

from __future__ import annotations

import logging
import os
from typing import Any

from arq.connections import RedisSettings
from arq.cron import cron

from blob_store.factory import create_driver_registry
from blob_store.gc import sweep_orphaned_blobs
from blob_store.settings import BlobStoreSettings
from db.engine import create_database_pool
from db.rls import worker_session
from db.settings import DatabaseSettings
from ingestion.pipeline import run_seven_stage_ingestion
from qdrant_store.client import QdrantVectorStore
from qdrant_store.outbox_sync import drain_vector_outbox
from qdrant_store.settings import QdrantSettings

logger = logging.getLogger("lenz.worker")


async def startup(ctx: dict[str, Any]) -> None:
    """Initialize worker-scoped PostgreSQL pool (lenz_worker role), Qdrant gRPC client, BlobStore, and Redis."""
    db_settings = DatabaseSettings()
    ctx["db_pool"] = create_database_pool(db_settings, use_worker_url=True)
    ctx["blob_settings"] = BlobStoreSettings()
    ctx["blob_drivers"] = create_driver_registry(ctx["blob_settings"])

    qdrant_settings = QdrantSettings()
    qdrant = QdrantVectorStore(qdrant_settings)
    ctx["qdrant"] = qdrant
    try:
        await qdrant.ensure_index_collections(
            embedding_index_id=qdrant_settings.default_index_id,
            dimensions=qdrant_settings.default_dimensions,
            bind_active_aliases=True,
        )
    except Exception as exc:
        logger.warning("Qdrant startup collection bootstrap deferred: %s", exc)

    redis_url = os.environ.get("REDIS_URL", "redis://redis:6379/0")
    from redis.asyncio import Redis

    ctx["redis_client"] = Redis.from_url(redis_url)


async def shutdown(ctx: dict[str, Any]) -> None:
    if ctx.get("redis_client") is not None:
        await ctx["redis_client"].close()
    if ctx.get("qdrant") is not None:
        await ctx["qdrant"].close()
    if ctx.get("db_pool") is not None:
        await ctx["db_pool"].close()


async def run_ingestion_job(ctx: dict[str, Any], payload: dict[str, Any]) -> dict[str, Any]:
    """Execute the 7-stage checkpointed ingestion pipeline inside the ARQ worker process."""
    return await run_seven_stage_ingestion(
        **payload,
        session_factory=ctx["db_pool"].session_factory,
        blob_drivers=ctx["blob_drivers"],
        qdrant=ctx["qdrant"],
        redis_client=ctx["redis_client"],
    )


async def drain_outbox_cron(ctx: dict[str, Any]) -> dict[str, int]:
    """Drain pending vector_sync_outbox rows under the worker RLS role without holding locks across Qdrant I/O."""
    pool = ctx.get("db_pool")
    if pool is None or ctx.get("qdrant") is None:
        return {"succeeded": 0, "failed": 0}
    return await drain_vector_outbox(pool.session_factory, ctx["qdrant"], batch_size=100)


async def sweep_blobs_cron(ctx: dict[str, Any]) -> dict[str, int]:
    """Hourly Mark-and-Sweep GC removing orphaned blobs older than 24h and stale .staging files."""
    pool = ctx.get("db_pool")
    if pool is None:
        return {"deleted_blobs": 0, "revived_blobs": 0, "stale_staging_removed": 0}
    settings: BlobStoreSettings = ctx["blob_settings"]
    async with worker_session(pool.session_factory) as session:
        return await sweep_orphaned_blobs(
            session,
            ctx["blob_drivers"],
            grace_hours=settings.gc_grace_hours,
            staging_ttl_hours=settings.staging_ttl_hours,
        )


def _redis_settings_from_env() -> RedisSettings:
    url = os.environ.get("REDIS_URL", "redis://redis:6379/0")
    return RedisSettings.from_dsn(url)


class WorkerSettings:
    functions = [run_ingestion_job]
    cron_jobs = [
        cron(drain_outbox_cron, second={0, 30}),
        cron(sweep_blobs_cron, minute=17),
    ]
    on_startup = startup
    on_shutdown = shutdown
    redis_settings = _redis_settings_from_env()
    max_jobs = int(os.environ.get("ARQ_MAX_JOBS", "8"))
    job_timeout = int(os.environ.get("ARQ_JOB_TIMEOUT_SECONDS", "600"))
    max_tries = int(os.environ.get("ARQ_MAX_TRIES", "3"))
