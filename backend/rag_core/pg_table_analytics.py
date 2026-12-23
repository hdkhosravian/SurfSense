"""PostgreSQL-native deterministic financial & tabular analytics engine (zero extra DB, 100% parameterized SQL + RLS)."""

from __future__ import annotations

import math
import re
from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
from typing import Any

from rag_core.fact_math import FactRecord, MathResult, _period_sort_key, base_unit, format_decimal_plain
from rag_core.zero_norm import to_ascii_digits

ALLOWED_OPERATIONS = frozenset(
    {"sum", "avg", "min", "max", "count", "median", "stddev", "group_by", "top_n", "ratio", "growth_pct", "row_lookup"}
)

# Static allowlist mapping logical group-by keys to verified PostgreSQL column identifiers (never user strings).
_GROUP_BY_COLUMN_MAP: dict[str, str] = {
    "entity": "f.entity",
    "period": "f.period",
    "metric": "f.metric",
    "currency": "f.currency",
    "unit": "f.unit",
}

_GROUP_BY_CUES: tuple[tuple[re.Pattern[str], str], ...] = (
    (
        re.compile(
            r"به\s+تفکیک\s+(?:شعبه|شرکت|مشتری|بخش|کالا|محصول|واحد|طرف|حساب|سرفصل|دپارتمان|پروژه|کمیته|بیمار|پزشک|دارو|آزمایش|رده\s+شغلی|کارمند)"
            r"|by\s+(?:entity|branch|account|department|item|company|project|committee|patient|physician|drug|test|employee)",
            re.IGNORECASE,
        ),
        "entity",
    ),
    (re.compile(r"به\s+تفکیک\s+(?:سال|ماه|فصل|دوره|ویزیت|تاریخ)|by\s+(?:year|month|quarter|period|visit|date)", re.IGNORECASE), "period"),
    (re.compile(r"به\s+تفکیک\s+(?:شاخص|ردیف|شرح|سرفصل|پارامتر)|by\s+metric", re.IGNORECASE), "metric"),
    (re.compile(r"به\s+تفکیک\s+ارز|by\s+currency", re.IGNORECASE), "currency"),
)
_TOP_N_RE = re.compile(r"(?:بیشترین|بالاترین|کمترین|پایین‌ترین|برترین|top|bottom)\s*([0-9۰-۹]+)?", re.IGNORECASE)
_TOP_N_BEFORE_RE = re.compile(
    r"([0-9۰-۹]+)\s*(?:مورد|ردیف|شعبه|قلم|سرفصل|شرکت|بخش|محصول|مشتری|واحد|پروژه|کارمند|بیمار|آزمایش)?\s*(?:با\s+|دارای\s+)?(?:بیشترین|بالاترین|کمترین|پایین‌ترین|برترین|بزرگ‌ترین)",
    re.IGNORECASE,
)
_RATIO_RE = re.compile(r"(?:نسبت|حاشیه|margin|ratio)\s+([^\n؟?]{2,40}?)\s+(?:به|بر|to|over|/)\s+([^\n؟?]{2,40})", re.IGNORECASE)
_TRAILING_CLAUSE_RE = re.compile(
    r"(?:\s+(?:در|برای|طی|از|تا|به\s+تفکیک|بالای|بیشتر\s+از|کمتر\s+از|زیر|in|for|by|above|below|over|under)\b.*$|"
    r"\s+(?:سال|دوره|فصل|ماه|year)\s+[0-9۰-۹]+.*$)",
    re.IGNORECASE,
)
_KNOWN_METRICS: tuple[str, ...] = (
    # Financial & Accounting
    "سود خالص",
    "سود عملیاتی",
    "سود ناخالص",
    "بهای تمام‌شده",
    "بهای تمام شده",
    "جریان نقدی",
    "جریان نقد",
    "حاشیه سود",
    "انحراف بودجه",
    "ذخیره مالیاتی",
    "درآمد عملیاتی",
    "هزینه عملیاتی",
    "هزینه فروش",
    "هزینه اداری",
    "درآمد",
    "فروش",
    "سود",
    "زیان",
    "هزینه",
    "دارایی",
    "بدهی",
    "سرمایه",
    "مالیات",
    "نقدینگی",
    "بودجه",
    "تورم",
    # HR & Corporate Governance
    "حقوق و دستمزد",
    "تعداد پرسنل",
    "نرخ ریزش",
    "اضافه‌کار",
    "مرخصی",
    "پاداش",
    "حقوق",
    "نصاب",
    "سهام",
    "عدم انطباق",
    # Management & Strategy
    "درصد تحقق",
    "بهره‌وری",
    "رضایت مشتری",
    "زمان تحویل",
    "kpi",
    "okr",
    "sla",
    "nps",
    "roi",
    # Clinical & Patient Management
    "فشار خون",
    "قند خون",
    "کلسترول",
    "تری‌گلیسیرید",
    "کراتینین",
    "هموگلوبین",
    "ضربان قلب",
    "اکسیژن خون",
    "دوز دارو",
    "دوز",
    "وزن",
    "hba1c",
    "fbs",
    "glucose",
    "ldl",
    "hdl",
    "gfr",
    "tsh",
    "bmi",
    "spo2",
    # English Financial/HR/Management
    "net profit",
    "operating profit",
    "gross profit",
    "cash flow",
    "revenue",
    "sales",
    "profit",
    "cost",
    "expense",
    "asset",
    "liability",
    "tax",
    "payroll",
    "headcount",
    "attrition",
    "budget",
)
_ENTITY_EXTRACT_RE = re.compile(
    r"(?:شعبه|شرکت|واحد|بخش|دپارتمان|پروژه|کمیته|مشتری|حساب|بیمار|پزشک|کارمند|branch|company|department|project|committee|patient|employee)\s+([\u0600-\u06FFa-zA-Z0-9\u200c\-]{2,32})",
    re.IGNORECASE,
)
_MIN_THRESHOLD_RE = re.compile(
    r"(?:بالای|بیشتر\s+از|بیش\s+از|بزرگ[‌\s]?تر\s+از|حداقل|>=|>|above|over|greater\s+than)\s*([0-9۰-۹][0-9۰-۹,٬٫.]*)\s*(میلیارد|میلیون|هزار|billion|million|thousand)?",
    re.IGNORECASE,
)
_MAX_THRESHOLD_RE = re.compile(
    r"(?:زیر|کمتر\s+از|کوچک[‌\s]?تر\s+از|حداکثر|<=|<|below|under|less\s+than)\s*([0-9۰-۹][0-9۰-۹,٬٫.]*)\s*(میلیارد|میلیون|هزار|billion|million|thousand)?",
    re.IGNORECASE,
)
_THRESHOLD_SCALE = {
    "هزار": Decimal("1000"),
    "thousand": Decimal("1000"),
    "میلیون": Decimal("1000000"),
    "million": Decimal("1000000"),
    "میلیارد": Decimal("1000000000"),
    "billion": Decimal("1000000000"),
}


