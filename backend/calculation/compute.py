"""Answer a calculation request from ledger facts, with the checks that decide whether the result may be shown as sure."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Mapping, Sequence
from dataclasses import dataclass, field, replace
from datetime import date, timedelta
from decimal import Decimal
from itertools import combinations
from typing import Literal

from calculation.engine import NotAllowed, confirms, growth, ratio, recomputed_total, total
from calculation.limits import meets
from calculation.formulas import BY_KEY
from calculation.request import CalcRequest, PeriodRef
from ledger.choose import Chosen, agree, choose_facts
from ledger.fact import LedgerFact
from ledger.rows import join_rows

Status = Literal["verified", "computed", "partial", "needs_choice", "not_found", "refused"]
# A company and one of its parts; the part is empty for the company as a whole.
Unit = tuple[str, str]
# A document and one of its tables.
Table = tuple[str, str]
# Rows of a conflict that the answer shows; the rest look the same.
_SHOWN_ROWS = 20


@dataclass(frozen=True, slots=True)
class Line:
    entity: str
    part: str
    period: PeriodRef | None
    value: Decimal
    # A currency code, "%" or "" for a plain number.
    unit: str
    fact_ids: tuple[str, ...]


@dataclass(frozen=True, slots=True)
class Check:
    name: Literal[
        "recomputed", "sources_tied", "complete", "known_basis", "whole_period", "each_row_once", "documents_read"
    ]
    passed: bool
    detail: str = ""


@dataclass(frozen=True, slots=True)
class Missing:
    concept: str
    entity: str
    part: str
    period: PeriodRef


@dataclass(slots=True)
class CalcResult:
    status: Status
    lines: list[Line] = field(default_factory=list)
    checks: list[Check] = field(default_factory=list)
    used: list[LedgerFact] = field(default_factory=list)
    replaced: list[LedgerFact] = field(default_factory=list)
    conflicts: list[tuple[LedgerFact, ...]] = field(default_factory=list)
    missing: list[Missing] = field(default_factory=list)
    choices: list[str] = field(default_factory=list)
    reason: str = ""
    # How many rows a list matched; `lines` may show fewer.
    matched: int = 0


def compute(request: CalcRequest, facts: Sequence[LedgerFact]) -> CalcResult:
    """`facts` holds every readable fact of the asked figures. Nothing outside it is used."""
    wanted = {request.concept, request.second_concept} - {""}
    pool = [
        _in_rials(f)
        for f in facts
        if f.concept in wanted
        and (not request.entities or request.operation == "share" or f.entity in request.entities)
        and (not request.basis or f.basis == request.basis)
    ]
    if request.operation == "list":
        return _list(request, pool)
    pool = join_rows(pool)
    near = [f for f in pool if any(_covers(p, f) for p in request.periods)]
    if stop := _unclear_owner(request, near):
        return stop

    selection = choose_facts(pool)
    if conflicts := [c for c in selection.conflicts if any(_covers(p, c[0]) for p in request.periods)]:
        return CalcResult(
            "needs_choice",
            conflicts=conflicts,
            reason="سندها برای یک رقم مقدارهای متفاوت دارند و تاریخ آن‌ها نشان نمی‌دهد کدام معتبر است.",
        )
    chosen, two_units = _one_unit(selection.chosen)
    if two_units := [group for group in two_units if any(_covers(p, group[0]) for p in request.periods)]:
        return CalcResult(
            "needs_choice",
            conflicts=two_units,
            reason="این رقم در سندها با دو واحد آمده است. هر دو را ببینید؛ سند نمی‌گوید کدام مبنای محاسبه است.",
        )
    by_unit: dict[tuple[str, str], list[LedgerFact]] = defaultdict(list)
    for item in chosen:
        by_unit[item.fact.concept, item.fact.entity].append(item.fact)
    # Every table that states a figure, also those whose copy was not chosen.
    tables = {c.fact.id: {(f.document_id, f.table_id) for f in (c.fact, *c.same, *c.replaced)} for c in chosen}

    companies = sorted({f.entity for f in pool})
    if request.entities and request.operation != "share":
        companies = list(dict.fromkeys(request.entities))
    whole: list[Unit] = [(company, "") for company in companies]
    by_part = bool(request.parts) or request.group_by == "part"
    inner: list[Unit] = sorted(
        {(f.entity, f.part) for f in pool if f.part and (not request.parts or f.part in request.parts)}
    )
    units = inner if by_part else whole
    cells: dict[tuple[str, Unit, int], list[LedgerFact]] = {}
    missing: list[Missing] = []
    # The periods, by position, for which a figure is missing.
    short: set[int] = set()
    dated_rows = False
    for concept in sorted(wanted):
        for unit in dict.fromkeys([*units, *(whole if request.operation == "share" and by_part else [])]):
            for i, period in enumerate(request.periods):
                own = by_unit[concept, unit[0]]
                found = _cover([f for f in own if f.part == unit[1]], period)
                if not found and not unit[1]:
                    found = _all_parts(own, period, tables)
                if not found and (rows := _dated_rows([f for f in own if not unit[1] or f.part == unit[1]], period)):
                    if not _apart(rows, tables):
                        return CalcResult(
                            "needs_choice",
                            conflicts=[tuple(rows[:_SHOWN_ROWS])],
                            reason="ردیف‌های تاریخ‌دار این رقم در چند جدول با تاریخ‌های مشترک آمده است و معلوم نیست تکراری هستند یا نه. یک سند را انتخاب کنید.",
                        )
                    found, dated_rows = rows, True
                if found:
                    cells[concept, unit, i] = found
                else:
                    missing.append(Missing(concept, *unit, period))
                    short.add(i)
    if not cells:
        return CalcResult("not_found", missing=missing, reason="این رقم برای این دوره در سندها پیدا نشد.")
    used = list({f.id: f for parts in cells.values() for f in parts}.values())
    if broken := [f for f in used if f.check == "mismatch"]:
        return CalcResult(
            "needs_choice",
            used=used,
            conflicts=[(f,) for f in broken],
            reason="جمعی که جدول نوشته با جمع ردیف‌هایش یکی نیست. جدول را ببینید.",
        )
    try:
        lines = _lines(request, cells, units, whole, short)
    except NotAllowed as refusal:
        return CalcResult("refused", reason=str(refusal), used=used)
    if not all(confirms(total(parts), recomputed_total(parts)) for parts in cells.values()):
        return CalcResult(
            "refused",
            used=used,
            checks=[Check("recomputed", False)],
            reason="بازمحاسبه از متن سند به همین نتیجه نرسید.",
        )
    if not lines or (
        missing and request.operation in ("difference", "growth") and request.group_by not in ("entity", "part")
    ):
        return CalcResult(
            "not_found", used=used, missing=missing, reason="یکی از رقم‌های لازم برای این محاسبه در سندها پیدا نشد."
        )
    more = max(0, len(lines) - request.limit) if request.operation == "rank" else 0
    gaps = [f"{len(missing)} رقم پیدا نشد."] if missing else []
    gaps += [f"{more} ردیف دیگر هم هست."] if more else []
    tied = all(f.sure for f in used)
    basis_known = all(f.basis for f in used) or len({f.entity for f in used}) < 2
    checks = [
        Check("recomputed", True),
        Check("sources_tied", tied, "" if tied else "جدول منبع جمعی ندارد که رقم با آن سنجیده شود."),
        Check("complete", not gaps, " ".join(gaps)),
        Check("known_basis", basis_known, "" if basis_known else "سندها نمی‌گویند رقم تلفیقی است یا جداگانه."),
        Check(
            "whole_period",
            not dated_rows,
            "" if not dated_rows else "نتیجه جمع ردیف‌های تاریخ‌دار است. سند نمی‌گوید همه‌ی ردیف‌های دوره در آن آمده است.",
        ),
    ]
    by_id = {f.id for f in used}
    return CalcResult(
        "partial" if missing else "verified" if all(check.passed for check in checks) else "computed",
        lines=lines[: len(lines) - more],
        checks=checks,
        used=used,
        missing=missing,
        replaced=[f for c in chosen if c.fact.id in by_id for f in c.replaced],
    )


def _unclear_owner(request: CalcRequest, near: Sequence[LedgerFact]) -> CalcResult | None:
    """Stop when adding would mix a group with its own companies, or a named company with an unnamed one."""
    bases = sorted({f.basis for f in near})
    if len(bases) > 1:
        return CalcResult(
            "needs_choice",
            choices=[b for b in bases if b],
            reason="سندها هم رقم تلفیقی دارند و هم رقم جداگانه، یا نوع رقم در بعضی از آن‌ها نامشخص است. یکی را انتخاب کنید.",
        )
    companies = sorted({f.entity for f in near})
    if len(companies) < 2:
        return None
    if "" in companies:
        return CalcResult(
            "needs_choice",
            choices=[c for c in companies if c],
            conflicts=[tuple(f for f in near if not f.entity)],
            reason="شرکتِ بعضی از سندها معلوم نیست. نام شرکت را در شناسنامه‌ی سند بنویسید یا یک شرکت را انتخاب کنید.",
        )
    # A share is a part of the sum of all companies, however its lines are divided. A ranking adds nothing.
    adds = request.operation == "share" or (request.operation != "rank" and request.group_by != "entity")
    if bases == ["consolidated"] and adds:
        return CalcResult(
            "needs_choice",
            choices=companies,
            reason="رقم تلفیقی شرکت مادر، شرکت‌های فرعی را هم در بر دارد. رقم جداگانه را بخواهید یا یک شرکت را انتخاب کنید.",
        )
    return None


def _in_rials(fact: LedgerFact) -> LedgerFact:
    """One toman is ten rials, so this is not an exchange rate."""
    if fact.currency != "IRT":
        return fact
    return replace(fact, currency="IRR", value=fact.value * 10, scale=fact.scale * 10, step=fact.step * 10)


def _one_unit(chosen: Sequence[Chosen]) -> tuple[list[Chosen], list[tuple[LedgerFact, ...]]]:
    """The figures that stand in one currency or unit, and the groups that stand in several.

    A table that leaves out its currency and repeats the amount of another one says nothing new.
    """
    groups: dict[tuple, list[Chosen]] = defaultdict(list)
    for item in chosen:
        f = item.fact
        groups[f.concept, f.entity, f.part, f.start, f.end, f.basis].append(item)
    kept: list[Chosen] = []
    several: list[tuple[LedgerFact, ...]] = []
    for group in groups.values():
        named = [c for c in group if c.fact.currency or c.fact.unit]
        if len(group) == 1:
            kept += group
        elif len(named) == 1 and all(agree(named[0].fact, c.fact) for c in group):
            kept += named
        else:
            several.append(tuple(c.fact for c in group))
    return kept, several


def _covers(period: PeriodRef, fact: LedgerFact) -> bool:
    if fact.start is None:
        return fact.end == period.end
    return period.start is not None and period.start <= fact.start and fact.end <= period.end


def _cover(facts: Sequence[LedgerFact], period: PeriodRef) -> list[LedgerFact]:
    """The figure of exactly this period, or figures of shorter periods that fill it without a gap or an overlap."""
    balance = [f for f in facts if f.start is None and f.end == period.end]
    if balance:
        return balance[:1]
    starts: dict = defaultdict(list)
    for fact in facts:
        if fact.start is not None:
            starts[fact.start].append(fact)

    def fill(day) -> list[LedgerFact] | None:
        if day == period.end + timedelta(days=1):
            return []
        for fact in sorted(starts.get(day, []), key=lambda f: f.end, reverse=True):
            if fact.end <= period.end:
                rest = fill(fact.end + timedelta(days=1))
                if rest is not None:
                    return [fact, *rest]
        return None

    return (fill(period.start) or []) if period.start else []


def _all_parts(facts: Sequence[LedgerFact], period: PeriodRef, tables: Mapping[str, set[Table]]) -> list[LedgerFact]:
    """Without a figure for the whole company, the parts that one table lists. Two tables may list the same parts."""
    parts = [f for f in facts if f.part and f.end == period.end and f.start in (period.start, None)]
    return parts if parts and set.intersection(*(tables[f.id] for f in parts)) else []


def _dated_rows(facts: Sequence[LedgerFact], period: PeriodRef) -> list[LedgerFact]:
    """Entries with a day of their own, such as invoices and payments."""
    if period.start is None:
        return []
    return [f for f in facts if f.start == f.end and period.start <= f.end <= period.end]


def _apart(rows: Sequence[LedgerFact], tables: Mapping[str, set[Table]]) -> bool:
    """Whether the rows may be added. One table may list the sales of a month by customer and another by branch."""
    held: dict[Table, set[str]] = defaultdict(set)
    for row in rows:
        for table in tables[row.id]:
            held[table].add(row.id)
    by_id = {row.id: row for row in rows}
    left = set(by_id)
    lists: list[tuple[str, date, date, Decimal]] = []
    # The largest table first, so that a file with a part of the same list brings nothing new.
    for (document_id, _), ids in sorted(held.items(), key=lambda item: (-len(item[1]), item[0])):
        if ids & left:
            left -= ids
            days = [by_id[i].end for i in ids]
            lists.append((document_id, min(days), max(days), total([by_id[i] for i in ids])))
    return all(
        a_last < b_first
        or b_last < a_first
        # The pages of one long list share their days. Two views of the same entries have the same sum.
        or (a_document == b_document and a_sum != b_sum)
        for (a_document, a_first, a_last, a_sum), (b_document, b_first, b_last, b_sum) in combinations(lists, 2)
    )


def _unit(facts: Sequence[LedgerFact]) -> str:
    units = {f.currency or ("%" if f.unit == "%" else "") for f in facts}
    if len(units) != 1:
        raise NotAllowed("رقم‌ها واحد پول یکسان ندارند و سند نرخ تبدیلی نداده است.")
    return next(iter(units))


def _add(parts: Sequence[LedgerFact]) -> Decimal:
    if _unit(parts) == "%" and len(parts) > 1:
        raise NotAllowed("درصدها با هم جمع نمی‌شوند.")
    return total(parts)


def _ids(*groups: Sequence[LedgerFact]) -> tuple[str, ...]:
    return tuple(i for group in groups for f in group for i in (f.id, *f.joined))


def _lines(
    request: CalcRequest, cells: dict, units: Sequence[Unit], whole: Sequence[Unit], short: set[int]
) -> list[Line]:
    if request.operation in ("total", "average", "rank"):
        return _sums(request, cells, units)
    split = request.group_by in ("entity", "part")
    # With one company missing, a quotient of sums would compare two different sets of companies.
    whole_periods = [i for i in range(len(request.periods)) if split or i not in short]
    lines = []
    if request.operation == "share":
        named = [u for u in units if request.parts or u[0] in request.entities]
        for i in whole_periods:
            part, every = (
                [f for u in group for f in cells.get((request.concept, u, i), [])] for group in (named, whole)
            )
            if part and every:
                share = ratio(_add(part), _add(every)) * 100
                lines.append(Line("", "", request.periods[i], share, "%", _ids(part, every)))
        return lines

    if request.operation == "ratio":
        columns = [((request.concept, i), (request.second_concept, i)) for i in whole_periods]
    else:
        columns = [((request.concept, 0), (request.concept, 1))]
    for members in [[u] for u in units] if split else [units]:
        for pair in columns:
            first, second = ([f for u in members for f in cells.get((concept, u, i), [])] for concept, i in pair)
            if not first or not second:
                continue
            unit = _unit([*first, *second])
            a, b = _add(first), _add(second)
            owner = members[0] if split else ("", "")
            if request.operation == "ratio":
                percent = bool(request.formula) and BY_KEY[request.formula].percent
                value, unit = ratio(a, b) * (100 if percent else 1), "%" if percent else ""
                period = request.periods[pair[0][1]]
            elif request.operation == "growth":
                value, unit, period = growth(a, b), "%", None
            else:
                value, period = b - a, None
            lines.append(Line(*owner, period, value, unit, _ids(first, second)))
    return lines


def _sums(request: CalcRequest, cells: dict, units: Sequence[Unit]) -> list[Line]:
    split_unit = request.group_by in ("entity", "part") or request.operation == "rank"
    split_period = request.group_by == "period"
    groups: dict[tuple[Unit, int | None], list[list[LedgerFact]]] = defaultdict(list)
    for unit in units:
        for i in range(len(request.periods)):
            if parts := cells.get((request.concept, unit, i)):
                groups[unit if split_unit else ("", ""), i if split_period else None].append(parts)
    lines = []
    for (unit, i), sets in groups.items():
        flat = [f for parts in sets for f in parts]
        if request.operation != "average" and any(f.start is None for f in flat) and len({f.end for f in flat}) > 1:
            raise NotAllowed("مانده‌ی چند تاریخ با هم جمع نمی‌شود. یک تاریخ را انتخاب کنید.")
        value = _add(flat)
        if request.operation == "average":
            value = ratio(value, Decimal(len(sets)))
        period = request.periods[i] if i is not None else request.periods[0] if len(request.periods) == 1 else None
        lines.append(Line(*unit, period, value, _unit(flat), _ids(flat)))
    if request.operation == "rank":
        if len({line.unit for line in lines}) > 1:
            raise NotAllowed("رقم‌ها واحد پول یکسان ندارند، پس نمی‌توان آن‌ها را به ترتیب بزرگی آورد.")
        lines.sort(key=lambda line: line.value, reverse=request.highest_first)
    return lines


def _list(request: CalcRequest, pool: Sequence[LedgerFact]) -> CalcResult:
    """Every row that matches, each with its own source. Nothing is added up."""
    split = {(f.table_id, f.concept, f.start, f.end) for f in pool if f.part and f.table_id}
    rows = [
        f
        for f in pool
        # The total of a list is not one of its rows.
        if (f.part or (f.table_id, f.concept, f.start, f.end) not in split)
        and any(_covers(p, f) for p in request.periods)
        and (not request.parts or f.part in request.parts)
    ]
    if request.limits and not any(limit.unit for limit in request.limits) and len({_unit([f]) for f in rows}) > 1:
        return CalcResult("needs_choice", reason="ردیف‌ها واحدهای متفاوت دارند. واحد پول شرط را هم بنویسید.")
    met = [meets(request.limits, f.value, _unit([f])) for f in rows]
    found = [f for f, ok in zip(rows, met, strict=True) if ok]
    other = f"{met.count(None)} ردیف واحد دیگری دارد و با این شرط سنجیده نشد." if None in met else ""
    if not found:
        return CalcResult("not_found", reason=f"ردیفی با این شرط در سندها پیدا نشد. {other}".strip())
    found.sort(key=lambda f: (f.value, f.id), reverse=request.highest_first)
    seen: dict[tuple, str] = {}
    repeated = any(seen.setdefault((f.identity, f.value), f.document_id) != f.document_id for f in found)
    shown = found[: request.limit]
    return CalcResult(
        "computed",
        lines=[
            Line(f.entity, f.part, PeriodRef(start=f.start, end=f.end), f.value, _unit([f]), (f.id,)) for f in shown
        ],
        checks=[
            Check(
                "complete",
                len(shown) == len(found) and not other,
                " ".join(
                    filter(None, [len(shown) < len(found) and f"{len(found) - len(shown)} ردیف دیگر هم هست.", other])
                ),
            ),
            Check("each_row_once", not repeated, "" if not repeated else "بعضی ردیف‌ها در چند سند تکرار شده‌اند."),
        ],
        used=shown,
        matched=len(found),
    )
