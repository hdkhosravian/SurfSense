from __future__ import annotations

import asyncio
import time

import pytest

import ingestion.parse_in_thread as parsing


@pytest.mark.asyncio
async def test_the_event_loop_keeps_running_and_pdfs_take_turns(monkeypatch: pytest.MonkeyPatch) -> None:
    active = most = 0

    async def slow_parse(*, filename, data, vlm_repair):
        nonlocal active, most
        active += 1
        most = max(most, active)
        time.sleep(0.15)
        active -= 1
        return filename

    monkeypatch.setattr(parsing, "parse_binary_document", slow_parse)
    jobs = [parsing.parse_in_thread(filename=f"{i}.pdf", data=b"", vlm_repair=None) for i in range(3)]
    waiting = asyncio.gather(*jobs)
    ticks = 0
    while not waiting.done():
        await asyncio.sleep(0.01)
        ticks += 1
    assert await waiting == ["0.pdf", "1.pdf", "2.pdf"]
    assert most == 1
    assert ticks > 15


@pytest.mark.asyncio
async def test_page_repair_runs_on_the_callers_loop_and_lets_the_next_pdf_start(monkeypatch: pytest.MonkeyPatch) -> None:
    caller_loop = asyncio.get_running_loop()
    second_started = asyncio.Event()

    async def parse(*, filename, data, vlm_repair):
        if filename == "scan.pdf":
            return await vlm_repair(1, b"png")
        caller_loop.call_soon_threadsafe(second_started.set)
        return filename

    async def repair(page: int, png: bytes) -> str:
        assert asyncio.get_running_loop() is caller_loop
        await asyncio.wait_for(second_started.wait(), 5)
        return "متن"

    monkeypatch.setattr(parsing, "parse_binary_document", parse)
    first = asyncio.create_task(parsing.parse_in_thread(filename="scan.pdf", data=b"", vlm_repair=repair))
    await asyncio.sleep(0.05)
    assert await parsing.parse_in_thread(filename="next.pdf", data=b"", vlm_repair=repair) == "next.pdf"
    assert await first == "متن"