def _escape_ilike(val: str) -> str:
    return val.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def _clean_metric_phrase(raw: str) -> str:
    cleaned = _TRAILING_CLAUSE_RE.sub("", (raw or "").strip(" ؟?.,،"))
    cleaned = re.sub(r"\s+(?:چقدر\s+است|چند\s+است|را\s+محاسبه\s+کن|محاسبه\s+کن|بگو|بده).*$", "", cleaned).strip(" ؟?.,،")
    return cleaned[:80]


_ENTITY_STOPWORDS = frozenset(
    {
        "های",
        "ها",
        "هایی",
        "کل",
        "اصلی",
        "با",
        "دارای",
        "که",
        "در",
        "از",
        "به",
        "برای",
        "بر",
        "تا",
        "را",
        "است",
        "نیست",
        "بیشترین",
        "کمترین",
        "برتر",
        "بالاترین",
        "پایین‌ترین",
        "مربوط",
        "مختلف",
        "with",
        "that",
        "which",
        "in",
        "for",
        "of",
        "by",
        "having",
        "where",
        "and",
        "or",
        "the",
    }
)


def _extract_metric_entity_thresholds(
    query: str,
    metric_keyword: str | None,
    entity_keyword: str | None,
    extra_metrics: tuple[str, ...] = (),
) -> tuple[str | None, str | None, Decimal | None, Decimal | None]:
    low = query.lower()
    eff_metric = metric_keyword
    if not eff_metric:
        for known in (*extra_metrics, *_KNOWN_METRICS):
            k_clean = known.strip().lower()
            if k_clean and k_clean in low:
                eff_metric = known
                break
    eff_entity = entity_keyword
    if not eff_entity:
        em = _ENTITY_EXTRACT_RE.search(query)
        if em:
            cand = em.group(1).strip(" ؟?.,،")
            if (
                cand
                and cand.lower() not in _ENTITY_STOPWORDS
                and not cand.startswith(("های", "ها", "یی"))
            ):
                eff_entity = cand[:80]

    min_val: Decimal | None = None
    max_val: Decimal | None = None
    m_min = _MIN_THRESHOLD_RE.search(query)
    if m_min:
        num_s = to_ascii_digits(m_min.group(1)).replace(",", "").replace("٬", "").replace("٫", ".")
        try:
            mult = _THRESHOLD_SCALE.get((m_min.group(2) or "").lower(), Decimal("1"))
            min_val = Decimal(num_s) * mult
        except Exception:
            min_val = None
    m_max = _MAX_THRESHOLD_RE.search(query)
    if m_max:
        num_s = to_ascii_digits(m_max.group(1)).replace(",", "").replace("٬", "").replace("٫", ".")
        try:
            mult = _THRESHOLD_SCALE.get((m_max.group(2) or "").lower(), Decimal("1"))
            max_val = Decimal(num_s) * mult
        except Exception:
            max_val = None

    return eff_metric, eff_entity, min_val, max_val


@dataclass(frozen=True, slots=True)
class AnalyticsQuerySpec:
    operation: str  # allowlisted in ALLOWED_OPERATIONS
    metric_keyword: str | None = None
    secondary_metric_keyword: str | None = None
    entity_keyword: str | None = None
    period_filter: str | None = None
    group_by: str | None = None  # allowlisted in _GROUP_BY_COLUMN_MAP
    aggregate: str = "sum"  # sum | avg | min | max | count
    order_desc: bool = True
    limit: int = 25
    exclude_summary_rows: bool = True
    min_value: Decimal | None = None
    max_value: Decimal | None = None
    secondary_operations: tuple[str, ...] = ()


