# Exact answers 1: Golden set and honest refusals — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Read [00-read-first.md](00-read-first.md) before the first task.

**Goal:** Every number in an answer is checked against the passage that its own sentence cites, a cut answer says that it is cut, and a golden file measures how often answers are right.

**Architecture:** A new module reads every number of the written answer in full (value, unit, year) and gives it a state. The orchestrator removes a sentence whose number no source supports and says so. A small command asks a running server the golden questions and scores the replies, where a wrong answer costs more than "I cannot answer".

**Tech Stack:** Python 3.12+, FastAPI, SQLAlchemy, PostgreSQL 19 with row-level security, Qdrant, pytest; Next.js 16, React 19, TypeScript. No new dependency.

**Spec:** [2026-12-23-exact-answers-design.md](../specs/2026-12-23-exact-answers-design.md). This plan answers the stories S1, S5, S6, S7.

**Before this plan:** nothing; this is the first plan.

## Global Constraints

- One folder per feature, one responsibility per file. No folder or file named `utils`, `helpers`, `common`, `controllers` or `services`.
- Comments and docstrings say why, in a line or two. New behaviour starts with a failing test. Existing code is not reorganised unless the task says so.
- Interface text is Persian. Use logical CSS properties (`ms-`, `pe-`, `text-start`), never left and right.
- Open the database only through `tenant_session` or `worker_session`. A new table needs row-level security.
- Wrap document text with `wrap_untrusted_block` before it goes into a prompt. Check every outbound address with `validate_safe_http_url`.
- Never normalise stored document text. Never pass an amount through `float`.
- No model adds, compares, rounds or prints a number. No generated code or SQL runs.
- What was not read, not found or not sure is said in the answer. Silence is a defect.
- Never commit `.env`, secrets or real documents. Never call a paid model in a test.
- Commit messages follow Conventional Commits. Never push.

## Review Focus

Five ways in which this could hurt a person who relies on it. A test holds each one.

| What happens | What a person may expect | Task | Test |
|---|---|---|---|
| An invented number that happens to share digits with a real one (1000499 for 1000000) | Refused: amounts are compared in full, never as rounded text | 1 | `test_invented_numbers_do_not_pass` |
| A right number with the wrong year beside it | Refused as `wrong_period` | 1 | `test_a_value_of_another_year_does_not_pass` |
| One bad sentence in a long, good answer | Only that sentence goes, and the reader is told | 1 | `test_only_the_unsupported_sentence_goes` |
| The model reaches its token limit in the middle of a list | The answer says that it is incomplete | 3 | `test_a_reply_that_hit_the_token_limit_says_so` |
| A golden case that forgot its expected answer | The file is refused, so the score cannot look better than it is | 4 | `test_a_case_without_an_expected_answer_is_refused` |

## Tasks

### Task 1: Check each number against its passage

**Why.** Today's check accepts a number when any passage holds something close to it. In a trial it accepted 397 of 2,000 random invented integers and 179 of 999 invented percentages. The new check reads the amount in full ("۱۲ میلیون" is 12000000) and looks only in the passage that the same sentence cites.

**Files**
- Create: `backend/research/number_check.py`
- Create (test): `backend/research/tests/test_number_check.py`

**Interfaces**
- Uses `rag_core.fact_math`: `def parse_decimal_safe(raw: object) -> Decimal | None`
- Uses `rag_core.zero_norm`: `def to_ascii_digits(text: str) -> str`
- Makes `research.number_check`: `State = Literal['in_source', 'calculated', 'in_question', 'unsupported', 'wrong_period']`
- Makes `research.number_check`: `class CheckedNumber: text: str; state: State; passage: int | None; sentence: int`
- Makes `research.number_check`: `def check_numbers(answer: str, *, passages: Sequence[str], question: str='', calculated: Collection[Decimal]=(), ledger: Mapping[int, Mapping[Decimal, Collection[int]]] | None=None) -> list[CheckedNumber]` — Return the state of each number. `ledger` gives, for a passage, the years in which its document states a value.
- Makes `research.number_check`: `def without_unsupported(answer: str, results: Sequence[CheckedNumber]) -> str` — The answer without the sentences whose numbers no source supports.
- Makes `research.number_check`: `def unsupported(results: Sequence[CheckedNumber]) -> list[str]`

**Easy to get wrong**
- A number is compared with the passage of its own sentence, not with all passages.
- A year inside a sentence says which period the amount belongs to. In "نسبت به ۱۴۰۲ به ۱۵۰۰ رسید" the year 1402 is the year of comparison, so 1500 does not belong to it.
- A loss stands in brackets in the document and is called "زیان" in the answer. The sign is left to the reader.
- The point in "2." at the start of a list line does not end a sentence.
- Review focus: an invented number that happens to share digits with a real one (1000499 for 1000000). The test `test_invented_numbers_do_not_pass` holds it.
- Review focus: a right number with the wrong year beside it. The test `test_a_value_of_another_year_does_not_pass` holds it.
- Review focus: one bad sentence in a long, good answer. The test `test_only_the_unsupported_sentence_goes` holds it.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 1 1 1
```

**New file** `backend/research/tests/test_number_check.py`

```python
import random
from decimal import Decimal

from research.number_check import check_numbers, unsupported, without_unsupported


def bad(answer, passages, **more):
    return unsupported(check_numbers(answer, passages=passages if isinstance(passages, list) else [passages], **more))


def test_invented_numbers_do_not_pass():
    random.seed(1)
    ev = "مبالغ: " + " ".join(str(random.randint(1000, 99999)) for _ in range(24))
    n = sum(not bad(f"مبلغ {random.randint(1000, 99999)} ریال است [1].", ev) for _ in range(2000))
    assert n <= 2, n
    assert sum(not bad(f"رشد {i / 10} درصد است [1].", ev) for i in range(1, 1000)) == 0


def test_a_number_must_stand_in_the_cited_passage():
    assert not bad("مبلغ قرارداد ۴۸۰ میلیارد ریال است [1].", "مبلغ کل قرارداد ۴۸۰٬۰۰۰٬۰۰۰٬۰۰۰ ریال است.")
    assert bad("مبلغ قرارداد ۴۸۰ میلیون ریال است [1].", "مبلغ کل قرارداد ۴۸۰٬۰۰۰٬۰۰۰٬۰۰۰ ریال است.")
    assert bad("مبلغ 1000499 ریال [1]", "مبلغ 1000000 ریال") == ["1000499"]
    assert bad("سقف ۲۰ درصد است [2].", ["سقف ۲۰ درصد است", "مهلت ۳۰ روز است"]) == ["20 درصد"]
    assert not bad("سقف ۲۰ درصد است [1].", ["سقف ۲۰ درصد است", "مهلت ۳۰ روز است"])
    assert bad("سقف ۲۰ درصد است [1].", "۲۰ روز مهلت دارد")
    assert not bad("۱. مهلت ۳۰ روز است [1].\n۲. نرخ ۱۲/۵ درصد است [1].", "۳۰ روز؛ نرخ ۱۲٫۵ درصد")
    assert not bad("در تاریخ ۱۴۰۳/۵/۱۲ امضا شد [1].", "امضا: 1403-05-12")
    assert bad("در تاریخ ۱۴۰۳/۵/۱۳ امضا شد [1].", "امضا: 1403-05-12")
    assert not bad("حدود ۲٫۵ میلیارد ریال [1]", "2,512,340,000 ریال")
    assert bad("۲٫۵ میلیارد ریال [1]", "2,512,340,000 ریال")
    assert not bad("زیان 25,000 ریال [1]", "زیان (25,000) ریال")
    assert not bad("طبق ماده ۱۴ سقف ۲۰ درصد است [1].", "ماده ۱۴ - سقف مسئولیت ۲۰ درصد")


def test_calculated_numbers_and_numbers_of_the_question():
    assert not bad("جمع 3500 ریال است.", [], calculated=[Decimal(3500)])
    assert not bad("رشد 11.11 درصد است.", [], calculated=[Decimal("11.1111111")])
    assert bad("رشد 11.12 درصد است.", [], calculated=[Decimal("11.1111111")])
    assert bad("جمع 3501 ریال است.", [], calculated=[Decimal(3500)])
    assert not bad("درباره سال ۱۴۰۲ چیزی نیامده است.", ["x"], question="درآمد سال ۱۴۰۲؟")


def test_a_value_of_another_year_does_not_pass():
    r = check_numbers(
        "درآمد سال ۱۴۰۳ برابر 1000 است [1].",
        passages=["| درآمد | 1000 | 1500 | سال 1402 | 1403"],
        ledger={1: {Decimal(1000): {1402}, Decimal(1500): {1403}}},
    )
    assert unsupported(r) == ["1000"]
    assert not bad(
        "درآمد سال ۱۴۰۲ برابر 1000 است [1].",
        "| درآمد | 1000 | 1500 | سال 1402 | 1403",
        ledger={1: {Decimal(1000): {1402}}},
    )


