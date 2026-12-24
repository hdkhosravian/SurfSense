"""From an Excel file to an exact answer, on real Postgres and Qdrant. Runs with LENZ_E2E=1 like the other one."""

from __future__ import annotations

import threading
import time
from datetime import date
from http.server import ThreadingHTTPServer

import pytest
from sqlalchemy import delete, literal, select

from calculation.load_facts import _plain
from db.rls import tenant_session
from db.schema import DocumentRegisterRow, ExtractedFactRow
from ledger.concepts import name_key
from tests.test_answer_numbers_end_to_end import _Scripted
from tests.test_end_to_end import _person, client, model_url, pytestmark  # noqa: F401
from tests.workbook import workbook


def report(year: int, *figures: tuple[str, str, str]) -> bytes:
    return workbook(
        {
            "سود و زیان": [
                ["شرکت آلفا (سهامی عام)"],
                ["صورت سود و زیان جداگانه"],
                [f"سال مالی منتهی به 29 اسفند {year}"],
                [f"تاریخ تایید: {year + 1}/04/10"],
                ["مبالغ به میلیون ریال"],
                ["شرح", str(year), str(year - 1)],
                *[list(f) for f in figures],
            ]
        }
    )


@pytest.fixture
def workspace(client, model_url):  # noqa: F811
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

    def upload(name: str, data: bytes) -> str:
        sent = client.post(
            "/api/v2/ingestion/upload",
            data={"workspaceId": workspace_id},
            files={"file": (name, data, "application/octet-stream")},
        )
        assert sent.status_code == 202, sent.text
        for _ in range(120):
            job = client.get(f"/api/v2/ingestion/jobs/{sent.json()['jobId']}").json()
            if job["status"] in {"ready", "failed"}:
                break
            time.sleep(0.25)
        assert job["status"] == "ready", job
        return sent.json()["documentId"]

    def ask(question: str) -> dict:
        reply = client.post("/api/v2/research/query", json={"workspaceId": workspace_id, "query": question})
        assert reply.status_code == 200, reply.text
        return reply.json()

    return client, upload, ask, workspace_id


def test_a_figure_that_two_reports_state_counts_once(workspace):
    api, upload, ask, _ = workspace
    first = upload(
        "گزارش 1402.xlsx",
        report(
            1402,
            ("درآمدهای عملیاتی", "1,000", "800"),
            ("بهای تمام شده درآمدهای عملیاتی", "(600)", "(500)"),
            ("سود ناخالص", "400", "300"),
        ),
    )
    upload(
        "گزارش 1403.xlsx",
        report(
            1403,
            ("درآمد عملیاتی", "1,500", "1,000"),
            ("بهای تمام شده درآمدهای عملیاتی", "(900)", "(600)"),
            ("سود ناخالص", "600", "400"),
        ),
    )

    total = ask("جمع درآمد عملیاتی سال ۱۴۰۲ چقدر است؟")
    card = total["calculation"]
    assert card["result"]["lines"][0]["value"].rstrip("0").rstrip(".") == "1000000000", total
    assert "۱٬۰۰۰٬۰۰۰٬۰۰۰ ریال" in total["content"]
    assert card["status"] == "verified", card
    assert card["sources"][0]["cell"], card

    growth = ask("رشد درآمد عملیاتی ۱۴۰۳ نسبت به ۱۴۰۲ چند درصد است؟")
    assert "۵۰ درصد" in growth["content"], growth
    margin = ask("حاشیه سود ناخالص سال ۱۴۰۳ چقدر است؟")
    assert "۴۰ درصد" in margin["content"], margin
    assert "درآمد عملیاتی" in ask("جمع درآمد عملیاتی سال ۱۳۹۹ چقدر است؟")["content"]
    assert ask("جمع درآمد عملیاتی سال ۱۴۰۲ بدون معافیت چقدر است؟")["abstained"] is True

    corrected = api.patch(f"/api/v2/register/documents/{first}", json={"company": "بتا"})
    assert corrected.status_code == 200, corrected.text
    assert corrected.json()["register"]["setByPerson"] == ["company"]
    assert "بتا" in ask("جمع درآمد عملیاتی شرکت بتا در سال ۱۴۰۱ چقدر است؟")["content"]