@dataclass(frozen=True, slots=True)
class AnalyticsRow:
    group_label: str
    metric: str
    value: Decimal
    unit: str
    currency: str
    row_count: int


@dataclass(frozen=True, slots=True)
class AnalyticsExecutionResult:
    spec: AnalyticsQuerySpec
    rows: tuple[AnalyticsRow, ...]
    math_results: tuple[MathResult, ...]
    total_matched_rows: int
    engine: str  # "postgres_sql" | "in_memory_decimal"
    warnings: tuple[str, ...] = ()
    audit_summary: str = ""


def _mentions(text: str, *words: str) -> bool:
    """Match whole words, so "مشکل" does not count as "کل" and "account" does not count as "count"."""
    return re.search(rf"(?<![\w\u200c])(?:{'|'.join(map(re.escape, words))})(?![\w\u200c])", text) is not None


def infer_analytics_spec_from_query(
    query: str,
    *,
    jalali_year: int | None = None,
    metric_keyword: str | None = None,
    entity_keyword: str | None = None,
    extra_metrics: tuple[str, ...] = (),
) -> AnalyticsQuerySpec | None:
    """Detect structured financial/HR/management/clinical tabular analytical intent."""
    q = (query or "").strip()
    if not q:
        return None
    low = q.lower()
    period_str = str(jalali_year) if jalali_year is not None else None
    eff_metric, eff_entity, min_val, max_val = _extract_metric_entity_thresholds(
        q, metric_keyword, entity_keyword, extra_metrics=extra_metrics
    )

    # 1. Ratio / Margin queries (e.g., "نسبت سود خالص به درآمد سال ۱۴۰۳")
    ratio_m = _RATIO_RE.search(q)
    if ratio_m:
        num_kw = _clean_metric_phrase(ratio_m.group(1))
        den_kw = _clean_metric_phrase(ratio_m.group(2))
        if num_kw and den_kw:
            return AnalyticsQuerySpec(
                operation="ratio",
                metric_keyword=metric_keyword or num_kw,
                secondary_metric_keyword=den_kw,
                entity_keyword=eff_entity,
                period_filter=period_str,
                min_value=min_val,
                max_value=max_val,
            )

    # 2. Group-By breakdown queries
    group_by: str | None = None
    for pat, col in _GROUP_BY_CUES:
        if pat.search(q):
            group_by = col
            break

    # 3. Top-N / Bottom-N ranking queries
    top_n_match = _TOP_N_BEFORE_RE.search(q) or _TOP_N_RE.search(q)
    if top_n_match and _mentions(low, "بیشترین", "بالاترین", "کمترین", "پایین‌ترین", "برترین", "بزرگ‌ترین", "top", "bottom"):
        raw_n = top_n_match.group(1) if top_n_match.lastindex else None
        limit = int(to_ascii_digits(raw_n)) if raw_n else 10
        limit = max(1, min(limit, 100))
        order_desc = not _mentions(low, "کمترین", "پایین‌ترین", "bottom")
        return AnalyticsQuerySpec(
            operation="top_n",
            metric_keyword=eff_metric,
            entity_keyword=eff_entity,
            period_filter=period_str,
            group_by=group_by or "entity",
            aggregate="sum",
            order_desc=order_desc,
            limit=limit,
            min_value=min_val,
            max_value=max_val,
        )

    # 4. Compound / Single Statistical / Growth / Aggregation queries
    requested_stats: list[str] = []
    if _mentions(low, "میانه", "median"):
        requested_stats.append("median")
    if _mentions(low, "انحراف معیار", "واریانس", "stddev", "standard deviation"):
        requested_stats.append("stddev")
    if _mentions(low, "میانگین", "متوسط", "average", "avg", "mean"):
        requested_stats.append("avg")
    if _mentions(low, "حداکثر", "بیشینه", "max") and max_val is None:
        requested_stats.append("max")
    if _mentions(low, "حداقل", "کمینه", "min") and min_val is None:
        requested_stats.append("min")

    if "median" in requested_stats or "stddev" in requested_stats:
        primary = requested_stats[0]
        secondaries = tuple(op for op in requested_stats[1:] if op != primary)
        return AnalyticsQuerySpec(
            operation=primary,
            metric_keyword=eff_metric,
            entity_keyword=eff_entity,
            period_filter=period_str,
            group_by=group_by,
            min_value=min_val,
            max_value=max_val,
            secondary_operations=secondaries,
        )

    if _mentions(low, "رشد", "درصد تغییر", "تغییر نسبت به", "growth", "yoy", "qoq"):
        return AnalyticsQuerySpec(
            operation="growth_pct",
            metric_keyword=eff_metric,
            entity_keyword=eff_entity,
            period_filter=None,  # Growth compares across periods
            group_by=group_by or "period",
            min_value=min_val,
            max_value=max_val,
        )

    agg = "sum"
    if _mentions(low, "میانگین", "متوسط", "average", "avg", "mean"):
        agg = "avg"
    elif _mentions(low, "حداکثر", "بیشینه", "max") and max_val is None:
        agg = "max"
    elif _mentions(low, "حداقل", "کمینه", "min") and min_val is None:
        agg = "min"
    elif _mentions(low, "تعداد", "چند مورد", "چند ردیف", "count"):
        agg = "count"

    if group_by is not None:
        return AnalyticsQuerySpec(
            operation="group_by",
            metric_keyword=eff_metric,
            entity_keyword=eff_entity,
            period_filter=period_str,
            group_by=group_by,
            aggregate=agg,
            limit=50,
            min_value=min_val,
            max_value=max_val,
        )

    has_explicit_agg = _mentions(low, "جمع", "مجموع", "کل", "میانگین", "متوسط", "تعداد", "چند مورد", "چند ردیف", "sum", "total", "avg", "average", "count")
    if (min_val is not None or max_val is not None) and (
        any(
            k in low
            for k in (
                "ردیف‌های",
                "ردیف‌هایی",
                "لیست",
                "فهرست",
                "اقلام",
                "موارد",
                "فیلتر",
                "کدامند",
                "کدام",
                "شعبه‌هایی",
                "شرکت‌هایی",
                "واحدهایی",
                "بخش‌هایی",
                "مشتریانی",
                "which",
                "list",
            )
        )
        and not has_explicit_agg
    ):
        return AnalyticsQuerySpec(
            operation="row_lookup",
            metric_keyword=eff_metric,
            entity_keyword=eff_entity,
            period_filter=period_str,
            limit=50,
            min_value=min_val,
            max_value=max_val,
        )

    if _mentions(low, "جمع", "مجموع", "کل", "میانگین", "حداقل", "حداکثر", "تعداد", "sum", "total", "avg", "count") or min_val is not None or max_val is not None:
        secondaries = tuple(op for op in requested_stats if op != agg)
        return AnalyticsQuerySpec(
            operation=agg,
            metric_keyword=eff_metric,
            entity_keyword=eff_entity,
            period_filter=period_str,
            aggregate=agg,
            min_value=min_val,
            max_value=max_val,
            secondary_operations=secondaries,
        )

    return None


