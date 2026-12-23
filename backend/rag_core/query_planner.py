"""Multi-domain Persian/English query planner with history coreference resolution, SQL analytics intent, and multi-hop decomposition."""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass
from typing import Any

from rag_core.llm_client import generate_text, parse_json_object_lenient
from rag_core.prompt_safety import UNTRUSTED_NOTICE, wrap_untrusted_block
from rag_core.pg_table_analytics import AnalyticsQuerySpec, infer_analytics_spec_from_query
from rag_core.zero_norm import (
    expand_query_variants,
    extract_query_date_range,
    extract_temporal_markers,
    tokenize_zero_norm,
)

logger = logging.getLogger(__name__)

INTENT_SEMANTIC_WEIGHTS: dict[str, float] = {
    "exact_lookup": 0.45,
    "analytical_computation": 0.50,
    "bilingual_cross_script": 0.62,
    "temporal_trend": 0.55,
    "amendment_audit": 0.48,
    "multi_hop_comparison": 0.68,
    "conceptual_synthesis": 0.72,
    "math_proof_lookup": 0.52,
}

_MENTION_DOC_RE = re.compile(r"(?:^|(?<=\s))@([^\s@#]+)")
_MENTION_FOLDER_RE = re.compile(r"(?:^|(?<=\s))#([^\s@#]+)")

_WORD_L = r"(?<![\\a-zA-Z0-9\u0600-\u06FF\u200c])"
_WORD_R = r"(?![a-zA-Z0-9\u0600-\u06FF\u200c])"
_QUANTITY = (
    r"(?:مبلغ|مبالغ|هزینه|درآمد|فروش|سود|زیان|بدهی|دارایی|پرداخت|بودجه|مطالبات|تعداد|موجودی|تولید|قیمت|ارزش|"
    r"revenue|sales|cost|profit|price|amount)[\u0600-\u06FF\u200ca-z]*"
)
_QUANTITY_RE = re.compile(_WORD_L + rf"(?:{_QUANTITY}|چقدر|چند|how\s+(?:much|many))" + _WORD_R, re.IGNORECASE)
# "کل" alone means "whole": "کل سند را خلاصه کن" asks for no sum.
_MATH_RE = re.compile(
    _WORD_L
    + rf"(?:کل\s+{_QUANTITY}|{_QUANTITY}\s+کل|"
    + r"جمع|مجموع|میانگین|میانه|انحراف\s+معیار|نسبت|درصد|رشد|اختلاف|حداکثر|حداقل|بیشترین|کمترین|"
    + r"sum|total|average|avg|median|stddev|ratio|margin|growth|delta|percent|min|max|top\s+\d+)"
    + _WORD_R,
    re.IGNORECASE,
)
_MIN_RE = re.compile(_WORD_L + r"(?:حداقل|کمترین|کمینه|min|minimum|lowest)" + _WORD_R, re.IGNORECASE)
_MAX_RE = re.compile(_WORD_L + r"(?:حداکثر|بیشترین|بیشینه|max|maximum|highest)" + _WORD_R, re.IGNORECASE)
_MEDIAN_RE = re.compile(_WORD_L + r"(?:میانه|median)" + _WORD_R, re.IGNORECASE)
_GROWTH_RE = re.compile(_WORD_L + r"(?:رشد|درصد\s+تغییر|تغییرات|growth|yoy|qoq|delta|change)" + _WORD_R, re.IGNORECASE)

