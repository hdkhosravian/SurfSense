from datetime import date
from decimal import Decimal

from ledger.fact import LedgerFact
from ledger.identities import confirmed_by_identity


def figure(name, concept, value):
    return LedgerFact(
        name,
        "d",
        concept,
        "الف",
        None,
        date(2024, 3, 19),
        Decimal(value),
        Decimal(value),
        Decimal(1),
        Decimal(1),
        currency="IRR",
    )


def test_assets_equal_liabilities_and_equity_and_gross_profit_follows():
    a = [figure("a", "total_assets", 1000), figure("b", "total_liabilities", 700), figure("c", "total_equity", 300)]
    assert confirmed_by_identity(a) == ({"a", "b", "c"}, set())
    assert confirmed_by_identity([a[0], a[1], figure("c", "total_equity", 290)]) == (set(), {"a", "b", "c"})
    assert confirmed_by_identity(a[:2]) == (set(), set())
    for cost in (600, -600):
        assert confirmed_by_identity(
            [figure("r", "revenue", 1000), figure("k", "cost_of_revenue", cost), figure("g", "gross_profit", 400)]
        )[0] == {"r", "k", "g"}
