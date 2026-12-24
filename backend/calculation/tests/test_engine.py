from datetime import date
from decimal import Decimal

import pytest

from calculation.engine import NotAllowed, confirms, growth, ratio, recomputed_total, rounded, total
from ledger.fact import LedgerFact


def figure(name, value, printed, scale):
    return LedgerFact(name, "d", "c", "e", None, date(2024, 1, 1), value, printed, scale, Decimal(1))


def test_no_digit_is_lost():
    small = [
        figure("a", Decimal("0.1"), Decimal("0.1"), Decimal(1)),
        figure("b", Decimal("0.2"), Decimal("0.2"), Decimal(1)),
    ]
    assert total(small) == Decimal("0.3")
    big = [figure(str(i), Decimal(10) ** 19 + i, Decimal(10) ** 19 + i, Decimal(1)) for i in range(1000)]
    assert total(big) == Decimal(10) ** 22 + sum(range(1000))
    assert confirms(total(big), recomputed_total(big))


def test_the_second_path_finds_a_wrong_scale():
    wrong = [figure("a", Decimal(1000), Decimal(1), Decimal(1_000_000))]
    assert not confirms(total(wrong), recomputed_total(wrong))


def test_growth_ratio_and_rounding():
    assert rounded(growth(Decimal(800), Decimal(1000)), 2) == Decimal("25.00")
    assert rounded(Decimal("2.345"), 2) == Decimal("2.35")
    assert rounded(Decimal("-2.345"), 2) == Decimal("-2.35")
    with pytest.raises(NotAllowed):
        growth(Decimal(-5), Decimal(5))
    with pytest.raises(NotAllowed):
        ratio(Decimal(1), Decimal(0))
