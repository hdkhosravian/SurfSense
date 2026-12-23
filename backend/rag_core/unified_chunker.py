"""Layout-aware stitching & AST/block-aware hierarchical unified chunker (math, financial, legal, medical)."""

from __future__ import annotations

import math
import re
from dataclasses import dataclass
from typing import Any

_PAGE_MARKER_RE = re.compile(r"^#{1,3}\s*(?:صفحه|Page|page)\s+([0-9۰-۹]+)\s*$")
_HEADING_RE = re.compile(r"^(#{1,4})\s+(.+)$")

# Multi-domain structural headings: Legal, Financial/Accounting, Mathematical, Medical/Clinical.
_LEGAL_HEADING_RE = re.compile(
    r"^(?:ماده|بند|فصل|بخش|پیوست|الحاقیه|Article|Section|Clause|Appendix|Schedule)\s+"
    # A number, one letter or an ordinal; any other word means an ordinary sentence ("بخش مهمی از ...").
    # «و» is a label only before a mark or the end of the line: in «ماده و انرژی» it is the word "and".
    r"(?:[(«]?[0-9۰-۹٠-٩]+|(?:[A-Z]|[IVXLC]+|الف|(?!و)[آ-ی]|و(?=\s*(?:$|[:.)\-–—]))|یکم|(?:اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم|یازدهم|دوازدهم)"
    r"|(?:بیست|سی|چهل|پنجاه)(?:\s*و\s*\S+)?)(?![\w\u200c]))",
    re.IGNORECASE,
)
_SUB_CLAUSE_RE = re.compile(r"^(?:بند|Clause)\s", re.IGNORECASE)
_PROVISO_HEADING_RE = re.compile(r"^(?:تبصره|Proviso)\s*[0-9۰-۹]*", re.IGNORECASE)
_MATH_HEADING_RE = re.compile(
    r"^(?:قضیه|لم|تعریف|گزاره|نتیجه|اصل|فرمول|مسئله|مثال|Theorem|Lemma|Definition|Proposition|Corollary|Axiom|Example|Remark)"
    r"(?:\s*[0-9۰-۹]|\s*[:(]|\s*\.?\s*$)",
    re.IGNORECASE,
)
_PROOF_HEADING_RE = re.compile(r"^(?:اثبات|برهان|Proof)\b\s*[:.\-—]?", re.IGNORECASE)
_MEDICAL_HEADING_RE = re.compile(
    r"^(?:یافته‌های\s+آزمایشگاهی|نتایج\s+آزمایش|تشخیص|شرح\s+حال|داروهای\s+تجویزشده|نسخه|علائم\s+حیاتی|طرح\s+درمان|"
    r"Lab\s+Results|Laboratory|Diagnosis|Assessment|Medications|Vital\s+Signs|Clinical\s+Summary|Impression)\b\s*[:.\-]?",
    re.IGNORECASE,
)
_FINANCIAL_HEADING_RE = re.compile(
    r"^(?:ترازنامه|صورت\s+سود\s+و\s+زیان|صورت\s+جریان\s+وجوه\s+نقد|یادداشت(?:‌های)?\s+توضیحی|یادداشت\s+[0-9۰-۹]+|"
    r"Balance\s+Sheet|Income\s+Statement|Statement\s+of\s+Cash\s+Flows|Notes?\s+to\s+Financial|Note\s+\d+)\b",
    re.IGNORECASE,
)

_TABLE_LINE_RE = re.compile(r"^\s*\|.*\|\s*$")
_TABLE_SEP_RE = re.compile(r"^\s*\|[\s:\-|]+\|\s*$")
_SENTENCE_END_RE = re.compile(r"[.!?؟؛:]\s*$")
_CODE_FENCE_RE = re.compile(r"^\s*```")
_MATH_DISPLAY_OPEN_RE = re.compile(
    r"^\s*(?:\$\$|\\\[|\\begin\{(?:equation|align|gather|multline|eqnarray|cases|bmatrix|pmatrix|matrix|array)\*?\})"
)
_MATH_DISPLAY_CLOSE_RE = re.compile(
    r"(?:\$\$|\\\]|\\end\{(?:equation|align|gather|multline|eqnarray|cases|bmatrix|pmatrix|matrix|array)\*?\})\s*$"
)
_INLINE_DOLLAR_RE = re.compile(r"(?<!\\)\$([^$\n]{1,140})(?<!\\)\$")
_LATEX_CMD_INLINE_RE = re.compile(r"\\(?:frac|sum|int|prod|sqrt|partial|nabla|alpha|beta|gamma|sigma|lambda|le|ge|ne|approx|sup|inf)\b")
_MATH_SYMBOL_RE = re.compile(r"[∑∏∫∬∮√∂∇∞≈≠≤≥∈∉⊂⊃⊆⊇∪∩∀∃⇒⇔→←±×÷αβγδεζηθικλμνξπρστυφχψωΔΣΠΩ]")
_FORMULA_TOKEN_RE = re.compile(r"\\[a-zA-Z]+|[∑∏∫√∂∇∞≈≠≤≥∈∉∀∃αβγδεζηθικλμνξπρστυφχψωΔΣΠΩ]")
_MATH_OP_OR_TEX_RE = re.compile(r"[=<>^_\\+\-*/∑∏∫√∂∇≤≥≠≈∈()]")
_PERSIAN_WORD_RE = re.compile(r"[\u0600-\u06FF]{2,}")

