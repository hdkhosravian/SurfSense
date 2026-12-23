"""Guessing the password of one account must stop, also when each guess comes from another address."""

from __future__ import annotations

from types import SimpleNamespace

import pytest
from fastapi import HTTPException

from auth.router import limit_password_attempts
from security_guard.rate_limit import RateLimiter


def _request() -> SimpleNamespace:
    return SimpleNamespace(app=SimpleNamespace(state=SimpleNamespace(rate_limiter=RateLimiter())))


async def test_the_eleventh_check_in_ten_minutes_is_refused() -> None:
    request = _request()
    for _ in range(10):
        await limit_password_attempts(request, "person@example.com")
    with pytest.raises(HTTPException) as refused:
        await limit_password_attempts(request, "person@example.com")
    assert refused.value.status_code == 429 and int(refused.value.headers["Retry-After"]) > 0
    # Another account is not held back by it.
    await limit_password_attempts(request, "other@example.com")


async def test_without_a_limiter_nothing_is_refused() -> None:
    request = SimpleNamespace(app=SimpleNamespace(state=SimpleNamespace()))
    for _ in range(30):
        await limit_password_attempts(request, "person@example.com")


def test_registration_is_closed_unless_it_is_asked_for() -> None:
    from auth.settings import AuthSettings

    assert not AuthSettings(env={}).allow_self_registration
    assert AuthSettings(env={"ALLOW_SELF_REGISTRATION": "true"}).allow_self_registration
