"""From an Excel report to its register and back, on real Postgres and Qdrant. Runs with LENZ_E2E=1."""

from __future__ import annotations

import time

import pytest

from db.rls import tenant_session
from db.schema import DocumentRegisterRow
from tests.test_end_to_end import _person, client, model_url, pytestmark  # noqa: F401
from tests.workbook import workbook

REPORT = workbook(
    {
        "سود و زیان": [
            ["شرکت آلفا (سهامی عام)"],
            ["صورت سود و زیان جداگانه"],
            ["سال مالی منتهی به 29 اسفند 1402"],
            ["تاریخ تایید: 1403/04/10"],
            ["مبالغ به میلیون ریال"],
            ["شرح", "1402", "1401"],
            ["عواید اصلی", "1,000", "800"],
            ["سایر درآمدها", "؟", "5"],
        ]
    }
)


@pytest.fixture
def report(client, model_url):  # noqa: F811
    _, token = _person(client, "مدیر مالی")
    client.headers["Authorization"] = f"Bearer {token}"
    workspace_id = client.post("/api/v2/workspaces", json={"name": "مالی"}).json()["workspace"]["id"]
    config = {
        "llmBaseUrl": model_url,
        "llmModelId": "stand-in",
        "embeddingBaseUrl": model_url,
        "embeddingModelId": "stand-in",
        "embeddingDimensions": 768,
    }
    assert client.patch(f"/api/v2/workspaces/{workspace_id}", json={"ragConfig": config}).status_code == 200
    sent = client.post(
        "/api/v2/ingestion/upload",
        data={"workspaceId": workspace_id},
        files={"file": ("گزارش 1402.xlsx", REPORT, "application/octet-stream")},
    ).json()
    for _ in range(120):
        job = client.get(f"/api/v2/ingestion/jobs/{sent['jobId']}").json()
        if job["status"] in {"ready", "failed"}:
            break
        time.sleep(0.25)
    assert job["status"] == "ready", job
    return client, sent["documentId"]


def test_the_register_says_what_the_report_is(report):
    api, document_id = report
    register = api.get(f"/api/v2/register/documents/{document_id}").json()["register"]
    assert (register["company"], register["basis"]) == ("آلفا", "separate")
    assert (register["periodStart"], register["periodEnd"]) == ("2023-03-21", "2024-03-19")
    assert register["issuedOn"] == "2024-06-30"
    assert register["unreadCells"] == ["سود و زیان!B8"], register


def test_a_correction_and_a_wording_give_stored_facts_a_new_meaning(report):
    api, document_id = report
    corrected = api.patch(f"/api/v2/register/documents/{document_id}", json={"company": "بتا"}).json()["register"]
    assert (corrected["company"], corrected["setByPerson"]) == ("بتا", ["company"])
    assert api.patch(f"/api/v2/register/documents/{document_id}", json={"company": None}).status_code == 422

    named = api.put("/api/v2/register/aliases", json={"wording": "عواید اصلی", "concept": "revenue"})
    assert named.json() == {"changedFacts": 2}, named.text
    assert api.put("/api/v2/register/aliases", json={"wording": "الف", "concept": "nothing"}).status_code == 422


def test_a_document_from_before_the_ledger_is_found_and_read(report):
    api, document_id = report
    owner = api.get("/api/v2/auth/me").json()["user"]["uid"]

    async def forget() -> None:
        async with tenant_session(api.app.state.db_pool.session_factory, owner) as session:
            await session.delete(await session.get(DocumentRegisterRow, document_id))

    api.portal.call(forget)
    assert api.get("/api/v2/register/missing").json() == {"count": 1}
    assert api.post("/api/v2/register/missing").json() == {"queued": 1}
    for _ in range(120):
        if api.get(f"/api/v2/register/documents/{document_id}").status_code == 200:
            break
        time.sleep(0.25)
    assert api.get(f"/api/v2/register/documents/{document_id}").json()["register"]["company"] == "آلفا"
    assert api.get("/api/v2/register/missing").json() == {"count": 0}


def test_a_stranger_cannot_open_the_register(report):
    api, document_id = report
    _, stranger = _person(api, "غریبه")
    reply = api.get(f"/api/v2/register/documents/{document_id}", headers={"Authorization": f"Bearer {stranger}"})
    assert reply.status_code == 404
