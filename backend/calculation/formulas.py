"""Ratios with a fixed definition. The definition is shown with every result, so nobody has to guess it."""

from __future__ import annotations

from dataclasses import dataclass

from ledger.concepts import name_key


@dataclass(frozen=True, slots=True)
class Formula:
    key: str
    label: str
    above: str
    below: str
    percent: bool
    names: tuple[str, ...]


FORMULAS: tuple[Formula, ...] = (
    Formula(
        "current_ratio", "نسبت جاری", "current_assets", "current_liabilities", False, ("نسبت جاری", "current ratio")
    ),
    Formula("gross_margin", "حاشیه سود ناخالص", "gross_profit", "revenue", True, ("حاشیه سود ناخالص", "gross margin")),
    Formula("net_margin", "حاشیه سود خالص", "net_profit", "revenue", True, ("حاشیه سود خالص", "net margin")),
    Formula("debt_ratio", "نسبت بدهی", "total_liabilities", "total_assets", True, ("نسبت بدهی", "debt ratio")),
    Formula(
        "debt_to_equity",
        "نسبت بدهی به حقوق مالکانه",
        "total_liabilities",
        "total_equity",
        True,
        ("نسبت بدهی به حقوق مالکانه", "نسبت بدهی به حقوق صاحبان سهام", "debt to equity"),
    ),
    Formula(
        "return_on_equity",
        "بازده حقوق مالکانه",
        "net_profit",
        "total_equity",
        True,
        ("بازده حقوق مالکانه", "بازده حقوق صاحبان سهام", "return on equity"),
    ),
    Formula(
        "return_on_assets",
        "بازده دارایی‌ها",
        "net_profit",
        "total_assets",
        True,
        ("بازده دارایی ها", "بازده دارایی", "return on assets"),
    ),
)

BY_KEY = {formula.key: formula for formula in FORMULAS}


def formula_in(question: str) -> tuple[Formula, str] | None:
    """The formula with the longest name that the question contains, and that name."""
    plain = f" {name_key(question)} "
    named = [(name_key(name), f) for f in FORMULAS for name in f.names if f" {name_key(name)} " in plain]
    if not named:
        return None
    name, formula = max(named, key=lambda pair: len(pair[0]))
    return formula, name
