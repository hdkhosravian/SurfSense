import asyncio
import json
from datetime import date

from document_register import read_contract as module
from document_register.fields_from_quotes import Fields
from document_register.read_contract import may_be_legal, one_line, read_contract
from rag_core.llm_client import LlmClientError


def read(monkeypatch, reply, text):
    seen = []

    async def generate_text(**call):
        seen.append(call)
        if isinstance(reply, Exception):
            raise reply
        return json.dumps(reply, ensure_ascii=False)

    monkeypatch.setattr(module, "generate_text", generate_text)
    return asyncio.run(read_contract(title="قرارداد", text=text, rag_config={}, air_gapped=False)), seen


def test_a_long_contract_is_shown_with_its_start_and_its_end(monkeypatch):
    text = "شروع قرارداد. " + "الف " * 10_000 + "این قرارداد در تاریخ ۱۴۰۲/۰۲/۱۰ منعقد شد."
    fields, [call] = read(monkeypatch, {"signed_on": {"quote": "در تاریخ ۱۴۰۲/۰۲/۱۰ منعقد شد"}}, text)
    assert fields.signed_on == date(2023, 4, 30)
    assert "شروع قرارداد" in call["prompt"] and len(call["prompt"]) < 20_000
    assert "<document" in call["prompt"], "document text goes into a prompt only inside its block"


def test_without_a_model_nothing_is_known(monkeypatch):
    assert read(monkeypatch, LlmClientError("offline"), "قرارداد")[0] is None


def test_only_legal_documents_are_read():
    assert may_be_legal("x.docx", "موافقت‌نامه همکاری") and may_be_legal("قرارداد ۱۲.pdf", "")
    assert not may_be_legal("گزارش فروش", "شعبه | فروش")


def test_the_line_that_stands_before_every_passage():
    assert one_line(Fields(number="۱۲", parties=["آلفا", "بتا"], signed_on=date(2023, 4, 30))) == (
        "شماره ۱۲ | طرفین: آلفا، بتا | تاریخ 1402/02/10"
    )
    assert one_line(None) == "" and one_line(Fields()) == ""
