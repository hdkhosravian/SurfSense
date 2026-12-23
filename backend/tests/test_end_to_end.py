"""Upload a contract and question it on real Postgres and Qdrant, with a local stand-in for the model.

Runs only when LENZ_E2E=1. DATABASE_URL, WORKER_DATABASE_URL, QDRANT_URL and QDRANT_API_KEY must name
throwaway servers with all migrations applied.
"""

from __future__ import annotations

import hashlib
import json
import math
import asyncio
import os
import re
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

pytestmark = [
    pytest.mark.integration,
    pytest.mark.skipif(os.environ.get("LENZ_E2E") != "1", reason="set LENZ_E2E=1 and point it at test servers"),
]

CONTRACT = """# قرارداد پیمانکاری
## ماده ۵ - مبلغ قرارداد
مبلغ کل قرارداد ۲٬۵۰۰٬۰۰۰٬۰۰۰ ریال است که در سه قسط پرداخت می‌شود.
## ماده ۱۴ - سقف مسئولیت
سقف مسئولیت پیمانکار معادل ۲۰ درصد مبلغ کل قرارداد است.
## ماده ۱۸ - محرمانگی
طرفین اطلاعات محرمانه را تا ۵ سال پس از پایان قرارداد افشا نمی‌کنند.
"""


def _bag_of_words(text: str, dimensions: int) -> list[float]:
    vector = [0.0] * dimensions
    for word in re.findall(r"\w+", text.replace("\u200c", " ")):
        vector[int(hashlib.md5(word.encode()).hexdigest(), 16) % dimensions] += 1.0
    norm = math.sqrt(sum(x * x for x in vector)) or 1.0
    return [x / norm for x in vector]


class _Model(BaseHTTPRequestHandler):
    def do_POST(self) -> None:
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if self.path.endswith("/embeddings"):
            reply = {
                "data": [
                    {"index": i, "embedding": _bag_of_words(t, body.get("dimensions") or 768)}
                    for i, t in enumerate(body["input"])
                ]
            }
        else:
            content = "{}" if body.get("response_format") else "سقف مسئولیت ۲۰ درصد است [1]."
            reply = {"choices": [{"message": {"role": "assistant", "content": content}}]}
        raw = json.dumps(reply).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def log_message(self, *_args: object) -> None:
        pass


@pytest.fixture
def model_url():
    server = ThreadingHTTPServer(("127.0.0.1", 0), _Model)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/v1"
    server.shutdown()


@pytest.fixture
def client(monkeypatch, tmp_path):
    # Without Redis the job runs inside the API process, so the test needs no separate worker.
    monkeypatch.delenv("REDIS_URL", raising=False)
    monkeypatch.setenv("ALLOW_SELF_REGISTRATION", "true")
    monkeypatch.setenv("ALLOW_PRIVATE_NETWORK_ENDPOINTS", "true")
    monkeypatch.setenv("AUTH_TOKEN_SECRET", "end-to-end-test-secret-end-to-end-test")
    monkeypatch.setenv("BLOB_STORAGE_DIR", str(tmp_path))
    from fastapi.testclient import TestClient

    from server.app import backend_app
    from server.v2_api import v2_api

    with TestClient(backend_app(v2_api())) as api:
        yield api


