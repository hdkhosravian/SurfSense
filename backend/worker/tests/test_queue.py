from __future__ import annotations

import asyncio
from typing import Any

import pytest

from ingestion import index_build
from ingestion.pipeline import JOB_TIMEOUT_SECONDS
from worker import tasks
from worker.queue import connect_queue, queue_settings


def test_a_redis_that_hangs_cannot_hang_a_request() -> None:
    options = connect_queue("redis://:secret@example.test:6379/0").connection_pool.connection_kwargs
    assert options["socket_timeout"] and options["socket_connect_timeout"]
    assert queue_settings("redis://example.test:6379/0").conn_timeout >= 5


async def test_the_api_can_start_before_redis_and_connects_when_it_needs_to() -> None:
    queue = connect_queue("redis://127.0.0.1:1/0")
    with pytest.raises(Exception, match="(?i)connect"):
        await queue.enqueue_job("run_ingestion_job", {}, _job_id="job_1")
    await queue.aclose()


def test_a_killed_worker_does_not_lock_its_jobs_for_a_day() -> None:
    """arq locks every job for as long as the longest function may run."""
    worker = tasks.WorkerSettings
    longest = max([worker.job_timeout, *(getattr(f, "timeout_s", None) or 0 for f in worker.functions)])
    assert longest <= JOB_TIMEOUT_SECONDS + 60


async def test_an_index_build_does_not_hold_a_queue_slot(monkeypatch: pytest.MonkeyPatch) -> None:
    release = asyncio.Event()

    async def _build(**_: Any) -> str:
        await release.wait()
        return "active"

    monkeypatch.setattr(index_build, "build_index", _build)
    pool = type("Pool", (), {"session_factory": None})()
    await asyncio.wait_for(
        tasks.run_index_build_job({"db_pool": pool, "qdrant": None, "redis_client": None}, "idx_1", "user_1"), 1
    )
    assert index_build._builds_here
    await index_build.stop_builds_here()
    assert not index_build._builds_here