_AMENDMENT_RE = re.compile(
    _WORD_L
    + r"(?:الحاقیه|اصلاحیه|متمم|نسخه\s+جدید|جایگزین|آخرین\s+نسخه|amendment|addendum|supersed\w*)"
    + _WORD_R,
    re.IGNORECASE,
)
_COMPARE_RE = re.compile(
    _WORD_L
    + r"(?:مقایسه|تفاوت|در\s+برابر|نسبت\s+به|ارتباط\s+بین|رابطه\s+بین|compare|versus|vs\.?|difference|across|relationship\s+between)"
    + _WORD_R,
    re.IGNORECASE,
)
_CLAUSE_RE = re.compile(
    _WORD_L + r"(?:ماده|بند|تبصره|شماره|کد|شناسه|یادداشت|جدول|پیوست|article|clause|section|note|table|appendix)\s+[0-9۰-۹]+",
    re.IGNORECASE,
)
_THEOREM_MATH_RE = re.compile(
    _WORD_L + r"(?:قضیه|لم|اثبات|برهان|فرمول|معادله|انتگرال|مشتق|theorem|lemma|proof|formula|equation|corollary)" + _WORD_R,
    re.IGNORECASE,
)
_RELATIONAL_GRAPH_RE = re.compile(
    _WORD_L
    + r"(?:رابطه|ارتباط|زیرمجموعه|وابسته|ضامن|مالک|طرف\s+قرارداد|پیمانکار|کارفرما|تأثیر|ارجاع|مرتبط|تداخل|عوارض|"
    + r"relationship|related|subsidiary|guarantor|owns|linked|impact|interaction|cross-reference)"
    + _WORD_R,
    re.IGNORECASE,
)
_ANAPHORA_RE = re.compile(
    _WORD_L
    + r"(?:آن|آنها|آن‌ها|این\s+شرکت|این\s+قرارداد|این\s+ماده|این\s+قضیه|این\s+بیمار|همین\s+بند|مورد\s+قبلی|سند\s+قبلی|"
    + r"it|its|they|them|that\s+company|that\s+clause|the\s+same|previous\s+one)"
    + _WORD_R,
    re.IGNORECASE,
)


@dataclass(frozen=True, slots=True)
class QueryPlan:
    intent: str
    semantic_weight: float
    sub_queries: tuple[str, ...]
    needs_table_tier: bool
    needs_section_tier: bool
    needs_math_engine: bool
    math_operations: tuple[str, ...]
    include_superseded: bool
    jalali_year: int | None
    iso_date: str | None
    mentioned_doc_tokens: tuple[str, ...]
    mentioned_folder_tokens: tuple[str, ...]
    resolved_query: str = ""
    valid_from: str | None = None
    valid_to: str | None = None
    needs_graph_ppr: bool = False
    analytics_spec: AnalyticsQuerySpec | None = None
    target_domains: tuple[str, ...] = ()
    jalali_years: tuple[int, ...] = ()


def _select_math_operations(query: str) -> tuple[str, ...]:
    ops: list[str] = ["sum", "avg"]
    if _MIN_RE.search(query):
        ops.append("min")
    if _MAX_RE.search(query):
        ops.append("max")
    if _MEDIAN_RE.search(query):
        ops.append("median")
    if _GROWTH_RE.search(query):
        ops.append("growth_pct")
    return tuple(ops)


_DOMAIN_ALIASES = {"financial": "finance", "accounting": "finance", "clinical_patient": "medical", "clinical": "medical"}


def canonical_domain(label: str) -> str:
    """Workspace profiles, chunk labels and this planner name the same field differently."""
    key = label.strip().lower()
    return _DOMAIN_ALIASES.get(key, key)


def _mentions(text: str, terms: tuple[str, ...] | list[str]) -> bool:
    """Match whole words, with endings on longer Persian ones, so "آماده" does not count as "ماده"."""
    for term in terms:
        ending = r"(?:\u200c?ها)?(?:ی|یی)?" + _WORD_R
        if term.isascii():
            ending = _WORD_R
        elif len(term) > 3:
            ending = ""
        if re.search(_WORD_L + re.escape(term) + ending, text):
            return True
    return False