def test_a_wording_of_the_owner(workspace):
    api, upload, ask, _ = workspace
    upload("گزارش 1402.xlsx", report(1402, ("عواید اصلی", "70", "60"), ("سایر", "1", "2")))
    named = api.put("/api/v2/register/aliases", json={"wording": "عواید اصلی", "concept": "revenue"})
    assert named.status_code == 200 and named.json()["changedFacts"] == 2, named.text
    assert "۷۰٬۰۰۰٬۰۰۰ ریال" in ask("درآمد عملیاتی سال ۱۴۰۲ چقدر است؟")["content"]
    # The title of a report names the same figure.
    removed = api.put("/api/v2/register/aliases", json={"wording": "جدول عواید اصلی ۱۴۰۲", "concept": ""})
    assert removed.json()["changedFacts"] == 2, removed.text


def test_the_database_folds_a_name_as_the_code_does(workspace):
    api, *_ = workspace
    names = ["شعبه نائین", "مسئول ١٢٣ و ۴۵۶", "شركة أمين", "گُل‌هایِ مـهـر", "هزینهٔ مالی", "Tehran_2 (HQ)"]

    async def folded() -> list[str]:
        async with api.app.state.db_pool.session_factory() as session:
            return list((await session.execute(select(*[_plain(literal(n)) for n in names]))).one())

    assert api.portal.call(folded) == [name_key(n) for n in names]


def test_a_company_whose_year_ends_in_shahrivar(workspace):
    _, upload, ask, _ = workspace
    rows = [
        ["شرکت گاما (سهامی عام)"],
        ["صورت سود و زیان جداگانه"],
        ["سال مالی منتهی به 31 شهریور 1402"],
        ["مبالغ به میلیون ریال"],
        ["شرح", "1402", "1401"],
        ["درآمد عملیاتی", "1,000", "800"],
        ["سایر", "7", "9"],
    ]
    upload("گزارش شهریور.xlsx", workbook({"سود و زیان": rows}))
    assert "۱٬۰۰۰٬۰۰۰٬۰۰۰ ریال" in ask("درآمد عملیاتی سال مالی ۱۴۰۲ چقدر است؟")["content"]


def test_a_corrected_period_keeps_a_balance_a_balance(workspace):
    """The title of the table says that it is a balance sheet; its sheet has only a number."""
    api, upload, _, _ = workspace
    rows = [["صورت وضعیت مالی"], ["شرح", "مبلغ"], ["ودایع ویژه", "70"], ["علی‌الحساب ویژه", "30"]]
    document_id = upload("وضعیت.xlsx", workbook({"Sheet1": rows}))
    period = {"periodStart": "2023-03-21", "periodEnd": "2024-03-19"}
    changed = api.patch(f"/api/v2/register/documents/{document_id}", json=period).json()["changedFacts"]
    owner = api.get("/api/v2/auth/me").json()["user"]["uid"]

    async def dates() -> set[tuple]:
        async with tenant_session(api.app.state.db_pool.session_factory, owner) as session:
            fact = ExtractedFactRow
            rows = select(fact.period_start, fact.period_end).where(fact.document_id == document_id)
            return {tuple(row) for row in await session.execute(rows.where(fact.table_id.is_not(None)))}

    assert changed == 2 and api.portal.call(dates) == {(None, date(2024, 3, 19))}


