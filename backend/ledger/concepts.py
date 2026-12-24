"""The names of financial figures: which wordings mean the same thing, and how such a figure may be added."""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Literal

from rag_core.zero_norm import to_ascii_digits


@dataclass(frozen=True, slots=True)
class Concept:
    key: str
    label: str
    kind: Literal["flow", "balance"]
    names: tuple[str, ...]


CONCEPTS: tuple[Concept, ...] = (
    Concept(
        "revenue",
        "درآمد عملیاتی",
        "flow",
        (
            "درآمد عملیاتی",
            "درآمدهای عملیاتی",
            "درآمد حاصل از فروش",
            "فروش خالص",
            "درآمد عملیاتی خالص",
            "operating revenue",
            "net sales",
        ),
    ),
    Concept(
        "cost_of_revenue",
        "بهای تمام‌شده درآمد",
        "flow",
        (
            "بهای تمام شده درآمد",
            "بهای تمام شده درآمد عملیاتی",
            "بهای تمام شده درآمدهای عملیاتی",
            "بهای تمام شده کالای فروش رفته",
            "بهای تمام شده فروش",
            "cost of sales",
        ),
    ),
    Concept("gross_profit", "سود ناخالص", "flow", ("سود ناخالص", "سود زیان ناخالص", "gross profit")),
    Concept(
        "operating_profit",
        "سود عملیاتی",
        "flow",
        ("سود عملیاتی", "سود زیان عملیاتی", "operating profit", "operating income"),
    ),
    Concept("financial_income", "درآمد مالی", "flow", ("درآمد مالی", "درآمدهای مالی", "سود سپرده بانکی")),
    Concept(
        "net_profit", "سود خالص", "flow", ("سود خالص", "سود زیان خالص", "سود خالص دوره", "net profit", "net income")
    ),
    Concept(
        "current_assets",
        "دارایی‌های جاری",
        "balance",
        ("جمع دارایی های جاری", "دارایی های جاری", "دارایی جاری", "total current assets"),
    ),
    Concept(
        "total_assets", "جمع دارایی‌ها", "balance", ("جمع دارایی ها", "جمع کل دارایی ها", "کل دارایی ها", "total assets")
    ),
    Concept(
        "current_liabilities",
        "بدهی‌های جاری",
        "balance",
        ("جمع بدهی های جاری", "بدهی های جاری", "بدهی جاری", "total current liabilities"),
    ),
    Concept(
        "total_liabilities",
        "جمع بدهی‌ها",
        "balance",
        ("جمع بدهی ها", "جمع کل بدهی ها", "کل بدهی ها", "total liabilities"),
    ),
    Concept(
        "total_equity",
        "جمع حقوق مالکانه",
        "balance",
        ("جمع حقوق مالکانه", "حقوق مالکانه", "جمع حقوق صاحبان سهام", "حقوق صاحبان سهام", "total equity"),
    ),
)


def name_key(text: str) -> str:
    """The form in which two wordings are compared. It is never stored in place of the document's own words."""
    plain = to_ascii_digits(text or "").lower().replace("ي", "ی").replace("ك", "ک").replace("ة", "ه").replace("أ", "ا")
    plain = re.sub(r"[\u064b-\u0652\u0640]", "", plain).replace("ئ", "ی")
    return re.sub(r"[^\w]+", " ", plain.replace("\u200c", " ")).strip()


_BY_NAME = {name_key(name): concept for concept in CONCEPTS for name in concept.names}
BY_KEY = {concept.key: concept for concept in CONCEPTS}
_TITLE_WORD = re.compile(r"^(?:گزارش|جدول|آمار|خلاصه) (?!\d)")
_TITLE_YEAR = re.compile(r"(?: (?:سال|دوره)(?: مالی)?)? (?:1[34]|20)\d{2}$")


def concept_key(metric: str, aliases: dict[str, str] | None = None) -> str:
    """Return the concept of a wording, or `own:<wording>`, which is only ever equal to the same wording."""
    name = name_key(metric)
    # The title of a report often serves as the name of its figure: "گزارش فروش سال ۱۴۰۲".
    name = _TITLE_YEAR.sub("", _TITLE_WORD.sub("", name)) or name
    if aliases and name in aliases:
        return aliases[name]
    found = _BY_NAME.get(name)
    return found.key if found else f"own:{name}"[:200]