def test_upload_index_and_answer_with_citation(client, model_url):
    account = {"email": f"{uuid.uuid4().hex}@example.com", "displayName": "آزمون", "password": "End-to-end-2026"}
    session = client.post("/api/v2/auth/register", json=account)
    assert session.status_code == 201, session.text
    client.headers["Authorization"] = f"Bearer {session.json()['accessToken']}"

    created = client.post("/api/v2/workspaces", json={"name": "آزمون"})
    assert created.status_code == 201, created.text
    workspace_id = created.json()["workspace"]["id"]
    config = {
        "llmBaseUrl": model_url, "llmModelId": "stand-in", "embeddingBaseUrl": model_url,
        "embeddingModelId": "stand-in", "embeddingDimensions": 768,
    }
    assert client.patch(f"/api/v2/workspaces/{workspace_id}", json={"ragConfig": config}).status_code == 200

    uploaded = client.post(
        "/api/v2/ingestion/upload",
        data={"workspaceId": workspace_id},
        files={"file": ("قرارداد.md", CONTRACT.encode(), "text/markdown")},
    )
    assert uploaded.status_code == 202, uploaded.text
    job_id = uploaded.json()["jobId"]
    job: dict = {}
    for _ in range(60):
        job = client.get(f"/api/v2/ingestion/jobs/{job_id}").json()
        if job["status"] in {"ready", "failed"}:
            break
        time.sleep(0.5)
    assert job["status"] == "ready", job

    answer = client.post(
        "/api/v2/research/query", json={"workspaceId": workspace_id, "query": "سقف مسئولیت پیمانکار چقدر است؟"}
    )
    assert answer.status_code == 200, answer.text
    top = answer.json()["citations"][0]
    assert "ماده ۱۴" in top["headingPath"]
    assert top["semanticScore"] > 0, "vector recall contributed nothing"


def test_two_people_with_one_model_share_its_collections_and_see_only_their_own(client, model_url):
    """Each collection costs Qdrant memory, so one model means one set of collections for everyone."""
    model = {"runnerKind": "openai_compatible", "baseUrl": model_url, "modelId": f"shared-{uuid.uuid4().hex[:8]}", "dimensions": 64}
    secrets = {"الف": "رمز انبار الف «نارنج» است.", "ب": "رمز انبار ب «ترنج» است."}
    cited: dict[str, list[str]] = {}

    import asyncio

    from qdrant_store.client import QdrantVectorStore

    async def collections() -> set[str]:
        store = QdrantVectorStore()
        try:
            return {c.name for c in (await store._get_client().get_collections()).collections}
        finally:
            await store.close()

    before = asyncio.run(collections())
    for person, secret in secrets.items():
        account = {"email": f"{uuid.uuid4().hex}@example.com", "displayName": f"کاربر {person}", "password": "End-to-end-2026"}
        client.headers.pop("Authorization", None)
        client.cookies.clear()
        registered = client.post("/api/v2/auth/register", json=account)
        assert registered.status_code == 201, registered.text
        client.headers["Authorization"] = f"Bearer {registered.json()['accessToken']}"
        started = client.post("/api/v2/ingestion/indexes/activate", json=model)
        assert started.status_code == 202, started.text
        for _ in range(120):
            listing = client.get("/api/v2/ingestion/indexes").json()
            if listing["activeIndexId"] == started.json()["indexId"]:
                break
            time.sleep(0.25)
        assert listing["activeIndexId"] == started.json()["indexId"], listing
        # The same model again is the index that the person already has, not a second copy of every document.
        assert client.post("/api/v2/ingestion/indexes/activate", json=model).status_code == 409

        workspace_id = client.post("/api/v2/workspaces", json={"name": person}).json()["workspace"]["id"]
        uploaded = client.post(
            "/api/v2/ingestion/upload", data={"workspaceId": workspace_id},
            files={"file": (f"{person}.md", secret.encode(), "text/markdown")},
        )
        assert uploaded.status_code == 202, uploaded.text
        for _ in range(60):
            job = client.get(f"/api/v2/ingestion/jobs/{uploaded.json()['jobId']}").json()
            if job["status"] in {"ready", "failed"}:
                break
            time.sleep(0.5)
        assert job["status"] == "ready", job
        answer = client.post("/api/v2/research/query", json={"workspaceId": workspace_id, "query": "رمز انبار چیست؟"})
        assert answer.status_code == 200, answer.text
        cited[person] = [c["documentTitle"] for c in answer.json()["citations"]]
        assert answer.json()["citations"][0]["semanticScore"] > 0, "the shared collection gave no vector match"

    assert cited == {"الف": ["الف.md"], "ب": ["ب.md"]}
    # Two people, one model: three new collections, not six.
    assert len(asyncio.run(collections()) - before) == 3


