"""Ingest twenty Persian documents on real Postgres and Qdrant and check what research cites for sixty questions.

Runs only when LENZ_E2E=1, with the servers that tests/test_end_to_end.py needs. Without a model it checks
keyword search, refusals and amendments. To measure a real embedding model too, and optionally a reranker, set
LENZ_EVAL_EMBEDDING_URL, LENZ_EVAL_EMBEDDING_MODEL, LENZ_EVAL_EMBEDDING_DIMENSIONS, and LENZ_EVAL_RERANKER_URL
with LENZ_EVAL_RERANKER_MODEL. The table that it prints is the result to compare between changes.
"""

from __future__ import annotations

import asyncio
import os
import time
import uuid

import pytest

from tests import retrieval_corpus as corpus

pytestmark = [
    pytest.mark.integration,
    pytest.mark.skipif(os.environ.get("LENZ_E2E") != "1", reason="set LENZ_E2E=1 and point it at test servers"),
]

EMBEDDING_URL = os.environ.get("LENZ_EVAL_EMBEDDING_URL", "")
# First place out of the number of questions. Measured in December 2026; raise them when search gets better.
# Keyword search finds 5 of the 14 paraphrases by itself; the others share no word with their passage.
# One question about the long report («نرخ مرجوعی کالا») comes first or second, depending on the Qdrant version.
KEYWORD_ONLY = {"exact": 10, "script": 6, "table": 4, "period": 6, "mixed": 4, "narrative": 5, "colloquial": 3, "paraphrase": 3}
WITH_EMBEDDINGS = KEYWORD_ONLY | {"paraphrase": 9}


@pytest.fixture
def api(monkeypatch, tmp_path):
    monkeypatch.delenv("REDIS_URL", raising=False)
    monkeypatch.setenv("ALLOW_SELF_REGISTRATION", "true")
    monkeypatch.setenv("ALLOW_PRIVATE_NETWORK_ENDPOINTS", "true")
    monkeypatch.setenv("AUTH_TOKEN_SECRET", "retrieval-quality-secret-retrieval-quality")
    monkeypatch.setenv("BLOB_STORAGE_DIR", str(tmp_path))
    from fastapi.testclient import TestClient

    from security_guard.rate_limit import RateLimiter
    from server.app import backend_app
    from server.v2_api import v2_api

    limited = RateLimiter.check

    async def unlimited(self, key, limit, window_seconds):
        # Sixty questions in a minute are more than one person may ask.
        return await limited(self, key, 10**9, window_seconds)

    monkeypatch.setattr(RateLimiter, "check", unlimited)
    with TestClient(backend_app(v2_api())) as client:
        yield client


def _call(api, method: str, path: str, **kwargs) -> dict:
    response = api.request(method, f"/api/v2{path}", **kwargs)
    assert response.status_code < 300, (method, path, response.status_code, response.text[:300])
    return response.json()


def _chunk_texts(chunk_ids: set[str]) -> dict[str, str]:
    from sqlalchemy import text

    from db.engine import create_database_pool
    from db.rls import worker_session
    from db.settings import DatabaseSettings

    async def read() -> dict[str, str]:
        pool = create_database_pool(DatabaseSettings(), use_worker_url=True)
        try:
            async with worker_session(pool.session_factory) as session:
                rows = await session.execute(
                    text("SELECT id, text FROM document_chunks WHERE id = ANY(:ids)"), {"ids": list(chunk_ids)}
                )
                return {row[0]: row[1] for row in rows}
        finally:
            await pool.close()

    return asyncio.run(read())


def _upload(api, workspace_id: str, name: str, body: str, **fields: str) -> str:
    uploaded = _call(
        api, "POST", "/ingestion/upload", data={"workspaceId": workspace_id, **fields},
        files={"file": (name, body.encode(), "text/markdown" if name.endswith(".md") else "text/plain")},
    )
    for _ in range(400):
        job = _call(api, "GET", f"/ingestion/jobs/{uploaded['jobId']}")
        if job["status"] in {"ready", "failed"}:
            break
        time.sleep(0.3)
    assert job["status"] == "ready", (name, job)
    return uploaded["documentId"]


