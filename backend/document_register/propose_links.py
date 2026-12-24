"""Find in a document's own words which other document it changes. A person confirms every link."""

from __future__ import annotations

import re
from collections.abc import Mapping
from dataclasses import dataclass
from typing import Literal

from rag_core.knowledge_graph import normalize_ref_key
from rag_core.zero_norm import to_ascii_digits

Kind = Literal["amends", "replaces", "repeals"]
_KINDS: tuple[tuple[Kind, re.Pattern[str]], ...] = (
    ("replaces", re.compile(r"جایگزین")),
    ("repeals", re.compile(r"نسخ|لغو|ابطال|فسخ|بی ?اعتبار")),
    ("amends", re.compile(r"اصلاحیه|الحاقیه|متمم|اصلاح|تمدید|افزایش|کاهش|حذف|اضافه")),
)
_NUMBER = re.compile(
    r"(?:قرارداد|موافقت ?نامه|توافق ?نامه|قانون|آیین ?نامه|بخش ?نامه|مصوبه)[^\n.؛]{0,40}?شماره\s*[:：]?\s*([^\s،؛.()«»]{2,60})"
)
_CLAUSE = re.compile(r"(?:ماده|بند|تبصره|اصل)\s+[^\s،؛.()]{1,12}")
_SENTENCE = re.compile(r"[^.؛\n]+")


@dataclass(frozen=True, slots=True)
class ProposedLink:
    kind: Kind
    # The number as the document writes it.
    number: str
    # Empty when no document with this number is known: the changed document is missing from the files.
    changes_id: str
    # In the form of `normalize_ref_key`; empty when the whole document changes.
    clause: str
    quote: str


def number_key(number: str) -> str:
    """Two ways to write one number: "۱۴۰۲/ق-۱۵" and "1402-ق/15"."""
    parts = re.findall(r"[^\W_]+", to_ascii_digits(number).lower().replace("ي", "ی").replace("ك", "ک"))
    return "-".join(sorted(parts))


def propose_links(
    document_id: str, text: str, by_number: Mapping[str, list[str]], *, own_number: str = ""
) -> list[ProposedLink]:
    """`by_number` maps `number_key` to the documents that carry the number as their own."""
    plain = text.replace("\u200c", " ")
    targets: dict[str, str] = {}
    for match in _NUMBER.finditer(plain):
        key = number_key(match[1])
        if key and key != number_key(own_number):
            targets.setdefault(key, match[1])
    if len(targets) != 1:
        # With several numbers on the page, only a person can say which clause changes which document.
        clauses_known = False
    else:
        clauses_known = True
    links: dict[tuple[str, str, str], ProposedLink] = {}
    for key, number in targets.items():
        others = [d for d in by_number.get(key, []) if d != document_id]
        changes_id = others[0] if len(others) == 1 else ""
        for sentence in _SENTENCE.findall(plain):
            kind = next((k for k, pattern in _KINDS if pattern.search(sentence)), None)
            if kind is None:
                continue
            names_it = any(number_key(m[1]) == key for m in _NUMBER.finditer(sentence))
            clauses = [normalize_ref_key(c) for c in _CLAUSE.findall(sentence)] if clauses_known else []
            if not names_it and not clauses:
                continue
            for clause in clauses or [""]:
                links.setdefault(
                    (key, kind, clause), ProposedLink(kind, number, changes_id, clause, sentence.strip()[:400])
                )
    # A link to a clause says more than the same link to the whole document.
    exact = {(key, kind) for key, kind, clause in links if clause}
    return [link for (key, kind, clause), link in links.items() if clause or (key, kind) not in exact]
