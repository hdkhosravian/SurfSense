"""Request limits follow the account, so a forged or shared address changes nothing for a signed-in person."""

from __future__ import annotations

from types import SimpleNamespace

from starlette.datastructures import Headers

from server.app import limit_subject


class _Verifier:
    async def verify(self, token: str) -> SimpleNamespace:
        if token != "good":
            raise ValueError("bad token")
        return SimpleNamespace(uid="usr_1")


def _app(verifier: object | None = _Verifier()) -> SimpleNamespace:
    return SimpleNamespace(state=SimpleNamespace(token_verifier=verifier))


def _scope(address: str) -> dict:
    return {"type": "http", "client": (address, 1234), "headers": []}


async def test_a_signed_in_person_is_counted_by_account_from_any_address() -> None:
    one = await limit_subject(_app(), _scope("10.0.0.1"), Headers({"authorization": "Bearer good", "x-forwarded-for": "1.1.1.1"}))
    two = await limit_subject(_app(), _scope("10.0.0.2"), Headers({"authorization": "bearer good", "x-forwarded-for": "2.2.2.2"}))
    assert one == two == "user:usr_1"


async def test_no_token_or_a_bad_one_is_counted_by_address() -> None:
    for headers in ({}, {"authorization": "Bearer forged"}, {"authorization": "Basic abc"}):
        assert await limit_subject(_app(), _scope("10.0.0.9"), Headers(headers)) == "10.0.0.9"
    assert await limit_subject(_app(None), _scope("10.0.0.9"), Headers({"authorization": "Bearer good"})) == "10.0.0.9"
