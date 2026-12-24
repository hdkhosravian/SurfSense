"""Contracts, their register and the links between them, on real servers with a stand-in model."""

from __future__ import annotations

import json
import re
import threading
import time
from http.server import ThreadingHTTPServer

import pytest

from tests.test_end_to_end import _Model, _person, client, pytestmark  # noqa: F401


def _sentence(text: str, word: str) -> dict | None:
    found = re.search(rf"[^.\n]*{word}[^.\n]*", text)
    return {"quote": found[0].strip()} if found else None


class LegalModel(_Model):
    """Points at sentences, as a model would. It reports 25% for a contract that does not say so."""

    away = False

    def do_POST(self) -> None:
        if self.path.endswith("/embeddings"):
            return super().do_POST()
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if self.away:
            return self.send_error(400)
        system, prompt = body["messages"][0]["content"], body["messages"][-1]["content"]
        raw = json.dumps(
            {"choices": [{"message": {"role": "assistant", "content": json.dumps(self.reply(system, prompt))}}]}
        ).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def reply(self, system: str, prompt: str) -> dict:
        if "against one criterion" in system:
            part = prompt.split("<part>")[1]
            if "دروغ" in part:
                return {"answer": "yes", "quotes": ["جریمه تأخیر معادل بیست و پنج درصد مبلغ قرارداد است"]}
            fine = _sentence(part, "جریمه تأخیر")
            return {"answer": "yes", "quotes": [fine["quote"]]} if fine else {"answer": "no", "quotes": []}
        if "register entry" not in system:
            return {}
        text = prompt.split("<document>")[1]
        reply: dict = {
            "kind": "amendment" if "الحاقیه" in text else "contract",
            "signed_on": _sentence(text, "منعقد"),
            "ends_on": _sentence(text, "پایان"),
            "amount": _sentence(text, "مبلغ کل"),
        }
        if number := re.search(r"شماره قرارداد: (\S+)", text):
            reply["number"] = {"quote": number[0], "value": number[1]}
        return reply


def contract(number: str, signed: str, amount: str, fine: str) -> str:
    return f"""# قرارداد خدمات
شماره قرارداد: {number}
این قرارداد در تاریخ {signed} میان طرفین منعقد شد.
مدت قرارداد تا پایان روز ۱۴۰۵/۱۲/۲۹ است.
مبلغ کل قرارداد {amount} است.

ماده ۵ - جریمه
{fine}
"""


FILES = {
    "قرارداد الف.md": contract(
        "۱۳۹۲/۱۱", "۱۳۹۲/۰۳/۱۰", "۵۰۰ میلیون ریال", "جریمه تأخیر معادل پانزده درصد مبلغ قرارداد است."
    ),
    "قرارداد ب.md": contract("۱۴۰۱/۲۲", "۱۴۰۱/۰۷/۰۱", "۳۰ میلیون تومان", "جریمه تأخیر معادل ۵ درصد مبلغ قرارداد است."),
    "قرارداد پ.md": contract("۱۴۰۲/۳۳", "۱۴۰۲/۰۱/۲۰", "۱۰۰ میلیون ریال", "خسارتی پیش‌بینی نشده است. دروغ."),
    "الحاقیه.md": "# الحاقیه شماره ۱ به قرارداد شماره ۱۴۰۱/۲۲\nاین الحاقیه در تاریخ ۱۴۰۲/۰۲/۰۲ منعقد شد.\n"
    "ماده ۵ قرارداد به شرح زیر اصلاح می‌شود: جریمه تأخیر معادل ۷ درصد مبلغ قرارداد است.",
}


def upload(api, workspace_id: str, name: str, text: str) -> str:
    sent = api.post(
        "/api/v2/ingestion/upload",
        data={"workspaceId": workspace_id},
        files={"file": (name, text.encode(), "text/markdown")},
    )
    assert sent.status_code == 202, sent.text
    for _ in range(120):
        job = api.get(f"/api/v2/ingestion/jobs/{sent.json()['jobId']}").json()
        if job["status"] in {"ready", "failed"}:
            break
        time.sleep(0.25)
    assert job["status"] == "ready", job
    return sent.json()["documentId"]


