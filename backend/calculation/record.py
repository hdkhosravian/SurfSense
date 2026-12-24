"""Write a calculation as JSON that keeps every digit, and read it back for a repeat."""

from __future__ import annotations

from decimal import Decimal
from typing import Any

from calculation.compute import CalcResult, Line
from calculation.request import PeriodRef

# Raise it when a rule of `compute` changes, so that a repeat can say why its result differs.
ENGINE_VERSION = "2"


def _plain(value: Decimal) -> str:
    return format(value, "f")


def _period(period: PeriodRef | None) -> dict[str, str | None] | None:
    return period and {"start": period.start and period.start.isoformat(), "end": period.end.isoformat()}


def _line(line: Line) -> dict[str, Any]:
    return {
        "entity": line.entity,
        "part": line.part,
        "period": _period(line.period),
        "value": _plain(line.value),
        "unit": line.unit,
        "factIds": list(line.fact_ids),
    }


def as_record(result: CalcResult) -> dict[str, Any]:
    return {
        "engineVersion": ENGINE_VERSION,
        "status": result.status,
        "lines": [_line(line) for line in result.lines],
        "checks": [{"name": c.name, "passed": c.passed, "detail": c.detail} for c in result.checks],
        "missing": [
            {"concept": m.concept, "entity": m.entity, "part": m.part, "period": _period(m.period)}
            for m in result.missing
        ],
        "conflicts": [[f.id for f in group] for group in result.conflicts],
        "replaced": [f.id for f in result.replaced],
        "choices": result.choices,
        "reason": result.reason,
        "matched": result.matched,
    }


def same_result(old: dict[str, Any], new: dict[str, Any]) -> bool:
    """Whether two records state the same amounts for the same things, or both give none for the same reason."""
    keys = ("entity", "part", "period", "value", "unit")
    lines = [[[line[k] for k in keys] for line in record["lines"]] for record in (old, new)]
    # A result may be less sure than before, because a new document waits to be read. Its amounts are still the same.
    return lines[0] == lines[1] and (bool(lines[0]) or old["status"] == new["status"])
