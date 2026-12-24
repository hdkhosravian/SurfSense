"""Runs the worker's periodic work inside the API process when there is no Redis."""

from __future__ import annotations

import asyncio
import logging
import os
import time
from typing import Any

from db.engine import create_database_pool
from db.settings import DatabaseSettings
from ingestion.failed_jobs import sweep_stale_jobs
from ingestion.index_build import builds_without_a_worker, start_build_here
from ingestion.pipeline import JOB_TIMEOUT_SECONDS
from worker.tasks import drain_outbox_cron, recompile_ended_gates_cron, resume_full_reviews_cron, sweep_blobs_cron

logger = logging.getLogger("lenz.maintenance")

_EVERY_SECONDS = 30
_BLOBS_EVERY_SECONDS = 3600


async def run_maintenance(state: Any) -> None:
    # Row-level security hides other people's rows from the API's own role.
    if not os.environ.get("WORKER_DATABASE_URL", "").strip():
        logger.warning("WORKER_DATABASE_URL is not set: deletions will not reach Qdrant or the file store")
        return
    pool = create_database_pool(DatabaseSettings(), use_worker_url=True)
    ctx = {
        "db_pool": pool,
        "qdrant": state.qdrant,
        "blob_settings": state.blob_settings,
        "blob_drivers": state.blob_drivers,
    }

    async def _runs_here(job_id: str) -> bool:
        return job_id in getattr(state, "ingestion_tasks", {})

    async def _sweep_jobs(_: dict[str, Any]) -> int:
        return await sweep_stale_jobs(
            pool.session_factory, older_than_seconds=JOB_TIMEOUT_SECONDS + 60, is_alive=_runs_here
        )

    async def _resume_index_builds(_: dict[str, Any]) -> None:
        for index_id, owner_id in await builds_without_a_worker(pool.session_factory):
            start_build_here(
                index_id=index_id,
                owner_id=owner_id,
                session_factory=pool.session_factory,
                qdrant=state.qdrant,
                redis_client=None,
            )

    blobs_due = time.monotonic() + _EVERY_SECONDS
    try:
        while True:
            steps = [drain_outbox_cron, recompile_ended_gates_cron, _sweep_jobs, resume_full_reviews_cron]
            if state.qdrant is not None:
                steps.append(_resume_index_builds)
            if time.monotonic() >= blobs_due:
                blobs_due = time.monotonic() + _BLOBS_EVERY_SECONDS
                steps.append(sweep_blobs_cron)
            for step in steps:
                try:
                    await step(ctx)
                except Exception:
                    logger.exception("Maintenance step %s failed; it runs again later", step.__name__)
            await asyncio.sleep(_EVERY_SECONDS)
    finally:
        await pool.close()
