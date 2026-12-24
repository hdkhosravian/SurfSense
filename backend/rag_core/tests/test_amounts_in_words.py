from decimal import Decimal as D

import pytest

from rag_core.amounts_in_words import moneys_in, values_in


@pytest.mark.parametrize(
    "quote,unit,values",
    [
        ("پانزده درصد و ۲٫۵ درصد", "percent", [D(15), D("2.5")]),
        ("روزانه نیم در هزار مبلغ قرارداد", "percent", [D("0.05")]),
        ("معادل ۱۲/۵٪ مبلغ", "percent", [D("12.5")]),
        ("مبلغ دو میلیارد و پانصد میلیون ریال", "rial", [D(2_500_000_000)]),
        ("۲۵۰ میلیون تومان", "rial", [D(2_500_000_000)]),
        ("مبلغ ۵۰۰ ریال جدید", "rial", []),
        ("ظرف سی و یک روز", "day", [D(31)]),
        ("ده درصد مبلغ، یعنی ۱۰ درصد", "percent", [D(10)]),
        ("ماده ۱۰ قرارداد", "percent", []),
        ("صفر درصد", "percent", [D(0)]),
        ("بندهای ۵ و ۱۰ درصد", "percent", [D(10)]),
        # Nobody writes fifteen as "five and ten", so these words settle nothing.
        ("ماده پنج و ده درصد", "percent", []),
    ],
)
def test_the_values_that_a_quotation_states(quote, unit, values):
    assert values_in(quote, unit) == values


@pytest.mark.parametrize(
    "text,moneys",
    [
        ("۲ میلیارد و ۵۰۰ میلیون ریال", [(D(2_500_000_000), "IRR")]),
        ("۲ میلیون و ۵۰۰ تومان", [(D(2_000_500), "IRT")]),
        ("۵ هزار میلیارد ریال", [(D(5 * 10**12), "IRR")]),
        ("دو هزار و پانصد میلیارد ریال", [(D(2500 * 10**9), "IRR")]),
        ("۱۲/۵ میلیارد ریال", [(D(12_500_000_000), "IRR")]),
        ("یک و نیم میلیارد تومان", [(D(1_500_000_000), "IRT")]),
        ("۲ و نیم میلیون دلار", [(D(2_500_000), "USD")]),
        ("مبلغ ۵۰۰٬۰۰۰٬۰۰۰ (پانصد میلیون) ریال", [(D(500_000_000), "IRR")]),
        # Words and digits that disagree are two amounts, so nobody takes one of them for the amount.
        ("مبلغ ۵۰۰٬۰۰۰٬۰۰۰ (پنجاه میلیون) ریال", [(D(500_000_000), "IRR"), (D(50_000_000), "IRR")]),
        ("مبلغ ۵ میلیون ریال جدید", [(D(5_000_000), "IRN")]),
        # Points between groups of three may be thousands or a decimal point.
        ("1.250.000 ریال", []),
        ("در سال ۱۴۰۲ و ۵۰۰ میلیون ریال", [(D(500_000_000), "IRR")]),
    ],
)
def test_amounts_with_their_currency(text, moneys):
    assert moneys_in(text) == moneys
