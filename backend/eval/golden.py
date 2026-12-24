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
