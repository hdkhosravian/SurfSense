"""What reaches the reader when the model invents a number or is cut off. Runs with LENZ_E2E=1."""

from __future__ import annotations

import json
import threading
import time
from http.server import ThreadingHTTPServer

import pytest

from tests.test_end_to_end import CONTRACT, _Model, _person, client, pytestmark  # noqa: F401


class _Scripted(_Model):
    """Says `text` for every answer and stops for the reason `finish`."""

    text = ""
    finish_reason = "stop"

    def do_POST(self) -> None:
        if self.path.endswith("/embeddings"):
            return super().do_POST()
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        content = "{}" if body.get("response_format") else self.text
        choice = {"message": {"role": "assistant", "content": content}, "finish_reason": self.finish_reason}
        raw = json.dumps({"choices": [choice]}).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)


@pytest.fixture
def ask(client):  # noqa: F811
    server = ThreadingHTTPServer(("127.0.0.1", 0), _Scripted)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/v1"
    _, token = _person(client, "پرسش‌گر")
    client.headers["Authorization"] = f"Bearer {token}"
    workspace_id = client.post("/api/v2/workspaces", json={"name": "عددها"}).json()["workspace"]["id"]
    config = {
        "llmBaseUrl": url,
        "llmModelId": "stand-in",
        "embeddingBaseUrl": url,
        "embeddingModelId": "stand-in",
        "embeddingDimensions": 768,
    }
    assert client.patch(f"/api/v2/workspaces/{workspace_id}", json={"ragConfig": config}).status_code == 200
    sent = client.post(
        "/api/v2/ingestion/upload",
        data={"workspaceId": workspace_id},
        files={"file": ("قرارداد.md", CONTRACT.encode(), "text/markdown")},
    ).json()
    for _ in range(120):
        job = client.get(f"/api/v2/ingestion/jobs/{sent['jobId']}").json()
        if job["status"] in {"ready", "failed"}:
            break
        time.sleep(0.25)
    assert job["status"] == "ready", job

    def answer(text: str, finish: str = "stop") -> dict:
        _Scripted.text, _Scripted.finish_reason = text, finish
        reply = client.post(
            "/api/v2/research/query", json={"workspaceId": workspace_id, "query": "سقف مسئولیت پیمانکار چیست؟"}
        )
        assert reply.status_code == 200, reply.text
        return reply.json()

    yield answer
    server.shutdown()


def test_an_invented_number_never_reaches_the_reader(ask):
    mixed = ask("سقف مسئولیت ۲۰ درصد است [1]. جریمه‌ی تأخیر ۳۷ درصد است [1].")
    assert "سقف مسئولیت ۲۰ درصد است" in mixed["content"], mixed
    assert "جریمه‌ی تأخیر" not in mixed["content"], mixed
    assert "37 درصد" in mixed["numericWarning"], mixed
    assert mixed["numericAudit"]["passed"] is False

    invented = ask("جریمه‌ی تأخیر ۳۷ درصد است [1].")
    assert invented["abstained"] is True, invented


def test_a_reply_that_hit_the_token_limit_says_so(ask):
    whole, cut = ask("سقف مسئولیت ۲۰ درصد است [1]."), ask("سقف مسئولیت ۲۰ درصد است [1].", finish="length")
    assert "ناتمام" not in whole["content"]
    assert "ناتمام" in cut["content"], cut