# Sentence splitter that keeps an abbreviation with what follows it: Eq. 3, Dr. Smith, «ق.م.», «ص. ۵», and
# the number of a list item, «۱. بند اول». Each look-behind includes the full stop, which is the character
# just before the space; without it none of them could match.
_ABBREV_SAFE_SENTENCE_SPLIT_RE = re.compile(
    r"(?<!\bEq\.)(?<!\bFig\.)(?<!\bDr\.)(?<!\bMr\.)(?<!\bMs\.)(?<!\bProf\.)(?<!\bNo\.)(?<!\bRef\.)(?<!\bArt\.)"
    r"(?<!\bSec\.)(?<!\betc\.)(?<!\bvs\.)"
    # One letter and a full stop: initials and dotted abbreviations.
    r"(?<![.\s][^\W\d_]\.)(?<!^[^\W\d_]\.)"
    # A list number of one or two digits.
    r"(?<!\s[0-9۰-۹]\.)(?<!^[0-9۰-۹]\.)(?<!\s[0-9۰-۹]{2}\.)(?<!^[0-9۰-۹]{2}\.)"
    r"(?<=[.!?؟؛])\s+"
)


@dataclass(frozen=True, slots=True)
class ChunkSection:
    section_id: str
    position: int
    heading_path: str
    page_start: int
    page_end: int
    start_line: int
    end_line: int
    token_estimate: int
    text: str


@dataclass(frozen=True, slots=True)
class ChildChunk:
    chunk_id: str
    parent_section_id: str
    position: int
    heading_path: str
    page_start: int
    page_end: int
    start_line: int
    end_line: int
    is_table: bool
    token_estimate: int
    text: str
    block_type: str = "prose"
    has_math: bool = False
    formula_symbols: tuple[str, ...] = ()


@dataclass(frozen=True, slots=True)
class UnifiedHierarchyResult:
    sections: tuple[ChunkSection, ...]
    chunks: tuple[ChildChunk, ...]
    stitched_page_breaks: int
    semantic_splits_count: int


@dataclass(slots=True)
class _AtomicBlock:
    kind: str  # prose | math_display | code_fence | table | proof | proviso
    lines: list[tuple[int, int, str]]


def _is_major_heading(stripped: str) -> bool:
    return bool(
        _HEADING_RE.match(stripped)
        or _LEGAL_HEADING_RE.match(stripped)
        or _MATH_HEADING_RE.match(stripped)
        or _MEDICAL_HEADING_RE.match(stripped)
        or _FINANCIAL_HEADING_RE.match(stripped)
    )


def _clause_label(line: str) -> str:
    """Name a clause that is written on one line with its text by the words before the text."""
    if len(line) > 80:
        for mark in (":", "：", ". "):
            opening = line.split(mark, 1)[0].strip()
            if len(opening) <= 80:
                return opening
    return line[:140]


def _closes_later(lines: list[str], start: int, close: re.Pattern[str]) -> bool:
    """A formula or code block with no end mark before the next heading is ordinary text."""
    for line in lines[start + 1 :]:
        if close.search(line.strip()):
            return True
        if _is_major_heading(line.strip()):
            return False
    return False


def _table_cells(line: str) -> list[str]:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def _continues_table(tracked: list[tuple[int, int, str]], prev_pos: int, lines: list[str], next_idx: int) -> bool:
    """Same column count, and a repeated header (if there is one) equal to the header on the page before."""
    first = prev_pos
    while first > 0 and _TABLE_LINE_RE.match(tracked[first - 1][2]):
        first -= 1
    header = _table_cells(tracked[first][2])
    following = _table_cells(lines[next_idx])
    if next_idx + 1 < len(lines) and _TABLE_SEP_RE.match(lines[next_idx + 1]):
        return header == following
    return len(header) == len(following)


def estimate_tokens(text: str) -> int:
    """Math/LaTeX-aware bilingual token estimator (LaTeX ~2.2 chars/tok, Persian/English prose ~3.4 chars/tok)."""
    stripped = text.strip()
    if not stripped:
        return 0
    latex_chars = len(re.findall(r"[\\{}^_$=+\-*/<>∑∏∫√∂∇≤≥≠≈∈]", stripped))
    density = latex_chars / max(1, len(stripped))
    chars_per_token = 2.2 if density > 0.12 else (2.7 if density > 0.05 else 3.4)
    return max(1, math.ceil(len(stripped) / chars_per_token))


def _has_inline_latex_math(text: str) -> bool:
    if _LATEX_CMD_INLINE_RE.search(text):
        return True
    for m in _INLINE_DOLLAR_RE.finditer(text):
        inner = m.group(1)
        # Standard KaTeX/Pandoc rule: inline math cannot open/close with whitespace (rejects "$100 و سود $20").
        if not inner or inner[0].isspace() or inner[-1].isspace():
            continue
        # Reject currency spans containing Persian prose or starting with currency amount + words.
        if _PERSIAN_WORD_RE.search(inner):
            continue
        if re.match(r"^[0-9۰-۹٠-٩,٬٫.]+\s+[A-Za-z]", inner):
            continue
        if _MATH_OP_OR_TEX_RE.search(inner) or re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*", inner):
            return True
    return False