def test_a_figure_told_for_the_wrong_year_is_removed(workspace, model_url):  # noqa: F811
    api, upload, ask, workspace_id = workspace
    upload("گزارش 1403.xlsx", report(1403, ("درآمد عملیاتی", "1,500", "1,000"), ("سایر", "7", "9")))
    server = ThreadingHTTPServer(("127.0.0.1", 0), _Scripted)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    config = {
        "llmBaseUrl": f"http://127.0.0.1:{server.server_port}/v1",
        "llmModelId": "stand-in",
        "embeddingBaseUrl": model_url,
        "embeddingModelId": "stand-in",
        "embeddingDimensions": 768,
    }
    assert api.patch(f"/api/v2/workspaces/{workspace_id}", json={"ragConfig": config}).status_code == 200
    question = "درآمد عملیاتی سال ۱۴۰۲ چقدر است؟ توضیح بده."
    _Scripted.finish_reason = "stop"
    _Scripted.text = "درآمد عملیاتی سال ۱۴۰۲ برابر ۱٬۵۰۰ میلیون ریال است [1]."
    wrong = ask(question)
    _Scripted.text = "درآمد عملیاتی سال ۱۴۰۲ برابر ۱٬۰۰۰ میلیون ریال است [1]."
    right = ask(question)
    server.shutdown()
    assert "۱٬۵۰۰ میلیون" not in wrong["content"], wrong
    assert wrong["numericAudit"]["passed"] is False
    assert "۱٬۰۰۰ میلیون" in right["content"], right
    assert right["calculation"]["result"]["lines"], right


def test_a_document_that_the_ledger_did_not_read_is_named(workspace):
    api, upload, ask, _ = workspace
    figures = (
        ("درآمد عملیاتی", "1,000", "800"),
        ("بهای تمام شده فروش", "(600)", "(500)"),
        ("سود ناخالص", "400", "300"),
    )
    upload("گزارش 1402.xlsx", report(1402, *figures))
    old = upload("گزارش 1403.xlsx", report(1403, *figures))
    owner = api.get("/api/v2/auth/me").json()["user"]["uid"]

    async def forget() -> None:
        async with tenant_session(api.app.state.db_pool.session_factory, owner) as session:
            await session.delete(await session.get(DocumentRegisterRow, old))
            await session.execute(delete(ExtractedFactRow).where(ExtractedFactRow.document_id == old))

    question = "درآمد عملیاتی سال ۱۴۰۱ چقدر است؟"
    assert ask(question)["calculation"]["status"] == "verified"
    api.portal.call(forget)
    answer = ask(question)
    assert answer["calculation"]["status"] == "computed", answer
    assert "۱ سند این محدوده هنوز" in answer["content"], answer["content"]
    assert "۱ سند این محدوده هنوز" in ask("درآمد عملیاتی سال ۱۴۰۳ چقدر است؟")["content"]


def test_a_saved_calculation_can_be_opened_and_repeated(workspace):
    api, upload, ask, _ = workspace
    upload("گزارش 1402.xlsx", report(1402, ("درآمد عملیاتی", "1,000", "800"), ("سایر", "7", "9")))
    run_id = ask("درآمد عملیاتی سال ۱۴۰۲ چقدر است؟")["calculation"]["runId"]
    opened = api.get(f"/api/v2/calculations/{run_id}").json()
    assert opened["sources"][0]["printed"] == "1,000", opened
    assert api.post(f"/api/v2/calculations/{run_id}/repeat").json()["same"] is True

    upload("گزارش 1403.xlsx", report(1403, ("درآمد عملیاتی", "1,500", "1,100"), ("سایر", "7", "9")))
    # A repeat reads the documents of the first run. A new question sees the later report.
    assert api.post(f"/api/v2/calculations/{run_id}/repeat").json()["same"] is True
    assert "۱٬۱۰۰٬۰۰۰٬۰۰۰ ریال" in ask("درآمد عملیاتی سال ۱۴۰۲ چقدر است؟")["content"]

    _, stranger = _person(api, "غریبه")
    hidden = api.get(f"/api/v2/calculations/{run_id}", headers={"Authorization": f"Bearer {stranger}"})
    assert hidden.status_code == 404
