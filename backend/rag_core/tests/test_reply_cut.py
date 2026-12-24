import httpx
import pytest

from rag_core import llm_client

CONFIG = {"llmBaseUrl": "http://127.0.0.1:9/v1", "llmModelId": "m"}


@pytest.mark.parametrize(("finish", "cut"), [("stop", False), ("length", True)])
async def test_a_reply_knows_whether_the_token_limit_cut_it(monkeypatch, finish, cut):
    def reply(_request):
        return httpx.Response(200, json={"choices": [{"message": {"content": " متن "}, "finish_reason": finish}]})

    monkeypatch.setenv("ALLOW_PRIVATE_NETWORK_ENDPOINTS", "true")
    monkeypatch.setattr(
        llm_client, "pinned_client", lambda *_a, **_k: httpx.AsyncClient(transport=httpx.MockTransport(reply))
    )
    text = await llm_client.generate_text(prompt="p", rag_config=CONFIG)
    assert text == "متن"
    assert text.cut is cut
