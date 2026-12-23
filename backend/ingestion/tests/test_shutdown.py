"""A job that runs inside the API process must not outlive the connections it uses."""

from __future__ import annotations

import asyncio
from types import SimpleNamespace

from ingestion.router import stop_jobs_here


async def test_jobs_of_this_process_end_at_shutdown() -> None:
    job = asyncio.create_task(asyncio.sleep(3600))
    state = SimpleNamespace(ingestion_tasks={"job": job})
    await stop_jobs_here(state)
    assert job.cancelled()
    # A process that never ran a job has nothing to stop.
    await stop_jobs_here(SimpleNamespace())