def _extract_math_signals(text: str) -> tuple[bool, tuple[str, ...]]:
    has_math = bool(
        "$$" in text
        or "\\begin{" in text
        or _has_inline_latex_math(text)
        or _MATH_SYMBOL_RE.search(text)
    )
    if not has_math:
        return False, ()
    symbols: list[str] = []
    for tok in _FORMULA_TOKEN_RE.findall(text):
        low = tok.lower()
        if low not in symbols:
            symbols.append(low)
        if len(symbols) >= 16:
            break
    return True, tuple(symbols)


def _cosine(a: list[float], b: list[float]) -> float:
    if not a or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na > 0 and nb > 0 else 0.0


def _extract_primary_heading(tracked: list[tuple[int, int, str]]) -> str:
    """Extract first Markdown or domain heading path for collapsed short documents."""
    heading_stack: list[tuple[int, str]] = []
    for _, _, raw_line in tracked:
        stripped = raw_line.strip()
        if not stripped:
            continue
        md_heading = _HEADING_RE.match(stripped)
        if md_heading:
            level = len(md_heading.group(1))
            title = md_heading.group(2).strip()
            heading_stack = [(lvl, t) for lvl, t in heading_stack if lvl < level]
            heading_stack.append((level, title))
            return " > ".join(t for _, t in heading_stack)
        if _is_major_heading(stripped):
            return stripped[:160]
    return ""


def _toc_heading_for_page(toc: list[dict[str, Any]] | None, page_no: int) -> str:
    if not toc:
        return ""
    active: list[tuple[int, str]] = []
    for entry in toc:
        try:
            p = int(entry.get("page", 0))
            lvl = int(entry.get("level", 1))
            title = str(entry.get("title") or "").strip()
        except (TypeError, ValueError):
            continue
        if not title or p > page_no:
            continue
        active = [(l, t) for l, t in active if l < lvl]
        active.append((lvl, title))
    return " > ".join(t for _, t in active)[:220]


def stitch_layout_pages(raw_text: str) -> tuple[list[tuple[int, int, str]], int]:
    """Track ## صفحه N markers and stitch cross-page tables, display math, and mid-sentence paragraphs."""
    lines = raw_text.splitlines()
    tracked: list[tuple[int, int, str]] = []
    current_page = 1
    stitched_breaks = 0

    idx = 0
    while idx < len(lines):
        line = lines[idx]
        page_match = _PAGE_MARKER_RE.match(line.strip())
        if page_match:
            persian_digits = str.maketrans("۰۱۲۳۴۵۶۷۸۹", "0123456789")
            current_page = int(page_match.group(1).translate(persian_digits))
            prev_pos = next((i for i in range(len(tracked) - 1, -1, -1) if tracked[i][2].strip()), None)
            next_idx = idx + 1
            while next_idx < len(lines) and not lines[next_idx].strip():
                next_idx += 1
            if prev_pos is not None and next_idx < len(lines):
                prev_page, prev_line_no, prev_text = tracked[prev_pos]
                next_line = lines[next_idx]
                if _TABLE_LINE_RE.match(prev_text) and _TABLE_LINE_RE.match(next_line) and _continues_table(
                    tracked, prev_pos, lines, next_idx
                ):
                    del tracked[prev_pos + 1 :]
                    stitched_breaks += 1
                    if next_idx + 1 < len(lines) and _TABLE_SEP_RE.match(lines[next_idx + 1]):
                        idx = next_idx + 2
                        continue
                    idx = next_idx
                    continue
                # A line this short is a title or a label, not a sentence cut by the page break.
                if (
                    len(prev_text.split()) >= 5
                    # A long heading at the foot of a page is not a sentence that the page break cut.
                    and not _is_major_heading(prev_text.strip())
                    and not _is_major_heading(next_line.strip())
                    and not _TABLE_LINE_RE.match(next_line)
                    and not _TABLE_LINE_RE.match(prev_text)
                    and not _PROOF_HEADING_RE.match(next_line.strip())
                    and not _PROVISO_HEADING_RE.match(next_line.strip())
                    and not _MATH_DISPLAY_OPEN_RE.match(next_line.strip())
                    and not _CODE_FENCE_RE.match(next_line.strip())
                    and not _SENTENCE_END_RE.search(prev_text.strip())
                    and not _MATH_DISPLAY_CLOSE_RE.search(prev_text.strip())
                ):
                    del tracked[prev_pos + 1 :]
                    tracked[prev_pos] = (prev_page, prev_line_no, f"{prev_text.rstrip()} {next_line.lstrip()}")
                    stitched_breaks += 1
                    idx = next_idx + 1
                    continue
            idx += 1
            continue

        tracked.append((current_page, idx + 1, line))
        idx += 1

    return tracked, stitched_breaks


def _is_closed_formula_line(stripped: str) -> bool:
    return (
        (stripped.startswith("$$") and stripped.endswith("$$") and len(stripped) > 4)
        or (stripped.startswith("\\[") and stripped.endswith("\\]"))
        or ("\\begin{" in stripped and "\\end{" in stripped)
    )