def _detect_query_domains(
    query: str,
    domain_profile: dict[str, Any] | None = None,
) -> tuple[str, ...]:
    low = query.lower()
    domains: list[str] = []
    if _mentions(low, ("ماده", "تبصره", "قرارداد", "پیمانکار", "فسخ", "جریمه", "اساسنامه", "clause", "contract", "legal")):
        domains.append("legal")
    if _mentions(
        low,
        (
            "درآمد", "سود", "هزینه", "ترازنامه", "حسابداری", "حسابرسی", "مالی", "مالیات", "بودجه", "جریان نقد",
            "ریال", "تومان", "دلار", "ebitda", "ifrs", "revenue", "profit", "cost", "accounting", "audit",
        ),
    ):
        domains.append("finance")
    if _mentions(
        low,
        (
            "حاکمیت شرکتی", "هیئت‌مدیره", "هیئت مدیره", "کمیته حسابرسی", "کمیته ریسک", "مصوبه", "تعارض منافع",
            "اشخاص وابسته", "تفویض اختیار", "انطباق", "governance", "board", "compliance", "committee",
        ),
    ):
        domains.append("corporate_governance")
    if _mentions(
        low,
        (
            "منابع انسانی", "پرسنل", "کارمند", "قرارداد کار", "حقوق و دستمزد", "مرخصی", "اضافه‌کار",
            "جبران خدمت", "ارزیابی عملکرد", "آیین‌نامه انضباطی", "قانون کار", "hr", "payroll", "employee", "attrition",
        ),
    ):
        domains.append("hr")
    if _mentions(
        low,
        (
            "kpi", "okr", "sla", "مدیریتی", "راهبردی", "استراتژی", "بهره‌وری", "پروژه", "گلوگاه",
            "نقشه راه", "sop", "raci", "management", "strategy", "roadmap", "milestone",
        ),
    ):
        domains.append("management")
    if _mentions(
        low,
        (
            "بیمار", "پزشک", "ویزیت", "شرح حال", "پرونده پزشکی", "آزمایش", "دارو", "تداخل دارویی", "آلرژی",
            "دوز", "تشخیص", "درمان", "فشار خون", "قند خون", "کراتینین", "هموگلوبین", "hba1c", "soap", "phi",
            "clinical", "patient", "mg", "ldl", "hdl", "bmi",
        ),
    ):
        domains.append("medical")
    if _mentions(low, ("قضیه", "لم", "اثبات", "برهان", "فرمول", "معادله", "ماتریس", "theorem", "lemma", "proof", "equation", "\\frac")):
        domains.append("math")

    # Match custom domain profile terminology dynamically.
    if isinstance(domain_profile, dict):
        profile_key = canonical_domain(str(domain_profile.get("domainKey") or ""))
        custom_terms = [str(t).lower() for t in (domain_profile.get("terminology") or []) if t]
        if profile_key and profile_key != "general" and _mentions(low, custom_terms):
            if profile_key not in domains:
                domains.append(profile_key)

    return tuple(domains)


def _resolve_anaphora_deterministic(query: str, history: list[dict[str, str]] | None) -> str:
    """Carry forward the salient subject from the previous user turn when pronouns appear in Air-Gap/offline mode."""
    if not history or not _ANAPHORA_RE.search(query):
        return query
    prev_user_msgs = [
        str(m.get("content") or "").strip()
        for m in history
        if str(m.get("role") or "") == "user" and str(m.get("content") or "").strip()
    ]
    if not prev_user_msgs:
        return query
    last_topic = prev_user_msgs[-1][:140]
    if last_topic.lower() in query.lower():
        return query
    # Only the earlier question is added. A label such as "context of the previous question" would count as
    # words of the question that no passage holds, and pull every keyword score down.
    return f"{query} ({last_topic})"


