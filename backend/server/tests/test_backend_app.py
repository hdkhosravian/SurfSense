"""What the app promises before any feature router: health, private errors, no API description, CORS."""

import pytest
from fastapi import APIRouter
from fastapi.testclient import TestClient
from pydantic import BaseModel

from server.app import backend_app

SITE = "https://research.example.com"
SECRET = "never-echoed-4f0c"


class Note(BaseModel):
    text: str


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setenv("NEXT_FRONTEND_URL", SITE)
    router = APIRouter()

    @router.post("/api/v2/note")
    @router.post("/note")
    async def note(body: Note) -> dict[str, str]:
        return {"text": body.text}

    return TestClient(backend_app(router))


def test_the_health_check_answers(client: TestClient) -> None:
    assert client.get("/health").text == "ok"


def test_a_refused_api_body_echoes_nothing(client: TestClient) -> None:
    """An API body can carry a password or a vault passphrase."""
    reply = client.post("/api/v2/note", json={"password": SECRET})

    assert reply.status_code == 422
    assert SECRET not in reply.text
    assert all(set(error) == {"type", "loc", "msg"} for error in reply.json()["detail"])


def test_a_body_refused_outside_the_api_keeps_fastapis_answer(client: TestClient) -> None:
    reply = client.post("/note", json={"title": "kept"})

    assert reply.status_code == 422
    assert reply.json()["detail"][0]["input"] == {"title": "kept"}


def test_the_backend_publishes_no_api_description(client: TestClient) -> None:
    assert [client.get(p).status_code for p in ("/docs", "/redoc", "/openapi.json")] == [404] * 3


@pytest.mark.parametrize(("origin", "allowed"), [(SITE, SITE), ("https://elsewhere.example", None)])
def test_only_the_configured_site_may_call_the_api(client: TestClient, origin: str, allowed: str | None) -> None:
    preflight = client.options("/api/v2/note", headers={"Origin": origin, "Access-Control-Request-Method": "POST"})

    assert preflight.headers.get("access-control-allow-origin") == allowed