def build_safe_pg_analytics_query(
    spec: AnalyticsQuerySpec,
    document_ids: list[str],
) -> tuple[str, dict[str, Any]]:
    """Compile a validated AnalyticsQuerySpec into 100% parameterized PostgreSQL SQL (zero raw SQL interpolation)."""
    if spec.operation not in ALLOWED_OPERATIONS:
        raise ValueError(f"Unsupported analytics operation: {spec.operation}")

    norm_val_expr = "COALESCE(f.normalized_value, f.numeric_value * COALESCE(f.scale_factor, 1))"
    # Values are summed at full size, so "میلیون ریال" and "ریال" are one group and the size word must go.
    base_unit_expr = (
        "CASE WHEN COALESCE(f.currency, '') <> '' THEN '' "
        "ELSE TRIM(regexp_replace(COALESCE(f.unit, ''), '(میلیارد|میلیون|هزار)', '')) END"
    )
    agg_sql_map = {
        "sum": f"SUM({norm_val_expr})",
        "avg": f"AVG({norm_val_expr})",
        "min": f"MIN({norm_val_expr})",
        "max": f"MAX({norm_val_expr})",
        "count": "COUNT(*)::numeric",
        "median": f"PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY {norm_val_expr})::numeric",
        "stddev": f"COALESCE(STDDEV_SAMP({norm_val_expr}), 0)::numeric",
    }

    safe_limit = max(1, min(int(spec.limit), 200))
    where_clauses = [
        "f.document_id = ANY(:doc_ids)",
        "d.is_deleted = false",
    ]
    params: dict[str, Any] = {
        "doc_ids": list(document_ids),
        "lim": safe_limit,
    }
    if spec.exclude_summary_rows:
        where_clauses.append("COALESCE((f.metadata_json->>'is_summary_row')::boolean, false) = false")
    if spec.metric_keyword:
        where_clauses.append("f.metric ILIKE :metric_kw ESCAPE '\\'")
        params["metric_kw"] = f"%{_escape_ilike(spec.metric_keyword)}%"
    if spec.entity_keyword:
        where_clauses.append("f.entity ILIKE :entity_kw ESCAPE '\\'")
        params["entity_kw"] = f"%{_escape_ilike(spec.entity_keyword)}%"
    if spec.period_filter:
        where_clauses.append("f.period ILIKE :period_kw ESCAPE '\\'")
        params["period_kw"] = f"%{_escape_ilike(to_ascii_digits(spec.period_filter))}%"
    if spec.min_value is not None:
        where_clauses.append(f"{norm_val_expr} >= :min_val")
        params["min_val"] = spec.min_value
    if spec.max_value is not None:
        where_clauses.append(f"{norm_val_expr} <= :max_val")
        params["max_val"] = spec.max_value

    where_sql = " AND ".join(where_clauses)
    order_dir = "DESC" if spec.order_desc else "ASC"

    if spec.operation == "row_lookup":
        sql = f"""
            SELECT
                f.entity AS grp_label,
                f.metric AS metric_name,
                {norm_val_expr} AS agg_value,
                {base_unit_expr} AS unit_name,
                f.currency AS currency_code,
                f.period AS period_label,
                1::integer AS row_cnt
            FROM extracted_facts f
            JOIN documents d ON d.id = f.document_id
            WHERE {where_sql}
            ORDER BY {norm_val_expr} {order_dir} NULLS LAST, f.id ASC
            LIMIT :lim
        """
        return sql.strip(), params

    if spec.operation == "growth_pct":
        # Rows here are periods to compare, not results to show; a short list would lose some of them.
        params["lim"] = 5000
        entity_sel = "f.entity AS grp_label," if spec.group_by == "entity" else "'' AS grp_label,"
        entity_grp = "f.entity, " if spec.group_by == "entity" else ""
        sql = f"""
            SELECT
                {entity_sel}
                f.period AS period_label,
                f.metric AS metric_name,
                SUM({norm_val_expr}) AS agg_value,
                {base_unit_expr} AS unit_name,
                f.currency AS currency_code,
                COUNT(*)::integer AS row_cnt
            FROM extracted_facts f
            JOIN documents d ON d.id = f.document_id
            WHERE {where_sql}
            GROUP BY {entity_grp}f.period, f.metric, {base_unit_expr}, f.currency
            ORDER BY f.period DESC
            LIMIT :lim
        """
        return sql.strip(), params

    agg_key = spec.operation if spec.operation in agg_sql_map else spec.aggregate
    agg_expr = agg_sql_map.get(agg_key, agg_sql_map["sum"])
    group_col = _GROUP_BY_COLUMN_MAP.get(spec.group_by or "", "f.metric")

    sql = f"""
        SELECT
            {group_col} AS grp_label,
            f.metric AS metric_name,
            {agg_expr} AS agg_value,
            {base_unit_expr} AS unit_name,
            f.currency AS currency_code,
            COUNT(*)::integer AS row_cnt
        FROM extracted_facts f
        JOIN documents d ON d.id = f.document_id
        WHERE {where_sql}
        GROUP BY {group_col}, f.metric, {base_unit_expr}, f.currency
        ORDER BY agg_value {order_dir} NULLS LAST
        LIMIT :lim
    """
    return sql.strip(), params


