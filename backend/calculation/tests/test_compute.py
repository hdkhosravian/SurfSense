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


def test_a_ratio_of_several_years_has_a_line_for_each():
    f = [figure(v, y, c=c) for y, v, c in (("1401", 300, "revenue"), ("1401", 100, "net_profit"))]
    f += [figure(400, "1402"), figure(200, "1402", c="net_profit")]
    r = compute(ask("ratio", ("1401", "1402"), c="revenue", second_concept="net_profit"), f)
    assert [(l.period, l.value) for l in r.lines] == [(period("1401"), 3), (period("1402"), 2)]
    e = [figure(10, "1401"), figure(30, "1401", e="ب"), figure(50, "1402"), figure(50, "1402", e="ب")]
    r = compute(ask("share", ("1401", "1402"), entities=["الف"]), e)
    assert [l.value for l in r.lines] == [25, 50]
    r = compute(ask("ratio", ("1401", "1402"), c="revenue", second_concept="net_profit"), f[:3])
    assert [l.value for l in r.lines] == [3] and r.status == "partial" and r.missing[0].concept == "net_profit"
    # The first year lacks the profit of one company, so its ratio would compare two different sets.
    short = [*f, figure(50, "1401", e="ب"), figure(50, "1402", e="ب"), figure(50, "1402", c="net_profit", e="ب")]
    r = compute(ask("ratio", ("1401", "1402"), c="revenue", second_concept="net_profit"), short)
    assert [l.value for l in r.lines] == [Decimal("1.8")]


def test_a_figure_in_two_currencies_is_not_taken_from_one_of_them():
    for a, b in ((figure(1000), figure(2, cur="USD")), (figure(1000, checked=False), figure(900, cur=""))):
        r = compute(ask("total"), [a, b])
        assert r.status == "needs_choice" and {f.id for f in r.conflicts[0]} == {a.id, b.id}
    # A second table without its unit repeats the figure, and the one that names the currency counts.
    for pair in ([figure(1000), figure(1000, cur="")], [figure(1000, cur=""), figure(1000)]):
        r = compute(ask("total"), pair)
        assert one(r) == 1000 and r.lines[0].unit == "IRR"


def test_dated_rows_of_tables_that_overlap_are_not_added():
    def entry(value, day, part, table):
        return replace(f := figure(value, day, part=part, table=table, doc=table), start=f.end)

    by_customer = [entry(100, "1402/02/01", "مشتری ۱", "t"), entry(50, "1402/03/01", "مشتری ۲", "t")]
    by_branch = [entry(120, "1402/02/01", "تهران", "u"), entry(30, "1402/03/01", "شیراز", "u")]
    r = compute(ask("total"), by_customer + by_branch)
    assert r.status == "needs_choice" and not r.lines
    next_month = [entry(70, "1402/04/01", "مشتری ۱", "v")]
    assert one(compute(ask("total"), by_customer + next_month)) == 220
    # A list in a PDF goes on over several pages, each of which is a table.
    pages = [replace(f, document_id="t") for f in [*by_customer, entry(40, "1402/02/15", "مشتری ۳", "w")]]
    assert one(compute(ask("total"), pages)) == 190
    # A file with a part of the same list adds nothing.
    assert one(compute(ask("total"), by_customer + [entry(100, "1402/02/01", "مشتری ۱", "a")])) == 150


def test_a_group_and_its_company_are_added_in_no_operation():
    f = [figure(v, y, e=e, basis="consolidated") for y, e, v in (("1401", "الف", 100), ("1402", "الف", 200))]
    f += [figure(v, y, e="ب", basis="consolidated") for y, v in (("1401", 10), ("1402", 90))]
    f += [figure(20, "1402", e=e, c="net_profit", basis="consolidated") for e in ("الف", "ب")]
    both = ("1401", "1402")
    assert compute(ask("growth", both), f).status == "needs_choice"
    assert compute(ask("difference", both), f).status == "needs_choice"
    assert compute(ask("ratio", c="net_profit", second_concept="revenue"), f).status == "needs_choice"
    assert compute(ask("share", entities=["ب"], group_by="entity"), f).status == "needs_choice"
    assert len(compute(ask("growth", both, group_by="entity"), f).lines) == 2


def test_a_line_that_one_table_prints_twice_counts_once():
    twice = [figure(300, table="t"), figure(300, table="t")]
    assert one(compute(ask("total"), twice)) == 300
    restated = [replace(figure(800, table="t"), column="1401"), replace(figure(790, table="t"), column="1401 (تجدید)")]
    assert compute(ask("total"), restated).status == "needs_choice"
    # Two rows of one customer are two entries, even when their amounts are equal.
    assert (
        one(compute(ask("total"), [figure(300, part="مشتری", table="t"), figure(300, part="مشتری", table="t")])) == 600
    )
