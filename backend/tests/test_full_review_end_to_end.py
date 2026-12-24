"""A review reads every document of a scope, survives a silent model and says what it may have missed."""

from __future__ import annotations

import threading
import time

import pytest

from db.engine import create_database_pool
from db.settings import DatabaseSettings
from full_review.run import run_review
from tests.test_contracts_end_to_end import LegalModel, contracts  # noqa: F401
from tests.test_end_to_end import _person, client, pytestmark  # noqa: F401

FINE = {"criterion": "جریمه تأخیر بیش از ده درصد", "threshold": {"compare": ">", "value": 10, "unit": "percent"}}


def finish(api, review_id: str) -> dict:
    for _ in range(120):
        opened = api.get(f"/api/v2/full-reviews/{review_id}").json()
        if opened["review"]["status"] != "running":
            return opened
        time.sleep(0.25)
    raise AssertionError(opened)


def start(api, workspace_id: str, **scope) -> str:
    started = api.post("/api/v2/full-reviews", json={"workspaceId": workspace_id, **FINE, **scope})
    assert started.status_code == 201, started.text
    return started.json()["review"]["id"]


def test_every_contract_is_read_and_the_sample_bounds_the_misses(contracts):  # noqa: F811
    api, workspace_id, ids = contracts
    estimate = api.post("/api/v2/full-reviews/estimate", json={"workspaceId": workspace_id}).json()
    assert (estimate["documents"], estimate["modelCalls"], estimate["unreadable"]) == (4, 4, 0)

    review_id = start(api, workspace_id)
    opened = finish(api, review_id)
    assert opened["review"]["status"] == "finished", opened
    items = {item["documentId"]: item for item in opened["items"]}
    assert {i: item["state"] for i, item in items.items()} == {
        ids["قرارداد الف.md"]: "found",
        ids["قرارداد ب.md"]: "not_found",
        ids["قرارداد پ.md"]: "uncertain",
        ids["الحاقیه.md"]: "not_found",
    }
    assert "پانزده درصد" in items[ids["قرارداد الف.md"]]["quotes"][0]["text"]
    assert items[ids["قرارداد پ.md"]]["quotes"] == [], "an invented quotation is never shown as text of the document"

    path = f"/api/v2/full-reviews/{review_id}"
    for name, decision in (("قرارداد الف.md", "relevant"), ("قرارداد پ.md", "not_relevant")):
        assert api.patch(f"{path}/items/{items[ids[name]]['id']}", json={"decision": decision}).status_code == 200
    assert api.post(f"{path}/sample").json()["review"]["summary"]["sample"]["size"] == 2
    for item in api.get(path, params={"state": "sample"}).json()["items"]:
        last = api.patch(f"{path}/items/{item['id']}", json={"decision": "not_relevant"}).json()
    assert last["review"]["summary"]["lowestRecall"] == 1.0 and last["review"]["summary"]["everyDocumentRead"]
    assert "پانزده درصد" in api.get(f"{path}/table.csv").content.decode("utf-8-sig")

    _, stranger = _person(api, "غریبه")
    other = {"Authorization": f"Bearer {stranger}"}
    assert api.get(path, headers=other).status_code == 404
    assert (
        api.post("/api/v2/full-reviews", json={"workspaceId": workspace_id, **FINE}, headers=other).status_code == 404
    )


def test_a_member_sees_no_row_of_a_closed_document(contracts):  # noqa: F811
    api, workspace_id, ids = contracts
    review_id = start(api, workspace_id)
    finish(api, review_id)
    owner = api.headers["Authorization"]
    email, token = _person(api, "عضو")
    api.headers["Authorization"] = owner
    member = {"Authorization": f"Bearer {token}"}

    def grant(target_type: str, target_id: str, **rule) -> dict:
        body = {"workspaceId": workspace_id, "targetType": target_type, "targetId": target_id, "memberEmail": email}
        made = api.post("/api/v2/access/grants", json={**body, **rule})
        assert made.status_code == 201, made.text
        return made.json()["grant"]

    invited = grant("workspace", workspace_id, role="viewer")
    assert api.post(f"/api/v2/access/grants/{invited['id']}/accept", headers=member).status_code == 200
    grant("document", ids["قرارداد الف.md"], role="viewer", effect="deny")

    path = f"/api/v2/full-reviews/{review_id}"
    seen = api.get(path, headers=member).json()
    assert {i["documentId"] for i in seen["items"]} == set(ids.values()) - {ids["قرارداد الف.md"]}
    assert seen["review"]["summary"]["total"] == 3
    assert "پانزده درصد" not in api.get(f"{path}/table.csv", headers=member).content.decode("utf-8-sig")
    [item] = [i for i in seen["items"] if i["state"] == "uncertain"]
    assert api.patch(f"{path}/items/{item['id']}", json={"decision": "relevant"}, headers=member).status_code == 403


def test_a_date_leaves_out_only_contracts_of_another_time(contracts):  # noqa: F811
    api, workspace_id, ids = contracts
    opened = finish(api, start(api, workspace_id, kind="contract", startsTo="2016-03-19"))
    assert {i["documentId"] for i in opened["items"]} == {ids["قرارداد الف.md"], ids["الحاقیه.md"]}


