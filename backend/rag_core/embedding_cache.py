"""Keeps vectors in Redis, so the same text is not sent to the model twice."""

from __future__ import annotations

import logging
import sys
from array import array
from typing import Any

logger = logging.getLogger(__name__)

_KEEP_SECONDS = 7 * 86400
# The job queue shares this Redis, which refuses every write when it is full.
_CACHE_SHARE = 0.5


def _pack(vector: list[float]) -> bytes:
    numbers = array("f", vector)
    if sys.byteorder == "big":
        numbers.byteswap()
    return numbers.tobytes()


def _unpack(raw: bytes | None, dimensions: int) -> list[float] | None:
    if not raw or len(raw) % 4 or (dimensions > 0 and len(raw) != dimensions * 4):
        return None
    numbers = array("f", raw)
    if sys.byteorder == "big":
        numbers.byteswap()
    return numbers.tolist()


async def read_vectors(redis: Any | None, keys: list[str], *, dimensions: int) -> list[list[float] | None]:
    if redis is None or not keys:
        return [None] * len(keys)
    try:
        return [_unpack(raw, dimensions) for raw in await redis.mget(keys)]
    except Exception as exc:
        logger.warning("The embedding cache cannot be read: %s", type(exc).__name__)
        return [None] * len(keys)


async def write_vectors(redis: Any | None, vectors: dict[str, list[float]]) -> None:
    if redis is None or not vectors:
        return
    try:
        memory = await redis.info("memory")
        limit = int(memory.get("maxmemory") or 0)
        if limit and int(memory["used_memory"]) >= limit * _CACHE_SHARE:
            return
        pipe = redis.pipeline(transaction=False)
        for key, vector in vectors.items():
            pipe.setex(key, _KEEP_SECONDS, _pack(vector))
        await pipe.execute()
    except Exception as exc:
        logger.warning("The embedding cache cannot be written: %s", type(exc).__name__)
