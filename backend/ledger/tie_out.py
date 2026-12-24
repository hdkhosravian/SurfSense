"""Check the total rows of a table against the rows above them."""

from __future__ import annotations

from collections.abc import Sequence
from decimal import Decimal
from typing import Literal

State = Literal["tied", "mismatch", "unchecked"]

# How many earlier totals one total may add up. A grand total of more groups is found through its detail rows.
_NEAR = 40


def tie_out(values: Sequence[Decimal | None], is_total: Sequence[bool]) -> list[State]:
    """Return one state for each row of a column, in the units that the table prints.

    A total may close the rows since the last total, the nearest totals before it, or all detail rows. Each printed
    figure may be rounded by half a unit, so the allowed gap grows with the number of rows.
    """
    states: list[State] = ["unchecked"] * len(values)
    block: list[int] = []
    # Totals that no later total has added up yet.
    open_totals: list[int] = []
    details: list[int] = []
    # Kept as a running sum, because adding every detail row again at each total takes minutes in a long list.
    whole, whole_places = Decimal(0), 0
    for row, value in enumerate(values):
        if value is None:
            continue
        if not is_total[row]:
            block.append(row)
            details.append(row)
            whole, whole_places = whole + value, max(whole_places, _places(value))
            continue
        added = _rows_near(values, value, block, open_totals)
        if not added and details and abs(whole - value) <= _slack(len(details), whole_places, value):
            added = details
        if added:
            for r in (*added, row):
                states[r] = "tied"
            consumed = set(added)
            while open_totals and (added is details or open_totals[-1] in consumed):
                open_totals.pop()
        elif block:
            for r in (*block, row):
                states[r] = "mismatch" if states[r] == "unchecked" else states[r]
        # A total right below another total may add up anything, so without a match it proves nothing.
        open_totals.append(row)
        block = []
    return states


def _rows_near(values: Sequence[Decimal | None], total: Decimal, block: list[int], open_totals: list[int]) -> list[int]:
    """The rows since the last total, with as many of the open totals before them as the total needs."""
    whole = sum((values[r] for r in block), Decimal(0))
    places = max((_places(values[r]) for r in block), default=0)
    for taken in range(min(len(open_totals), _NEAR) + 1):
        if taken:
            row = open_totals[-taken]
            whole, places = whole + values[row], max(places, _places(values[row]))
        count = taken + len(block)
        if count >= (1 if block else 2) and abs(whole - total) <= _slack(count, places, total):
            return [*open_totals[len(open_totals) - taken :], *block]
    return []


def closing_total(values: Sequence[Decimal | None], is_total: Sequence[bool]) -> int | None:
    """The row whose figure stands for the whole column: the only total, or the one that adds up every detail row."""
    totals = [r for r, value in enumerate(values) if is_total[r] and value is not None]
    details = [value for r, value in enumerate(values) if not is_total[r] and value is not None]
    if len(totals) == 1:
        return totals[0]
    whole = sum(details, Decimal(0))
    places = max(map(_places, details), default=0)
    return next(
        (r for r in reversed(totals) if abs(whole - values[r]) <= _slack(len(details), places, values[r])), None
    )


def _places(value: Decimal) -> int:
    return -value.as_tuple().exponent


def _slack(count: int, places: int, total: Decimal) -> Decimal:
    return Decimal(count + 1) / 2 * Decimal(1).scaleb(-max(0, places, _places(total)))