def test_a_review_continues_after_the_model_was_away(contracts, monkeypatch):  # noqa: F811
    api, workspace_id, _ = contracts
    monkeypatch.setattr(LegalModel, "away", True)
    review_id = start(api, workspace_id)
    summary = finish(api, review_id)["review"]["summary"]
    assert summary["states"]["failed"] == 4 and not summary["everyDocumentRead"]
    monkeypatch.setattr(LegalModel, "away", False)
    assert api.post(f"/api/v2/full-reviews/{review_id}/resume").status_code == 200
    summary = finish(api, review_id)["review"]["summary"]
    assert summary["states"]["found"] == 1 and summary["everyDocumentRead"], summary


@pytest.fixture
def by_hand(monkeypatch):
    """Start no review by itself, and run one as the worker does: with the role that may read every row."""

    async def nobody(*_: object) -> None:
        return None

    monkeypatch.setattr("full_review.router._start", nobody)
    monkeypatch.setattr("worker.in_process.resume_full_reviews_cron", nobody)

    async def run(review_id: str, asked_by: str) -> str:
        pool = create_database_pool(DatabaseSettings(), use_worker_url=True)
        try:
            return await run_review(review_id=review_id, asked_by=asked_by, session_factory=pool.session_factory)
        finally:
            await pool.close()

    return run


def test_a_review_reads_only_what_its_person_may_still_open(contracts, by_hand):  # noqa: F811
    api, workspace_id, ids = contracts
    owner = api.headers["Authorization"]
    email, token = _person(api, "ویرایشگر")
    member = {"Authorization": f"Bearer {token}"}
    uid = api.get("/api/v2/auth/me", headers=member).json()["user"]["uid"]
    api.headers["Authorization"] = owner

    def grant(target_type: str, target_id: str, **rule) -> str:
        body = {"workspaceId": workspace_id, "targetType": target_type, "targetId": target_id, "memberEmail": email}
        made = api.post("/api/v2/access/grants", json={**body, **rule})
        assert made.status_code == 201, made.text
        return made.json()["grant"]["id"]

    invited = grant("workspace", workspace_id, role="editor")
    assert api.post(f"/api/v2/access/grants/{invited}/accept", headers=member).status_code == 200
    body = {"workspaceId": workspace_id, **FINE}
    first, second = (
        api.post("/api/v2/full-reviews", json=body, headers=member).json()["review"]["id"] for _ in range(2)
    )

    grant("document", ids["قرارداد الف.md"], role="viewer", effect="deny")
    assert api.portal.call(by_hand, first, uid) == "finished"
    items = {i["documentId"]: i for i in api.get(f"/api/v2/full-reviews/{first}").json()["items"]}
    closed = items.pop(ids["قرارداد الف.md"])
    assert (closed["state"], closed["quotes"]) == ("failed", [])
    assert all(i["state"] in ("not_found", "uncertain") for i in items.values()), items

    assert api.delete(f"/api/v2/access/grants/{invited}").status_code == 200
    assert api.portal.call(by_hand, second, uid) == "failed"
    opened = api.get(f"/api/v2/full-reviews/{second}").json()
    assert "دسترسی ویرایش ندارد" in opened["review"]["error"]
    assert {i["state"] for i in opened["items"]} == {"pending"}


def test_a_stopped_run_does_not_write_into_the_next_one(contracts, by_hand, monkeypatch):  # noqa: F811
    api, workspace_id, _ = contracts
    uid = api.get("/api/v2/auth/me").json()["user"]["uid"]
    asked, go, reply = threading.Event(), threading.Event(), LegalModel.reply

    def slow(self, system: str, prompt: str) -> dict:
        asked.set()
        go.wait(30)
        return reply(self, system, prompt)

    review_id = start(api, workspace_id)
    path = f"/api/v2/full-reviews/{review_id}"
    monkeypatch.setattr(LegalModel, "reply", slow)
    old_run = api.portal.start_task_soon(by_hand, review_id, uid)
    assert asked.wait(30)
    assert api.post(f"{path}/stop").status_code == 200
    assert api.post(f"{path}/resume").status_code == 200
    go.set()
    old_run.result(60)
    opened = api.get(path).json()
    assert opened["review"]["status"] == "running"
    assert {i["state"] for i in opened["items"]} == {"pending"}, "the late results belong to nobody"
    assert api.portal.call(by_hand, review_id, uid) == "finished"
    assert api.get(path).json()["review"]["summary"]["everyDocumentRead"]


@pytest.mark.parametrize("change", [{"criterion": "x"}, {"threshold": {"compare": "=", "value": 1, "unit": "percent"}}])
def test_a_request_that_makes_no_sense_is_refused(contracts, change):  # noqa: F811
    api, workspace_id, _ = contracts
    assert api.post("/api/v2/full-reviews", json={"workspaceId": workspace_id, **FINE, **change}).status_code == 422
