import itertools
from dataclasses import replace
from datetime import date
from decimal import Decimal

import pytest
from pydantic import ValidationError

from calculation.compute import compute
from calculation.request import CalcRequest, Limit, PeriodRef
from ledger.fact import LedgerFact
from ledger.periods import parse_period

_ids = itertools.count()


def period(label):
    p = parse_period(label)
    return PeriodRef(start=p.start, end=p.end)


def figure(
    value,
    period="1402",
    e="الف",
    c="revenue",
    cur="IRR",
    scale=1,
    basis="",
    iss=None,
    checked=True,
    unit="",
    printed=None,
    part="",
    doc="d",
    table="",
):
    p = parse_period(period)
    return LedgerFact(
        f"f{next(_ids)}",
        doc,
        c,
        e,
        p.start,
        p.end,
        Decimal(value) * scale,
        Decimal(printed or value),
        Decimal(scale),
        Decimal(scale),
        unit,
        cur,
        basis,
        part,
        iss,
        False,
        "tied" if checked is True else checked or "unchecked",
        table,
    )


def ask(op, periods=("1402",), c="revenue", **k):
    return CalcRequest(operation=op, concept=c, periods=[period(x) for x in periods], **k)


def one(r):
    assert len(r.lines) == 1, r
    return r.lines[0].value


def test_totals():
    a, b = figure(1000, iss=date(2023, 6, 1)), figure(1000, iss=date(2024, 6, 1))
    r = compute(ask("total"), [a, b])
    assert one(r) == 1000 and r.status == "verified"
    r = compute(
        ask("total"),
        [figure(500), figure(100, "سه ماهه اول 1402"), figure(220, "شش ماهه 1402"), figure(350, "نه ماهه 1402")],
    )
    assert one(r) == 500
    r = compute(
        ask("total"), [figure(100, "Q1 1402"), figure(120, "Q2 1402"), figure(130, "Q3 1402"), figure(150, "Q4 1402")]
    )
    assert one(r) == 500 and len(r.used) == 4
    r = compute(ask("total"), [figure(100, "Q1 1402"), figure(120, "Q2 1402"), figure(150, "Q4 1402")])
    assert r.status == "not_found" and not r.lines
    r = compute(ask("total"), [figure(1000, basis="separate"), figure(100, e="ب", cur="IRT", basis="separate")])
    assert one(r) == 2000 and r.lines[0].unit == "IRR"
    r = compute(ask("total"), [figure(1000), figure(100, e="ب", cur="USD")])
    assert r.status == "refused"
    r = compute(ask("total", entities=["الف", "ب"]), [figure(1000)])
    assert r.status == "partial" and r.missing[0].entity == "ب"
    r = compute(ask("total"), [figure(1000, checked=False)])
    assert r.status == "computed"


def test_what_is_refused_or_asked_back():
    r = compute(ask("total"), [figure(1000, basis="consolidated"), figure(800, basis="separate")])
    assert r.status == "needs_choice" and r.choices == ["consolidated", "separate"]
    assert (
        one(
            compute(ask("total", basis="separate"), [figure(1000, basis="consolidated"), figure(800, basis="separate")])
        )
        == 800
    )
    assert compute(ask("total"), [figure(1000), figure(900)]).status == "needs_choice"
    assert compute(ask("total"), [figure(1000, scale=1000000, printed=2)]).status == "refused"
    assert (
        compute(
            ask("total", ("1401", "1402"), c="total_assets"),
            [figure(5, "1401/12/29", c="total_assets"), figure(6, "1402/12/29", c="total_assets")],
        ).status
        == "refused"
    )
    assert (
        one(
            compute(
                ask("total", ("1402",), c="total_assets"),
                [figure(5, "1401/12/29", c="total_assets"), figure(6, "1402/12/29", c="total_assets")],
            )
        )
        == 6
    )
    assert (
        compute(ask("total"), [figure(20, unit="%", cur=""), figure(30, unit="%", cur="", e="ب")]).status == "refused"
    )
    assert compute(ask("total"), []).status == "not_found"


def test_the_other_operations():
    f = [figure(800, "1401"), figure(1000, "1402")]
    assert (
        one(compute(ask("growth", ("1401", "1402")), f)) == 25
        and one(compute(ask("difference", ("1401", "1402")), f)) == 200
    )
    assert compute(ask("growth", ("1401", "1402")), [figure(1000, "1402")]).status == "not_found"
    assert compute(ask("growth", ("1401", "1402")), [figure(-5, "1401"), figure(5, "1402")]).status == "refused"
    ca, cl = figure(300, "1402/12/29", c="current_assets"), figure(200, "1402/12/29", c="current_liabilities")
    r = compute(ask("ratio", c="current_assets", second_concept="current_liabilities"), [ca, cl])
    assert one(r) == Decimal("1.5") and len(r.lines[0].fact_ids) == 2
    e = [figure(10, e="الف"), figure(30, e="ب"), figure(60, e="پ")]
    assert one(compute(ask("share", entities=["ب"]), e)) == 30
    r = compute(ask("rank", limit=2), e)
    assert [(l.entity, l.value) for l in r.lines] == [("پ", 60), ("ب", 30)]
    r = compute(ask("total", ("1401", "1402"), group_by="period"), f)
    assert [l.value for l in r.lines] == [800, 1000]
    assert one(compute(ask("average"), e)).quantize(Decimal("0.01")) == Decimal("33.33")
    r = compute(
        ask("growth", ("1401", "1402"), group_by="entity"), f + [figure(10, "1401", e="ب"), figure(5, "1402", e="ب")]
    )
    assert {l.entity: l.value for l in r.lines} == {"الف": 25, "ب": -50}