def _person(client, name: str) -> tuple[str, str]:
    """Register someone and return their email address and access token."""
    account = {"email": f"{uuid.uuid4().hex}@example.com", "displayName": f"کاربر {name}", "password": "End-to-end-2026"}
    client.headers.pop("Authorization", None)
    client.cookies.clear()
    registered = client.post("/api/v2/auth/register", json=account)
    assert registered.status_code == 201, registered.text
    return account["email"], registered.json()["accessToken"]


def test_an_admin_cannot_pass_on_or_remove_what_is_closed_to_them(client):
    """A deny rule on one document must hold against the admin's own right to share and to delete folders."""
    _, owner = _person(client, "مالک")
    admin_email, admin = _person(client, "مدیر")
    second_email, second = _person(client, "مدیر دوم")
    guest_email, _ = _person(client, "مهمان")

    def call(token: str, method: str, path: str, **body):
        return client.request(method, f"/api/v2{path}", json=body or None, headers={"Authorization": f"Bearer {token}"})

    created = call(owner, "POST", "/workspaces", name="پرونده")
    assert created.status_code == 201, created.text
    workspace_id = created.json()["workspace"]["id"]
    folders = {}
    for name in ("محرمانه", "عمومی"):
        made = call(owner, "POST", "/workspaces/directories/action", action="create", workspaceId=workspace_id, name=name)
        assert made.status_code == 200, made.text
        folders[name] = made.json()["folder"]["id"]
    uploaded = client.post(
        "/api/v2/ingestion/upload",
        data={"workspaceId": workspace_id, "folderId": folders["محرمانه"]},
        files={"file": ("حقوق مدیران.md", "حقوق مدیرعامل ۹۰۰ میلیون ریال است.".encode(), "text/markdown")},
        headers={"Authorization": f"Bearer {owner}"},
    )
    assert uploaded.status_code == 202, uploaded.text
    document_id = uploaded.json()["documentId"]

    def grant(token: str, email: str, target_type: str, target_id: str, role: str = "viewer", effect: str = "allow"):
        return call(
            token, "POST", "/access/grants", workspaceId=workspace_id, targetType=target_type, targetId=target_id,
            memberEmail=email, role=role, effect=effect,
        )

    for email, token in ((admin_email, admin), (second_email, second)):
        invited = grant(owner, email, "workspace", workspace_id, role="admin")
        assert invited.status_code == 201, invited.text
        assert call(token, "POST", f"/access/grants/{invited.json()['grant']['id']}/accept").status_code == 200
    assert grant(owner, admin_email, "document", document_id, effect="deny").status_code == 201

    def link(target_type: str, target_id: str | None = None):
        return call(admin, "POST", "/access/share-links", workspaceId=workspace_id, targetType=target_type, targetId=target_id)

    # Whoever redeemed these would open the closed document, and could show it to the admin.
    assert link("workspace").status_code == 403
    assert link("folder", folders["محرمانه"]).status_code == 403
    assert grant(admin, guest_email, "workspace", workspace_id).status_code == 403
    assert link("folder", folders["عمومی"]).status_code == 201

    # The admin cannot see the document, so the delete would move or trash it blindly.
    removed = call(
        admin, "POST", "/workspaces/directories/action", action="delete", workspaceId=workspace_id,
        folderId=folders["محرمانه"], deleteMode="cascade",
    )
    assert removed.status_code == 403, removed.text
    kept = call(owner, "GET", f"/workspaces/{workspace_id}/documents/{document_id}")
    assert kept.status_code == 200 and not kept.json()["document"].get("isDeleted"), kept.text

    # The list of rules names every target, but not one that is closed to the reader.
    rules = call(admin, "GET", f"/access/grants?workspaceId={workspace_id}").json()["grants"]
    assert "حقوق مدیران" not in str(rules)
    assert any(rule["targetId"] == document_id and rule["targetLabel"] == "" for rule in rules)

    # Only the owner changes what an admin may open.
    assert grant(admin, second_email, "folder", folders["عمومی"], effect="deny").status_code == 403