def plan_query(
    query: str,
    *,
    history: list[dict[str, str]] | None = None,
    domain_profile: dict[str, Any] | None = None,
) -> QueryPlan:
    """Classify query, resolve offline coreference, infer PostgreSQL analytics spec, and decompose multi-hop queries."""
    cleaned = query.strip()
    resolved = _resolve_anaphora_deterministic(cleaned, history)
    temporal = extract_temporal_markers(resolved)
    valid_from, valid_to = extract_query_date_range(resolved)
    mentioned_docs = tuple(_MENTION_DOC_RE.findall(cleaned))
    mentioned_folders = tuple(_MENTION_FOLDER_RE.findall(cleaned))
    target_domains = _detect_query_domains(resolved, domain_profile=domain_profile)

    has_persian = bool(re.search(r"[\u0600-\u06FF]", resolved))
    has_latin = bool(re.search(r"[a-zA-Z]{3,}", resolved))
    is_bilingual = has_persian and has_latin

    has_math_cue = bool(_MATH_RE.search(resolved))
    has_theorem_cue = bool(_THEOREM_MATH_RE.search(resolved))

    # Do not let "فرمول" inside a financial/analytical calculation bypass the SQL/Decimal math engine.
    if has_math_cue and ("finance" in target_domains or not has_theorem_cue):
        intent = "analytical_computation"
    elif has_theorem_cue:
        intent = "math_proof_lookup"
    elif _AMENDMENT_RE.search(resolved):
        intent = "amendment_audit"
    elif _CLAUSE_RE.search(resolved):
        intent = "exact_lookup"
    elif _COMPARE_RE.search(resolved) or len(target_domains) >= 2:
        intent = "multi_hop_comparison"
    elif temporal["jalali_year"] or temporal["iso_date"]:
        intent = "temporal_trend"
    elif is_bilingual:
        intent = "bilingual_cross_script"
    else:
        intent = "conceptual_synthesis"

    # Extract ALL Jalali years so multi-year comparisons ("مقایسه ۱۴۰۲ و ۱۴۰۳") never drop or penalize the second year.
    raw_years = temporal.get("jalali_years")
    if isinstance(raw_years, (list, tuple)):
        all_jalali_years = tuple(sorted({int(y) for y in raw_years if isinstance(y, int)}))
    else:
        from rag_core.zero_norm import to_ascii_digits
        found_yrs = [int(y) for y in re.findall(r"(?<!\d)(1[34]\d{2})(?!\d)", to_ascii_digits(resolved))]
        all_jalali_years = tuple(sorted(set(found_yrs)))
    jalali_yr = all_jalali_years[0] if len(all_jalali_years) == 1 else (
        None if len(all_jalali_years) > 1 else (temporal["jalali_year"] if isinstance(temporal["jalali_year"], int) else None)
    )

    sub_queries = _decompose_sub_queries(resolved, intent)
    # A year alone asks for no figure: "در سال ۱۴۰۲ چه شد" must not add up every number of that year.
    needs_math = has_math_cue or (intent == "temporal_trend" and bool(_QUANTITY_RE.search(resolved)))
    extra_metrics = tuple(str(m) for m in ((domain_profile or {}).get("metricKeywords") or []) if m)
    analytics_spec = (
        infer_analytics_spec_from_query(resolved, jalali_year=jalali_yr, extra_metrics=extra_metrics)
        if needs_math
        else None
    )
    needs_graph_ppr = bool(
        intent in {"multi_hop_comparison", "amendment_audit", "exact_lookup", "math_proof_lookup"}
        or len(target_domains) >= 2
        or _RELATIONAL_GRAPH_RE.search(resolved)
    )

    return QueryPlan(
        intent=intent,
        semantic_weight=INTENT_SEMANTIC_WEIGHTS[intent],
        sub_queries=sub_queries,
        needs_table_tier=bool(intent in {"analytical_computation", "temporal_trend", "multi_hop_comparison"} or needs_math),
        needs_section_tier=intent in {"multi_hop_comparison", "conceptual_synthesis", "amendment_audit", "math_proof_lookup"},
        needs_math_engine=needs_math,
        math_operations=_select_math_operations(resolved) if needs_math else (),
        include_superseded=intent == "amendment_audit",
        jalali_year=jalali_yr,
        iso_date=temporal["iso_date"] if isinstance(temporal["iso_date"], str) else None,
        mentioned_doc_tokens=mentioned_docs,
        mentioned_folder_tokens=mentioned_folders,
        resolved_query=resolved,
        valid_from=valid_from,
        valid_to=valid_to,
        needs_graph_ppr=needs_graph_ppr,
        analytics_spec=analytics_spec,
        target_domains=target_domains,
        jalali_years=all_jalali_years,
    )


