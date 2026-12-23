"""Runs the document parsers off the event loop, so a long file does not stop everything else."""

from __future__ import annotations

import asyncio
import threading
from concurrent.futures import ThreadPoolExecutor

from rag_core.binary_parser import BinaryParseResult, VlmRepairCallback, parse_binary_document

# Its own pool: threads that wait for a vision model must not use up the shared one.
_THREADS = ThreadPoolExecutor(max_workers=8, thread_name_prefix="parse")
# PyMuPDF is not safe to run in two threads at once.
_PDF_LOCK = threading.Lock()


async def parse_in_thread(
    *, filename: str, data: bytes, vlm_repair: VlmRepairCallback | None
) -> BinaryParseResult:
    # shortcut: a thread cannot be stopped, so a PDF that never ends blocks later PDFs until the
    # worker restarts; run parsers in a child process if that happens in practice.
    loop = asyncio.get_running_loop()

    def _parse() -> BinaryParseResult:
        lock = _PDF_LOCK if filename.lower().endswith(".pdf") else threading.Lock()
        lock.acquire()
        held = True

        def _release() -> None:
            nonlocal held
            if held:
                held = False
                lock.release()

        async def _repair(page_number: int, png: bytes) -> str:
            _release()  # every page is rendered by now, so another PDF may start during the model calls
            call = asyncio.run_coroutine_threadsafe(vlm_repair(page_number, png), loop)
            return await asyncio.wrap_future(call)

        try:
            return asyncio.run(
                parse_binary_document(
                    filename=filename, data=data, vlm_repair=_repair if vlm_repair is not None else None
                )
            )
        finally:
            _release()

    return await loop.run_in_executor(_THREADS, _parse)
