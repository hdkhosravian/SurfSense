"""Bounded-parallel full section & table schema extraction (entities, relations, formulas, glossary, cross-refs)."""

from __future__ import annotations

import asyncio
import re
from typing import Any

from rag_core.llm_client import generate_text, parse_json_object_lenient
from rag_core.unified_chunker import ChunkSection
from rag_core.zero_norm import extract_temporal_markers

_CROSS_REF_RE = re.compile(
    r"(?:ماده|بند|تبصره|فصل|پیوست|الحاقیه|جدول|نمودار|یادداشت|قضیه|لم|رابطه|فرمول|"
    r"Article|Section|Clause|Appendix|Schedule|Table|Figure|Note|Theorem|Lemma|Equation|Eq\.)"
    r"\s*\(?[0-9۰-۹A-Za-z]+(?:[.\-][0-9۰-۹]+)?\)?(?:\s*(?:مکرر|الف|ب|ج))?",
    re.IGNORECASE,
)
_DEFINED_TERM_RE = re.compile(
    r"(?:«([^»]{2,60})»|\"([^\"]{2,60})\")\s*(?:به معنای|عبارت است از|منظور|اطلاق می‌شود|means|refers to|is defined as)",
    re.IGNORECASE,
)
_ORG_ENTITY_RE = re.compile(
    r"(?:شرکت|سازمان|بانک|وزارت|مؤسسه|بیمارستان|دانشگاه|صندوق)\s+[\u0600-\u06FF\u200c]+(?:\s+[\u0600-\u06FF\u200c]+){0,3}"
)
_ORG_STOP_WORDS = frozenset(
    {
        "در", "از", "به", "که", "و", "با", "برای", "تا", "بر", "یا", "را", "این", "آن",
        "است", "شد", "بود", "دارد", "کرد", "می", "شود", "می‌شود", "می‌باشد", "باشد",
        "امروز", "دیروز", "فردا", "جلسه", "گزارش", "مورد", "طی", "توسط", "جهت", "بابت",
        "متعهد", "موظف", "تضمین", "پرداخت", "دریافت", "مکلف",
    }
)
_ROLE_ALIAS_RE = re.compile(
    r"(?:شرکت|مؤسسه|بانک)\s+([^\n،.()]{2,50})\s*\((?:که\s+از\s+این\s+پس\s+)?«?([^»)\n]{2,30})»?\s*(?:نامیده\s+می‌شود)?\)"
)
_FORMULA_BLOCK_RE = re.compile(
    r"\$\$([^$]{3,400})\$\$|\\begin\{(?:equation|align)\*?\}([\s\S]{3,400}?)\\end\{(?:equation|align)\*?\}"
)
_RELATION_SENTENCE_RE = re.compile(
    r"(شرکت\s+[\u0600-\u06FF\u200c]+(?:\s+[\u0600-\u06FF\u200c]+){0,2}|پیمانکار|کارفرما|بیمار|بانک\s+[\u0600-\u06FF\u200c]+)"
    r"\s+(متعهد\s+به|موظف\s+به|پرداخت|تضمین|وابسته\s+به|زیرمجموعه|مالک|دریافت\s+کرده|تجویز\s+شد|متعلق\s+به)\s+"
    r"([^\n.؛]{3,90})"
)
_RELATION_PREDICATE_MAP: dict[str, str] = {
    "متعهد به": "obligated_to",
    "موظف به": "obligated_to",
    "پرداخت": "pays",
    "تضمین": "guarantees",
    "وابسته به": "affiliated_with",
    "زیرمجموعه": "subsidiary_of",
    "مالک": "owns",
    "دریافت کرده": "received",
    "تجویز شد": "prescribed",
    "متعلق به": "belongs_to",
}
_MEDICAL_ASCII_RE = re.compile(r"\b(?:hba1c|mg/dl|mmol/l|ml|mcg|iu/l|bmi|ecg|mri|cbc|crp)\b", re.IGNORECASE)