async def _execute_single_pg_spec(
    session: Any,
    spec: AnalyticsQuerySpec,
    document_ids: list[str],
) -> tuple[list[AnalyticsRow], list[MathResult], int, list[str]]:
    from sqlalchemy import text

    warnings: list[str] = []
    if spec.operation == "ratio" and spec.secondary_metric_keyword:
        num_spec = AnalyticsQuerySpec(
            operation="sum",
            metric_keyword=spec.metric_keyword,
            entity_keyword=spec.entity_keyword,
            period_filter=spec.period_filter,
            group_by="currency",
            exclude_summary_rows=spec.exclude_summary_rows,
            min_value=spec.min_value,
            max_value=spec.max_value,
        )
        den_spec = AnalyticsQuerySpec(
            operation="sum",
            metric_keyword=spec.secondary_metric_keyword,
            entity_keyword=spec.entity_keyword,
            period_filter=spec.period_filter,
            group_by="currency",
            exclude_summary_rows=spec.exclude_summary_rows,
            min_value=spec.min_value,
            max_value=spec.max_value,
        )
        num_sql, num_params = build_safe_pg_analytics_query(num_spec, document_ids)
        den_sql, den_params = build_safe_pg_analytics_query(den_spec, document_ids)
        num_rows = (await session.execute(text(num_sql), num_params)).mappings().all()
        den_rows = (await session.execute(text(den_sql), den_params)).mappings().all()

        num_by_cur: dict[str, tuple[Decimal, int]] = {}
        for r in num_rows:
            if r["agg_value"] is None:
                continue
            cur = str(r["currency_code"] or "")
            prev_v, prev_c = num_by_cur.get(cur, (Decimal("0"), 0))
            num_by_cur[cur] = (prev_v + Decimal(str(r["agg_value"])), prev_c + int(r["row_cnt"] or 0))
        den_by_cur: dict[str, tuple[Decimal, int]] = {}
        for r in den_rows:
            if r["agg_value"] is None:
                continue
            cur = str(r["currency_code"] or "")
            prev_v, prev_c = den_by_cur.get(cur, (Decimal("0"), 0))
            den_by_cur[cur] = (prev_v + Decimal(str(r["agg_value"])), prev_c + int(r["row_cnt"] or 0))

        shared_currencies = sorted(set(num_by_cur.keys()) & set(den_by_cur.keys()))
        if len(set(num_by_cur.keys()) | set(den_by_cur.keys())) > 1:
            warnings.append("نسبت برای هر ارز به صورت جداگانه محاسبه شد تا ارزهای متفاوت با هم جمع نشوند.")

        a_rows: list[AnalyticsRow] = []
        m_res: list[MathResult] = []
        total_cnt = 0
        for cur in shared_currencies:
            num_total, n_cnt = num_by_cur[cur]
            den_total, d_cnt = den_by_cur[cur]
            cnt = n_cnt + d_cnt
            total_cnt += cnt
            if den_total != Decimal("0"):
                ratio_pct = ((num_total / den_total) * Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
                cur_suffix = f" ({cur})" if cur else ""
                label = f"{spec.metric_keyword or 'صورت'} / {spec.secondary_metric_keyword}{cur_suffix}"
                a_rows.append(AnalyticsRow(label, label, ratio_pct, "%", cur, cnt))
                m_res.append(
                    MathResult(
                        operation="ratio",
                        metric=label,
                        result=ratio_pct,
                        unit="%",
                        currency=cur,
                        formula=f"({format_decimal_plain(num_total)} / {format_decimal_plain(den_total)}) * 100",
                        operand_count=cnt,
                    )
                )
        return a_rows, m_res, total_cnt, warnings

    if spec.operation == "growth_pct":
        sql, params = build_safe_pg_analytics_query(spec, document_ids)
        raw_rows = (await session.execute(text(sql), params)).mappings().all()
        by_series: dict[tuple[str, str, str], dict[str, tuple[Decimal, int]]] = {}
        total_cnt = 0
        for r in raw_rows:
            if r["agg_value"] is None:
                continue
            grp = str(r["grp_label"] or "")
            metric = str(r["metric_name"] or "")
            cur = str(r["currency_code"] or "")
            per = str(r["period_label"] or "")
            cnt = int(r["row_cnt"] or 0)
            total_cnt += cnt
            ser = by_series.setdefault((grp, metric, cur), {})
            prev_v, prev_c = ser.get(per, (Decimal("0"), 0))
            ser[per] = (prev_v + Decimal(str(r["agg_value"])), prev_c + cnt)

        a_rows = []
        m_res = []
        for (grp, metric, cur), per_map in by_series.items():
            ordered_periods = sorted(per_map.keys(), key=_period_sort_key)
            if len(ordered_periods) >= 2:
                first_p, last_p = ordered_periods[0], ordered_periods[-1]
                v0, c0 = per_map[first_p]
                v1, c1 = per_map[last_p]
                if v0 != Decimal("0"):
                    g = (((v1 - v0) / abs(v0)) * Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
                    grp_lbl = f"{grp}: {first_p} -> {last_p}" if grp else f"{first_p} -> {last_p}"
                    a_rows.append(AnalyticsRow(grp_lbl, metric, g, "%", cur, c0 + c1))
                    m_res.append(
                        MathResult(
                            operation="growth_pct",
                            metric=f"{metric} ({grp_lbl})",
                            result=g,
                            unit="%",
                            currency=cur,
                            formula=f"(({format_decimal_plain(v1)} - {format_decimal_plain(v0)}) / |{format_decimal_plain(v0)}|) * 100",
                            operand_count=c0 + c1,
                        )
                    )
        return a_rows, m_res, total_cnt, warnings

    sql, params = build_safe_pg_analytics_query(spec, document_ids)
    raw_rows = (await session.execute(text(sql), params)).mappings().all()

    analytics_rows: list[AnalyticsRow] = []
    math_results: list[MathResult] = []
    total_cnt = 0
    for r in raw_rows:
        if r["agg_value"] is None:
            continue
        val = Decimal(str(r["agg_value"])).quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)
        cnt = int(r["row_cnt"] or 0)
        total_cnt += cnt
        grp = str(r["grp_label"] or "")
        metric = str(r["metric_name"] or "")
        cur = str(r["currency_code"] or "")
        unit = base_unit(str(r["unit_name"] or ""), cur)
        analytics_rows.append(AnalyticsRow(grp, metric, val, unit, cur, cnt))
        label = f"{metric} [{grp}]" if grp and grp != metric else metric
        math_results.append(
            MathResult(
                operation=spec.operation,
                metric=label,
                result=val,
                unit=unit,
                currency=cur,
                formula=f"PG_SQL:{spec.operation}({cnt} rows)",
                operand_count=cnt,
            )
        )
    return analytics_rows, math_results, total_cnt, warnings


async def execute_pg_table_analytics(
    session: Any,
    *,
    spec: AnalyticsQuerySpec,
    document_ids: list[str],
) -> AnalyticsExecutionResult:
    """Execute read-only parameterized PostgreSQL analytics under active RLS with strict statement timeout."""
    if not document_ids:
        return AnalyticsExecutionResult(spec=spec, rows=(), math_results=(), total_matched_rows=0, engine="postgres_sql")

    from sqlalchemy import text

    # Enforce strict read-only timeout inside the current RLS transaction (never elevates privileges).
    await session.execute(text("SET LOCAL statement_timeout = '5000ms'"))

    all_rows, all_math, total_cnt, warnings = await _execute_single_pg_spec(session, spec, document_ids)
    for sec_op in spec.secondary_operations:
        if sec_op not in ALLOWED_OPERATIONS:
            continue
        sec_spec = AnalyticsQuerySpec(
            operation=sec_op,
            metric_keyword=spec.metric_keyword,
            entity_keyword=spec.entity_keyword,
            period_filter=spec.period_filter,
            group_by=spec.group_by,
            order_desc=spec.order_desc,
            limit=spec.limit,
            exclude_summary_rows=spec.exclude_summary_rows,
            min_value=spec.min_value,
            max_value=spec.max_value,
        )
        s_rows, s_math, _, s_warn = await _execute_single_pg_spec(session, sec_spec, document_ids)
        all_rows.extend(s_rows)
        all_math.extend(s_math)
        warnings.extend(s_warn)

    return AnalyticsExecutionResult(
        spec=spec,
        rows=tuple(all_rows),
        math_results=tuple(all_math),
        total_matched_rows=total_cnt,
        engine="postgres_sql",
        warnings=tuple(warnings),
        audit_summary=f"PostgreSQL {spec.operation} over {total_cnt} rows across {len(all_rows)} groups",
    )


def _execute_single_inmemory_spec(
    facts: list[FactRecord],
    spec: AnalyticsQuerySpec,
) -> tuple[list[AnalyticsRow], list[MathResult], int, list[str]]:
    warnings: list[str] = []

    def _matches(f: FactRecord, metric_kw: str | None) -> bool:
        if spec.exclude_summary_rows and f.is_summary_row:
            return False
        if metric_kw and metric_kw.lower() not in f.metric.lower():
            return False
        if spec.entity_keyword and spec.entity_keyword.lower() not in f.entity.lower():
            return False
        if spec.period_filter and to_ascii_digits(spec.period_filter) not in to_ascii_digits(f.period):
            return False
        if spec.min_value is not None and f.normalized_value < spec.min_value:
            return False
        if spec.max_value is not None and f.normalized_value > spec.max_value:
            return False
        return True

    if spec.operation == "ratio" and spec.secondary_metric_keyword:
        num_facts = [f for f in facts if _matches(f, spec.metric_keyword)]
        den_facts = [f for f in facts if _matches(f, spec.secondary_metric_keyword)]
        num_by_cur: dict[str, tuple[Decimal, int]] = {}
        for f in num_facts:
            cur = f.currency.strip()
            pv, pc = num_by_cur.get(cur, (Decimal("0"), 0))
            num_by_cur[cur] = (pv + f.normalized_value, pc + 1)
        den_by_cur: dict[str, tuple[Decimal, int]] = {}
        for f in den_facts:
            cur = f.currency.strip()
            pv, pc = den_by_cur.get(cur, (Decimal("0"), 0))
            den_by_cur[cur] = (pv + f.normalized_value, pc + 1)
        shared_currencies = sorted(set(num_by_cur.keys()) & set(den_by_cur.keys()))
        if len(set(num_by_cur.keys()) | set(den_by_cur.keys())) > 1:
            warnings.append("نسبت برای هر ارز به صورت جداگانه محاسبه شد تا ارزهای متفاوت با هم جمع نشوند.")
        a_rows: list[AnalyticsRow] = []
        m_res: list[MathResult] = []
        total_cnt = 0
        for cur in shared_currencies:
            num_total, nc = num_by_cur[cur]
            den_total, dc = den_by_cur[cur]
            cnt = nc + dc
            total_cnt += cnt
            if den_total != Decimal("0"):
                ratio_pct = ((num_total / den_total) * Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
                cur_suffix = f" ({cur})" if cur else ""
                label = f"{spec.metric_keyword or 'صورت'} / {spec.secondary_metric_keyword}{cur_suffix}"
                a_rows.append(AnalyticsRow(label, label, ratio_pct, "%", cur, cnt))
                m_res.append(
                    MathResult(
                        operation="ratio",
                        metric=label,
                        result=ratio_pct,
                        unit="%",
                        currency=cur,
                        formula=f"({format_decimal_plain(num_total)} / {format_decimal_plain(den_total)}) * 100",
                        operand_count=cnt,
                    )
                )
        return a_rows, m_res, total_cnt, warnings

    matched = [f for f in facts if _matches(f, spec.metric_keyword)]
    if not matched:
        return [], [], 0, warnings

    if spec.operation == "row_lookup":
        ordered = sorted(matched, key=lambda f: f.normalized_value, reverse=spec.order_desc)[: max(1, min(spec.limit, 200))]
        a_rows = [
            AnalyticsRow(f.entity or f.period, f.metric, f.normalized_value.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP), base_unit(f.unit, f.currency), f.currency, 1)
            for f in ordered
        ]
        m_res = [
            MathResult(
                operation="row_lookup",
                metric=f"{r.metric} [{r.group_label}]" if r.group_label else r.metric,
                result=r.value,
                unit=r.unit,
                currency=r.currency,
                formula="row_lookup(1 row)",
                operand_count=1,
            )
            for r in a_rows
        ]
        return a_rows, m_res, len(matched), warnings

    if spec.operation == "growth_pct":
        by_series: dict[tuple[str, str, str], list[FactRecord]] = {}
        for f in matched:
            grp_k = f.entity if spec.group_by == "entity" else ""
            by_series.setdefault((grp_k, f.metric, f.currency), []).append(f)
        a_rows = []
        m_res = []
        for (grp_k, metric, cur), items in by_series.items():
            per_totals: dict[str, Decimal] = {}
            for it in items:
                per_totals[it.period] = per_totals.get(it.period, Decimal("0")) + it.normalized_value
            ordered_periods = sorted(per_totals.keys(), key=_period_sort_key)
            if len(ordered_periods) >= 2:
                first_p, last_p = ordered_periods[0], ordered_periods[-1]
                v0, v1 = per_totals[first_p], per_totals[last_p]
                if v0 != Decimal("0"):
                    g = (((v1 - v0) / abs(v0)) * Decimal("100")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
                    grp_lbl = f"{grp_k}: {first_p} -> {last_p}" if grp_k else f"{first_p} -> {last_p}"
                    a_rows.append(AnalyticsRow(grp_lbl, metric, g, "%", cur, len(items)))
                    m_res.append(
                        MathResult(
                            "growth_pct",
                            f"{metric} ({grp_lbl})",
                            g,
                            "%",
                            cur,
                            f"(({format_decimal_plain(v1)} - {format_decimal_plain(v0)}) / |{format_decimal_plain(v0)}|) * 100",
                            len(items),
                        )
                    )
        return a_rows, m_res, len(matched), warnings

    def _group_val(f: FactRecord) -> str:
        if spec.group_by == "entity":
            return f.entity
        if spec.group_by == "period":
            return f.period
        if spec.group_by == "currency":
            return f.currency
        if spec.group_by == "unit":
            return f.unit
        return f.metric

    grouped: dict[tuple[str, str, str, str], list[FactRecord]] = {}
    for f in matched:
        key = (_group_val(f), f.metric, base_unit(f.unit, f.currency), f.currency)
        grouped.setdefault(key, []).append(f)

    agg_mode = spec.operation if spec.operation in {"sum", "avg", "min", "max", "count", "median", "stddev"} else spec.aggregate
    a_rows = []
    for (grp, metric, unit, cur), items in grouped.items():
        vals = [it.normalized_value for it in items]
        if agg_mode == "sum":
            out_val = sum(vals, Decimal("0"))
        elif agg_mode == "avg":
            out_val = sum(vals, Decimal("0")) / Decimal(len(vals))
        elif agg_mode == "min":
            out_val = min(vals)
        elif agg_mode == "max":
            out_val = max(vals)
        elif agg_mode == "count":
            out_val = Decimal(len(vals))
        elif agg_mode == "median":
            sv = sorted(vals)
            mid = len(sv) // 2
            out_val = sv[mid] if len(sv) % 2 == 1 else (sv[mid - 1] + sv[mid]) / Decimal("2")
        elif agg_mode == "stddev":
            if len(vals) < 2:
                out_val = Decimal("0")
            else:
                mean = sum(vals, Decimal("0")) / Decimal(len(vals))
                var = sum(((v - mean) ** 2 for v in vals), Decimal("0")) / Decimal(len(vals) - 1)
                out_val = Decimal(str(math.sqrt(float(var))))
        else:
            out_val = sum(vals, Decimal("0"))
        out_val = out_val.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)
        a_rows.append(AnalyticsRow(grp, metric, out_val, unit, cur, len(items)))

    a_rows.sort(key=lambda r: r.value, reverse=spec.order_desc)
    a_rows = a_rows[: max(1, min(spec.limit, 200))]
    m_res = [
        MathResult(
            operation=spec.operation,
            metric=f"{r.metric} [{r.group_label}]" if r.group_label and r.group_label != r.metric else r.metric,
            result=r.value,
            unit=r.unit,
            currency=r.currency,
            formula=f"{spec.operation}({r.row_count} rows)",
            operand_count=r.row_count,
        )
        for r in a_rows
    ]
    return a_rows, m_res, len(matched), warnings


def execute_inmemory_table_analytics(
    facts: list[FactRecord],
    spec: AnalyticsQuerySpec,
) -> AnalyticsExecutionResult:
    """Exact-Decimal in-memory twin of PostgreSQL tabular analytics for unit tests and offline pipelines."""
    if spec.operation not in ALLOWED_OPERATIONS:
        raise ValueError(f"Unsupported analytics operation: {spec.operation}")

    all_rows, all_math, total_cnt, warnings = _execute_single_inmemory_spec(facts, spec)
    for sec_op in spec.secondary_operations:
        if sec_op not in ALLOWED_OPERATIONS:
            continue
        sec_spec = AnalyticsQuerySpec(
            operation=sec_op,
            metric_keyword=spec.metric_keyword,
            entity_keyword=spec.entity_keyword,
            period_filter=spec.period_filter,
            group_by=spec.group_by,
            order_desc=spec.order_desc,
            limit=spec.limit,
            exclude_summary_rows=spec.exclude_summary_rows,
            min_value=spec.min_value,
            max_value=spec.max_value,
        )
        s_rows, s_math, _, s_warn = _execute_single_inmemory_spec(facts, sec_spec)
        all_rows.extend(s_rows)
        all_math.extend(s_math)
        warnings.extend(s_warn)

    return AnalyticsExecutionResult(
        spec=spec,
        rows=tuple(all_rows),
        math_results=tuple(all_math),
        total_matched_rows=total_cnt,
        engine="in_memory_decimal",
        warnings=tuple(warnings),
        audit_summary=f"Decimal {spec.operation} over {total_cnt} rows across {len(all_rows)} groups",
    )