def test_only_the_unsupported_sentence_goes():
    a = "سقف ۲۰ درصد است [1]. جریمه ۷ درصد است [1].\n\n۲. مهلت ۳۰ روز است [1].\n"
    r = check_numbers(a, passages=["سقف ۲۰ درصد؛ مهلت ۳۰ روز"])
    assert unsupported(r) == ["7 درصد"]
    assert without_unsupported(a, r) == "سقف ۲۰ درصد است [1].\n\n۲. مهلت ۳۰ روز است [1]."
    assert without_unsupported("رقم ۹ است.", check_numbers("رقم ۹ است.", passages=[])) == ""
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest research/tests/test_number_check.py -q)
```

Expected: FAIL, `1 error`. The first reason is `ModuleNotFoundError: No module named 'research.number_check'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 1 1 3
```

**New file** `backend/research/number_check.py`

```python
"""Check every number of a written answer against the passage that its own sentence cites."""

from __future__ import annotations

import re
from collections.abc import Collection, Mapping, Sequence
from dataclasses import dataclass, replace
from decimal import ROUND_HALF_UP, Decimal
from typing import Literal

from rag_core.fact_math import parse_decimal_safe
from rag_core.zero_norm import to_ascii_digits

_SCALES = {"هزار": 3, "میلیون": 6, "میلیارد": 9, "تریلیون": 12, "thousand": 3, "million": 6, "billion": 9}
_NUMBER = re.compile(
    r"(?<![\w.,/])(?P<date>(?:1[34]|20)\d{2}[/\-]\d{1,2}[/\-]\d{1,2})(?!\d)"
    r"|(?<![\w/])(?P<number>\(?[-−]?\d[\d,٬]*(?:[.٫/]\d+)?\)?)[ \u200c]*(?P<scale>"
    + "|".join(_SCALES)
    + r")?(?:[ \u200c]*(?P<percent>%|٪|درصد))?"
)
_MARK = re.compile(r"\[(\d{1,3})\]")
_LIST_NUMBER = re.compile(r"^[ \t]*(?:[-*>][ \t]+)?\d{1,3}[.)\-][ \t]+")
# The full stop of "2." at the start of a line ends no sentence.
_ONLY_LIST_NUMBER = re.compile(r"\s*(?:[-*>][ \t]+)?\d{1,3}\.")
_SENTENCE_END = re.compile(r"(?<=[؟!?\n])|(?<=\.)(?=\s)")
_ABOUT = re.compile(r"حدود|تقریب|نزدیک به|about|approximately")
_YEAR = re.compile(r"(?:1[34]|20)\d{2}")

State = Literal["in_source", "calculated", "in_question", "unsupported", "wrong_period"]


@dataclass(frozen=True, slots=True)
class CheckedNumber:
    text: str
    state: State
    passage: int | None = None
    # The position of its sentence in the answer, as `_sentences` counts.
    sentence: int = 0


@dataclass(frozen=True, slots=True)
class _Number:
    text: str
    value: Decimal | str
    percent: bool
    step: Decimal


def _numbers(text: str) -> list[_Number]:
    found = []
    for match in _NUMBER.finditer(to_ascii_digits(text)):
        if match["date"]:
            found.append(
                _Number(
                    match["date"], "/".join(p.zfill(2) for p in re.split(r"[/\-]", match["date"])), False, Decimal(0)
                )
            )
            continue
        digits = match["number"].replace("/", ".") if match["percent"] else match["number"]
        if digits.startswith("(") != digits.endswith(")"):
            digits = digits.strip("()")
        value = parse_decimal_safe(digits)
        if value is None:
            continue
        power = _SCALES.get(match["scale"] or "", 0)
        step = Decimal(1).scaleb(power + min(0, value.as_tuple().exponent))
        found.append(_Number(match[0].strip(), value.scaleb(power), bool(match["percent"]), step))
    return found


def _same(claim: _Number, source: _Number, *, about: bool) -> bool:
    if isinstance(claim.value, str) or isinstance(source.value, str):
        return claim.value == source.value
    if claim.percent != source.percent:
        return False
    # The document shows a loss in brackets and the answer calls it a loss, so the sign is left to the reader.
    a, b = abs(claim.value), abs(source.value)
    return a == b or (
        about and claim.step > 0 and (b / claim.step).quantize(Decimal(1), ROUND_HALF_UP) * claim.step == a
    )


def check_numbers(
    answer: str,
    *,
    passages: Sequence[str],
    question: str = "",
    calculated: Collection[Decimal] = (),
    ledger: Mapping[int, Mapping[Decimal, Collection[int]]] | None = None,
) -> list[CheckedNumber]:
    """Return the state of each number. `ledger` gives, for a passage, the years in which its document states a value.

    No sum, difference or percentage of source numbers is accepted here: a calculation comes from the
    calculation engine, or the number is unsupported.
    """
    asked = _numbers(question)
    held = [_numbers(passage) for passage in passages]
    results: list[CheckedNumber] = []
    for index, (sentence, paragraph) in enumerate(_sentences(answer)):
        plain = _LIST_NUMBER.sub("", to_ascii_digits(sentence))
        marks = [int(n) for n in _MARK.findall(plain)] or [int(n) for n in _MARK.findall(to_ascii_digits(paragraph))]
        cited = [n for n in dict.fromkeys(marks) if 1 <= n <= len(passages)]
        about = bool(_ABOUT.search(plain))
        claims = _numbers(_MARK.sub(" ", plain))
        years = {int(c.text) for c in claims if _YEAR.fullmatch(c.text)}
        for claim in claims:
            judged = _judge(claim, cited, held, asked, calculated, ledger or {}, years, about)
            results.append(replace(judged, sentence=index))
    return results


def _sentences(answer: str) -> list[tuple[str, str]]:
    """Each sentence or table row with the paragraph that it stands in. Together they are the whole answer."""
    parts: list[tuple[str, str]] = []
    for paragraph in re.split(r"(?<=\n\n)", answer):
        number = ""
        for part in filter(None, _SENTENCE_END.split(paragraph)):
            if _ONLY_LIST_NUMBER.fullmatch(to_ascii_digits(part)):
                number += part
                continue
            parts.append((number + part, paragraph))
            number = ""
        if number:
            parts.append((number, paragraph))
    return parts


def without_unsupported(answer: str, results: Sequence[CheckedNumber]) -> str:
    """The answer without the sentences whose numbers no source supports."""
    bad = {r.sentence for r in results if r.state in ("unsupported", "wrong_period")}
    kept = "".join("\n" * (part.endswith("\n")) if i in bad else part for i, (part, _) in enumerate(_sentences(answer)))
    return re.sub(r"\n{3,}", "\n\n", kept).strip()


def _judge(claim, cited, held, asked, calculated, ledger, years, about) -> CheckedNumber:
    if not isinstance(claim.value, str) and any(
        abs(claim.value) == abs(v)
        or (claim.step < 1 or about)
        and (abs(v) / claim.step).quantize(Decimal(1), ROUND_HALF_UP) * claim.step == abs(claim.value)
        for v in calculated
    ):
        return CheckedNumber(claim.text, "calculated")
    for n in cited:
        if any(_same(claim, source, about=about) for source in held[n - 1]):
            stated = ledger.get(n, {}).get(claim.value) if not isinstance(claim.value, str) else None
            if stated and len(years) == 1 and not years & set(stated):
                return CheckedNumber(claim.text, "wrong_period", n)
            return CheckedNumber(claim.text, "in_source", n)
    if any(_same(claim, source, about=False) for source in asked):
        return CheckedNumber(claim.text, "in_question")
    return CheckedNumber(claim.text, "unsupported")


