"""The worker's jobs: ingestion, search-index sync, lost-job recovery, ended access rules and file clean-up."""

from __future__ import annotations

import logging
import os
from typing import Any

from arq.constants import job_key_prefix
from arq.cron import cron

from blob_store.factory import create_driver_registry
from blob_store.gc import sweep_orphaned_blobs
from blob_store.settings import BlobStoreSettings
from db.engine import create_database_pool
from access_control.gate_compiler import recompile_ended_gates
from db.rls import worker_session
from db.settings import DatabaseSettings
from full_review.run import reviews_without_a_worker, start_review_here, stop_reviews_here
from ingestion.failed_jobs import sweep_stale_jobs
from ingestion.pipeline import JOB_TIMEOUT_SECONDS, run_seven_stage_ingestion
from ingestion.index_build import builds_without_a_worker, start_build_here, stop_builds_here
from qdrant_store.client import QdrantVectorStore
from qdrant_store.outbox_sync import drain_vector_outbox
from qdrant_store.settings import QdrantSettings
from worker.queue import connect_queue, queue_settings

logger = logging.getLogger("lenz.worker")

_REDIS_URL = os.environ.get("REDIS_URL", "").strip() or "redis://redis:6379/0"


async def startup(ctx: dict[str, Any]) -> None:
    """Initialize worker-scoped PostgreSQL pool (lenz_worker role), Qdrant gRPC client, BlobStore, and Redis."""
    db_settings = DatabaseSettings()
    ctx["db_pool"] = create_database_pool(db_settings, use_worker_url=True)
    ctx["blob_settings"] = BlobStoreSettings()
    ctx["blob_drivers"] = create_driver_registry(ctx["blob_settings"])

    qdrant_settings = QdrantSettings()
    ctx["qdrant"] = QdrantVectorStore(qdrant_settings) if qdrant_settings.url else None
    if ctx["qdrant"] is not None:
        await ctx["qdrant"].ensure_default_index()

    ctx["redis_client"] = connect_queue(_REDIS_URL)


async def shutdown(ctx: dict[str, Any]) -> None:
    await stop_builds_here()
    await stop_reviews_here()
    if ctx.get("redis_client") is not None:
        await ctx["redis_client"].aclose()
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


async def run_index_build_job(ctx: dict[str, Any], index_id: str, owner_id: str) -> None:
    """Start filling a new embedding index.

    The build can take hours, so it is a task of its own: arq locks every job of a killed worker for as long
    as its slowest function may run. The database records whether the build is alive.
    """
    start_build_here(
        index_id=index_id,
        owner_id=owner_id,
        session_factory=ctx["db_pool"].session_factory,
        qdrant=ctx["qdrant"],
        redis_client=ctx["redis_client"],
    )


async def resume_index_builds_cron(ctx: dict[str, Any]) -> int:
    """Pick up builds that a restart interrupted, or that were requested while the queue was away."""
    pool = ctx.get("db_pool")
    if pool is None or ctx.get("qdrant") is None:
        return 0
    lost = await builds_without_a_worker(pool.session_factory)
    for index_id, owner_id in lost:
        await run_index_build_job(ctx, index_id, owner_id)
    return len(lost)


async def run_full_review_job(ctx: dict[str, Any], review_id: str, asked_by: str) -> None:
    """Start reading every document of a review. Like an index build, it can take hours and is a task of its own."""
    start_review_here(review_id=review_id, asked_by=asked_by, session_factory=ctx["db_pool"].session_factory)


async def resume_full_reviews_cron(ctx: dict[str, Any]) -> int:
    """Pick up reviews that a restart interrupted, or that were requested while the queue was away."""
    pool = ctx.get("db_pool")
    if pool is None:
        return 0
    lost = await reviews_without_a_worker(pool.session_factory)
    for review_id, asked_by in lost:
        await run_full_review_job(ctx, review_id, asked_by)
    return len(lost)


async def drain_outbox_cron(ctx: dict[str, Any]) -> dict[str, int]:
    """Drain pending vector_sync_outbox rows under the worker RLS role without holding locks across Qdrant I/O."""
    pool = ctx.get("db_pool")
    if pool is None or ctx.get("qdrant") is None:
        return {"succeeded": 0, "failed": 0}
    return await drain_vector_outbox(pool.session_factory, ctx["qdrant"], batch_size=100)


async def sweep_stale_jobs_cron(ctx: dict[str, Any]) -> int:
    """Fail jobs whose worker died, or that the queue lost, so their documents do not wait for ever."""
    pool = ctx.get("db_pool")
    if pool is None:
        return 0

    async def _in_queue(job_id: str) -> bool:
        return bool(await ctx["redis"].exists(f"{job_key_prefix}{job_id}"))

    return await sweep_stale_jobs(
        pool.session_factory, older_than_seconds=JOB_TIMEOUT_SECONDS + 60, is_alive=_in_queue
    )


async def recompile_ended_gates_cron(ctx: dict[str, Any]) -> int:
    """When a temporary access rule ends, restore what the member still has."""
    pool = ctx.get("db_pool")
    if pool is None:
        return 0
    async with worker_session(pool.session_factory) as session:
        return await recompile_ended_gates(session)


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


class WorkerSettings:
    functions = [run_ingestion_job, run_index_build_job, run_full_review_job]
    cron_jobs = [
        cron(drain_outbox_cron, second={0, 30}),
        cron(recompile_ended_gates_cron, second={5, 35}),
        cron(sweep_stale_jobs_cron, second=15),
        cron(resume_index_builds_cron, second=45),
        cron(resume_full_reviews_cron, second=50),
        cron(sweep_blobs_cron, minute=17),
    ]
    on_startup = startup
    on_shutdown = shutdown
    redis_settings = queue_settings(_REDIS_URL)
    health_check_interval = 30  # Compose reads the sign of life that arq leaves in Redis
    max_jobs = int(os.environ.get("ARQ_MAX_JOBS", "8"))
    # The pipeline stops itself at its own limit and records why; this one is only a backstop.
    job_timeout = JOB_TIMEOUT_SECONDS + 60
    keep_result = 0  # nobody reads the results, and arq would keep the job's arguments with them
    max_tries = int(os.environ.get("ARQ_MAX_TRIES", "3"))