@pytest.fixture
def contracts(client):  # noqa: F811
    server = ThreadingHTTPServer(("127.0.0.1", 0), LegalModel)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    client.headers["Authorization"] = f"Bearer {_person(client, 'مدیر حقوقی')[1]}"
    workspace_id = client.post("/api/v2/workspaces", json={"name": "حقوقی"}).json()["workspace"]["id"]
    url = f"http://127.0.0.1:{server.server_port}/v1"
    config = {
        "llmBaseUrl": url,
        "llmModelId": "m",
        "embeddingBaseUrl": url,
        "embeddingModelId": "m",
        "embeddingDimensions": 768,
    }
    assert client.patch(f"/api/v2/workspaces/{workspace_id}", json={"ragConfig": config}).status_code == 200
    yield client, workspace_id, {name: upload(client, workspace_id, name, text) for name, text in FILES.items()}
    server.shutdown()


def test_the_register_of_a_contract_and_its_amendment(contracts):
    api, _, ids = contracts
    opened = api.get(f"/api/v2/register/documents/{ids['قرارداد ب.md']}").json()
    register = opened["register"]
    assert (register["kind"], register["number"], register["signedOn"]) == ("contract", "۱۴۰۱/۲۲", "2022-09-23")
    assert (register["amount"], register["currency"]) == ("30000000.00", "IRT")
    assert register["evidence"]["amount"] == "مبلغ کل قرارداد ۳۰ میلیون تومان است"

    [link] = opened["links"]
    assert (link["documentId"], link["changesId"]) == (ids["الحاقیه.md"], ids["قرارداد ب.md"])
    assert (link["kind"], link["clause"], link["state"]) == ("amends", "ماده:5", "proposed")
    confirmed = api.patch(f"/api/v2/register/links/{link['id']}", json={"state": "confirmed"})
    assert confirmed.json()["links"][0]["state"] == "confirmed", confirmed.text
    assert api.get("/api/v2/register/missing").json() == {"count": 0}


def ask(api, workspace_id: str, question: str) -> dict:
    reply = api.post("/api/v2/research/query", json={"workspaceId": workspace_id, "query": question})
    assert reply.status_code == 200, reply.text
    return reply.json()


def test_a_list_and_a_total_come_from_every_contract(contracts):
    api, workspace_id, ids = contracts
    old = ask(api, workspace_id, "همه قراردادهای قبل از سال ۱۳۹۵ را فهرست کن")
    assert old["listedDocumentIds"] == [ids["قرارداد الف.md"]], old["content"]
    assert [c["documentId"] for c in old["citations"]] == [ids["قرارداد الف.md"]]
    large = ask(api, workspace_id, "کدام قراردادها بیش از ۴۵ میلیون تومان ارزش دارند؟")
    assert large["listedDocumentIds"] == [ids["قرارداد الف.md"]], large["content"]

    worth = "جمع مبلغ قراردادهای فعال در تاریخ ۱۴۰۳/۰۱/۱۵ چقدر است؟"
    total = ask(api, workspace_id, worth)["content"]
    assert "۹۰۰٬۰۰۰٬۰۰۰ ریال" in total and "پیوند میان سندها هنوز تأیید نشده است" in total, total
    [link] = api.get(f"/api/v2/register/documents/{ids['الحاقیه.md']}").json()["links"]
    assert api.patch(f"/api/v2/register/links/{link['id']}", json={"state": "confirmed"}).status_code == 200
    assert "هنوز تأیید نشده" not in ask(api, workspace_id, worth)["content"]

    replaced = {"documentId": ids["قرارداد پ.md"], "changesId": ids["قرارداد الف.md"], "kind": "replaces"}
    assert api.post("/api/v2/register/links", json=replaced).status_code == 201
    assert "۴۰۰٬۰۰۰٬۰۰۰ ریال" in ask(api, workspace_id, worth)["content"], "a replaced contract is not in force"


