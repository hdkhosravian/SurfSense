from datetime import date
from decimal import Decimal

from ledger.choose import choose_facts
from ledger.fact import LedgerFact


def figure(name, doc, value, step=1, issued=None, audited=False):
    return LedgerFact(
        name,
        doc,
        "revenue",
        "الف",
        date(2023, 3, 21),
        date(2024, 3, 19),
        Decimal(value),
        Decimal(value),
        Decimal(1),
        Decimal(step),
        "",
        "IRR",
        "separate",
        "",
        issued,
        audited,
    )


def test_the_newest_report_wins_and_a_real_conflict_stays_open():
    s = choose_facts([figure("a", "1402", 1000, 1, date(2024, 6, 1)), figure("b", "1403", 1000, 1, date(2025, 6, 1))])
    assert len(s.chosen) == 1 and s.chosen[0].same and not s.conflicts
    s = choose_facts([figure("a", "1402", 1000, 1, date(2024, 6, 1)), figure("b", "1403", 900, 1, date(2025, 6, 1))])
    assert s.chosen[0].fact.id == "b" and s.chosen[0].replaced[0].id == "a"
    s = choose_facts([figure("a", "1", 1000), figure("b", "2", 900)])
    assert not s.chosen and len(s.conflicts) == 1
    s = choose_facts(
        [figure("a", "1", 1234567890, 1, date(2024, 6, 1)), figure("b", "2", 1235000000, 1000000, date(2025, 6, 1))]
    )
    assert s.chosen[0].fact.id == "a"
    s = choose_facts([figure("a", "1", 1000, 1, date(2024, 6, 1), True), figure("b", "2", 990, 1, date(2024, 6, 1))])
    assert s.chosen[0].fact.id == "a", s
    s = choose_facts([figure("a", "1", 1000, 1, date(2024, 6, 1)), figure("b", "2", 990, 1, None)])
    assert s.conflicts