def test_a_members_own_library_stays_out_of_a_shared_workspace(client):
    """Answers are saved where the owner and other members read them, so a member's library is not searched there."""
    _, owner = _person(client, "مالک")
    member_email, member = _person(client, "عضو")

    def call(token: str, method: str, path: str, **body):
        return client.request(method, f"/api/v2{path}", json=body or None, headers={"Authorization": f"Bearer {token}"})

    def upload(token: str, name: str, text: str, **where: str) -> None:
        sent = client.post(
            "/api/v2/ingestion/upload", data=where, files={"file": (name, text.encode(), "text/markdown")},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert sent.status_code == 202, sent.text
        for _ in range(60):
            job = call(token, "GET", f"/ingestion/jobs/{sent.json()['jobId']}").json()
            if job["status"] in {"ready", "failed"}:
                break
            time.sleep(0.5)
        assert job["status"] == "ready", job

    def cited(token: str, workspace_id: str) -> list[str]:
        answer = call(token, "POST", "/research/query", workspaceId=workspace_id, query="رمز انبار چیست؟", threadId=uuid.uuid4().hex)
        assert answer.status_code == 200 and answer.json()["saved"], answer.text
        return [c["documentTitle"] for c in answer.json()["citations"]]

    shared = call(owner, "POST", "/workspaces", name="مشترک").json()["workspace"]["id"]
    upload(owner, "انبار.md", "رمز انبار مرکزی «ترنج» است.", workspaceId=shared)
    upload(member, "یادداشت شخصی.md", "رمز انبار خانه من «نارنج» است.", isGlobal="true")
    invited = call(
        owner, "POST", "/access/grants", workspaceId=shared, targetType="workspace", targetId=shared,
        memberEmail=member_email, role="editor",
    )
    assert call(member, "POST", f"/access/grants/{invited.json()['grant']['id']}/accept").status_code == 200

    # The owner's library is searched in the owner's own workspace, and the saved answer quotes it.
    upload(owner, "دفترچه خصوصی.md", "رمز انبار ویلای من «به‌لیمو» است.", isGlobal="true")
    assert "دفترچه خصوصی.md" in cited(owner, shared)

    def saved_text(token: str) -> str:
        listed = call(token, "GET", f"/research/threads/{shared}")
        assert listed.status_code == 200, listed.text
        return listed.text

    assert "به‌لیمو" in saved_text(owner)
    # The member holds the whole workspace with no rule that closes anything, and still must not read it.
    assert "به‌لیمو" not in saved_text(member)

    # A conversation from before sources were recorded may quote anything, so members do not read it either.
    async def forget_sources() -> None:
        from sqlalchemy import text

        from db.engine import create_database_pool
        from db.rls import worker_session
        from db.settings import DatabaseSettings

        pool = create_database_pool(DatabaseSettings(), use_worker_url=True)
        try:
            async with worker_session(pool.session_factory) as session:
                await session.execute(
                    text("UPDATE research_threads SET source_doc_ids = NULL WHERE workspace_id = :ws"), {"ws": shared}
                )
        finally:
            await pool.close()

    asyncio.run(forget_sources())
    assert "به‌لیمو" in saved_text(owner)
    assert "به‌لیمو" not in saved_text(member)

    assert cited(member, shared) == ["انبار.md"]
    assert "انبار.md" in saved_text(member)
    # At home the library still answers.
    own = call(member, "POST", "/workspaces", name="شخصی").json()["workspace"]["id"]
    assert cited(member, own) == ["یادداشت شخصی.md"]


class _FlakyIndex:
    """Stands in for Qdrant: notes what it is asked to do, and can refuse to do it."""

    def __init__(self) -> None:
        self.refuse = False
        self.done: list[str] = []

    async def ensure_default_index(self) -> bool:
        return True

    async def _note(self, step: str) -> None:
        if self.refuse:
            raise RuntimeError("search index refused the change")
        self.done.append(step)

    async def delete_document_points(self, *, owner_id, document_id, collections=None) -> None:
        await self._note(f"delete {document_id}")

    async def patch_document_payload(self, *, owner_id, document_id, payload_patch, collections=None) -> None:
        await self._note(f"patch {document_id} {payload_patch['v']}")

    async def upsert_tier_points(self, *, collection_or_alias, points) -> None:
        await self._note(f"upsert {points[0]['id']}")


def test_search_index_queue_keeps_the_order_and_never_gives_up() -> None:
    import asyncio

    from sqlalchemy import text

    from db.engine import create_database_pool
    from db.rls import worker_session
    from db.settings import DatabaseSettings
    from qdrant_store.outbox_sync import drain_vector_outbox

    owner, doc, other = (f"{kind}_{uuid.uuid4().hex}" for kind in ("usr", "doc", "doc"))

    async def scenario() -> None:
        pool = create_database_pool(DatabaseSettings(), use_worker_url=True)
        index = _FlakyIndex()

        async def queue(operation: str, entity: str, payload: dict, status: str = "pending") -> None:
            async with worker_session(pool.session_factory) as session:
                await session.execute(
                    text(
                        "INSERT INTO vector_sync_outbox (owner_id, operation, entity_id, payload_json, status, attempts) "
                        "VALUES (:o, :op, :e, CAST(:p AS jsonb), :s, 0)"
                    ),
                    {"o": owner, "op": operation, "e": entity, "p": json.dumps(payload), "s": status},
                )

        async def mine(sql: str) -> list:
            async with worker_session(pool.session_factory) as session:
                return list((await session.execute(text(sql), {"o": owner})).all())

        try:
            await queue("patch_metadata", doc, {"patch": {"v": 1}})
            await queue("patch_metadata", doc, {"patch": {"v": 2}})
            index.refuse = True
            await drain_vector_outbox(pool.session_factory, index)
            rows = await mine(
                "SELECT status, attempts, next_attempt_at > now() FROM vector_sync_outbox WHERE owner_id = :o ORDER BY id"
            )
            # The second change waits for the first instead of overtaking it.
            assert [tuple(r) for r in rows] == [("pending", 1, True), ("pending", 0, False)]

            index.refuse = False
            await mine("UPDATE vector_sync_outbox SET attempts = 50, next_attempt_at = now() WHERE owner_id = :o RETURNING id")
            await drain_vector_outbox(pool.session_factory, index)
            assert [d for d in index.done if doc in d] == [f"patch {doc} 1", f"patch {doc} 2"]
            assert await mine("SELECT id FROM vector_sync_outbox WHERE owner_id = :o") == []

            # A running job holds its document's place; a removal makes older writes pointless.
            index.done.clear()
            await queue("upsert_tier_points", doc, {}, status="reserved")
            await queue("delete_document", doc, {})
            await queue("upsert_tier_points", other, {"points": [{"id": other}]})
            await queue("delete_document", other, {})
            await drain_vector_outbox(pool.session_factory, index)
            assert [d for d in index.done if doc in d or other in d] == [f"delete {other}"]
            await mine("DELETE FROM vector_sync_outbox WHERE owner_id = :o AND status = 'reserved' RETURNING id")
            await drain_vector_outbox(pool.session_factory, index)
            assert index.done[-1] == f"delete {doc}"
        finally:
            await mine("DELETE FROM vector_sync_outbox WHERE owner_id = :o RETURNING id")
            await pool.close()

    asyncio.run(scenario())
