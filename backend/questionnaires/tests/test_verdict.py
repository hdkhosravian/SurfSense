from __future__ import annotations

import pytest

from questionnaires.verdict import read_verdict


@pytest.mark.parametrize(
    ("answer", "verdict", "detail"),
    [
        ("پاسخ: بله\nداده‌ها رمزنگاری می‌شوند [1].", "بله", "داده‌ها رمزنگاری می‌شوند [1]."),
        ("**پاسخ:** خیر\n\nثبت نمی‌شود [2].", "خیر", "ثبت نمی‌شود [2]."),
        ("بخشی. فقط برای مدیران.", "بخشی", "فقط برای مدیران."),
        ("بله، دسترسی بدون نقش وجود ندارد و هیچ استثنایی ندارد.", "بله", "دسترسی بدون نقش وجود ندارد و هیچ استثنایی ندارد."),
        ("پاسخ: نیاز به بررسی\nسند کافی نیست.", "نیاز به بررسی", "سند کافی نیست."),
    ],
)
def test_the_verdict_is_what_the_model_states(answer: str, verdict: str, detail: str) -> None:
    assert read_verdict(answer) == (verdict, detail)


@pytest.mark.parametrize("answer", ["بر اساس منابع [1] سامانه ثبت وقایع دارد.", "بخشی‌نگری در سند دیده می‌شود.", "خیریه‌ها معاف‌اند.", ""])
def test_no_stated_verdict_needs_a_person(answer: str) -> None:
    assert read_verdict(answer) == ("نیاز به بررسی", answer)
