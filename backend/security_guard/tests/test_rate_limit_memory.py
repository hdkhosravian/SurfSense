"""Without Redis each process counts by itself, in a table of limited size."""

from __future__ import annotations

from security_guard import rate_limit
from security_guard.rate_limit import RateLimiter


def test_a_short_window_does_not_reset_a_long_count_when_the_table_is_full(monkeypatch) -> None:
    clock = [1000.0]
    monkeypatch.setattr(rate_limit.time, "monotonic", lambda: clock[0])
    limiter = RateLimiter(max_memory_buckets=2)

    # Two wrong passwords on one account, counted over ten minutes.
    for _ in range(2):
        assert limiter._check_memory("password_attempts:a", 2, 600).allowed
    limiter._check_memory("general:1.1.1.1", 180, 60)

    # Five minutes later the table is full and a new visitor arrives. The minute-long bucket is over; the
    # ten-minute one is not.
    clock[0] += 300
    limiter._check_memory("general:2.2.2.2", 180, 60)
    assert not limiter._check_memory("password_attempts:a", 2, 600).allowed
