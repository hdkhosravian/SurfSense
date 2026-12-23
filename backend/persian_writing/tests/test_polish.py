from __future__ import annotations

import pytest

from persian_writing.polish import polish


@pytest.mark.parametrize(
    ("written", "polished"),
    [
        ("جريمه تاخير يك در هزار است", "جریمه تاخیر یک در هزار است"),
        ("گزارش می شود و نمی رسد", "گزارش می‌شود و نمی‌رسد"),
        ("سند ها و کتاب های مالی", "سند‌ها و کتاب‌های مالی"),
        ("مبلغ چقدر است?", "مبلغ چقدر است؟"),
        ("سود, زیان و مالیات; هر سه آمده است", "سود، زیان و مالیات؛ هر سه آمده است"),
        ("پاسخ ،با فاصله  اضافه", "پاسخ، با فاصله اضافه"),
        ("دقیقا همین است", "دقیقاً همین است"),
    ],
)
def test_orthography_is_fixed(written: str, polished: str) -> None:
    assert polish(written) == polished


@pytest.mark.parametrize(
    "kept",
    [
        "دستور `pg_restore --clean, --dbname=sales` را اجرا کنید",
        "```\nSELECT a, b FROM t; -- ي\n```",
        "نشانی https://example.com/a?b=1,2 را ببینید",
        "رابطه $a_i, b_j$ برقرار است",
        "سود خالص 445,625 میلیون ریال بود [1][2].",
        "| شرح | سال ۱۴۰۳ |\n|---|---|\n| سود | 1,200 |",
        "The answer, in English; is it kept?",
        "در ماه می ۲۰۲۴ امضا شد",
        "",
    ],
)
def test_code_numbers_links_and_other_languages_stay(kept: str) -> None:
    assert polish(kept) == kept


def test_a_quote_keeps_its_words_and_numbers() -> None:
    assert polish("طبق ماده 12 «مرخصي استحقاقي 26 روز است» [3].") == "طبق ماده 12 «مرخصی استحقاقی 26 روز است» [3]."


def test_nested_values_are_polished_but_named_keys_are_not() -> None:
    from persian_writing.polish import polish_values

    reply = {"comment": "متن می شود", "originalText": "متن می شود", "items": [{"text": "كتاب", "n": 3}]}
    assert polish_values(reply, keep=("originalText",)) == {
        "comment": "متن می‌شود", "originalText": "متن می شود", "items": [{"text": "کتاب", "n": 3}],
    }


def test_a_word_that_only_looks_like_a_prefix_or_an_ending_is_left_alone() -> None:
    for kept in ("نمی از باران بر زمین نشست.", "دانشگاه ام القری در مکه است."):
        assert polish(kept) == kept
    assert polish("او نمی تواند و خانه ام دور است.") == "او نمی\u200cتواند و خانه\u200cام دور است."

