"""The one way to connect to Redis, for the job queue, the rate limits and the embedding cache."""

from __future__ import annotations

from dataclasses import replace

from arq.connections import ArqRedis, RedisSettings

_CONNECT_SECONDS = 5
# Without a limit, a Redis that hangs would hold every request that checks a rate limit.
_ANSWER_SECONDS = 5


def connect_queue(url: str) -> ArqRedis:
    """Return a client that connects on first use, so it also recovers when Redis starts late or restarts."""
    return ArqRedis.from_url(
        url,
        socket_connect_timeout=_CONNECT_SECONDS,
        socket_timeout=_ANSWER_SECONDS,
        health_check_interval=30,
    )


def queue_settings(url: str) -> RedisSettings:
    return replace(RedisSettings.from_dsn(url), conn_timeout=_CONNECT_SECONDS)