def test_a_ranking_says_how_many_it_leaves_out():
    many = [figure(10 + i, e=f"شرکت {i}") for i in range(5)]
    assert len(compute(ask("rank"), many).lines) == 5
    r = compute(ask("rank", limit=2), many)
    assert [l.value for l in r.lines] == [14, 13] and "3 ردیف دیگر هم هست." in [c.detail for c in r.checks]


def test_amounts_in_two_currencies_are_never_compared():
    two = [figure(5_000_000, e="الف", cur="USD"), figure(100_000_000, e="ب")]
    assert compute(ask("rank"), two).status == "refused"
    r = compute(ask("list", limits=[Limit(compare=">", value=10, unit="IRR")]), two)
    assert [l.entity for l in r.lines] == ["ب"] and "1 ردیف واحد دیگری دارد" in r.checks[0].detail
    assert compute(ask("list", limits=[Limit(compare=">", value=10)]), two).status == "needs_choice"


def test_an_incomplete_request_is_refused():
    for k in (dict(operation="ratio"), dict(operation="growth"), dict(operation="share"), dict(operation="magic")):
        with pytest.raises(ValidationError):
            CalcRequest(concept="revenue", periods=[period("1402")], **k)


def test_a_company_and_its_branches_are_not_added():
    r = compute(ask("total"), [figure(1000), figure(600, part="تهران"), figure(400, part="شیراز")])
    assert one(r) == 1000 and len(r.used) == 1
    r = compute(ask("total"), [figure(600, part="تهران"), figure(400, part="شیراز")])
    assert one(r) == 1000 and len(r.used) == 2
    assert compute(ask("total"), [figure(600, part="تهران"), figure(400, part="شیراز", doc="e")]).status == "not_found"
    r = compute(ask("total"), [figure(1000, basis="consolidated"), figure(300, e="ب", basis="consolidated")])
    assert r.status == "needs_choice" and r.choices == ["الف", "ب"]
    assert (
        one(
            compute(
                ask("total", entities=["الف"]),
                [figure(1000, basis="consolidated"), figure(300, e="ب", basis="consolidated")],
            )
        )
        == 1000
    )
    assert one(compute(ask("total"), [figure(1000, basis="separate"), figure(300, e="ب", basis="separate")])) == 1300
    assert compute(ask("total"), [figure(1000), figure(300, e="ب")]).status == "computed"


def test_rows_are_added_once():
    rows = [
        figure(100, "1402/02/01", part="مشتری ۱", table="t"),
        figure(100, "1402/02/01", part="مشتری ۱", table="t"),
        figure(50, "1402/03/01", part="مشتری ۲", table="t"),
        figure(7, "1403/01/15", part="مشتری ۲", table="t"),
    ]
    rows = [replace(r, start=r.end) for r in rows]
    r = compute(ask("total"), rows)
    assert one(r) == 250 and r.status == "computed" and len(r.lines[0].fact_ids) == 3
    assert [c.name for c in r.checks if not c.passed] == ["whole_period"]
    copy = [replace(x, id=x.id + "b", document_id="e", table_id="u") for x in rows]
    assert one(compute(ask("total"), rows + copy)) == 250
    r = compute(ask("list", limits=[Limit(compare=">=", value=100, unit="IRR")]), rows)
    assert r.matched == 2 and [l.value for l in r.lines] == [100, 100]
    assert compute(ask("list", limits=[Limit(compare=">", value=100, unit="IRR")]), rows).status == "not_found"
    r = compute(ask("rank", group_by="part"), rows)
    assert [(l.part, l.value) for l in r.lines] == [("مشتری ۱", 200), ("مشتری ۲", 50)]


def test_clear_owner():
    r = compute(ask("total"), [figure(1000), figure(1000, e="", doc="x")])
    assert r.status == "needs_choice" and r.choices == ["الف"] and r.conflicts[0][0].document_id == "x"
    assert compute(ask("total"), [figure(1000, checked="mismatch")]).status == "needs_choice"
    assert compute(ask("total"), [figure(1000, basis="separate"), figure(900, e="ب")]).choices == ["separate"]


def test_parts():
    f = [figure(1000), figure(600, part="تهران"), figure(400, part="شیراز")]
    assert one(compute(ask("total", parts=["تهران"]), f)) == 600
    assert one(compute(ask("share", parts=["تهران"]), f)) == 60
    r = compute(ask("total", parts=["کیش"]), f)
    assert r.status == "not_found"


def test_formula():
    f = [
        figure(300, "1402/12/29", c="current_assets"),
        figure(200, "1402/12/29", c="current_liabilities"),
        figure(1000),
        figure(150, c="net_profit"),
    ]
    r = compute(CalcRequest(operation="ratio", formula="current_ratio", periods=[period("1402")]), f)
    assert one(r) == Decimal("1.5") and r.lines[0].unit == ""
    r = compute(CalcRequest(operation="ratio", formula="net_margin", periods=[period("1402")]), f)
    assert one(r) == 15 and r.lines[0].unit == "%"