def unsupported(results: Sequence[CheckedNumber]) -> list[str]:
    return list(dict.fromkeys(r.text for r in results if r.state in ("unsupported", "wrong_period")))
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest research/tests/test_number_check.py -q)
```

Expected: PASS, `5 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 1 1
python3 docs/superpowers/plans/plan_step.py commit 1 1
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(research): check every number against the passage its sentence cites`

### Task 2: Remove what no source supports

**Why.** Finding an invented number helps only when it never reaches the reader. The orchestrator now uses the new check, drops the sentence and adds a visible note.

**Files**
- Change: `backend/research/orchestrator.py`
- Create (test): `backend/tests/test_answer_numbers_end_to_end.py`

**Interfaces**
- Uses `access_control.workspace_guard`: `async def require_workspace_read_access(session: Any, workspace_id: str, caller_uid: str) -> tuple[WorkspaceRow, str, CompiledMemberGateRow | None]`
- Uses `db.schema`: `class DocumentChunkRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; parent_section_id: Mapped[str | None]; position: Mapped[int]; heading_path: Mapped[str]; page_start: Mapped[int]; page_end: Mapped[int]; start_line: Mapped[int]; end_line: Mapped[int]; is_table: Mapped[bool]; text: Mapped[str]; llm_context: Mapped[str]; metadata_json: Mapped[dict[str, Any]]`
- Uses `db.schema`: `class DocumentRow(Base): id: Mapped[str]; owner_id: Mapped[str]; container_type: Mapped[str]; container_id: Mapped[str]; folder_id: Mapped[str | None]; folder_path: Mapped[str | None]; title: Mapped[str]; format: Mapped[str]; size_bytes: Mapped[int]; storage_driver: Mapped[str | None]; storage_key: Mapped[str | None]; content_sha256: Mapped[str | None]; raw_text: Mapped[str]; summary: Mapped[str]; domain_key: Mapped[str]; subject_ref: Mapped[str]; custom_tags: Mapped[list[str]]; metadata_json: Mapped[dict[str, Any]]; triage_report: Mapped[dict[str, Any] | None]; is_deleted: Mapped[bool]; deleted_at: Mapped[datetime | None]; original_folder_id: Mapped[str | None]; original_folder_path: Mapped[str | None]; prevent_delete: Mapped[bool]; source_url: Mapped[str | None]; default_shared_to_workspaces: Mapped[bool]; is_superseded: Mapped[bool]; supersedes_doc_id: Mapped[str | None]; superseded_by_doc_id: Mapped[str | None]; vector_indexing_state: Mapped[str]; is_redacted_for_server: Mapped[bool]; created_at: Mapped[datetime]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class DocumentSectionRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; position: Mapped[int]; heading_path: Mapped[str]; page_start: Mapped[int]; page_end: Mapped[int]; start_line: Mapped[int]; end_line: Mapped[int]; token_estimate: Mapped[int]; text: Mapped[str]; schema_json: Mapped[dict[str, Any]]; extraction_status: Mapped[str]`
- Uses `db.schema`: `class EmbeddingIndexRow(Base): id: Mapped[str]; owner_id: Mapped[str]; model_id: Mapped[str]; runner_kind: Mapped[str]; dimensions: Mapped[int]; cosine_floor: Mapped[Decimal]; semantic_weight: Mapped[Decimal]; status: Mapped[str]; chunks_collection: Mapped[str]; sections_collection: Mapped[str]; tables_collection: Mapped[str]; label: Mapped[str]; base_url: Mapped[str]; send_dimensions_param: Mapped[bool]; query_prefix: Mapped[str]; document_prefix: Mapped[str]; build_total: Mapped[int]; build_done: Mapped[int]; build_error: Mapped[str | None]; build_heartbeat_at: Mapped[datetime | None]; created_at: Mapped[datetime]`
- Uses `db.schema`: `class ExtractedFactRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; table_id: Mapped[str | None]; row_index: Mapped[int | None]; metric: Mapped[str]; entity: Mapped[str]; period: Mapped[str]; numeric_value: Mapped[Decimal]; scale_factor: Mapped[Decimal]; normalized_value: Mapped[Decimal | None]; raw_value_text: Mapped[str]; iso_date: Mapped[str | None]; chunk_id: Mapped[str | None]; unit: Mapped[str]; currency: Mapped[str]; source_quote: Mapped[str]; metadata_json: Mapped[dict[str, Any]]`
- Uses `db.schema`: `class ExtractedTableRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; sheet_name: Mapped[str]; table_purpose: Mapped[str]; headers: Mapped[list[str]]; column_semantics: Mapped[list[dict[str, Any]]]; rows: Mapped[list[dict[str, Any]]]; footnotes: Mapped[list[str]]; key_takeaways: Mapped[list[str]]; page_number: Mapped[int]; scale_factor: Mapped[Decimal]; unit_hint: Mapped[str]; currency_hint: Mapped[str]; row_count: Mapped[int]`
- Uses `db.schema`: `class GlobalLibraryRow(Base): owner_id: Mapped[str]; quota_limit_bytes: Mapped[int]; folders: Mapped[list[dict[str, Any]]]; folders_version: Mapped[int]; trashed_folders: Mapped[list[dict[str, Any]]]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class KgEdgeRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; source_entity_id: Mapped[str]; target_entity_id: Mapped[str]; relation_type: Mapped[str]; evidence_text: Mapped[str]; chunk_id: Mapped[str | None]; section_id: Mapped[str | None]; valid_from: Mapped[str | None]; valid_to: Mapped[str | None]; weight: Mapped[Decimal]`
- Uses `rag_core.fact_math`: `class MathResult: operation: str; metric: str; result: Decimal; unit: str; currency: str; formula: str; operand_count: int; warning: str`
- Uses `rag_core.fact_math`: `def compute_fact_math(facts: list[FactRecord], operation: str, *, exclude_summary_rows: bool=True, use_normalized_scale: bool=False) -> list[MathResult]`
- Uses `rag_core.fact_math`: `def format_decimal_plain(val: Decimal) -> str`
- Uses `rag_core.fact_math`: `async def query_sql_numeric_facts(session: Any, *, document_ids: list[str], metric_keyword: str | None=None, entity_keyword: str | None=None, period_year: int | None=None) -> list[FactRecord]`
- Uses `rag_core.hybrid_scorer`: `class CandidateChunk: chunk_id: str; document_id: str; parent_section_id: str | None; text: str; heading: str; llm_context: str; meta: str; folder_path: str; title: str; dense_cosine: float; qdrant_rrf_score: float; sparse_score: float; jalali_year: int | None; jalali_years: tuple[int, ...]; is_superseded: bool; superseded_by_doc_id: str | None; triage_score: float; cross_references: tuple[str, ...]; parent_section_boost: float; graph_ppr_score: float; payload: dict[str, Any]`
- Uses `rag_core.hybrid_scorer`: `class ScoredCandidate: candidate: CandidateChunk; final_score: float; lexical_score: float; semantic_score: float; variant_coverage: float; bitemporal_multiplier: float; single_word_match: bool`
- Uses `rag_core.hybrid_scorer`: `def amendments_first(scored: list[ScoredCandidate], superseded_by: dict[str, str]) -> list[ScoredCandidate]`
- Uses `rag_core.hybrid_scorer`: `def build_superseding_document_map(supersedes_pairs: list[tuple[str, str]]) -> dict[str, str]`
- Uses `rag_core.hybrid_scorer`: `def evaluate_abstention_gate(ranked: list[ScoredCandidate], *, min_semantic: float=0.1, min_lexical: float=0.3) -> AbstentionDecision`
- Uses `rag_core.hybrid_scorer`: `def limit_per_document(scored: list[ScoredCandidate], top_k: int, max_per_doc: int | None=None) -> list[ScoredCandidate]`
- Uses `rag_core.hybrid_scorer`: `async def rerank_cascade(*, query: str, ranked: list[ScoredCandidate], rag_config: dict[str, Any] | None=None, air_gapped: bool=True, top_k: int=8) -> tuple[list[ScoredCandidate], bool]`
- Uses `rag_core.hybrid_scorer`: `def rescore_hybrid_candidates(*, query: str, candidates: list[CandidateChunk], semantic_weight: float=0.58, cosine_floor: float=0.32, target_jalali_year: int | None=None, target_jalali_years: tuple[int, ...]=(), max_per_doc: int | None=None, top_k: int=8, superseded_by: dict[str, str] | None=None) -> list[ScoredCandidate]`
- Uses `research.number_check`: `def check_numbers(answer: str, *, passages: Sequence[str], question: str='', calculated: Collection[Decimal]=(), ledger: Mapping[int, Mapping[Decimal, Collection[int]]] | None=None) -> list[CheckedNumber]`
- Uses `research.number_check`: `def unsupported(results: Sequence[CheckedNumber]) -> list[str]`
- Uses `research.number_check`: `def without_unsupported(answer: str, results: Sequence[CheckedNumber]) -> str`

**Easy to get wrong**
- The saved answer and the streamed answer must be the same text. Check the numbers before saving.
- Numbers that code calculated, and numbers of the question itself, are allowed.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 1 2 1
```

**New file** `backend/tests/test_answer_numbers_end_to_end.py`

