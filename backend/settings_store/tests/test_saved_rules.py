"""The saved switches and network rules decide, not the request."""

from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from pydantic import ValidationError

from settings_store.egress_rules import MCP_CATEGORIES, MODEL_CATEGORIES, WEB_CATEGORIES, allowed_hosts
from settings_store.offline_mode import refuse_when_offline
from settings_store.router import UpdateSettingsBody, _saved_motion


class _Session:
    def __init__(self, preferences: dict | None) -> None:
        self.row = None if preferences is None else SimpleNamespace(preferences=preferences)

    async def get(self, *_: object) -> SimpleNamespace | None:
        return self.row


@pytest.mark.parametrize(
    ("preferences", "requested", "refused"),
    [
        (None, False, True),
        ({}, False, True),
        ({"airGapped": True}, False, True),
        ({"airGapped": False}, True, True),
        ({"airGapped": False}, False, False),
    ],
)
async def test_the_stricter_of_the_saved_and_the_requested_value_wins(preferences, requested, refused) -> None:
    session = _Session(preferences)
    if not refused:
        await refuse_when_offline(session, "u1", None, requested)
        return
    with pytest.raises(HTTPException) as error:
        await refuse_when_offline(session, "u1", None, requested)
    assert error.value.status_code == 403


def test_a_disabled_host_is_closed_and_an_uncovered_kind_is_open(monkeypatch) -> None:
    monkeypatch.delenv("OPENAI_COMPATIBLE_BASE_URL", raising=False)
    rules = [{"host": "llm.example", "category": "cloud_llm", "enabled": False}]
    assert "llm.example" not in (allowed_hosts(rules, MODEL_CATEGORIES) or set())
    assert allowed_hosts(rules, MODEL_CATEGORIES), "an empty list would mean no limit"
    assert allowed_hosts(rules, WEB_CATEGORIES) is None
    assert allowed_hosts([*rules, {"host": "mcp.example", "category": "mcp", "enabled": True}], MCP_CATEGORIES) == {
        "mcp.example"
    }


def test_a_model_kind_that_no_feature_reads_is_refused() -> None:
    with pytest.raises(ValidationError):
        UpdateSettingsBody.model_validate({"selectedModelsBySlot": {"image_gen": "flux"}})


def test_an_old_boolean_motion_setting_is_still_read() -> None:
    assert [_saved_motion(v) for v in (True, False, "on", None)] == ["on", "off", "on", "system"]