def test_an_answer_names_the_amendment_of_the_clause_that_it_quotes(contracts):
    api, workspace_id, ids = contracts
    question = {"workspaceId": workspace_id, "query": "جریمه تأخیر در قرارداد ۱۴۰۱/۲۲ چند درصد است؟"}
    reply = api.post("/api/v2/research/query", json={**question, "mentionedDocIds": [ids["قرارداد ب.md"]]}).json()
    assert "ممکن است ماده ۵ از «قرارداد ب.md» با «الحاقیه.md» (۱۴۰۲/۰۲/۰۲) اصلاح شده باشد" in reply["content"], reply


def test_an_answer_from_passages_says_that_not_every_contract_was_read(contracts):
    api, workspace_id, _ = contracts
    reply = ask(api, workspace_id, "کدام قراردادها جریمه تأخیر دارند؟")
    assert "listedDocumentIds" not in reply
    assert reply["abstained"] or "«بررسی کامل» را اجرا کنید" in reply["content"], reply["content"]


def test_an_amendment_waits_for_its_contract(contracts):
    api, workspace_id, _ = contracts
    early = upload(api, workspace_id, "الحاقیه ۲.md", FILES["الحاقیه.md"].replace("۱۴۰۱/۲۲", "۱۴۰۳/۴۴"))
    [link] = api.get(f"/api/v2/register/documents/{early}").json()["links"]
    assert (link["changesId"], link["number"]) == (None, "۱۴۰۳/۴۴")
    assert api.patch(f"/api/v2/register/links/{link['id']}", json={"state": "confirmed"}).status_code == 422
    late = upload(api, workspace_id, "قرارداد ت.md", FILES["قرارداد ب.md"].replace("۱۴۰۱/۲۲", "۱۴۰۳/۴۴"))
    [link] = api.get(f"/api/v2/register/documents/{early}").json()["links"]
    assert link["changesId"] == late


def test_a_person_states_a_change_that_no_document_names(contracts):
    api, _, ids = contracts
    new = {"documentId": ids["قرارداد پ.md"], "changesId": ids["قرارداد الف.md"], "kind": "replaces"}
    added = api.post("/api/v2/register/links", json=new)
    assert added.status_code == 201 and added.json()["links"][0]["state"] == "confirmed", added.text
    assert len(api.post("/api/v2/register/links", json=new).json()["links"]) == 1, "the same link is stored once"
    assert api.post("/api/v2/register/links", json={**new, "changesId": new["documentId"]}).status_code == 422


def test_a_contract_in_the_trash_does_not_make_a_number_unclear(contracts):
    api, workspace_id, ids = contracts
    trashed = api.post(f"/api/v2/workspaces/{workspace_id}/documents/{ids['قرارداد ب.md']}/trash")
    assert trashed.status_code == 200, trashed.text
    again = upload(api, workspace_id, "قرارداد ب تازه.md", FILES["قرارداد ب.md"])
    late = upload(api, workspace_id, "الحاقیه تازه.md", FILES["الحاقیه.md"])
    [link] = api.get(f"/api/v2/register/documents/{late}").json()["links"]
    assert link["changesId"] == again


def test_an_amount_of_a_person_keeps_its_currency(contracts, monkeypatch):
    api, _, ids = contracts
    path = f"/api/v2/register/documents/{ids['قرارداد ب.md']}"
    assert api.patch(path, json={"amount": "35000000"}).status_code == 200
    reply = LegalModel.reply
    # The next reading finds no amount, so it has no currency either.
    monkeypatch.setattr(LegalModel, "reply", lambda *a: {k: v for k, v in reply(*a).items() if k != "amount"})
    sent = api.post(f"/api/v2/ingestion/documents/{ids['قرارداد ب.md']}/reindex")
    assert sent.status_code == 202, sent.text
    for _ in range(120):
        job = api.get(f"/api/v2/ingestion/jobs/{sent.json()['jobId']}").json()
        if job["status"] in {"ready", "failed"}:
            break
        time.sleep(0.25)
    assert job["status"] == "ready", job
    register = api.get(path).json()["register"]
    assert (register["amount"], register["currency"]) == ("35000000.00", "IRT")