```python
"""What reaches the reader when the model invents a number or is cut off. Runs with LENZ_E2E=1."""

from __future__ import annotations

import json
import threading
import time
from http.server import ThreadingHTTPServer

import pytest

from tests.test_end_to_end import CONTRACT, _Model, _person, client, pytestmark  # noqa: F401


class _Scripted(_Model):
    """Says `text` for every answer and stops for the reason `finish`."""

    text = ""
    finish_reason = "stop"

    def do_POST(self) -> None:
        if self.path.endswith("/embeddings"):
            return super().do_POST()
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        content = "{}" if body.get("response_format") else self.text
        choice = {"message": {"role": "assistant", "content": content}, "finish_reason": self.finish_reason}
        raw = json.dumps({"choices": [choice]}).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)


@pytest.fixture
def ask(client):  # noqa: F811
    server = ThreadingHTTPServer(("127.0.0.1", 0), _Scripted)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/v1"
    _, token = _person(client, "پرسش‌گر")
    client.headers["Authorization"] = f"Bearer {token}"
    workspace_id = client.post("/api/v2/workspaces", json={"name": "عددها"}).json()["workspace"]["id"]
    config = {
        "llmBaseUrl": url,
        "llmModelId": "stand-in",
        "embeddingBaseUrl": url,
        "embeddingModelId": "stand-in",
        "embeddingDimensions": 768,
    }
    assert client.patch(f"/api/v2/workspaces/{workspace_id}", json={"ragConfig": config}).status_code == 200
    sent = client.post(
        "/api/v2/ingestion/upload",
        data={"workspaceId": workspace_id},
        files={"file": ("قرارداد.md", CONTRACT.encode(), "text/markdown")},
    ).json()
    for _ in range(120):
        job = client.get(f"/api/v2/ingestion/jobs/{sent['jobId']}").json()
        if job["status"] in {"ready", "failed"}:
            break
        time.sleep(0.25)
    assert job["status"] == "ready", job

    def answer(text: str, finish: str = "stop") -> dict:
        _Scripted.text, _Scripted.finish_reason = text, finish
        reply = client.post(
            "/api/v2/research/query", json={"workspaceId": workspace_id, "query": "سقف مسئولیت پیمانکار چیست؟"}
        )
        assert reply.status_code == 200, reply.text
        return reply.json()

    yield answer
    server.shutdown()


def test_an_invented_number_never_reaches_the_reader(ask):
    mixed = ask("سقف مسئولیت ۲۰ درصد است [1]. جریمه‌ی تأخیر ۳۷ درصد است [1].")
    assert "سقف مسئولیت ۲۰ درصد است" in mixed["content"], mixed
    assert "جریمه‌ی تأخیر" not in mixed["content"], mixed
    assert "37 درصد" in mixed["numericWarning"], mixed
    assert mixed["numericAudit"]["passed"] is False

    invented = ask("جریمه‌ی تأخیر ۳۷ درصد است [1].")
    assert invented["abstained"] is True, invented
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
sh docs/superpowers/plans/e2e.sh tests/test_answer_numbers_end_to_end.py
```

Expected: FAIL, `1 failed`. The first reason is `AssertionError`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 1 2 3
```

**Change** `backend/research/orchestrator.py`

```diff
diff --git a/backend/research/orchestrator.py b/backend/research/orchestrator.py
index dc49f7467..d87ffa5fd 100644
--- a/backend/research/orchestrator.py
+++ b/backend/research/orchestrator.py
@@ -4,6 +4,8 @@ from __future__ import annotations
 
 import asyncio
 import logging
+import re
+from collections import defaultdict
 from collections.abc import Awaitable, Callable
 from dataclasses import replace
 from typing import Any
