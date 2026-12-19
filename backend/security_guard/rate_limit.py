"""Redis-backed sliding-window rate limiter with atomic Lua script and bounded in-memory fallback."""

from __future__ import annotations

import math
import time
import uuid
from collections import deque
from dataclasses import dataclass
from typing import Any

# Atomic sliding-window check-and-record Lua script to eliminate multi-pipeline races.
# KEYS[1] = sorted set key
# ARGV[1] = now (float seconds)
# ARGV[2] = window_seconds (int)
# ARGV[3] = limit (int)
# ARGV[4] = unique member id
# Returns {allowed (1|0), remaining, retry_after_sec}
_SLIDING_WINDOW_LUA = """
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]
local cutoff = now - window

redis.call('ZREMRANGEBYSCORE', key, '-inf', cutoff)
local count = redis.call('ZCARD', key)

if count >= limit then
    local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
    local retry = window
    if oldest and oldest[2] then
        retry = math.max(1, math.ceil(tonumber(oldest[2]) + window - now))
    end
    return {0, 0, retry}
end

redis.call('ZADD', key, now, member)
redis.call('EXPIRE', key, window + 5)
return {1, math.max(0, limit - count - 1), 0}
"""


@dataclass(frozen=True, slots=True)
class RateLimitResult:
    allowed: bool
    remaining: int
    retry_after_sec: int


class RateLimiter:
    """Sliding-window rate limiter using atomic Redis Lua when available, else local deques."""

    def __init__(self, redis_client: Any | None = None, max_memory_buckets: int = 8192) -> None:
        self._redis = redis_client
        self._max_memory_buckets = max_memory_buckets
        self._buckets: dict[str, deque[float]] = {}

    async def check(self, key: str, limit: int, window_seconds: int) -> RateLimitResult:
        if self._redis is not None:
            try:
                return await self._check_redis(key, limit, window_seconds)
            except Exception:
                # Degrade gracefully to local memory limiter if Redis is transiently unreachable.
                pass
        return self._check_memory(key, limit, window_seconds)

    async def _check_redis(self, key: str, limit: int, window_seconds: int) -> RateLimitResult:
        now = time.time()
        redis_key = f"lenz:rl:{key}"
        member = f"{now:.6f}:{uuid.uuid4().hex[:12]}"

        result = await self._redis.eval(
            _SLIDING_WINDOW_LUA,
            1,
            redis_key,
            f"{now:.6f}",
            str(window_seconds),
            str(limit),
            member,
        )
        allowed = bool(int(result[0]))
        remaining = int(result[1])
        retry_after = int(result[2])
        return RateLimitResult(
            allowed=allowed,
            remaining=remaining,
            retry_after_sec=retry_after,
        )

    def _check_memory(self, key: str, limit: int, window_seconds: int) -> RateLimitResult:
        now = time.monotonic()
        cutoff = now - window_seconds

        if len(self._buckets) >= self._max_memory_buckets and key not in self._buckets:
            # First drop idle/expired buckets; only then evict the least-recently-active key.
            expired_keys = [k for k, dq in self._buckets.items() if not dq or dq[-1] <= cutoff]
            for k in expired_keys:
                self._buckets.pop(k, None)
            if len(self._buckets) >= self._max_memory_buckets:
                lru_key = min(self._buckets.items(), key=lambda item: item[1][-1] if item[1] else 0.0)[0]
                self._buckets.pop(lru_key, None)

        bucket = self._buckets.setdefault(key, deque())
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()

        if len(bucket) >= limit:
            retry_after = max(1, math.ceil(bucket[0] + window_seconds - now))
            return RateLimitResult(allowed=False, remaining=0, retry_after_sec=retry_after)

        bucket.append(now)
        return RateLimitResult(
            allowed=True,
            remaining=max(0, limit - len(bucket)),
            retry_after_sec=0,
        )
