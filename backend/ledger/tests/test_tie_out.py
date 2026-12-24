from decimal import Decimal

from ledger.tie_out import tie_out


def test_a_total_confirms_or_contradicts_its_rows():
    v = [Decimal(100), Decimal(200), Decimal(300), Decimal(700), Decimal(1000)]
    assert tie_out(v, [0, 0, 1, 0, 1]) == ["tied"] * 5
    assert tie_out([Decimal(100), Decimal(200), Decimal(310)], [0, 0, 1]) == ["mismatch"] * 3
    assert tie_out([Decimal("33.3"), Decimal("33.3"), Decimal("33.3"), Decimal("100.0")], [0, 0, 0, 1]) == ["tied"] * 4
    assert tie_out([Decimal(1), Decimal(2)], [0, 0]) == ["unchecked"] * 2
    assert tie_out([Decimal(600), Decimal(-250), Decimal(350)], [0, 0, 1]) == ["tied"] * 3
    assert tie_out([Decimal(1), None, Decimal(2), Decimal(3)], [0, 0, 0, 1]) == ["tied", "unchecked", "tied", "tied"]


def test_the_last_total_of_a_balance_sheet():
    # current assets, their total, other assets, their total, all assets | debt, its total | capital, its total | both
    figures = [60, 40, 100, 50, 50, 150, 70, 20, 90, 60, 60, 150]
    totals = [0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1]
    assert tie_out([Decimal(f) for f in figures], totals) == ["tied"] * 12
    figures[-1] = 160
    # A total below another total may add up anything, so it is left open and contradicts nobody.
    assert tie_out([Decimal(f) for f in figures], totals) == ["tied"] * 11 + ["unchecked"]