@@ -44,7 +46,6 @@ from rag_core.contextual_enricher import bind_glossary_for_text
 from rag_core.embedder import embed_texts
 from rag_core.excerpt import relevant_excerpt
 from rag_core.fact_math import (
-    audit_numeric_grounding,
     compute_fact_math,
     MathResult,
     format_decimal_plain,
@@ -68,6 +69,7 @@ from rag_core.sparse_encoder import encode_sparse_query
 from rag_core.zero_norm import tokenize_zero_norm
 from research.answer_checks import numbers_about_something_else, repair_citations
 from research.answer_prompt import answer_prompt, answer_system, evidence_block, known_citations_only
+from research.number_check import check_numbers, unsupported, without_unsupported
 from research.scope_parser import ParsedContainerScope, parse_container_scope
 from settings_store.model_resolution import resolve_model_config
 from workspaces.policy import expand_descendant_folder_ids, folder_ancestors
@@ -161,6 +163,7 @@ def _build_pg_corpus_condition(
 
 
 MAX_CALCULATION_DOCS = 2000
+_MARKED = re.compile(r"\[\d{1,3}\]")
 ENGINE_LABEL = "دستیار پژوهش لنز"
 
 
@@ -942,6 +945,8 @@ async def execute_research_pipeline(
     hydrated_parent_blocks: list[str] = []
     glossary_notes: list[str] = []
     table_blocks: list[str] = []
+    # Section or document id to the text of it that the model sees besides the passages.
+    shown_beside: dict[str, list[str]] = defaultdict(list)
     math_results: list[MathResult] = []
     section_summaries: list[str] = []
     source_doc_ids: set[str] = set()
@@ -1084,6 +1089,7 @@ async def execute_research_pipeline(
                 hydrated_parent_blocks.append(
                     f"بخش کامل ({psec.heading_path or 'بخش'}):\n{psec.text[:3800]}"
                 )
+                shown_beside[psec.id].append(psec.text[:3800])
 
         # Document-wide Glossary Binding: load definedTerms across ALL sections of cited documents, bind only terms used in retrieved chunks.
         if cited_doc_ids:
@@ -1155,6 +1161,7 @@ async def execute_research_pipeline(
                     " | ".join(str(row.get(h, "")) for h in (tbl.headers or []))
                     for row in (tbl.rows or [])[:8]
                 )
+                shown_beside[tbl.document_id].append(f"{hdr}\n{sample}")
                 table_blocks.append(
                     f"جدول ({tbl.sheet_name}, {tbl.row_count or len(tbl.rows or [])} ردیف){scale_note}: {tbl.table_purpose}\n{hdr}\n{sample}"
                 )
@@ -1343,50 +1350,44 @@ async def execute_research_pipeline(
         if safety_notice and mode != "questionnaire":
             answer_text += f"\n\n> {safety_notice}"
 
-    numeric_audit = audit_numeric_grounding(
-        answer_text=answer_text,
-        # Everything the model was shown counts, the question and the earlier turns included.
-        evidence_texts=[
-            query,
-            *(str(h.get("content") or "") for h in history),
-            *evidence_blocks,
-            *(c["pageLabel"] for c in citations),
-            *hydrated_parent_blocks,
-            *table_blocks,
-            *section_summaries,
-            *glossary_notes,
-            *graph_paths,
-            *amendment_warnings,
-        ],
-        math_results=math_results,
+    passages = [
+        "\n".join([block, *shown_beside.get(c["parentSectionId"] or "", []), *shown_beside.get(c["documentId"], [])])
+        for block, c in zip(evidence_blocks, citations, strict=True)
+    ]
+    calculated = [m.result for m in math_results]
+    checked = check_numbers(
+        answer_text,
+        passages=passages,
+        question="\n".join([query, *(str(h.get("content") or "") for h in history if h.get("role") == "user")]),
+        calculated=calculated,
     )
-
+    issues = unsupported(checked)
     numeric_abstained = False
     numeric_warning: str | None = None
-    if not numeric_audit.passed:
-        ungrounded_preview = "، ".join(numeric_audit.ungrounded_numbers[:8])
-        numeric_warning = f"هشدار ممیزی عددی: ارقام ({ungrounded_preview}) مستقیماً در شواهد بازیابی‌شده تایید نشدند."
-        if numeric_audit.grounded_ratio < 0.5 and len(numeric_audit.ungrounded_numbers) >= 2 and not math_results:
+    # The fallback text quotes the passages themselves.
+    if issues and not fallback_used:
+        answer_text = without_unsupported(answer_text, checked)
+        numeric_warning = f"جمله‌هایی با عدد {'، '.join(issues[:8])} حذف شد، چون قطعه‌ی منبعشان این عدد را ندارد."
+        if _MARKED.search(answer_text) or calculated:
+            answer_text = f"{answer_text}\n\n> **⚠️ {numeric_warning}**"
+        else:
             numeric_abstained = True
-            answer_text = (
-                f"به دلیل عدم تطابق عددی ({numeric_warning})، پاسخ تولیدشده متوقف شد و فقط شواهد تاییدشده ارائه می‌شود:\n\n"
-                + "\n\n".join(f"- [{i}] **{c['documentTitle']}**: {c['excerpt']}" for i, c in enumerate(citations[:4], start=1))
+            answer_text = f"پاسخی که منبع داشته باشد به دست نیامد. {numeric_warning} نزدیک‌ترین قطعه‌ها:\n\n" + "\n\n".join(
+                f"- [{i}] **{c['documentTitle']}**: {c['excerpt']}" for i, c in enumerate(citations[:4], start=1)
             )
-        else:
-            answer_text = f"{answer_text}\n\n> **⚠️ {numeric_warning}**"
     elif not fallback_used:
         misplaced, subject, nothing_else = numbers_about_something_else(
             question=query,
             answer=answer_text,
             passages=evidence_blocks,
             semantic_scores=[item.semantic_score for item in ranked],
-            known=[m.result for m in math_results],
+            known=calculated,
         )
         if misplaced:
             numeric_warning = (
                 f"عدد {'، '.join(misplaced)} از قطعه‌ای برداشته شده که درباره «{'، '.join(subject[:4])}» نیست."
             )
-            if nothing_else and not math_results and dense_q is not None:
+            if nothing_else and not calculated and dense_q is not None:
                 # The answer rests on nothing else, so it answers a question that the documents do not.
                 # Without vectors only words say what a passage is about, which is too little to hold an
                 # answer back: then the warning below is added and the answer stays.
@@ -1437,12 +1438,11 @@ async def execute_research_pipeline(
         "numericWarning": numeric_warning,
         "mathComputations": [_math_computation(m) for m in math_results],
         "numericAudit": {
-            "passed": numeric_audit.passed,
-            "totalNumbersChecked": len(numeric_audit.checked_numbers),
-            "groundedCount": len(numeric_audit.checked_numbers) - len(numeric_audit.ungrounded_numbers),
+            "passed": not issues,
+            "totalNumbersChecked": len(checked),
+            "groundedCount": sum(c.text not in issues for c in checked),
             "ungroundedIssues": [
-                {"numberText": n, "contextSnippet": "", "reason": "این عدد در شواهد یافت نشد."}
-                for n in numeric_audit.ungrounded_numbers
+                {"numberText": n, "contextSnippet": "", "reason": "این عدد در قطعه‌ی منبع جمله نیست."} for n in issues
             ],
         },
     }
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
sh docs/superpowers/plans/e2e.sh tests/test_answer_numbers_end_to_end.py
```

Expected: PASS, `1 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 1 2
python3 docs/superpowers/plans/plan_step.py commit 1 2
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(research): remove sentences whose numbers no cited passage holds`

### Task 3: Say when an answer was cut

**Why.** A reply that stops at the token limit looks complete. In a list of contracts that is a silent omission, the most expensive kind of error for a lawyer.

**Files**
- Change: `backend/rag_core/llm_client.py`
- Create (test): `backend/rag_core/tests/test_reply_cut.py`
- Change: `backend/research/orchestrator.py`
- Change (test): `backend/tests/test_answer_numbers_end_to_end.py`

**Interfaces**
- Uses `access_control.workspace_guard`: `async def require_workspace_read_access(session: Any, workspace_id: str, caller_uid: str) -> tuple[WorkspaceRow, str, CompiledMemberGateRow | None]`
- Uses `db.schema`: `class DocumentChunkRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; parent_section_id: Mapped[str | None]; position: Mapped[int]; heading_path: Mapped[str]; page_start: Mapped[int]; page_end: Mapped[int]; start_line: Mapped[int]; end_line: Mapped[int]; is_table: Mapped[bool]; text: Mapped[str]; llm_context: Mapped[str]; metadata_json: Mapped[dict[str, Any]]`
- Uses `db.schema`: `class DocumentRow(Base): id: Mapped[str]; owner_id: Mapped[str]; container_type: Mapped[str]; container_id: Mapped[str]; folder_id: Mapped[str | None]; folder_path: Mapped[str | None]; title: Mapped[str]; format: Mapped[str]; size_bytes: Mapped[int]; storage_driver: Mapped[str | None]; storage_key: Mapped[str | None]; content_sha256: Mapped[str | None]; raw_text: Mapped[str]; summary: Mapped[str]; domain_key: Mapped[str]; subject_ref: Mapped[str]; custom_tags: Mapped[list[str]]; metadata_json: Mapped[dict[str, Any]]; triage_report: Mapped[dict[str, Any] | None]; is_deleted: Mapped[bool]; deleted_at: Mapped[datetime | None]; original_folder_id: Mapped[str | None]; original_folder_path: Mapped[str | None]; prevent_delete: Mapped[bool]; source_url: Mapped[str | None]; default_shared_to_workspaces: Mapped[bool]; is_superseded: Mapped[bool]; supersedes_doc_id: Mapped[str | None]; superseded_by_doc_id: Mapped[str | None]; vector_indexing_state: Mapped[str]; is_redacted_for_server: Mapped[bool]; created_at: Mapped[datetime]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class DocumentSectionRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; position: Mapped[int]; heading_path: Mapped[str]; page_start: Mapped[int]; page_end: Mapped[int]; start_line: Mapped[int]; end_line: Mapped[int]; token_estimate: Mapped[int]; text: Mapped[str]; schema_json: Mapped[dict[str, Any]]; extraction_status: Mapped[str]`
- Uses `db.schema`: `class EmbeddingIndexRow(Base): id: Mapped[str]; owner_id: Mapped[str]; model_id: Mapped[str]; runner_kind: Mapped[str]; dimensions: Mapped[int]; cosine_floor: Mapped[Decimal]; semantic_weight: Mapped[Decimal]; status: Mapped[str]; chunks_collection: Mapped[str]; sections_collection: Mapped[str]; tables_collection: Mapped[str]; label: Mapped[str]; base_url: Mapped[str]; send_dimensions_param: Mapped[bool]; query_prefix: Mapped[str]; document_prefix: Mapped[str]; build_total: Mapped[int]; build_done: Mapped[int]; build_error: Mapped[str | None]; build_heartbeat_at: Mapped[datetime | None]; created_at: Mapped[datetime]`
- Uses `db.schema`: `class ExtractedFactRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; table_id: Mapped[str | None]; row_index: Mapped[int | None]; metric: Mapped[str]; entity: Mapped[str]; period: Mapped[str]; numeric_value: Mapped[Decimal]; scale_factor: Mapped[Decimal]; normalized_value: Mapped[Decimal | None]; raw_value_text: Mapped[str]; iso_date: Mapped[str | None]; chunk_id: Mapped[str | None]; unit: Mapped[str]; currency: Mapped[str]; source_quote: Mapped[str]; metadata_json: Mapped[dict[str, Any]]`
- Uses `db.schema`: `class ExtractedTableRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; sheet_name: Mapped[str]; table_purpose: Mapped[str]; headers: Mapped[list[str]]; column_semantics: Mapped[list[dict[str, Any]]]; rows: Mapped[list[dict[str, Any]]]; footnotes: Mapped[list[str]]; key_takeaways: Mapped[list[str]]; page_number: Mapped[int]; scale_factor: Mapped[Decimal]; unit_hint: Mapped[str]; currency_hint: Mapped[str]; row_count: Mapped[int]`
- Uses `db.schema`: `class GlobalLibraryRow(Base): owner_id: Mapped[str]; quota_limit_bytes: Mapped[int]; folders: Mapped[list[dict[str, Any]]]; folders_version: Mapped[int]; trashed_folders: Mapped[list[dict[str, Any]]]; updated_at: Mapped[datetime]`
- Uses `db.schema`: `class KgEdgeRow(Base): id: Mapped[str]; owner_id: Mapped[str]; document_id: Mapped[str]; source_entity_id: Mapped[str]; target_entity_id: Mapped[str]; relation_type: Mapped[str]; evidence_text: Mapped[str]; chunk_id: Mapped[str | None]; section_id: Mapped[str | None]; valid_from: Mapped[str | None]; valid_to: Mapped[str | None]; weight: Mapped[Decimal]`
- Uses `rag_core.fact_math`: `class MathResult: operation: str; metric: str; result: Decimal; unit: str; currency: str; formula: str; operand_count: int; warning: str`
- Uses `rag_core.fact_math`: `def compute_fact_math(facts: list[FactRecord], operation: str, *, exclude_summary_rows: bool=True, use_normalized_scale: bool=False) -> list[MathResult]`
- Uses `rag_core.fact_math`: `def format_decimal_plain(val: Decimal) -> str`
- Uses `rag_core.fact_math`: `async def query_sql_numeric_facts(session: Any, *, document_ids: list[str], metric_keyword: str | None=None, entity_keyword: str | None=None, period_year: int | None=None) -> list[FactRecord]`
- Uses `rag_core.hybrid_scorer`: `class CandidateChunk: chunk_id: str; document_id: str; parent_section_id: str | None; text: str; heading: str; llm_context: str; meta: str; folder_path: str; title: str; dense_cosine: float; qdrant_rrf_score: float; sparse_score: float; jalali_year: int | None; jalali_years: tuple[int, ...]; is_superseded: bool; superseded_by_doc_id: str | None; triage_score: float; cross_references: tuple[str, ...]; parent_section_boost: float; graph_ppr_score: float; payload: dict[str, Any]`
- Uses `rag_core.hybrid_scorer`: `class ScoredCandidate: candidate: CandidateChunk; final_score: float; lexical_score: float; semantic_score: float; variant_coverage: float; bitemporal_multiplier: float; single_word_match: bool`
- Uses `rag_core.hybrid_scorer`: `def amendments_first(scored: list[ScoredCandidate], superseded_by: dict[str, str]) -> list[ScoredCandidate]`
- Uses `rag_core.hybrid_scorer`: `def build_superseding_document_map(supersedes_pairs: list[tuple[str, str]]) -> dict[str, str]`
- Uses `rag_core.hybrid_scorer`: `def evaluate_abstention_gate(ranked: list[ScoredCandidate], *, min_semantic: float=0.1, min_lexical: float=0.3) -> AbstentionDecision`
- Uses `rag_core.hybrid_scorer`: `def limit_per_document(scored: list[ScoredCandidate], top_k: int, max_per_doc: int | None=None) -> list[ScoredCandidate]`
- Uses `rag_core.hybrid_scorer`: `async def rerank_cascade(*, query: str, ranked: list[ScoredCandidate], rag_config: dict[str, Any] | None=None, air_gapped: bool=True, top_k: int=8) -> tuple[list[ScoredCandidate], bool]`
- Uses `rag_core.hybrid_scorer`: `def rescore_hybrid_candidates(*, query: str, candidates: list[CandidateChunk], semantic_weight: float=0.58, cosine_floor: float=0.32, target_jalali_year: int | None=None, target_jalali_years: tuple[int, ...]=(), max_per_doc: int | None=None, top_k: int=8, superseded_by: dict[str, str] | None=None) -> list[ScoredCandidate]`
- Makes `rag_core.llm_client`: `class Reply(str): cut: bool` — The text of a model that knows whether the token limit cut it off.
- Makes `research.orchestrator`: `REPLY_CUT = 'پاسخ به سقف طول رسید و ناتمام ماند. پرسش را کوچک\u200cتر کنید یا آن را در چند پرسش بپرسید.'`

**Easy to get wrong**
- `Reply` is a `str`, so every existing caller keeps working. Only the orchestrator reads `.cut`.
- Review focus: the model reaches its token limit in the middle of a list. The test `test_a_reply_that_hit_the_token_limit_says_so` holds it.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 1 3 1
```

**New file** `backend/rag_core/tests/test_reply_cut.py`

```python
import httpx
import pytest

from rag_core import llm_client

CONFIG = {"llmBaseUrl": "http://127.0.0.1:9/v1", "llmModelId": "m"}


@pytest.mark.parametrize(("finish", "cut"), [("stop", False), ("length", True)])
async def test_a_reply_knows_whether_the_token_limit_cut_it(monkeypatch, finish, cut):
    def reply(_request):
        return httpx.Response(200, json={"choices": [{"message": {"content": " متن "}, "finish_reason": finish}]})

    monkeypatch.setenv("ALLOW_PRIVATE_NETWORK_ENDPOINTS", "true")
    monkeypatch.setattr(
        llm_client, "pinned_client", lambda *_a, **_k: httpx.AsyncClient(transport=httpx.MockTransport(reply))
    )
    text = await llm_client.generate_text(prompt="p", rag_config=CONFIG)
    assert text == "متن"
    assert text.cut is cut
```

**Change** `backend/tests/test_answer_numbers_end_to_end.py`

```diff
diff --git a/backend/tests/test_answer_numbers_end_to_end.py b/backend/tests/test_answer_numbers_end_to_end.py
index c1af2794d..1567953d9 100644
--- a/backend/tests/test_answer_numbers_end_to_end.py
+++ b/backend/tests/test_answer_numbers_end_to_end.py
@@ -80,3 +80,9 @@ def test_an_invented_number_never_reaches_the_reader(ask):
 
     invented = ask("جریمه‌ی تأخیر ۳۷ درصد است [1].")
     assert invented["abstained"] is True, invented
+
+
+def test_a_reply_that_hit_the_token_limit_says_so(ask):
+    whole, cut = ask("سقف مسئولیت ۲۰ درصد است [1]."), ask("سقف مسئولیت ۲۰ درصد است [1].", finish="length")
+    assert "ناتمام" not in whole["content"]
+    assert "ناتمام" in cut["content"], cut
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest rag_core/tests/test_reply_cut.py -q)
```

Expected: FAIL, `2 failed`. The first reason is `AttributeError: 'str' object has no attribute 'cut'`

Run, from the repository root:

```bash
sh docs/superpowers/plans/e2e.sh tests/test_answer_numbers_end_to_end.py
```

Expected: FAIL, `1 failed, 1 passed`. The first reason is `AssertionError`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 1 3 3
```

**Change** `backend/rag_core/llm_client.py`

```diff
diff --git a/backend/rag_core/llm_client.py b/backend/rag_core/llm_client.py
index 5a5140c98..9a4634125 100644
--- a/backend/rag_core/llm_client.py
+++ b/backend/rag_core/llm_client.py
@@ -185,14 +185,22 @@ async def generate_text(
     except Exception as exc:
         logger.warning("Gemini generation failed (model=%s): %s", gemini_model, exc)
         raise LlmClientError(f"Gemini generation failed: {exc}") from exc
-    return _require_reply(response.text)
+    candidate = (response.candidates or [None])[0]
+    return _require_reply(response.text, cut=getattr(candidate, "finish_reason", None) == types.FinishReason.MAX_TOKENS)
+
+
+class Reply(str):
+    """The text of a model that knows whether the token limit cut it off."""
+
+    cut: bool = False
 
 
-def _require_reply(content: Any) -> str:
+def _require_reply(content: Any, *, cut: bool = False) -> Reply:
     """Refusals and reasoning-only replies arrive as null. Treat them as a failure, not as the text "None"."""
-    text = content.strip() if isinstance(content, str) else ""
+    text = Reply(content.strip() if isinstance(content, str) else "")
     if not text:
         raise LlmClientError("The model returned an empty reply.")
+    text.cut = cut
     return text
 
 
@@ -352,9 +360,10 @@ async def _call_openai_compatible(
             res = await client.post(endpoint, headers=headers, json=body)
             res.raise_for_status()
             choice = res.json()["choices"][0]
-            if choice.get("finish_reason") == "length":
+            cut = choice.get("finish_reason") == "length"
+            if cut:
                 logger.warning("Model %s stopped at the %d token limit; its reply is cut.", model_id, max_tokens)
-            return _require_reply(choice["message"]["content"])
+            return _require_reply(choice["message"]["content"], cut=cut)
     except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
         raise LlmClientError(f"LLM endpoint failed: {exc}") from exc
 
```

**Change** `backend/research/orchestrator.py`

```diff
diff --git a/backend/research/orchestrator.py b/backend/research/orchestrator.py
index d87ffa5fd..0a08888a1 100644
--- a/backend/research/orchestrator.py
+++ b/backend/research/orchestrator.py
@@ -165,6 +165,7 @@ def _build_pg_corpus_condition(
 MAX_CALCULATION_DOCS = 2000
 _MARKED = re.compile(r"\[\d{1,3}\]")
 ENGINE_LABEL = "دستیار پژوهش لنز"
+REPLY_CUT = "پاسخ به سقف طول رسید و ناتمام ماند. پرسش را کوچک‌تر کنید یا آن را در چند پرسش بپرسید."
 
 
 # Other files have no pages; the parser stores 1 for them.
@@ -1322,8 +1323,9 @@ async def execute_research_pipeline(
 
     llm_error: str | None = None
     fallback_used = False
+    reply_cut = False
     try:
-        answer_text = await generate_text(
+        reply = await generate_text(
             prompt=synthesis_prompt,
             system_instruction=system_instruction,
             rag_config=effective_rag_config,
@@ -1331,7 +1333,8 @@ async def execute_research_pipeline(
             temperature=0.1,
             max_tokens=2048,
         )
-        answer_text = repair_citations(known_citations_only(polish(answer_text), len(citations)), evidence_blocks)
+        reply_cut = getattr(reply, "cut", False)
+        answer_text = repair_citations(known_citations_only(polish(reply), len(citations)), evidence_blocks)
     except Exception as exc:
         logger.warning("Research LLM synthesis failed (ws=%s); using extractive fallback: %s", workspace_id, exc)
         llm_error = "مدل زبانی پاسخ نداد."
@@ -1399,6 +1402,9 @@ async def execute_research_pipeline(
             else:
                 answer_text = f"{answer_text}\n\n> **⚠️ {numeric_warning}**"
 
+    if reply_cut:
+        answer_text = f"{answer_text}\n\n> **⚠️ {REPLY_CUT}**"
+
     dense_used = dense_q is not None and qdrant_answered and "chunks" not in failed_branches
     retrieval_mode = "hybrid_dense_bm25f_kg" if (dense_used and graph_paths) else (
         "hybrid_dense_bm25f" if dense_used else "bm25f_lexical_only"
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest rag_core/tests/test_reply_cut.py -q)
```

Expected: PASS, `2 passed`

Run, from the repository root:

```bash
sh docs/superpowers/plans/e2e.sh tests/test_answer_numbers_end_to_end.py
```

Expected: PASS, `2 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 1 3
python3 docs/superpowers/plans/plan_step.py commit 1 3
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(research): say when the token limit cut an answer`

### Task 4: Measure answers with a golden file

**Why.** Unit tests show that code does what it should. They do not show that answers are right. A golden file holds questions with answers that a person worked out by hand. Models score better on tests that reward guessing, so here a wrong answer costs 4 points and a refusal costs none.

**Files**
- Create: `backend/eval/golden.py`
- Create (test): `backend/eval/tests/test_golden.py`
- Change: `backend/research/number_check.py`

**Interfaces**
- Makes `eval.golden`: `POINTS = {'right': 1, 'refused': 0, 'wrong': -4}`
- Makes `eval.golden`: `class Case: id: str; type: str; question: str; values: tuple[Decimal, ...]; documents: frozenset[str]; refuse: bool`
- Makes `eval.golden`: `class Score: verdict: Literal['right', 'refused', 'wrong']; reason: str`
- Makes `eval.golden`: `def read_cases(text: str) -> list[Case]`
- Makes `eval.golden`: `def score(case: Case, reply: Mapping[str, Any], titles: Mapping[str, str]) -> Score` — `titles` maps the id of each document to its title.
- Makes `eval.golden`: `def report(results: Sequence[tuple[Case, Score]]) -> str`
- Makes `eval.golden`: `def ask_all(api: httpx.Client, workspace_id: str, cases: Sequence[Case]) -> list[tuple[Case, Score]]`
- Makes `eval.golden`: `def main(argv: Sequence[str] | None=None) -> int`
- Makes `research.number_check`: `def amounts_in(text: str) -> set[Decimal]` — Every amount and percentage of a text in full and without its sign: "۱۲ میلیون" is 12000000.

**Easy to get wrong**
- The command asks a real model and can cost money. Never run it without the owner's request.
- Zero errors in 60 questions still allow a true error rate of 5%. The report prints this bound.
- Review focus: a golden case that forgot its expected answer. The test `test_a_case_without_an_expected_answer_is_refused` holds it.

- [ ] **Step 1: Write the tests first**

```bash
python3 docs/superpowers/plans/plan_step.py write 1 4 1
```

**New file** `backend/eval/tests/test_golden.py`

```python
import json

import pytest

from eval.golden import Score, read_cases, report, score

TITLES = {"d1": "قرارداد الف", "d2": "قرارداد ب"}


def case(**fields):
    return read_cases(json.dumps({"id": "x", "type": "t", "question": "q", **fields}))[0]


@pytest.mark.parametrize(
    ("expected", "reply", "verdict"),
    [
        ({"values": ["12000000"]}, {"content": "جمع ۱۲ میلیون ریال است [1]."}, "right"),
        ({"values": ["12000000"]}, {"content": "جمع ۱۳ میلیون ریال است [1]."}, "wrong"),
        ({"values": ["-200"]}, {"content": "زیان (۲۰۰) ریال است [1]."}, "right"),
        ({"values": ["12000000"]}, {"abstained": True, "abstentionReason": "پیدا نشد"}, "refused"),
        ({"refuse": True}, {"abstained": True}, "right"),
        ({"refuse": True}, {"content": "۱۲ درصد"}, "wrong"),
        ({"values": ["10"]}, {"calculation": {"result": {"lines": [{"value": "10.00"}]}}}, "right"),
        ({"values": ["10"]}, {"calculation": {"result": {"lines": [{"value": "10"}, {"value": "7"}]}}}, "wrong"),
        ({"documents": ["قرارداد الف"]}, {"listedDocumentIds": ["d1"]}, "right"),
        ({"documents": ["قرارداد الف", "قرارداد ب"]}, {"listedDocumentIds": ["d1"]}, "wrong"),
        ({"documents": ["قرارداد الف"]}, {"listedDocumentIds": ["d1", "d2"]}, "wrong"),
        ({"documents": ["قرارداد الف"]}, {"citations": [{"documentTitle": "قرارداد الف"}]}, "right"),
    ],
)
def test_one_answer(expected, reply, verdict):
    assert score(case(**expected), reply, TITLES).verdict == verdict


def test_a_wrong_answer_costs_more_than_a_refusal():
    text = report([(case(refuse=True), Score("wrong", "guess")), (case(refuse=True), Score("right"))])
    assert "points   -3" in text and "WRONG x: guess" in text
    assert "below 95.0%" in report([(case(refuse=True), Score("right"))])


def test_a_case_without_an_expected_answer_is_refused():
    with pytest.raises(ValueError):
        case()
```


- [ ] **Step 2: Run them and see them fail**

Run, from the repository root:

```bash
(cd backend && uv run pytest eval/tests/test_golden.py -q)
```

Expected: FAIL, `1 error`. The first reason is `ModuleNotFoundError: No module named 'eval.golden'`

- [ ] **Step 3: Write the code**

```bash
python3 docs/superpowers/plans/plan_step.py write 1 4 3
```

**New file** `backend/eval/golden.py`

```python
"""Ask a running server the questions of a golden file and score the answers.

A case is one line of JSON: the question and what a person checked by hand. A wrong answer costs far more than
"I cannot answer", so a change that guesses more often lowers the score.

    LENZ_TOKEN=... uv run python -m eval.golden cases.jsonl --api http://localhost:8000 --workspace ws_123
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from collections import Counter
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from decimal import Decimal
from pathlib import Path
from typing import Any, Literal

import httpx

from research.number_check import amounts_in

POINTS = {"right": 1, "refused": 0, "wrong": -4}


@dataclass(frozen=True, slots=True)
class Case:
    id: str
    # The kind of question, such as "lookup", "total", "list" or "refusal"; the report counts each on its own.
    type: str
    question: str
    # Amounts in full, such as "1000000000", or percentages such as "50".
    values: tuple[Decimal, ...] = ()
    # Titles of the documents that the answer must name.
    documents: frozenset[str] = frozenset()
    # The right answer is that the documents do not say.
    refuse: bool = False


@dataclass(frozen=True, slots=True)
class Score:
    verdict: Literal["right", "refused", "wrong"]
    reason: str = ""


def read_cases(text: str) -> list[Case]:
    cases = []
    for line in filter(None, map(str.strip, text.splitlines())):
        raw = json.loads(line)
        case = Case(
            id=raw["id"],
            type=raw["type"],
            question=raw["question"],
            values=tuple(Decimal(v) for v in raw.get("values", ())),
            documents=frozenset(raw.get("documents", ())),
            refuse=raw.get("refuse", False),
        )
        if not (case.values or case.documents or case.refuse):
            raise ValueError(f"{case.id}: give values, documents or refuse")
        cases.append(case)
    return cases


def score(case: Case, reply: Mapping[str, Any], titles: Mapping[str, str]) -> Score:
    """`titles` maps the id of each document to its title."""
    if reply.get("abstained"):
        return Score("right") if case.refuse else Score("refused", str(reply.get("abstentionReason") or ""))
    if case.refuse:
        return Score("wrong", "answered a question that the documents do not answer")
    lines = ((reply.get("calculation") or {}).get("result") or {}).get("lines") or []
    if case.values and lines:
        given = {Decimal(line["value"]) for line in lines}
        if given != set(case.values):
            return Score("wrong", f"calculated {', '.join(map(str, sorted(given)))}")
    elif missing := {abs(value) for value in case.values} - amounts_in(str(reply.get("content") or "")):
        return Score("wrong", f"does not say {', '.join(map(str, sorted(missing)))}")
    if case.documents:
        listed = reply.get("listedDocumentIds")
        named = (
            {titles.get(i, i) for i in listed}
            if listed is not None
            else {c["documentTitle"] for c in reply.get("citations") or []}
        )
        if omitted := case.documents - named:
            return Score("wrong", f"left out {'، '.join(sorted(omitted))}")
        # A list that code made must hold nothing else. Passages may come from other documents too.
        if listed is not None and (extra := named - case.documents):
            return Score("wrong", f"added {'، '.join(sorted(extra))}")
    return Score("right")


def report(results: Sequence[tuple[Case, Score]]) -> str:
    rows = []
    for kind in sorted({case.type for case, _ in results}):
        counts = Counter(s.verdict for case, s in results if case.type == kind)
        points = sum(POINTS[verdict] * n for verdict, n in counts.items())
        rows.append(
            f"{kind:<12} right {counts['right']:>3}  refused {counts['refused']:>3}"
            f"  wrong {counts['wrong']:>3}  points {points:>4}"
        )
    wrong = [f"WRONG {case.id}: {s.reason}" for case, s in results if s.verdict == "wrong"]
    if not wrong:
        # Zero faults in n tries still allows a true rate up to this, at 95% confidence.
        rows.append(f"no wrong answer in {len(results)}: the true rate is below {1 - 0.05 ** (1 / len(results)):.1%}")
    return "\n".join([*rows, *wrong])


def ask_all(api: httpx.Client, workspace_id: str, cases: Sequence[Case]) -> list[tuple[Case, Score]]:
    held = api.get(f"/api/v2/workspaces/{workspace_id}/documents")
    held.raise_for_status()
    titles = {doc["id"]: doc["title"] for doc in held.json()["documents"]}
    results = []
    for case in cases:
        reply = api.post("/api/v2/research/query", json={"workspaceId": workspace_id, "query": case.question})
        reply.raise_for_status()
        results.append((case, score(case, reply.json(), titles)))
    return results


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Score a running server against a golden file.")
    parser.add_argument("cases", type=Path)
    parser.add_argument("--api", required=True)
    parser.add_argument("--workspace", required=True)
    args = parser.parse_args(argv)
    headers = {"Authorization": f"Bearer {os.environ['LENZ_TOKEN']}"}
    with httpx.Client(base_url=args.api, headers=headers, timeout=300) as api:
        results = ask_all(api, args.workspace, read_cases(args.cases.read_text(encoding="utf-8")))
    print(report(results))
    return int(any(s.verdict == "wrong" for _, s in results))


if __name__ == "__main__":
    sys.exit(main())
```

**Change** `backend/research/number_check.py`

```diff
diff --git a/backend/research/number_check.py b/backend/research/number_check.py
index e063d82e1..6fb862b95 100644
--- a/backend/research/number_check.py
+++ b/backend/research/number_check.py
@@ -68,6 +68,11 @@ def _numbers(text: str) -> list[_Number]:
     return found
 
 
+def amounts_in(text: str) -> set[Decimal]:
+    """Every amount and percentage of a text in full and without its sign: "۱۲ میلیون" is 12000000."""
+    return {abs(n.value) for n in _numbers(text) if isinstance(n.value, Decimal)}
+
+
 def _same(claim: _Number, source: _Number, *, about: bool) -> bool:
     if isinstance(claim.value, str) or isinstance(source.value, str):
         return claim.value == source.value
```


- [ ] **Step 4: Run the tests and see them pass**

Run, from the repository root:

```bash
(cd backend && uv run pytest eval/tests/test_golden.py -q)
```

Expected: PASS, `14 passed`

- [ ] **Step 5: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 1 4
python3 docs/superpowers/plans/plan_step.py commit 1 4
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `feat(eval): score answers against a golden file`

### Task 5: Documentation

**Why.** `AGENTS.md` asks for the matching page in the same change, and for removed entries in `docs/limitations.md` when something is fixed.

**Files**
- Change: `.github/workflows/tests.yml`
- Change: `docs/architecture/retrieval.md`
- Change: `docs/guides/development.md`
- Change: `docs/limitations.md`

- [ ] **Step 1: Write the files**

```bash
python3 docs/superpowers/plans/plan_step.py write 1 5 1
```

**Change** `.github/workflows/tests.yml`

```diff
diff --git a/.github/workflows/tests.yml b/.github/workflows/tests.yml
index b355f7998..7a31badf7 100644
--- a/.github/workflows/tests.yml
+++ b/.github/workflows/tests.yml
@@ -74,7 +74,7 @@ jobs:
           LENZ_E2E: "1"
         run: |
           uv run alembic -c db/alembic.ini upgrade head
-          uv run pytest -q -s tests/test_end_to_end.py tests/test_retrieval_quality.py
+          uv run pytest -q -s tests/test_end_to_end.py tests/test_answer_numbers_end_to_end.py tests/test_retrieval_quality.py
 
   interface:
     name: Interface
```

**Change** `docs/architecture/retrieval.md`

```diff
diff --git a/docs/architecture/retrieval.md b/docs/architecture/retrieval.md
index fe67758ab..449ede332 100644
--- a/docs/architecture/retrieval.md
+++ b/docs/architecture/retrieval.md
@@ -101,15 +101,15 @@ Arithmetic over tables runs as a calculation, not as model text. Table analytics
 
 - Fixed answer rules and writing rules follow the workspace's own system prompt, so the workspace cannot replace them ([answer_prompt.py](../../backend/research/answer_prompt.py)).
 - Evidence is numbered and wrapped as untrusted text. The model is told to treat it as data.
-- Temperature is 0.1, with at most 2048 output tokens.
+- Temperature is 0.1, with at most 2048 output tokens. An answer that reaches this limit ends with a warning that it is incomplete.
 - If the model fails, the answer lists the top 4 excerpts instead.
 
 ## Checks on the answer
 
 1. **Persian polish.** Arabic letter forms, digits, half-spaces and punctuation. Code, math and links are skipped. Stored documents are never changed ([polish.py](../../backend/persian_writing/polish.py)).
 2. **Citations.** Marks that point to no evidence are removed. A mark can move to a passage that clearly supports the sentence better.
-3. **Numbers.** Each number must appear in the evidence, the question, the history or a calculation. Scaled forms count. A single sum, difference, ratio or growth rate of the first 24 evidence numbers also counts ([fact_math.py](../../backend/rag_core/fact_math.py)).
-4. **Failure.** When half or more of the numbers are unsupported (at least 2) and no calculation exists, the answer is withheld and excerpts are shown. Smaller failures add a warning.
+3. **Numbers.** Each number must stand in a passage that its own sentence or paragraph cites, in the user's question, or in a calculation. A passage counts with the parent section and tables that the model saw beside it. "12 million" matches 12,000,000. A sum, difference or percentage that the model worked out itself does not count ([number_check.py](../../backend/research/number_check.py)).
+4. **Failure.** A sentence with an unsupported number is removed, and a warning names the number. When no cited sentence remains and no calculation exists, the answer is withheld and excerpts are shown.
 5. **Subject.** A number that belongs to a different subject adds a warning, or in some cases withholds the answer.
 
 These checks reduce errors. They do not prove that an answer is correct. Check important figures in the cited passage.
```

**Change** `docs/guides/development.md`

````diff
diff --git a/docs/guides/development.md b/docs/guides/development.md
index f1402bb07..67f82c6fe 100644
--- a/docs/guides/development.md
+++ b/docs/guides/development.md
@@ -54,6 +54,27 @@ Tests of a feature live in its own `tests/` folder. `uv run pytest` with no argu
 
 Most tests need no services. The end-to-end and retrieval-quality tests run only with `LENZ_E2E=1`, against **throwaway** PostgreSQL and Qdrant servers with migrations applied. They use a stand-in model. See the CI workflow for the exact variables.
 
+### Golden questions
+
+Unit tests show that the code does what it should. They do not show that the answers are right for your documents. For that, write a golden file: questions whose answers a person worked out by hand. Each line is one case ([golden.py](../../backend/eval/golden.py)).
+
+```json
+{"id": "F1-1", "type": "total", "question": "جمع درآمد عملیاتی سال ۱۴۰۲ چقدر است؟", "values": ["1000000000"]}
+{"id": "L1-1", "type": "list", "question": "همه قراردادهای پیش از سال ۱۳۹۵ را فهرست کن", "documents": ["قرارداد الف.pdf"]}
+{"id": "S1-1", "type": "refusal", "question": "نرخ ارز سال ۱۴۱۰ چقدر است؟", "refuse": true}
+```
+
+- `values` are full amounts in rials, or percentages.
+- `documents` are titles as the library shows them. A document that the answer leaves out makes the answer wrong.
+- A right answer gives 1 point, "I cannot answer" gives 0, and a wrong answer costs 4 points.
+
+```bash
+cd backend
+LENZ_TOKEN=<access token> uv run python -m eval.golden cases.jsonl --api http://localhost:8000 --workspace <id>
+```
+
+The command asks the model that the workspace uses, so it can cost money. It exits with 1 when any answer is wrong. No wrong answer in 60 questions still allows a true error rate of up to 5%; showing less than 1% takes 300 questions. Keep golden files with real documents outside the repository.
+
 ## Continuous integration
 
 | Workflow | Runs on | Jobs |
````

**Change** `docs/limitations.md`

```diff
diff --git a/docs/limitations.md b/docs/limitations.md
index 4adfb48e1..4e0e4f9ed 100644
--- a/docs/limitations.md
+++ b/docs/limitations.md
@@ -19,7 +19,7 @@ What the application does not do yet, or does in a way that may surprise you. De
 
 ## Answers
 
-- The number check accepts a figure that is one sum, difference, ratio or growth rate of figures in the evidence, so it does not prove that the figure is right.
+- The number check proves that a figure stands in the cited passage. It does not prove that the sentence describes the figure correctly.
 - A question that names documents with `@` is answered even when the evidence is weak.
 - Offline mode does not accept a Compose service name as a model host. Use `host.docker.internal`, a loopback name or a permitted private address.
 
```


- [ ] **Step 2: Check**

Run, from the repository root:

```bash
python3 scripts/check_docs.py
```

Expected: PASS, `0 problems` at the end of the last line

- [ ] **Step 3: Compare with the plan and commit**

```bash
python3 docs/superpowers/plans/plan_step.py check 1 5
python3 docs/superpowers/plans/plan_step.py commit 1 5
```

Expected: `all files are as the plan wants them`, then one new commit.

Message: `docs: describe the number check and golden questions`

## When all tasks are done

Run every check once, from the repository root:

```bash
(cd backend && uv run pytest -q && uv run ruff check --select F .)
npx tsx --test $(git ls-files 'lib/*.test.ts') && npx tsc --noEmit && npm run lint
python3 scripts/check_docs.py
sh docs/superpowers/plans/e2e.sh tests/test_answer_numbers_end_to_end.py tests/test_end_to_end.py tests/test_retrieval_quality.py
```

Expected: `500 passed, 8 skipped` from pytest, `All checks passed!` from ruff, `80` passing interface tests, nothing from `tsc`, no error from the linter (39 warnings are known), `0 problems` from the documentation check and `8 passed` from the end-to-end tests. The skipped tests are the end-to-end tests, which the last command runs. The numbers are higher when others have added tests.
