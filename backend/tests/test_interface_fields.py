"""lib/api-fields.json lists every request field the API accepts; the interface's tests check their payloads with it.

After changing a request body, refresh it: cd backend && UPDATE_API_FIELDS=1 uv run pytest tests/test_interface_fields.py
"""

from __future__ import annotations

import json
import os
from pathlib import Path

import pytest
from fastapi import FastAPI

from server.v2_api import v2_api

FIELDS_FILE = Path(__file__).parents[2] / "lib" / "api-fields.json"


def _accepted_fields() -> dict[str, list[str]]:
    app = FastAPI()
    app.include_router(v2_api())
    spec = app.openapi()
    fields: dict[str, list[str]] = {}
    for path, operations in spec["paths"].items():
        for method, operation in operations.items():
            content = operation.get("requestBody", {}).get("content", {}).get("application/json")
            schema = (content or {}).get("schema", {})
            if "$ref" not in schema:
                continue
            body = spec["components"]["schemas"][schema["$ref"].rsplit("/", 1)[-1]]
            if body.get("additionalProperties") is False:
                fields[f"{method.upper()} {path.removeprefix('/api/v2')}"] = sorted(body.get("properties", {}))
    return dict(sorted(fields.items()))


@pytest.mark.skipif(not FIELDS_FILE.parent.is_dir(), reason="the interface is not in this checkout")
def test_the_interface_knows_the_accepted_fields():
    accepted = _accepted_fields()
    if os.environ.get("UPDATE_API_FIELDS") == "1":
        FIELDS_FILE.write_text(json.dumps(accepted, indent=2) + "\n", encoding="utf-8")
    assert json.loads(FIELDS_FILE.read_text(encoding="utf-8")) == accepted