def _clean_org_entity(raw_match: str) -> str:
    """Trim trailing stop-words/verbs from a heuristic Persian org match so prose phrases are excluded."""
    tokens = raw_match.strip(" ،.؛:()").split()
    if len(tokens) < 2:
        return ""
    kept = [tokens[0]]
    for tok in tokens[1:]:
        clean_tok = tok.strip("،.؛:()«»")
        if not clean_tok or clean_tok in _ORG_STOP_WORDS:
            break
        kept.append(clean_tok)
    if len(kept) < 2:
        return ""
    return " ".join(kept)[:120]


def _coerce_str(value: object, fallback: str = "", *, max_len: int = 800) -> str:
    if isinstance(value, str):
        cleaned = value.strip()
        return cleaned[:max_len] if cleaned else fallback
    return fallback


def _coerce_str_list(value: object, fallback: list[str], *, max_items: int = 24) -> list[str]:
    if not isinstance(value, list):
        return list(fallback)
    out: list[str] = []
    for item in value:
        if isinstance(item, str):
            s = item.strip()
            if s and s not in out:
                out.append(s[:160])
        if len(out) >= max_items:
            break
    return out if out else list(fallback)


def _coerce_dict_list(
    value: object,
    required_key: str,
    allowed_keys: tuple[str, ...],
    fallback: list[dict[str, Any]],
    *,
    max_items: int = 32,
) -> list[dict[str, Any]]:
    if not isinstance(value, list):
        return list(fallback)
    out: list[dict[str, Any]] = []
    for item in value:
        if not isinstance(item, dict):
            continue
        req_val = item.get(required_key)
        if not isinstance(req_val, str) or not req_val.strip():
            continue
        clean_obj: dict[str, Any] = {}
        for k in allowed_keys:
            if k not in item or item[k] is None:
                continue
            v = item[k]
            if isinstance(v, (str, int, float)):
                clean_obj[k] = str(v).strip()[:240]
            elif isinstance(v, list) and k == "aliases":
                clean_obj[k] = [str(a).strip()[:80] for a in v if isinstance(a, str) and a.strip()][:8]
        if clean_obj:
            out.append(clean_obj)
        if len(out) >= max_items:
            break
    return out if out else list(fallback)


def _coerce_str_dict(value: object, fallback: dict[str, str]) -> dict[str, str]:
    if not isinstance(value, dict):
        return dict(fallback)
    out: dict[str, str] = {}
    for k, v in value.items():
        if isinstance(k, str) and k.strip() and isinstance(v, (str, int, float, bool)):
            out[k.strip()[:80]] = str(v).strip()[:240]
        if len(out) >= 24:
            break
    return out if out else dict(fallback)