def _parse_atomic_blocks(lines_block: list[tuple[int, int, str]]) -> list[_AtomicBlock]:
    """Group tracked lines into indivisible AST blocks (display math, code fences, tables, proofs, prose)."""
    blocks: list[_AtomicBlock] = []
    idx = 0
    n = len(lines_block)
    texts = [x[2] for x in lines_block]

    while idx < n:
        p_no, l_no, raw = lines_block[idx]
        stripped = raw.strip()

        # 1. Fenced code block (``` ... ```)
        if _CODE_FENCE_RE.match(stripped) and _closes_later(texts, idx, _CODE_FENCE_RE):
            buf = [lines_block[idx]]
            idx += 1
            while idx < n:
                buf.append(lines_block[idx])
                if _CODE_FENCE_RE.match(lines_block[idx][2].strip()):
                    idx += 1
                    break
                idx += 1
            blocks.append(_AtomicBlock(kind="code_fence", lines=buf))
            continue

        # 2. Display Math block ($$...$$, \[...\], \begin{equation}...\end{equation})
        single_line_closed = _is_closed_formula_line(stripped)
        if _MATH_DISPLAY_OPEN_RE.match(stripped) and (
            single_line_closed or _closes_later(texts, idx, _MATH_DISPLAY_CLOSE_RE)
        ):
            buf = [lines_block[idx]]
            idx += 1
            if not single_line_closed:
                while idx < n:
                    buf.append(lines_block[idx])
                    if _MATH_DISPLAY_CLOSE_RE.search(lines_block[idx][2].strip()):
                        idx += 1
                        break
                    idx += 1
            blocks.append(_AtomicBlock(kind="math_display", lines=buf))
            continue

        # 3. Markdown Table block
        if _TABLE_LINE_RE.match(raw):
            buf = [lines_block[idx]]
            idx += 1
            while idx < n and _TABLE_LINE_RE.match(lines_block[idx][2]):
                buf.append(lines_block[idx])
                idx += 1
            blocks.append(_AtomicBlock(kind="table", lines=buf))
            continue

        # 4. Regular prose / heading line
        blocks.append(_AtomicBlock(kind="prose", lines=[lines_block[idx]]))
        idx += 1

    return blocks


def _split_single_oversized_line(
    page_no: int,
    line_no: int,
    line_text: str,
    max_tokens: int,
) -> list[tuple[int, int, str]]:
    """Break an oversized single prose line on abbreviation-safe sentences or words (never splitting formulas/tables)."""
    if (
        estimate_tokens(line_text) <= max_tokens
        or _TABLE_LINE_RE.match(line_text)
        or _MATH_DISPLAY_OPEN_RE.match(line_text.strip())
    ):
        return [(page_no, line_no, line_text)]

    sentences = [s.strip() for s in _ABBREV_SAFE_SENTENCE_SPLIT_RE.split(line_text) if s.strip()]
    if len(sentences) <= 1:
        words = line_text.split()
        out: list[tuple[int, int, str]] = []
        buf: list[str] = []
        buf_tokens = 0
        for w in words:
            wt = estimate_tokens(w)
            if buf and buf_tokens + wt > max_tokens:
                out.append((page_no, line_no, " ".join(buf)))
                buf = [w]
                buf_tokens = wt
            else:
                buf.append(w)
                buf_tokens += wt
        if buf:
            out.append((page_no, line_no, " ".join(buf)))
        return out or [(page_no, line_no, line_text)]

    out = []
    buf_sents: list[str] = []
    buf_tokens = 0
    for sent in sentences:
        st = estimate_tokens(sent)
        if st > max_tokens:
            if buf_sents:
                out.append((page_no, line_no, " ".join(buf_sents)))
                buf_sents = []
                buf_tokens = 0
            out.extend(_split_single_oversized_line(page_no, line_no, sent, max_tokens))
            continue
        if buf_sents and buf_tokens + st > max_tokens:
            out.append((page_no, line_no, " ".join(buf_sents)))
            buf_sents = [sent]
            buf_tokens = st
        else:
            buf_sents.append(sent)
            buf_tokens += st
    if buf_sents:
        out.append((page_no, line_no, " ".join(buf_sents)))
    return out or [(page_no, line_no, line_text)]