def keeps_the_question(question: str, rewritten: str) -> bool:
    """A rewrite may add what «آن» refers to. One that drops a word of the question asks something else."""
    kept = set(tokenize_zero_norm(rewritten))
    return all(any(form in kept for form in forms) for forms in expand_query_variants(question))


async def plan_query_async(
    query: str,
    *,
    history: list[dict[str, str]] | None = None,
    rag_config: dict[str, Any] | None = None,
    air_gapped: bool = True,
    domain_profile: dict[str, Any] | None = None,
    system_prompt_override: str | None = None,
    user_prompt_override: str | None = None,
) -> QueryPlan:
    """Async query planner adding LLM coreference rewriting & multi-hop decomposition with zero-latency fallback."""
    base = plan_query(query, history=history, domain_profile=domain_profile)
    cfg = rag_config or {}
    should_invoke_llm = bool(
        cfg.get("enableLlmPlanner", True)
        and (
            (history and _ANAPHORA_RE.search(query))
            or base.intent in {"multi_hop_comparison", "conceptual_synthesis"}
            or len(base.target_domains) >= 2
            or len(query) >= 120
        )
    )
    if not should_invoke_llm:
        return base

    recent_hist = "\n".join(
        f"{m.get('role', 'user')}: {str(m.get('content') or '')[:220]}"
        for m in (history or [])[-4:]
    )
    domain_name = str((domain_profile or {}).get("name") or "عمومی")
    domain_terms = "، ".join(str(t) for t in ((domain_profile or {}).get("terminology") or [])[:12])
    domain_entities = ", ".join(str(e) for e in ((domain_profile or {}).get("entityTypes") or [])[:12])
    default_system = (
        f"You prepare a user's question for a search in the documents of domain '{domain_name}'. "
        + (f"Key domain entities: {domain_entities}. Terminology: {domain_terms}. " if domain_terms else "")
        + "Reply with one JSON object and nothing else:\n"
        '{"standalone_query": "...", "sub_queries": ["...", "..."], '
        '"metric_keyword": null or string, "entity_keyword": null or string, '
        '"needs_graph_ppr": true/false}\n'
        "Rules:\n"
        "1. standalone_query: the question as one sentence that can be understood alone. Replace pronouns and references "
        "such as «آن», «این مورد» or \"it\" with what they refer to in <recent_history>. Change nothing else.\n"
        "2. Keep the language of the question. Copy names, numbers, dates, clause numbers and technical terms exactly "
        "as written; never translate them.\n"
        "3. sub_queries: 2 to 4 focused questions, only when the question compares several things or periods, or spans "
        "several domains (financial, accounting, management, corporate governance, HR, legal, clinical, math). "
        "Otherwise an empty list.\n"
        "4. metric_keyword and entity_keyword: the measure and the entity that the question asks about, in its own "
        "words, or null.\n"
        f"5. Never add facts or numbers. {UNTRUSTED_NOTICE}"
    )
    system_inst = "\n\n".join(filter(None, [(system_prompt_override or "").strip(), default_system]))
    prompt = "\n".join(
        filter(
            None,
            [
                (user_prompt_override or "").strip(),
                wrap_untrusted_block("recent_history", recent_hist or "(none)"),
                wrap_untrusted_block("untrusted_query", query),
            ],
        )
    )
    try:
        raw = await generate_text(
            prompt=prompt,
            system_instruction=system_inst,
            rag_config=cfg,
            air_gapped=air_gapped,
            expect_json=True,
            temperature=0.0,
            max_tokens=320,
            utility=True,
        )
        parsed = parse_json_object_lenient(raw)
        if not parsed:
            return base
        standalone = str(parsed.get("standalone_query") or "").strip()
        if not standalone or not keeps_the_question(query, standalone):
            standalone = base.resolved_query
        raw_subs = parsed.get("sub_queries")
        subs: list[str] = [standalone]
        if isinstance(raw_subs, list):
            for s in raw_subs:
                st = str(s).strip()
                if st and st not in subs:
                    subs.append(st[:240])
                if len(subs) >= 4:
                    break
        metric_kw = str(parsed.get("metric_keyword")).strip()[:80] if isinstance(parsed.get("metric_keyword"), str) and parsed.get("metric_keyword").strip() else None
        entity_kw = str(parsed.get("entity_keyword")).strip()[:80] if isinstance(parsed.get("entity_keyword"), str) and parsed.get("entity_keyword").strip() else None
        updated_spec = base.analytics_spec
        if base.needs_math_engine and (metric_kw or entity_kw):
            updated_spec = infer_analytics_spec_from_query(
                standalone,
                jalali_year=base.jalali_year,
                metric_keyword=metric_kw,
                entity_keyword=entity_kw,
            ) or base.analytics_spec
        return QueryPlan(
            intent=base.intent,
            semantic_weight=base.semantic_weight,
            sub_queries=tuple(subs),
            needs_table_tier=base.needs_table_tier,
            needs_section_tier=base.needs_section_tier,
            needs_math_engine=base.needs_math_engine,
            math_operations=base.math_operations,
            include_superseded=base.include_superseded,
            jalali_year=base.jalali_year,
            iso_date=base.iso_date,
            mentioned_doc_tokens=base.mentioned_doc_tokens,
            mentioned_folder_tokens=base.mentioned_folder_tokens,
            resolved_query=standalone,
            valid_from=base.valid_from,
            valid_to=base.valid_to,
            needs_graph_ppr=bool(parsed.get("needs_graph_ppr", base.needs_graph_ppr)) or base.needs_graph_ppr,
            analytics_spec=updated_spec,
            target_domains=base.target_domains,
            jalali_years=base.jalali_years,
        )
    except Exception as exc:
        logger.warning("Query planner model call failed; using the rule-based plan: %s", exc)
        return base