def _ask(api, workspace_id: str, questions: list[tuple]) -> dict[str, list[dict]]:
    asked = []
    for kind, question, document, marker in questions:
        answer = _call(api, "POST", "/research/query", json={"workspaceId": workspace_id, "query": question})
        asked.append((kind, question, document, marker, answer))
    texts = _chunk_texts({c["chunkId"] for *_, answer in asked for c in answer.get("citations", [])})
    by_kind: dict[str, list[dict]] = {}
    for kind, question, document, marker, answer in asked:
        rank = next(
            (
                place
                for place, cited in enumerate(answer.get("citations", []), start=1)
                if document and document in cited["documentTitle"] and marker in texts.get(cited["chunkId"], "")
            ),
            None,
        )
        by_kind.setdefault(kind, []).append({"question": question, "rank": rank, "refused": bool(answer.get("abstained"))})
    return by_kind


def _report(by_kind: dict[str, list[dict]]) -> None:
    print(f"\n{'kind':11} {'n':>3} {'first':>5} {'top 3':>5} {'refused':>7}")
    for kind, rows in by_kind.items():
        first = sum(row["rank"] == 1 for row in rows)
        top3 = sum(bool(row["rank"]) and row["rank"] <= 3 for row in rows)
        print(f"{kind:11} {len(rows):3} {first:5} {top3:5} {sum(row['refused'] for row in rows):7}")
        for row in rows:
            if (kind == "refuse") != row["refused"] or (kind != "refuse" and row["rank"] != 1):
                print(f"    {row['question']} -> place {row['rank']}, refused {row['refused']}")


def test_research_cites_the_passage_that_answers(api):
    account = {"email": f"{uuid.uuid4().hex}@example.com", "displayName": "سنجش", "password": "Retrieval-quality-2026"}
    api.headers["Authorization"] = f"Bearer {_call(api, 'POST', '/auth/register', json=account)['accessToken']}"
    rag_config: dict[str, str] = {}
    if EMBEDDING_URL:
        model = {
            "runnerKind": "openai_compatible", "baseUrl": EMBEDDING_URL, "sendDimensionsParam": False,
            "modelId": os.environ["LENZ_EVAL_EMBEDDING_MODEL"], "dimensions": int(os.environ["LENZ_EVAL_EMBEDDING_DIMENSIONS"]),
        }
        probe = _call(api, "POST", "/connections/probe-embedding", json=model)
        index_id = _call(api, "POST", "/ingestion/indexes/activate", json=model | {"cosineFloor": probe["cosineFloor"]})["indexId"]
        for _ in range(240):
            index = next(i for i in _call(api, "GET", "/ingestion/indexes")["indexes"] if i["id"] == index_id)
            if index["status"] != "building":
                break
            time.sleep(0.5)
        assert index["status"] == "active", index
        if os.environ.get("LENZ_EVAL_RERANKER_URL"):
            rag_config = {
                "rerankerBaseUrl": os.environ["LENZ_EVAL_RERANKER_URL"],
                "rerankerModelId": os.environ["LENZ_EVAL_RERANKER_MODEL"],
            }
    workspace_id = _call(api, "POST", "/workspaces", json={"name": "سنجش کیفیت"})["workspace"]["id"]
    if rag_config:
        _call(api, "PATCH", f"/workspaces/{workspace_id}", json={"ragConfig": rag_config})
    documents = {name: _upload(api, workspace_id, name, body) for name, body in corpus.DOCUMENTS.items()}

    found = _ask(api, workspace_id, corpus.QUESTIONS)
    _report(found)
    for kind, expected in (WITH_EMBEDDINGS if EMBEDDING_URL else KEYWORD_ONLY).items():
        first = sum(row["rank"] == 1 for row in found[kind])
        assert first >= expected, f"{kind}: {first} of {len(found[kind])} in first place, expected {expected}"
    # A question on another subject is refused. One near the documents, such as the patient's blood group,
    # finds related text and is left to the answering model; with embeddings more of them find such text.
    assert sum(row["refused"] for row in found["refuse"]) >= (2 if EMBEDDING_URL else 3)
    wrongly_refused = [row["question"] for kind, rows in found.items() if kind not in {"refuse", "paraphrase", "colloquial"} for row in rows if row["refused"]]
    assert not wrongly_refused, wrongly_refused

    contract = next(doc_id for name, doc_id in documents.items() if name.startswith("قرارداد"))
    _upload(api, workspace_id, corpus.AMENDMENT_NAME, corpus.AMENDMENT, supersedesDocId=contract)
    amended = _ask(api, workspace_id, corpus.AMENDED_QUESTIONS)
    _report(amended)
    assert all(row["rank"] == 1 for rows in amended.values() for row in rows), amended