def _split_oversized_block(
    lines_block: list[tuple[int, int, str]],
    parent_max_tokens: int,
    sentence_embeddings: dict[int, list[float]] | None = None,
) -> tuple[list[list[tuple[int, int, str]]], int]:
    """Split oversized heading-less prose at AST block boundaries & embedding cosine valleys inside [0.45..1.0] x max."""
    full_text = "\n".join(x[2] for x in lines_block)
    if estimate_tokens(full_text) <= parent_max_tokens or len(lines_block) < 4:
        return [lines_block], 0

    atomic_blocks = _parse_atomic_blocks(lines_block)
    if len(atomic_blocks) <= 1:
        return [lines_block], 0

    min_target = int(parent_max_tokens * 0.45)
    parts: list[list[tuple[int, int, str]]] = []
    semantic_splits = 0
    start = 0

    while start < len(atomic_blocks):
        running_tokens = 0
        candidates: list[int] = []
        end = start
        while end < len(atomic_blocks):
            blk_tok = estimate_tokens("\n".join(x[2] for x in atomic_blocks[end].lines))
            running_tokens += blk_tok
            if running_tokens >= min_target:
                candidates.append(end)
            if running_tokens >= parent_max_tokens:
                break
            end += 1

        if end >= len(atomic_blocks) - 1:
            flat = [ln for ab in atomic_blocks[start:] for ln in ab.lines]
            parts.append(flat)
            break

        split_at = end
        if candidates and sentence_embeddings:
            best_valley = 2.0
            for cand in candidates:
                if cand + 1 < len(atomic_blocks):
                    line_a = atomic_blocks[cand].lines[-1][1]
                    line_b = atomic_blocks[cand + 1].lines[0][1]
                    emb_a = sentence_embeddings.get(line_a)
                    emb_b = sentence_embeddings.get(line_b)
                    if emb_a and emb_b:
                        sim = _cosine(emb_a, emb_b)
                        if sim < best_valley:
                            best_valley = sim
                            split_at = cand
            if best_valley < 2.0:
                semantic_splits += 1
        elif candidates:
            for cand in reversed(candidates):
                tail_txt = atomic_blocks[cand].lines[-1][2]
                if not tail_txt.strip() or _SENTENCE_END_RE.search(tail_txt):
                    split_at = cand
                    break

        flat = [ln for ab in atomic_blocks[start : split_at + 1] for ln in ab.lines]
        parts.append(flat)
        start = split_at + 1

    return parts, semantic_splits