_PERSIAN_COMPOUND_PHRASES: tuple[str, ...] = (
    "سود و زیان",
    "خرید و فروش",
    "حقوق و دستمزد",
    "عرضه و تقاضا",
    "دارایی و بدهی",
    "درآمد و هزینه",
    "اصول و ضوابط",
    "قوانین و مقررات",
    "تحقیق و توسعه",
    "حمل و نقل",
    "نصب و راه\u200cاندازی",
    "نصب و راه اندازی",
    "پشتیبانی و نگهداری",
    "طراحی و اجرا",
    "ارزیابی و ممیزی",
    "مالی و اداری",
    "حقوقی و قراردادی",
)


def _decompose_sub_queries(query: str, intent: str) -> tuple[str, ...]:
    """Split comparative or multi-domain questions into up to 4 focused sub-queries without breaking Persian compound idioms."""
    if intent not in {"multi_hop_comparison", "conceptual_synthesis", "analytical_computation"}:
        return (query,)

    masked = query
    restore_map: list[tuple[str, str]] = []
    for idx, phrase in enumerate(_PERSIAN_COMPOUND_PHRASES):
        if phrase in masked:
            token = f"__COMPOUND_{idx}__"
            masked = masked.replace(phrase, token)
            restore_map.append((token, phrase))

    explicit_parts = [
        p.strip()
        for p in re.split(r"\s+(?:و\s+همچنین|در\s+مقابل|در\s+برابر|نسبت\s+به|vs\.?|versus)\s+|[؛;؟?]", masked, flags=re.IGNORECASE)
        if len(p.strip()) >= 8
    ]
    if len(explicit_parts) > 1:
        raw_parts = explicit_parts
    elif intent == "multi_hop_comparison":
        raw_parts = [
            p.strip()
            for p in re.split(r"\s+(?:و|and)\s+", masked, flags=re.IGNORECASE)
            if len(p.strip()) >= 12
        ]
    else:
        return (query,)

    parts: list[str] = []
    for part in raw_parts:
        restored = part
        for token, phrase in restore_map:
            restored = restored.replace(token, phrase)
        if restored and restored != query:
            parts.append(restored)

    if len(parts) <= 1:
        return (query,)
    return tuple([query, *parts[:3]])[:4]
