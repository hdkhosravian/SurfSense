from decimal import Decimal as D

import pytest

from calculation.limits import limits_in, meets


@pytest.mark.parametrize(
    "question,limits",
    [
        ("فروش بیش از ۵ میلیارد ریال", [(">", 5 * 10**9, "IRR")]),
        ("فروش بیش از ۵ میلیون تومان", [(">", 5 * 10**7, "IRR")]),
        ("فروش بیش از ۲٫۵ میلیارد ریال", [(">", 2_500_000_000, "IRR")]),
        ("فروش بیش از ۲/۵ میلیارد ریال", [(">", 2_500_000_000, "IRR")]),
        ("فروش بالای ۵٬۰۰۰٬۰۰۰ ریال", [(">", 5_000_000, "IRR")]),
        ("فروش بیشتر از پنج هزار میلیارد ریال", [(">", 5 * 10**12, "IRR")]),
        ("فروش کمتر از ۵۰۰۰ دلار", [("<", 5000, "USD")]),
        ("فروش حداقل ۵ میلیارد", [(">=", 5 * 10**9, "")]),
        ("فروش حداکثر ۵ میلیارد ریال", [("<=", 5 * 10**9, "IRR")]),
        ("فروش از ۵ میلیارد ریال به بالا", [(">=", 5 * 10**9, "IRR")]),
        ("فروش بین ۵ تا ۱۰ میلیارد ریال", [(">=", 5 * 10**9, "IRR"), ("<=", 10**10, "IRR")]),
        ("فروش بین ۵۰۰٬۰۰۰ تا ۱ میلیون تومان", [(">=", 5_000_000, "IRR"), ("<=", 10_000_000, "IRR")]),
        ("نرخ بالای ۲۰ درصد", [(">", 20, "%")]),
        # Years and spans of time are not amounts.
        ("فروش از ۱۴۰۱ تا ۱۴۰۳", []),
        ("مطالبات بالای ۱ سال", []),
        ("مطالبات بالای یک سال", []),
        ("فروش ۱۴۰۳ چند درصد بیشتر از ۱۴۰۲ بود", []),
    ],
)
def test_the_conditions_of_a_question(question, limits):
    found, rest = limits_in(question)
    assert [(x.compare, x.value, x.unit) for x in found] == limits
    assert ("فروش" in rest or not question.startswith("فروش")) and (not limits or "میلیارد" not in rest)


def test_a_condition_compares_only_one_unit():
    [limit] = limits_in("بیش از ۵ میلیارد ریال")[0]
    assert meets([limit], D(5 * 10**9), "IRR") is False and meets([limit], D(5 * 10**9 + 1), "IRR") is True
    assert meets([limit], D(9), "USD") is None