def collect_semantic_boundary_candidates(
    raw_text: str,
    *,
    parent_max_tokens: int = 1400,
    max_candidates: int = 512,
) -> dict[int, str]:
    """Return {line_no: 3-line sliding window snippet} across ALL oversized heading-less blocks for valley splitting."""
    tracked, _ = stitch_layout_pages(raw_text)
    if not tracked or estimate_tokens(raw_text) <= parent_max_tokens:
        return {}

    blocks: list[list[tuple[int, int, str]]] = []
    cur: list[tuple[int, int, str]] = []
    for entry in tracked:
        stripped = entry[2].strip()
        if _is_major_heading(stripped):
            if cur:
                blocks.append(cur)
                cur = []
        cur.append(entry)
    if cur:
        blocks.append(cur)

    oversized_blocks = [
        blk for blk in blocks if estimate_tokens("\n".join(x[2] for x in blk)) > parent_max_tokens and len(blk) >= 4
    ]
    if not oversized_blocks:
        return {}

    # Allocate candidate budget fairly across every oversized section so late chapters are never dropped.
    per_block_cap = max(8, max_candidates // len(oversized_blocks))
    needed: dict[int, str] = {}
    for blk in oversized_blocks:
        eligible = [
            idx
            for idx, (_, _, txt) in enumerate(blk)
            if len(txt.strip()) >= 12 and not _TABLE_SEP_RE.match(txt)
        ]
        if not eligible:
            continue
        stride = max(1, len(eligible) // per_block_cap)
        for pos in eligible[::stride]:
            line_no = blk[pos][1]
            if line_no in needed:
                continue
            window_start = max(0, pos - 1)
            window_end = min(len(blk), pos + 2)
            snippet = " ".join(blk[k][2].strip() for k in range(window_start, window_end) if blk[k][2].strip())
            needed[line_no] = snippet[:480]
            if len(needed) >= max_candidates:
                return needed
    return needed


def _subdivide_section_ast(
    *,
    doc_id: str,
    sec_id: str,
    heading: str,
    raw_blk: list[tuple[int, int, str]],
    child_target_tokens: int,
    overlap_tokens: int,
    start_chunk_pos: int,
) -> tuple[list[ChildChunk], int]:
    """Subdivide one parent section into AST-respecting child chunks (atomic math/code, header-preserving tables)."""
    atomic_blocks = _parse_atomic_blocks(raw_blk)
    # Build atomic units: math_display & code_fence stay indivisible; prose lines split safely; tables split by rows with header repetition.
    units: list[tuple[str, list[tuple[int, int, str]], tuple[str, str] | None]] = []

    for ab in atomic_blocks:
        if ab.kind in ("math_display", "code_fence"):
            units.append((ab.kind, ab.lines, None))
        elif ab.kind == "table":
            # Keep header + separator attached if the table needs multi-chunk row slicing.
            hdr: tuple[str, str] | None = None
            data_lines = ab.lines
            if len(ab.lines) >= 2 and _TABLE_SEP_RE.match(ab.lines[1][2]):
                hdr = (ab.lines[0][2], ab.lines[1][2])
                data_lines = ab.lines[2:]
            tbl_tokens = estimate_tokens("\n".join(x[2] for x in ab.lines))
            if tbl_tokens <= int(child_target_tokens * 1.4) or not data_lines:
                units.append(("table", ab.lines, None))
            else:
                # Emit table row groups as separate table units carrying header+separator metadata.
                row_buf: list[tuple[int, int, str]] = []
                row_toks = estimate_tokens(hdr[0] + "\n" + hdr[1]) if hdr else 0
                for r_entry in data_lines:
                    rt = estimate_tokens(r_entry[2])
                    if row_buf and row_toks + rt > child_target_tokens:
                        units.append(("table", row_buf, hdr))
                        row_buf = [r_entry]
                        row_toks = (estimate_tokens(hdr[0] + "\n" + hdr[1]) if hdr else 0) + rt
                    else:
                        row_buf.append(r_entry)
                        row_toks += rt
                if row_buf:
                    units.append(("table", row_buf, hdr))
        else:
            for p_no, l_no, l_txt in ab.lines:
                expanded = _split_single_oversized_line(p_no, l_no, l_txt, child_target_tokens)
                for ex in expanded:
                    units.append(("prose", [ex], None))

    chunks: list[ChildChunk] = []
    chunk_pos = start_chunk_pos
    idx = 0
    total_units = len(units)

    while idx < total_units:
        tok_sum = 0
        end = idx
        chunk_kind = units[idx][0]

        # Dedicated table slice gets its own clean chunk with repeated header + separator.
        if chunk_kind == "table" and units[idx][2] is not None:
            u_lines = units[idx][1]
            hdr = units[idx][2]
            sub_lines = [hdr[0], hdr[1], *(x[2] for x in u_lines)]
            sub_text = "\n".join(sub_lines).strip()
            has_math, symbols = _extract_math_signals(sub_text)
            chunks.append(
                ChildChunk(
                    chunk_id=f"{doc_id}__chk_{chunk_pos}",
                    parent_section_id=sec_id,
                    position=chunk_pos,
                    heading_path=heading,
                    page_start=u_lines[0][0],
                    page_end=u_lines[-1][0],
                    start_line=u_lines[0][1],
                    end_line=u_lines[-1][1],
                    is_table=True,
                    token_estimate=estimate_tokens(sub_text),
                    text=sub_text,
                    block_type="table",
                    has_math=has_math,
                    formula_symbols=symbols,
                )
            )
            chunk_pos += 1
            idx += 1
            continue

        # Pack contiguous units up to child_target_tokens without ever splitting math_display or code_fence mid-block.
        max_allow = int(child_target_tokens * 1.45)
        while end < total_units:
            u_kind, u_lines, u_hdr = units[end]
            if u_kind == "table" and u_hdr is not None and end > idx:
                break
            u_tok = estimate_tokens("\n".join(x[2] for x in u_lines))
            if end > idx and tok_sum >= child_target_tokens:
                break
            if end > idx and tok_sum + u_tok > max_allow:
                break
            tok_sum += u_tok
            end += 1

        selected = units[idx:end]
        flat_entries = [ln for _, u_lines, _ in selected for ln in u_lines]
        sub_lines = [x[2] for x in flat_entries]
        sub_text = "\n".join(sub_lines).strip()
        if sub_text:
            kinds = {u[0] for u in selected}
            is_tbl = "table" in kinds or sum(1 for ln in sub_lines if _TABLE_LINE_RE.match(ln)) >= 2
            if "math_display" in kinds:
                btype = "math"
            elif is_tbl:
                btype = "table"
            elif "code_fence" in kinds:
                btype = "code"
            else:
                btype = "prose"
            has_math, symbols = _extract_math_signals(sub_text)
            chunks.append(
                ChildChunk(
                    chunk_id=f"{doc_id}__chk_{chunk_pos}",
                    parent_section_id=sec_id,
                    position=chunk_pos,
                    heading_path=heading,
                    page_start=flat_entries[0][0],
                    page_end=flat_entries[-1][0],
                    start_line=flat_entries[0][1],
                    end_line=flat_entries[-1][1],
                    is_table=is_tbl,
                    token_estimate=estimate_tokens(sub_text),
                    text=sub_text,
                    block_type=btype,
                    has_math=has_math,
                    formula_symbols=symbols,
                )
            )
            chunk_pos += 1

        if end >= total_units:
            break

        # Step back over trailing prose units for smooth overlap (never duplicating huge math/table/code blocks).
        # A unit is repeated only while the repeat stays near the overlap that was asked for: stepping back
        # over a whole long paragraph would index it twice.
        back = end - 1
        back_toks = 0
        while back > idx and back_toks < overlap_tokens:
            unit_toks = estimate_tokens("\n".join(x[2] for x in units[back][1]))
            if units[back][0] != "prose" or back_toks + unit_toks > 2 * overlap_tokens:
                break
            back_toks += unit_toks
            back -= 1
        idx = max(idx + 1, back + 1)

    return chunks, chunk_pos


_Lines = list[tuple[int, int, str]]
# A headed part smaller than this, such as a heading with a date under it, is no passage of its own.
_FRAGMENT_TOKENS = 10


def _is_title_only(block: _Lines, *, first: bool) -> bool:
    """Only headings, or a single short line at the top of the document that ends no sentence."""
    lines = [x[2].strip() for x in block if x[2].strip()]

    def label(line: str) -> bool:
        return len(line.split()) <= 14 and not _SENTENCE_END_RE.search(line)

    # A clause that is written on one line with its text matches the heading patterns too, and is content.
    if lines and all(_HEADING_RE.match(line) or (_is_major_heading(line) and label(line)) for line in lines):
        return True
    return first and len(lines) == 1 and label(lines[0])


def _join_titles_to_their_text(blocks: list[tuple[str, _Lines]]) -> list[tuple[str, _Lines]]:
    """A title is the start of what follows it. Alone it would be a passage that answers nothing."""
    joined: list[tuple[str, _Lines]] = []
    waiting: _Lines = []
    for position, (heading, block) in enumerate(blocks):
        if position < len(blocks) - 1 and _is_title_only(block, first=not joined and not waiting):
            waiting += block
            continue
        joined.append((heading, waiting + block))
        waiting = []
    return joined


def _starts_distinct_clause(block: _Lines, heading: str, is_clause: Any) -> bool:
    """True when the block is a clause or theorem of its own, also when a title line stands above it."""
    for line in (x[2].strip() for x in block if x[2].strip()):
        if is_clause(line):
            return not (_SUB_CLAUSE_RE.match(line) and heading and not _SUB_CLAUSE_RE.match(heading))
        if not _is_major_heading(line) and (len(line.split()) > 14 or _SENTENCE_END_RE.search(line)):
            return False
    return False


def _shared_heading(headings: list[str]) -> str:
    """The heading that all parts of a parent section have in common, or that of its first part."""
    # Text before the first heading has none; the heading that follows must not be put on it.
    if not headings or not headings[0]:
        return ""
    paths = [h.split(" > ") for h in headings if h]
    common: list[str] = []
    for level in zip(*paths):
        if len(set(level)) > 1:
            break
        common.append(level[0])
    return " > ".join(common) or headings[0]


def _pack_fragments(parts: list[tuple[str, _Lines]]) -> list[tuple[str, _Lines]]:
    """Give a fragment to the part before it, or to the part after it when it comes first."""
    packed: list[tuple[str, _Lines]] = []
    waiting: _Lines = []
    for heading, lines in parts:
        if estimate_tokens("\n".join(x[2] for x in lines)) >= _FRAGMENT_TOKENS:
            packed.append((heading, waiting + lines))
            waiting = []
        elif packed:
            packed[-1] = (packed[-1][0], packed[-1][1] + lines)
        else:
            waiting = waiting + lines
    return packed or [(parts[0][0], waiting)]


def build_unified_hierarchy(
    *,
    doc_id: str,
    raw_text: str,
    parent_max_tokens: int = 1400,
    child_target_tokens: int = 340,
    child_overlap_ratio: float = 0.12,
    short_doc_collapse_tokens: int = 400,
    tiny_parent_tokens: int = 110,
    sentence_embeddings: dict[int, list[float]] | None = None,
    toc: list[dict[str, Any]] | None = None,
) -> UnifiedHierarchyResult:
    """Produce parent DocumentSections and AST-safe overlapping ChildChunks with exact coordinates."""
    tracked, stitched_breaks = stitch_layout_pages(raw_text)
    # A text of blank lines only has nothing to index; it must not become one empty passage.
    if not tracked or not raw_text.strip():
        return UnifiedHierarchyResult(sections=(), chunks=(), stitched_page_breaks=0, semantic_splits_count=0)

    def _is_distinct_clause_heading(stripped: str) -> bool:
        body = re.sub(r"^#{1,4}\s+", "", stripped).strip()
        return bool(
            _LEGAL_HEADING_RE.match(body)
            or _MATH_HEADING_RE.match(body)
            or _MEDICAL_HEADING_RE.match(body)
            or _FINANCIAL_HEADING_RE.match(body)
        )

    # Markdown headings count too: a short record of six decisions is cited by decision, not as one block.
    distinct_structural_count = sum(1 for _, _, ln in tracked if _is_major_heading(ln.strip()))
    total_tokens = estimate_tokens(raw_text)
    if total_tokens <= short_doc_collapse_tokens and distinct_structural_count < 2:
        sec_id = f"{doc_id}__sec_0"
        text_body = "\n".join(x[2] for x in tracked).strip()
        is_tbl = any(_TABLE_LINE_RE.match(x[2]) for x in tracked)
        primary_heading = _extract_primary_heading(tracked) or _toc_heading_for_page(toc, tracked[0][0])
        has_math, symbols = _extract_math_signals(text_body)
        sec = ChunkSection(
            section_id=sec_id,
            position=0,
            heading_path=primary_heading,
            page_start=tracked[0][0],
            page_end=tracked[-1][0],
            start_line=tracked[0][1],
            end_line=tracked[-1][1],
            token_estimate=estimate_tokens(text_body),
            text=text_body,
        )
        chunk = ChildChunk(
            chunk_id=f"{doc_id}__chk_0",
            parent_section_id=sec_id,
            position=0,
            heading_path=primary_heading,
            page_start=sec.page_start,
            page_end=sec.page_end,
            start_line=sec.start_line,
            end_line=sec.end_line,
            is_table=is_tbl,
            token_estimate=sec.token_estimate,
            text=text_body,
            block_type="table" if is_tbl else ("math" if has_math else "prose"),
            has_math=has_math,
            formula_symbols=symbols,
        )
        return UnifiedHierarchyResult(
            sections=(sec,),
            chunks=(chunk,),
            stitched_page_breaks=stitched_breaks,
            semantic_splits_count=0,
        )

    # 1. Group lines by Markdown & multi-domain headings (keeping Proof with Theorem, Proviso with Clause).
    raw_blocks: list[tuple[str, list[tuple[int, int, str]]]] = []
    heading_stack: list[tuple[int, str]] = []
    current_heading = ""
    current_lines: list[tuple[int, int, str]] = []
    inside_fence = False
    inside_math = False
    texts = [x[2] for x in tracked]

    for pos, entry in enumerate(tracked):
        stripped = entry[2].strip()
        if _CODE_FENCE_RE.match(stripped):
            inside_fence = not inside_fence and _closes_later(texts, pos, _CODE_FENCE_RE)
            current_lines.append(entry)
            continue
        if not inside_fence and not inside_math and _MATH_DISPLAY_OPEN_RE.match(stripped):
            inside_math = not _is_closed_formula_line(stripped) and _closes_later(texts, pos, _MATH_DISPLAY_CLOSE_RE)
            current_lines.append(entry)
            continue
        if inside_math:
            if _MATH_DISPLAY_CLOSE_RE.search(stripped):
                inside_math = False
            current_lines.append(entry)
            continue

        # "بند ۳" under "ماده ۱۴" is part of that article; on its own it starts a section.
        in_article = bool(_SUB_CLAUSE_RE.match(stripped) and current_heading and not _SUB_CLAUSE_RE.match(current_heading))
        if not inside_fence and not in_article and _is_major_heading(stripped):
            md_heading = _HEADING_RE.match(stripped)
            if current_lines:
                raw_blocks.append((current_heading, current_lines))
                current_lines = []
            if md_heading:
                level = len(md_heading.group(1))
                title = md_heading.group(2).strip()
                heading_stack = [(lvl, t) for lvl, t in heading_stack if lvl < level]
                heading_stack.append((level, title))
                current_heading = " > ".join(t for _, t in heading_stack)
            else:
                parent_ctx = " > ".join(t for _, t in heading_stack)
                leaf = _clause_label(stripped)
                current_heading = f"{parent_ctx} > {leaf}"[:240] if parent_ctx else leaf
        current_lines.append(entry)

    if current_lines:
        raw_blocks.append((current_heading, current_lines))
    raw_blocks = _join_titles_to_their_text(raw_blocks)

    # 2. Split oversized parents using AST boundaries & semantic valleys.
    expanded_blocks: list[tuple[str, list[tuple[int, int, str]]]] = []
    total_semantic_splits = 0
    for heading, blk in raw_blocks:
        sub_blocks, splits = _split_oversized_block(blk, parent_max_tokens, sentence_embeddings)
        total_semantic_splits += splits
        for sub in sub_blocks:
            eff_heading = heading or _toc_heading_for_page(toc, sub[0][0])
            expanded_blocks.append((eff_heading, sub))

    # 3. Tiny sections (< tiny_parent_tokens) share a parent with the section before them, for context.
    # Distinct clauses and theorems never do. Each part keeps its heading, so step 4 can cut at headings.
    compacted: list[list[tuple[str, list[tuple[int, int, str]]]]] = []
    for heading, blk in expanded_blocks:
        blk_tokens = estimate_tokens("\n".join(x[2] for x in blk))
        if compacted and blk_tokens < tiny_parent_tokens and not _starts_distinct_clause(blk, heading, _is_distinct_clause_heading):
            parent_tokens = estimate_tokens("\n".join(x[2] for _, part in compacted[-1] for x in part))
            if parent_tokens + blk_tokens <= parent_max_tokens:
                compacted[-1].append((heading, blk))
                continue
        compacted.append([(heading, blk)])

    # 4. Emit ChunkSections and subdivide into AST-safe overlapping ChildChunks.
    sections: list[ChunkSection] = []
    chunks: list[ChildChunk] = []
    chunk_pos = 0
    overlap_tokens = max(20, int(child_target_tokens * child_overlap_ratio))

    for sec_idx, parts in enumerate(compacted):
        raw_blk = [line for _, part in parts for line in part]
        sec_text = "\n".join(x[2] for x in raw_blk).strip()
        if not sec_text:
            continue
        sec_id = f"{doc_id}__sec_{sec_idx}"
        heading = _shared_heading([part_heading for part_heading, _ in parts])
        sec = ChunkSection(
            section_id=sec_id,
            position=sec_idx,
            heading_path=heading,
            page_start=raw_blk[0][0],
            page_end=raw_blk[-1][0],
            start_line=raw_blk[0][1],
            end_line=raw_blk[-1][1],
            token_estimate=estimate_tokens(sec_text),
            text=sec_text,
        )
        sections.append(sec)

        for part_heading, part in _pack_fragments(parts):
            sec_chunks, chunk_pos = _subdivide_section_ast(
                doc_id=doc_id,
                sec_id=sec_id,
                heading=part_heading or heading,
                raw_blk=part,
                child_target_tokens=child_target_tokens,
                overlap_tokens=overlap_tokens,
                start_chunk_pos=chunk_pos,
            )
            chunks.extend(sec_chunks)

    return UnifiedHierarchyResult(
        sections=tuple(sections),
        chunks=tuple(chunks),
        stitched_page_breaks=stitched_breaks,
        semantic_splits_count=total_semantic_splits,
    )