def _build_windowed_section_view(text: str, max_chars: int = 7200) -> str:
    """Preserve head, middle, and tail of long sections instead of truncating after char 4800."""
    if len(text) <= max_chars:
        return text
    head_len = int(max_chars * 0.45)
    mid_len = int(max_chars * 0.25)
    tail_len = max_chars - head_len - mid_len
    mid_start = max(head_len, (len(text) - mid_len) // 2)
    return (
        f"{text[:head_len]}\n\n[... بخش میانی ...]\n\n"
        f"{text[mid_start : mid_start + mid_len]}\n\n[... بخش پایانی ...]\n\n"
        f"{text[-tail_len:]}"
    )


def sanitize_section_schema(parsed: dict[str, Any], heuristic: dict[str, Any]) -> dict[str, Any]:
    """Strictly validate and coerce every LLM section schema field so malformed JSON never breaks ingestion."""
    return {
        "sectionSummary": _coerce_str(parsed.get("sectionSummary"), str(heuristic.get("sectionSummary") or "")),
        "domains": _coerce_str_list(parsed.get("domains"), list(heuristic.get("domains") or ["general"])),
        "entities": _coerce_dict_list(
            parsed.get("entities"),
            "name",
            ("name", "type", "aliases"),
            list(heuristic.get("entities") or []),
        ),
        "relations": _coerce_dict_list(
            parsed.get("relations"),
            "source",
            ("source", "relation", "target", "valid_from", "valid_to"),
            list(heuristic.get("relations") or []),
        ),
        "formulas": _coerce_str_list(
            parsed.get("formulas"), list(heuristic.get("formulas") or []), max_items=16
        ),
        "temporalSpans": (
            [s for s in parsed.get("temporalSpans", []) if isinstance(s, dict)][:12]
            if isinstance(parsed.get("temporalSpans"), list)
            else list(heuristic.get("temporalSpans") or [])
        ),
        "definedTerms": _coerce_dict_list(
            parsed.get("definedTerms"),
            "term",
            ("term", "definition"),
            list(heuristic.get("definedTerms") or []),
        ),
        "keyClaimsOrEvents": _coerce_str_list(
            parsed.get("keyClaimsOrEvents"), list(heuristic.get("keyClaimsOrEvents") or [])
        ),
        "crossReferences": _coerce_str_list(
            parsed.get("crossReferences"), list(heuristic.get("crossReferences") or [])
        ),
        "adaptiveAttributes": _coerce_str_dict(
            parsed.get("adaptiveAttributes"), dict(heuristic.get("adaptiveAttributes") or {})
        ),
        "sensitivityFlags": _coerce_str_list(
            parsed.get("sensitivityFlags"), list(heuristic.get("sensitivityFlags") or [])
        ),
        "extractionSource": "llm",
    }


def sanitize_table_schema(parsed: dict[str, Any], fallback: dict[str, Any]) -> dict[str, Any]:
    """Strictly validate and coerce every LLM table schema field before DB/Qdrant persistence."""
    return {
        "tablePurpose": _coerce_str(parsed.get("tablePurpose"), str(fallback.get("tablePurpose") or "")),
        "columnSemantics": _coerce_dict_list(
            parsed.get("columnSemantics"),
            "column",
            ("column", "role", "unit", "currency"),
            list(fallback.get("columnSemantics") or []),
            max_items=64,
        ),
        "currencies": _coerce_str_list(parsed.get("currencies"), list(fallback.get("currencies") or [])),
        "units": _coerce_str_list(parsed.get("units"), list(fallback.get("units") or [])),
        "footnotes": _coerce_str_list(parsed.get("footnotes"), list(fallback.get("footnotes") or [])),
        "keyTakeaways": _coerce_str_list(parsed.get("keyTakeaways"), list(fallback.get("keyTakeaways") or [])),
    }


def extract_section_schema_heuristic(section: ChunkSection) -> dict[str, Any]:
    """Fast deterministic schema extractor covering entities, relations, formulas, glossary, cross-refs, and domains."""
    text = section.text
    temporal = extract_temporal_markers(text)
    cross_refs = sorted(set(m.group(0).strip() for m in _CROSS_REF_RE.finditer(text)))[:28]

    defined_terms: list[dict[str, str]] = []
    for m in _DEFINED_TERM_RE.finditer(text):
        term = (m.group(1) or m.group(2) or "").strip()
        if term:
            defined_terms.append({"term": term, "definition": text[m.start() : m.end() + 200].strip()})
        if len(defined_terms) >= 16:
            break

    # Deterministic entity & alias extraction (organizations + contract role aliases like «شرکت الف (پیمانکار)»).
    entities_map: dict[str, dict[str, Any]] = {}
    for m in _ROLE_ALIAS_RE.finditer(text):
        full_name = m.group(0).split("(")[0].strip()[:120]
        alias = m.group(2).strip()[:60]
        if full_name:
            entry = entities_map.setdefault(full_name, {"name": full_name, "type": "organization", "aliases": []})
            if alias and alias not in entry["aliases"]:
                entry["aliases"].append(alias)
    for m in _ORG_ENTITY_RE.finditer(text):
        name = _clean_org_entity(m.group(0))
        if name and name not in entities_map:
            entities_map[name] = {"name": name, "type": "organization", "aliases": []}
        if len(entities_map) >= 20:
            break

    relations: list[dict[str, str]] = []
    for m in _RELATION_SENTENCE_RE.finditer(text):
        raw_src = m.group(1).strip()
        src = (_clean_org_entity(raw_src) if raw_src.startswith(("شرکت ", "بانک ")) else raw_src)[:100]
        raw_pred = re.sub(r"\s+", " ", m.group(2).strip())
        predicate = _RELATION_PREDICATE_MAP.get(raw_pred, raw_pred)
        tgt = m.group(3).strip()[:120]
        if src and tgt and src != tgt:
            rel_obj: dict[str, str] = {"source": src, "relation": predicate, "target": tgt}
            if temporal.get("valid_from"):
                rel_obj["valid_from"] = str(temporal["valid_from"])
            if temporal.get("valid_to"):
                rel_obj["valid_to"] = str(temporal["valid_to"])
            relations.append(rel_obj)
        if len(relations) >= 16:
            break

    formulas: list[str] = []
    for m in _FORMULA_BLOCK_RE.finditer(text):
        expr = (m.group(1) or m.group(2) or "").strip()
        if expr and expr not in formulas:
            formulas.append(expr[:240])
        if len(formulas) >= 12:
            break

    lower = text.lower()
    domains: list[str] = []
    if any(k in lower for k in ("ماده", "قرارداد", "پیمانکار", "فسخ", "تعهد", "clause", "indemnity", "تبصره")):
        domains.append("legal")
    if any(k in lower for k in ("ریال", "تومان", "دلار", "درآمد", "سود", "ترازنامه", "حسابداری", "بدهکار", "بستانکار", "revenue", "ebitda", "ifrs")):
        domains.append("finance")
    if any(k in lower for k in ("بیمار", "دوز", "آزمایش", "درمان", "تشخیص", "دارو", "نسخه", "پزشک")) or _MEDICAL_ASCII_RE.search(text):
        domains.append("medical")
    if formulas or any(k in lower for k in ("قضیه", "لم ", "اثبات", "برهان", "انتگرال", "مشتق", "ماتریس", "theorem", "lemma", "proof", "\\frac", "\\sum")):
        domains.append("math")
    if not domains:
        domains.append("general")

    sensitivity: list[str] = []
    if "medical" in domains:
        sensitivity.append("phi")
    if "legal" in domains and ("محرمانه" in text or "confidential" in lower):
        sensitivity.append("privileged_legal")
    if "finance" in domains and ("حسابرسی" in text or "محرمانه" in text):
        sensitivity.append("financial_confidential")

    adaptive_attrs: dict[str, str] = {}
    if temporal.get("jalali_year"):
        adaptive_attrs["fiscal_year"] = str(temporal["jalali_year"])
    if domains:
        adaptive_attrs["primary_domain"] = domains[0]
    if formulas:
        adaptive_attrs["has_math"] = "true"

    first_sentence = text.split("\n", 1)[0][:240]
    return {
        "sectionSummary": first_sentence,
        "domains": domains,
        "entities": list(entities_map.values()),
        "relations": relations,
        "formulas": formulas,
        "temporalSpans": [temporal] if any(temporal.values()) else [],
        "definedTerms": defined_terms,
        "keyClaimsOrEvents": [first_sentence] if first_sentence else [],
        "crossReferences": cross_refs,
        "adaptiveAttributes": adaptive_attrs,
        "sensitivityFlags": sensitivity,
        "extractionSource": "heuristic",
    }


async def extract_section_schema(
    section: ChunkSection,
    *,
    document_title: str,
    rag_config: dict[str, Any] | None = None,
    air_gapped: bool = True,
) -> tuple[dict[str, Any], bool]:
    """Extract structured entity/relation/formula/bitemporal/glossary/cross-ref JSON schema for one parent section."""
    heuristic = extract_section_schema_heuristic(section)
    windowed_text = _build_windowed_section_view(section.text, max_chars=7200)
    prompt = (
        "Analyze the following document section and return STRICT JSON with keys:\n"
        "sectionSummary (string), domains (list from legal/finance/medical/math/technical/narrative), "
        "entities (list of {name, type, aliases}), "
        "relations (list of {source, relation, target, valid_from, valid_to} capturing who owns/pays/amends/proves/treats what), "
        "formulas (list of key LaTeX equations or theorems if present), "
        "temporalSpans (list of {iso_date, jalali_date, valid_from, valid_to, role}), "
        "definedTerms (list of {term, definition}), keyClaimsOrEvents (list of strings), "
        "crossReferences (list of explicit references like ماده ۷ / جدول ۳ / قضیه ۲.۱ / Note 12), "
        "adaptiveAttributes (object of key->string), "
        "sensitivityFlags (list from phi/pii/privileged_legal/financial_confidential).\n"
        f"Document: {document_title}\nHeading: {section.heading_path}\nText:\n{windowed_text}"
    )
    try:
        raw = await generate_text(
            prompt=prompt,
            rag_config=rag_config,
            air_gapped=air_gapped,
            expect_json=True,
            temperature=0.0,
            max_tokens=1400,
        )
        parsed = parse_json_object_lenient(raw)
        if not parsed:
            return heuristic, False
        return sanitize_section_schema(parsed, heuristic), True
    except Exception:
        return heuristic, False


async def extract_sections_bounded(
    sections: list[ChunkSection],
    *,
    document_title: str,
    rag_config: dict[str, Any] | None = None,
    air_gapped: bool = True,
    max_concurrency: int = 4,
) -> tuple[dict[str, dict[str, Any]], list[str]]:
    """Run bounded-parallel LLM extraction across all sections, returning (schemas_by_id, failed_ids)."""
    sem = asyncio.Semaphore(max(1, max_concurrency))
    schemas: dict[str, dict[str, Any]] = {}
    failed_ids: list[str] = []

    async def _worker(sec: ChunkSection) -> None:
        async with sem:
            schema, used_llm = await extract_section_schema(
                sec,
                document_title=document_title,
                rag_config=rag_config,
                air_gapped=air_gapped,
            )
            schemas[sec.section_id] = schema
            if not used_llm and not air_gapped:
                failed_ids.append(sec.section_id)

    await asyncio.gather(*(_worker(s) for s in sections))
    return schemas, failed_ids


async def extract_table_schema(
    *,
    sheet_name: str,
    headers: list[str],
    sample_rows: list[dict[str, Any]],
    document_title: str,
    rag_config: dict[str, Any] | None = None,
    air_gapped: bool = True,
) -> dict[str, Any]:
    """Extract tablePurpose, columnSemantics, currencies, units, footnotes, and keyTakeaways."""
    fallback = {
        "tablePurpose": f"جدول داده‌های {sheet_name} از سند {document_title}",
        "columnSemantics": [{"column": h, "role": "dimension" if idx == 0 else "metric"} for idx, h in enumerate(headers)],
        "currencies": [],
        "units": [],
        "footnotes": [],
        "keyTakeaways": [],
    }
    prompt = (
        "Inspect this table schema and sample rows. Return STRICT JSON with keys: "
        "tablePurpose (string), columnSemantics (list of {column, role, unit, currency}), "
        "currencies (list), units (list), footnotes (list), keyTakeaways (list).\n"
        f"Document: {document_title} | Sheet: {sheet_name}\n"
        f"Headers: {headers}\nSample rows: {sample_rows[:8]}"
    )
    try:
        raw = await generate_text(
            prompt=prompt,
            rag_config=rag_config,
            air_gapped=air_gapped,
            expect_json=True,
            temperature=0.0,
            max_tokens=800,
        )
        parsed = parse_json_object_lenient(raw)
        return sanitize_table_schema(parsed, fallback) if parsed else fallback
    except Exception:
        return fallback
