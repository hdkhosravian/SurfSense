"""End-to-end multi-stage hybrid retrieval & synthesis orchestrator backed by Qdrant + PostgreSQL."""

from __future__ import annotations

import asyncio
import logging
import re
from collections import defaultdict
from collections.abc import Awaitable, Callable
from dataclasses import replace
from typing import Any

from sqlalchemy import and_, case, false, or_, select

logger = logging.getLogger(__name__)

# Also the length that a questionnaire keeps as its quote.
_EXCERPT_CHARS = 600

from access_control.workspace_guard import (
    is_document_accessible,
    is_folder_accessible,
    require_workspace_read_access,
)
from db.rls import tenant_session
from db.schema import (
    DocumentChunkRow,
    DocumentRow,
    DocumentSectionRow,
    EmbeddingIndexRow,
    ExtractedFactRow,
    ExtractedTableRow,
    GlobalLibraryRow,
    KgEdgeRow,
)
from domain_profiles.prompt_resolver import PromptResolutionContext, resolve_stage_prompt
from domain_profiles.router import load_workspace_prompt_context
from job_packs.active_packs import load_active_packs
from persian_writing.polish import polish
from qdrant_store.client import QdrantVectorStore
from qdrant_store.collections import CHUNKS_ALIAS, SECTIONS_ALIAS, TABLES_ALIAS
from qdrant_store.filters import SearchScopeFilter
from qdrant_store.protocol import merge_dedup_hits
from qdrant_store.settings import QdrantSettings
from rag_core.contextual_enricher import bind_glossary_for_text
from rag_core.embedder import embed_texts
from rag_core.excerpt import relevant_excerpt
from rag_core.fact_math import (
    compute_fact_math,
    MathResult,
    format_decimal_plain,
    query_sql_numeric_facts,
)
from rag_core.hybrid_scorer import (
    amendments_first,
    CandidateChunk,
    ScoredCandidate,
    build_superseding_document_map,
    evaluate_abstention_gate,
    limit_per_document,
    rerank_cascade,
    rescore_hybrid_candidates,
)
from rag_core.knowledge_graph import query_kg_subgraph_pg
from rag_core.llm_client import generate_text, user_allowlist_from
from rag_core.pg_table_analytics import execute_pg_table_analytics
from rag_core.query_planner import QueryPlan, canonical_domain, plan_query, plan_query_async
from rag_core.sparse_encoder import encode_sparse_query
from rag_core.zero_norm import tokenize_zero_norm
from research.answer_checks import numbers_about_something_else, repair_citations
from research.answer_prompt import answer_prompt, answer_system, evidence_block, known_citations_only
from research.number_check import check_numbers, unsupported, without_unsupported
from research.scope_parser import ParsedContainerScope, parse_container_scope
from settings_store.model_resolution import resolve_model_config
from workspaces.policy import expand_descendant_folder_ids, folder_ancestors

StageCallback = Callable[[str, dict[str, Any]], Awaitable[None]]


def _build_pg_single_container_cond(
    *,
    base_parts: list[Any],
    parsed_scope: ParsedContainerScope,
    rbac_allowed_folders: tuple[str, ...] = (),
    rbac_allowed_docs: tuple[str, ...] = (),
) -> Any | None:
    if parsed_scope.is_empty:
        return None
    parts = list(base_parts)
    if rbac_allowed_folders and rbac_allowed_docs:
        parts.append(
            or_(
                DocumentRow.folder_id.in_(rbac_allowed_folders),
                DocumentRow.id.in_(rbac_allowed_docs),
            )
        )
    elif rbac_allowed_folders:
        parts.append(DocumentRow.folder_id.in_(rbac_allowed_folders))
    elif rbac_allowed_docs:
        parts.append(DocumentRow.id.in_(rbac_allowed_docs))

    if not parsed_scope.scope_all:
        inc_clauses: list[Any] = []
        if parsed_scope.doc_ids:
            inc_clauses.append(DocumentRow.id.in_(parsed_scope.doc_ids))
        if parsed_scope.folder_ids:
            inc_clauses.append(DocumentRow.folder_id.in_(parsed_scope.folder_ids))
        if not inc_clauses:
            return None
        parts.append(or_(*inc_clauses) if len(inc_clauses) > 1 else inc_clauses[0])

    if parsed_scope.excluded_doc_ids:
        parts.append(DocumentRow.id.not_in(parsed_scope.excluded_doc_ids))
    if parsed_scope.excluded_folder_ids:
        parts.append(
            or_(
                DocumentRow.folder_id.is_(None),
                DocumentRow.folder_id.not_in(parsed_scope.excluded_folder_ids),
            )
        )
    return and_(*parts)


def _build_pg_corpus_condition(
    *,
    workspace_owner: str,
    workspace_id: str,
    caller_uid: str,
    ws_scope: ParsedContainerScope,
    include_global_library: bool,
    global_scope: ParsedContainerScope,
    rbac_allowed_folders: tuple[str, ...],
    rbac_allowed_docs: tuple[str, ...],
) -> Any:
    ws_cond = _build_pg_single_container_cond(
        base_parts=[
            DocumentRow.owner_id == workspace_owner,
            DocumentRow.container_type == "workspace",
            DocumentRow.container_id == workspace_id,
        ],
        parsed_scope=ws_scope,
        rbac_allowed_folders=rbac_allowed_folders,
        rbac_allowed_docs=rbac_allowed_docs,
    )
    global_cond = (
        _build_pg_single_container_cond(
            base_parts=[
                DocumentRow.owner_id == caller_uid,
                DocumentRow.container_type == "global_library",
                DocumentRow.default_shared_to_workspaces.is_(True),
            ],
            parsed_scope=global_scope,
        )
        if include_global_library
        else None
    )
    branches = [b for b in (ws_cond, global_cond) if b is not None]
    if len(branches) == 2:
        return or_(*branches)
    if len(branches) == 1:
        return branches[0]
    return false()


MAX_CALCULATION_DOCS = 2000
_MARKED = re.compile(r"\[\d{1,3}\]")
ENGINE_LABEL = "دستیار پژوهش لنز"
REPLY_CUT = "پاسخ به سقف طول رسید و ناتمام ماند. پرسش را کوچک‌تر کنید یا آن را در چند پرسش بپرسید."


# Other files have no pages; the parser stores 1 for them.
PAGED_FORMATS = {"pdf", "pptx"}


def _page_label(payload: dict[str, Any]) -> str:
    """Name the page only when it is known: a guessed page 1 is a wrong citation."""
    page = payload.get("page_start") or payload.get("pageStart")
    return str(payload.get("page_label") or payload.get("pageLabel") or (f"صفحه {page}" if page else ""))


def _candidate_from_rows(chunk: DocumentChunkRow, doc: DocumentRow, **signals: Any) -> CandidateChunk:
    """Build a candidate that Qdrant did not return, with the same payload keys that a Qdrant point has."""
    meta = chunk.metadata_json or {}
    return CandidateChunk(
        chunk_id=chunk.id,
        document_id=doc.id,
        parent_section_id=chunk.parent_section_id,
        text=chunk.text,
        heading=chunk.heading_path,
        llm_context=chunk.llm_context,
        meta=" ".join(str(d) for d in (meta.get("domains") or [])),
        folder_path=doc.folder_path or "",
        title=doc.title,
        is_superseded=doc.is_superseded,
        superseded_by_doc_id=doc.superseded_by_doc_id,
        cross_references=tuple(meta.get("crossReferences") or ()),
        payload={**meta, "container_type": doc.container_type, "page_start": chunk.page_start},
        **signals,
    )


def _abstained(reason: str, plan: QueryPlan, embedding_error: str | None = None) -> dict[str, Any]:
    """Refuse without evidence, in the same shape as an answer."""
    return {
        "content": reason,
        "thinkingSummary": "پاسخی ساخته نشد، چون شواهد کافی در دسترس نبود."
        + (f" {embedding_error}" if embedding_error else ""),
        "citations": [],
        "engineLabel": ENGINE_LABEL,
        "queryPlan": _query_plan(plan),
        "embeddingError": embedding_error,
        "abstained": True,
        "abstentionReason": reason,
        "sourceDocumentIds": [],
    }


def _query_plan(plan: QueryPlan) -> dict[str, Any]:
    return {
        "intent": plan.intent,
        "resolvedQuery": plan.resolved_query,
        "lexicalVariants": list(dict.fromkeys(tokenize_zero_norm(plan.resolved_query)))[:12],
        "semanticWeight": plan.semantic_weight,
        "subQueries": list(plan.sub_queries),
        "targetDomains": list(plan.target_domains),
        "needsMathEngine": plan.needs_math_engine,
        "needsGraphPpr": plan.needs_graph_ppr,
    }


def _math_computation(m: MathResult) -> dict[str, Any]:
    unit = m.unit or m.currency
    return {
        "operation": "pct_change" if m.operation == "growth_pct" else m.operation,
        "metricLabel": m.metric,
        "resultValue": float(m.result),
        "formattedValue": f"{m.result.normalize():,f} {unit}".strip(),
        "unit": m.unit,
        "currency": m.currency,
        "matchedCount": m.operand_count,
        "formulaSummary": m.formula,
        "currencyWarning": m.warning or None,
    }


async def _emit_stage(cb: StageCallback | None, stage: str, detail: dict[str, Any]) -> None:
    if cb is not None:
        try:
            await cb(stage, detail)
        except Exception:
            pass


async def execute_research_pipeline(
    *,
    owner_id: str,
    workspace_id: str,
    query: str,
    mode: str,
    mentioned_doc_ids: list[str],
    mentioned_folder_ids: list[str],
    include_global_library: bool,
    rag_config: dict[str, Any],
    air_gapped: bool | None,
    history: list[dict[str, str]],
    session_factory: Any,
    qdrant: QdrantVectorStore | None,
    redis_client: Any | None,
    on_stage: StageCallback | None = None,
) -> dict[str, Any]:
    """Execute Query Plan -> 3-Tier Qdrant + PG KG PPR Recall -> Full-Text Hydration -> BM25F+Dense+Graph Rescore -> Abstention -> Rerank -> Small-to-Big & 2-Hop -> PG SQL Analytics -> Grounded Synthesis -> Numeric Audit."""
    # 1. Load workspace policy (fail-closed access & air_gapped), domain profile, prompt templates, active Job Packs, tenant index, RBAC gate, SourceScope, @doc/#folder resolution, and amendment links under RLS.
    rbac_allowed_folders: tuple[str, ...] = ()
    rbac_allowed_docs: tuple[str, ...] = ()
    denied_folders: tuple[str, ...] = ()
    denied_docs: tuple[str, ...] = ()
    superseding_map: dict[str, str] = {}
    workspace_owner = owner_id
    chunks_col = CHUNKS_ALIAS
    sections_col = SECTIONS_ALIAS
    tables_col = TABLES_ALIAS
    active_cosine_floor: float | None = None
    index_dims: int | None = None
    ws_folders: list[dict[str, Any]] = []
    global_folders: list[dict[str, Any]] = []
    ws_scope = ParsedContainerScope(True, (), (), (), ())
    global_scope = ParsedContainerScope(True, (), (), (), ())
    effective_include_global = bool(include_global_library)
    resolved_doc_ids: list[str] = []
    resolved_folder_ids: list[str] = []
    expanded_mention_folder_ids: list[str] = []
    member_gate: Any = None
    member_role: str = "owner"
    has_partial_amendments = False
    prompt_ctx: PromptResolutionContext | None = None
    domain_profile: dict[str, Any] = {}
    plan = plan_query(query, history=history)
    effective_query = plan.resolved_query or query
    sparse_q = encode_sparse_query(effective_query)

    amending_titles: dict[str, str] = {}

    def _readable(doc_id: str, container_type: str, folder_id: str | None) -> bool:
        if container_type != "workspace" or member_role == "owner":
            return True
        ancestors, _ = folder_ancestors(ws_folders, folder_id)
        return is_document_accessible(member_gate, doc_id, folder_id, ancestors)

    async with tenant_session(session_factory, owner_id) as session:
        ws, member_role, member_gate = await require_workspace_read_access(
            session, workspace_id, owner_id
        )
        workspace_owner = ws.owner_id
        if workspace_owner != owner_id:
            # Answers are saved in the workspace, where its owner and other members read them. A member's
            # own library is private, so it is searched only in the member's own workspaces.
            effective_include_global = False
        ws_folders = list(ws.folders or [])
        effective_rag_config, effective_air_gapped = await resolve_model_config(
            session,
            owner_id=ws.owner_id,
            workspace=ws,
            request_rag_config=rag_config,
            request_air_gapped=air_gapped,
        )

        # Load active Job Packs applicable to research/questionnaire & workspace domain.
        packs = await load_active_packs(
            session,
            owner_id=workspace_owner,
            scope="questionnaire" if mode == "questionnaire" else "research",
            domain_key=ws.domain_key,
        )

        prompt_ctx = await load_workspace_prompt_context(
            session,
            owner_id=workspace_owner,
            workspace_id=workspace_id,
            active_pack_rules=packs.instructions,
        )
        domain_profile = prompt_ctx.domain_profile
        plan = plan_query(query, history=history, domain_profile=domain_profile)
        effective_query = plan.resolved_query or query
        sparse_q = encode_sparse_query(effective_query)
        await _emit_stage(
            on_stage,
            "planned",
            {
                "intent": plan.intent,
                "semanticWeight": plan.semantic_weight,
                "domainKey": prompt_ctx.domain_key,
            },
        )

        ws_scope = parse_container_scope(ws.scope, ws_folders)
        raw_gl_policy = ws.global_library_policy if isinstance(ws.global_library_policy, dict) else {}
        if raw_gl_policy.get("enabled") is False:
            effective_include_global = False
        if effective_include_global:
            gl_row = await session.get(GlobalLibraryRow, owner_id)
            global_folders = list((gl_row.folders if gl_row is not None else None) or [])
            global_scope = parse_container_scope(raw_gl_policy.get("scope"), global_folders)

        if member_gate is not None:
            rbac_allowed_folders = tuple(expand_descendant_folder_ids(ws_folders, member_gate.allowed_folder_ids or ()))
            rbac_allowed_docs = tuple(getattr(member_gate, "allowed_document_ids", None) or ())
            denied_folders = tuple(expand_descendant_folder_ids(ws_folders, member_gate.denied_folder_ids or ()))
            denied_docs = tuple(member_gate.denied_document_ids or ())

        # Filter explicit #folder and @doc mentions against collaborator RBAC before searching.
        ws_folder_ids_set = {str(f.get("id")) for f in ws_folders if isinstance(f, dict) and f.get("id")}
        for fid in mentioned_folder_ids:
            if member_role != "owner" and fid in ws_folder_ids_set:
                ancs, _ = folder_ancestors(ws_folders, fid)
                if not is_folder_accessible(member_gate, fid, ancs):
                    continue
            if fid not in resolved_folder_ids:
                resolved_folder_ids.append(fid)

        for did in mentioned_doc_ids:
            if did in denied_docs:
                continue
            if did not in resolved_doc_ids:
                resolved_doc_ids.append(did)

        if plan.mentioned_folder_tokens and not resolved_folder_ids:
            folder_tokens_lc = [t.lower() for t in plan.mentioned_folder_tokens]
            for folder in ws_folders:
                if not isinstance(folder, dict):
                    continue
                fid = str(folder.get("id") or "")
                fname = str(folder.get("name") or "").lower()
                if not fid or not any(tok == fid.lower() or tok in fname for tok in folder_tokens_lc):
                    continue
                if member_role != "owner":
                    ancs, _ = folder_ancestors(ws_folders, fid)
                    if not is_folder_accessible(member_gate, fid, ancs):
                        continue
                resolved_folder_ids.append(fid)

        idx_row = (
            await session.execute(
                select(EmbeddingIndexRow)
                .where(EmbeddingIndexRow.owner_id == workspace_owner, EmbeddingIndexRow.status == "active")
                .order_by(EmbeddingIndexRow.created_at.desc())
                .limit(1)
            )
        ).scalar_one_or_none()
        if idx_row is not None and idx_row.chunks_collection:
            chunks_col = idx_row.chunks_collection
            sections_col = idx_row.sections_collection or SECTIONS_ALIAS
            tables_col = idx_row.tables_collection or TABLES_ALIAS
            active_cosine_floor = float(idx_row.cosine_floor)
            index_dims = idx_row.dimensions

        scope_doc_cond = _build_pg_corpus_condition(
            workspace_owner=workspace_owner,
            workspace_id=workspace_id,
            caller_uid=owner_id,
            ws_scope=ws_scope,
            include_global_library=effective_include_global,
            global_scope=global_scope,
            rbac_allowed_folders=rbac_allowed_folders,
            rbac_allowed_docs=rbac_allowed_docs,
        )

        # If caller explicitly passed denied/inaccessible @doc IDs, verify they are accessible.
        if resolved_doc_ids and member_role != "owner":
            verify_rows = (
                await session.execute(
                    select(DocumentRow.id, DocumentRow.container_type, DocumentRow.folder_id).where(
                        DocumentRow.id.in_(resolved_doc_ids),
                        scope_doc_cond,
                        DocumentRow.is_deleted.is_(False),
                    )
                )
            ).all()
            permitted_explicit: list[str] = []
            for d_id, c_type, f_id in verify_rows:
                if c_type == "workspace":
                    ancs, _ = folder_ancestors(ws_folders, f_id)
                    if not is_document_accessible(member_gate, str(d_id), f_id, ancs):
                        continue
                permitted_explicit.append(str(d_id))
            resolved_doc_ids = permitted_explicit

        if plan.mentioned_doc_tokens and not resolved_doc_ids:
            doc_candidates = (
                await session.execute(
                    select(DocumentRow.id, DocumentRow.title, DocumentRow.container_type, DocumentRow.folder_id).where(
                        scope_doc_cond,
                        DocumentRow.is_deleted.is_(False),
                    ).limit(200)
                )
            ).all()
            doc_tokens_lc = [t.lower() for t in plan.mentioned_doc_tokens]
            for d_id, d_title, c_type, f_id in doc_candidates:
                title_lc = str(d_title or "").lower()
                id_lc = str(d_id).lower()
                if not any(tok == id_lc or tok in title_lc for tok in doc_tokens_lc):
                    continue
                if c_type == "workspace" and member_role != "owner":
                    ancs, _ = folder_ancestors(ws_folders, f_id)
                    if not is_document_accessible(member_gate, str(d_id), f_id, ancs):
                        continue
                resolved_doc_ids.append(str(d_id))

        doc_links = (
            await session.execute(
                select(
                    DocumentRow.id,
                    DocumentRow.supersedes_doc_id,
                    DocumentRow.title,
                    DocumentRow.container_type,
                    DocumentRow.folder_id,
                ).where(
                    scope_doc_cond,
                    DocumentRow.supersedes_doc_id.is_not(None),
                    DocumentRow.is_deleted.is_(False),
                )
            )
        ).all()
        doc_links = [r for r in doc_links if _readable(str(r[0]), r[3], r[4])]
        superseding_map = build_superseding_document_map(
            [(str(r[0]), str(r[1])) for r in doc_links if r[1]]
        )
        amending_titles = {str(r[0]): str(r[2] or "") for r in doc_links}
        has_partial_amendments = any(
            any(tok in str(r[2] or "") for tok in ("الحاقیه", "اصلاحیه", "تبصره", "متمم", "amendment", "addendum"))
            for r in doc_links
        )

    all_scope_folders = [*ws_folders, *global_folders]
    expanded_mention_folder_ids = expand_descendant_folder_ids(all_scope_folders, resolved_folder_ids)

    # Short-circuit cleanly when both workspace & global scopes are completely deselected,
    # or when explicit @doc/#folder mentions were all blocked/inaccessible.
    corpus_empty = ws_scope.is_empty and ((not effective_include_global) or global_scope.is_empty)
    explicit_mentions_requested = bool(mentioned_doc_ids or mentioned_folder_ids)
    explicit_mentions_empty = explicit_mentions_requested and not resolved_doc_ids and not resolved_folder_ids
    if corpus_empty or explicit_mentions_empty:
        reason = (
            "به اسناد یا پوشه‌های ارجاع‌شده دسترسی ندارید."
            if explicit_mentions_empty
            else "هیچ سند یا پوشه‌ای در دامنه پژوهش فعال انتخاب نشده است."
        )
        return _abstained(reason, plan)

    # Optional LLM-assisted coreference & multi-domain decomposition using resolved workspace policy & dynamic query_planner prompt.
    if history or len(plan.target_domains) >= 2 or plan.intent in {"multi_hop_comparison", "analytical_computation"}:
        qp_resolved = (
            resolve_stage_prompt(
                "query_planner",
                prompt_ctx,
                runtime_vars={"question": query},
            )
            if prompt_ctx is not None
            else None
        )
        plan = await plan_query_async(
            query,
            history=history,
            rag_config=effective_rag_config,
            air_gapped=effective_air_gapped,
            domain_profile=domain_profile,
            system_prompt_override=qp_resolved.system_rendered if qp_resolved else None,
            user_prompt_override=qp_resolved.user_rendered if qp_resolved and qp_resolved.source != "system_default" else None,
        )
        effective_query = plan.resolved_query or query
        sparse_q = encode_sparse_query(effective_query)

    # 2. Compute dense query vectors (resolved main query + multi-hop/multi-domain sub-queries).
    dense_q: list[float] | None = None
    embedding_error: str | None = None
    sub_queries = [sq for sq in plan.sub_queries if sq and sq != effective_query][:3] if len(plan.sub_queries) > 1 else []
    dense_sub_queries: list[list[float] | None] = [None] * len(sub_queries)

    embed_runner = str(effective_rag_config.get("embeddingRunnerKind") or "openai_compatible")
    embed_url = str(effective_rag_config.get("embeddingBaseUrl") or "")
    embed_model = str(effective_rag_config.get("embeddingModelId") or "")
    embed_dims = int(effective_rag_config.get("embeddingDimensions") or 768)
    q_prefix = str(effective_rag_config.get("embeddingQueryPrefix") or "")

    if index_dims is None and qdrant is not None:
        index_dims = QdrantSettings().default_dimensions
    if index_dims is not None and embed_model and embed_dims != index_dims:
        # Qdrant refuses the whole search for a vector of another size, words included.
        embedding_error = f"ابعاد مدل تعبیه ({embed_dims}) با نمایه فعال ({index_dims}) یکی نیست؛ جست‌وجوی معنایی انجام نشد."
        logger.warning("Skipped dense search (ws=%s): model has %s dimensions, index has %s", workspace_id, embed_dims, index_dims)
    elif embed_model and (embed_url or embed_runner == "gemini"):
        try:
            texts_to_embed = [effective_query, *sub_queries]
            vecs = await embed_texts(
                texts=texts_to_embed,
                runner_kind=embed_runner,
                base_url=embed_url,
                model_id=embed_model,
                dimensions=embed_dims,
                send_dimensions_param=bool(effective_rag_config.get("embeddingSendDimensions", True)),
                prefix=q_prefix,
                air_gapped=effective_air_gapped,
                redis_client=redis_client,
                user_allowlist=user_allowlist_from(effective_rag_config),
            )
            if vecs:
                dense_q = vecs[0]
                for i in range(len(sub_queries)):
                    if i + 1 < len(vecs):
                        dense_sub_queries[i] = vecs[i + 1]
        except Exception as exc:
            logger.warning("Query dense embedding failed; falling back to BM25 sparse retrieval: %s", exc)
            # The exception names internal addresses, so it stays in the log.
            embedding_error = "مدل بردارسازی پاسخ نداد؛ فقط جست‌وجوی واژه‌ای انجام شد."
            dense_q = None

    scope = SearchScopeFilter(
        owner_id=workspace_owner,
        global_owner_id=owner_id,
        workspace_id=workspace_id,
        include_global_library=effective_include_global,
        allowed_doc_ids=tuple(resolved_doc_ids),
        allowed_folder_ids=tuple(resolved_folder_ids),
        rbac_allowed_folder_ids=rbac_allowed_folders,
        rbac_allowed_doc_ids=rbac_allowed_docs,
        denied_folder_ids=denied_folders,
        denied_doc_ids=denied_docs,
        workspace_scope_all=ws_scope.scope_all,
        workspace_scope_folder_ids=ws_scope.folder_ids,
        workspace_scope_doc_ids=ws_scope.doc_ids,
        workspace_excluded_folder_ids=ws_scope.excluded_folder_ids,
        workspace_excluded_doc_ids=ws_scope.excluded_doc_ids,
        global_scope_all=global_scope.scope_all,
        global_scope_folder_ids=global_scope.folder_ids,
        global_scope_doc_ids=global_scope.doc_ids,
        global_excluded_folder_ids=global_scope.excluded_folder_ids,
        global_excluded_doc_ids=global_scope.excluded_doc_ids,
        # Keep base documents visible alongside clause-level amendments so unamended clauses remain retrievable.
        include_superseded=plan.include_superseded or has_partial_amendments,
    )

    # 3. Parallel 3-tier Qdrant recall (chunks + multi-hop/domain sub-queries + tables + sections).
    await _emit_stage(on_stage, "recalling", {"includeGlobalLibrary": effective_include_global})
    candidates: list[CandidateChunk] = []
    matched_table_ids: list[str] = []
    section_overviews: list[tuple[str, str]] = []
    section_score_by_id: dict[str, float] = {}
    failed_branches: list[str] = []
    qdrant_answered = False

    if qdrant is not None:
        task_labels: list[str] = ["chunks"]
        tasks: list[Any] = [
            qdrant.hybrid_search_chunks(
                scope=scope,
                dense_query=dense_q,
                sparse_query=sparse_q,
                limit=60,
                group_by_doc=(plan.intent == "multi_hop_comparison"),
                collection_name=chunks_col,
            )
        ]
        for idx, sub_q in enumerate(sub_queries):
            task_labels.append("chunks_sub")
            tasks.append(
                qdrant.hybrid_search_chunks(
                    scope=scope,
                    dense_query=dense_sub_queries[idx],
                    sparse_query=encode_sparse_query(sub_q),
                    limit=24,
                    group_by_doc=True,
                    group_size=2,
                    collection_name=chunks_col,
                )
            )
        if plan.needs_table_tier:
            task_labels.append("tables")
            tasks.append(
                qdrant.hybrid_search_tier(
                    tier="tables",
                    scope=scope,
                    dense_query=dense_q,
                    sparse_query=sparse_q,
                    limit=10,
                    collection_name=tables_col,
                )
            )
        if plan.needs_section_tier:
            task_labels.append("sections")
            tasks.append(
                qdrant.hybrid_search_tier(
                    tier="sections",
                    scope=scope,
                    dense_query=dense_q,
                    sparse_query=sparse_q,
                    limit=10,
                    collection_name=sections_col,
                )
            )

        results = await asyncio.gather(*tasks, return_exceptions=True)
        chunk_hit_groups: list[list[Any]] = []
        for label, res in zip(task_labels, results):
            if isinstance(res, BaseException):
                logger.warning("Search branch %s failed (ws=%s): %s", label, workspace_id, res)
                failed_branches.append(label)
                continue
            if not res:
                continue
            if label.startswith("chunks"):
                qdrant_answered = True
                chunk_hit_groups.append(res)
            elif label == "tables":
                for hit in res:
                    matched_table_ids.append(hit.entity_id)
            elif label == "sections":
                max_sec_score = max((float(h.score or 0.0) for h in res), default=1.0) or 1.0
                for hit in res:
                    p = hit.payload or {}
                    norm_sec = min(1.0, max(0.0, float(hit.score or 0.0) / max_sec_score))
                    section_score_by_id[str(hit.entity_id)] = max(section_score_by_id.get(str(hit.entity_id), 0.0), norm_sec)
                    summary_txt = str(p.get("summary") or "").strip()
                    if summary_txt:
                        section_overviews.append(
                            (hit.document_id, f"- {p.get('heading_path') or 'بخش'}: {summary_txt}")
                        )

        chunk_hits = merge_dedup_hits(chunk_hit_groups)[:60]
        # Hydrate full verbatim chunk text from PostgreSQL BEFORE Stage 4 lexical rescoring & reranking.
        hydrated_pool: dict[str, tuple[str, str]] = {}
        if chunk_hits:
            hit_ids = [h.entity_id for h in chunk_hits]
            async with tenant_session(session_factory, owner_id) as session:
                pool_rows = (
                    await session.execute(
                        select(
                            DocumentChunkRow.id,
                            DocumentChunkRow.text,
                            DocumentChunkRow.llm_context,
                            DocumentRow.id,
                            DocumentRow.container_type,
                            DocumentRow.folder_id,
                        )
                        .join(DocumentRow, DocumentRow.id == DocumentChunkRow.document_id)
                        .where(
                            DocumentChunkRow.id.in_(hit_ids),
                            DocumentRow.is_deleted.is_(False),
                        )
                    )
                ).all()
                for cid, full_txt, llm_ctx, d_id, c_type, f_id in pool_rows:
                    if not _readable(str(d_id), c_type, f_id):
                        continue
                    hydrated_pool[str(cid)] = (str(full_txt or ""), str(llm_ctx or ""))

        for hit in chunk_hits:
            # Strict fail-closed RBAC hydration: NEVER fall back to Qdrant text_preview if PG RLS hid the chunk.
            hydrated = hydrated_pool.get(hit.entity_id)
            if hydrated is None:
                continue
            full_txt, db_llm_ctx = hydrated
            p = hit.payload
            raw_years = p.get("jalali_years") or ()
            years_tuple = tuple(int(y) for y in raw_years if isinstance(y, int))
            parent_sid = p.get("parent_section_id")
            candidates.append(
                CandidateChunk(
                    chunk_id=hit.entity_id,
                    document_id=hit.document_id,
                    parent_section_id=parent_sid,
                    text=full_txt,
                    heading=str(p.get("heading_path") or ""),
                    llm_context=db_llm_ctx or str(p.get("llm_context") or ""),
                    meta=" ".join(str(d) for d in (p.get("domains") or [])),
                    folder_path=str(p.get("folder_path") or ""),
                    title=str(p.get("document_title") or ""),
                    dense_cosine=float(hit.dense_score) if hit.dense_score is not None else 0.0,
                    qdrant_rrf_score=float(hit.score) if hit.score is not None else 0.0,
                    sparse_score=float(hit.sparse_score) if getattr(hit, "sparse_score", None) is not None else 0.0,
                    jalali_year=p.get("jalali_year") if isinstance(p.get("jalali_year"), int) else None,
                    jalali_years=years_tuple,
                    is_superseded=bool(p.get("is_superseded", False)),
                    superseded_by_doc_id=p.get("superseded_by_doc_id"),
                    triage_score=float(p.get("triage_score", 1.0)),
                    cross_references=tuple(p.get("cross_references") or ()),
                    parent_section_boost=section_score_by_id.get(str(parent_sid), 0.0) if parent_sid else 0.0,
                    payload=p,
                )
            )

    def _build_pg_base_filters(*, include_superseded_flag: bool) -> list[Any]:
        container_cond = _build_pg_corpus_condition(
            workspace_owner=workspace_owner,
            workspace_id=workspace_id,
            caller_uid=owner_id,
            ws_scope=ws_scope,
            include_global_library=effective_include_global,
            global_scope=global_scope,
            rbac_allowed_folders=rbac_allowed_folders,
            rbac_allowed_docs=rbac_allowed_docs,
        )
        filters: list[Any] = [DocumentRow.is_deleted.is_(False), container_cond]
        if not include_superseded_flag:
            filters.append(DocumentRow.is_superseded.is_(False))
        if resolved_doc_ids and expanded_mention_folder_ids:
            filters.append(
                or_(
                    DocumentRow.id.in_(resolved_doc_ids),
                    DocumentRow.folder_id.in_(expanded_mention_folder_ids),
                )
            )
        elif resolved_doc_ids:
            filters.append(DocumentRow.id.in_(resolved_doc_ids))
        elif expanded_mention_folder_ids:
            filters.append(DocumentRow.folder_id.in_(expanded_mention_folder_ids))
        if denied_docs:
            filters.append(DocumentRow.id.not_in(denied_docs))
        if denied_folders:
            filters.append(
                or_(DocumentRow.folder_id.is_(None), DocumentRow.folder_id.not_in(denied_folders))
            )
        return filters

    # Scoped PostgreSQL lexical fallback when Qdrant is unavailable or empty (with lexical token ILIKE filtering).
    if not candidates:
        async with tenant_session(session_factory, owner_id) as session:
            base_filters = _build_pg_base_filters(
                include_superseded_flag=plan.include_superseded or has_partial_amendments
            )

            query_tokens = [t for t in tokenize_zero_norm(effective_query) if len(t) >= 2][:8]
            rows = []
            if query_tokens:
                def _esc_like(s: str) -> str:
                    return s.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")

                token_exprs = [
                    or_(
                        DocumentChunkRow.text.ilike(f"%{_esc_like(tok)}%", escape="\\"),
                        DocumentChunkRow.heading_path.ilike(f"%{_esc_like(tok)}%", escape="\\"),
                        DocumentRow.title.ilike(f"%{_esc_like(tok)}%", escape="\\"),
                    )
                    for tok in query_tokens
                ]
                match_score = sum(case((expr, 1), else_=0) for expr in token_exprs)
                lexical_stmt = (
                    select(DocumentChunkRow, DocumentRow)
                    .join(DocumentRow, DocumentRow.id == DocumentChunkRow.document_id)
                    .where(*base_filters, or_(*token_exprs))
                    .order_by(match_score.desc(), DocumentRow.updated_at.desc())
                    .limit(60)
                )
                rows = (await session.execute(lexical_stmt)).all()

            candidates.extend(
                _candidate_from_rows(chk, doc)
                for chk, doc in rows
                if _readable(doc.id, doc.container_type, doc.folder_id)
            )

    # 3.5. PostgreSQL Dual-Node Knowledge Graph (HippoRAG 2 PPR) + Cross-Reference Expansion.
    graph_paths: list[str] = []
    graph_doc_ids: list[str] = []
    kg_resolved_xref_chunks: tuple[str, ...] = ()
    should_run_kg = bool(
        plan.needs_graph_ppr
        or plan.intent in {"multi_hop_comparison", "amendment_audit", "math_proof_lookup"}
        or any(c.cross_references for c in candidates[:12])
    )
    if should_run_kg and candidates:
        try:
            async with tenant_session(session_factory, owner_id) as session:
                kg_filters = _build_pg_base_filters(
                    include_superseded_flag=plan.include_superseded or has_partial_amendments
                )
                graph_doc_ids = [
                    str(d_id)
                    for d_id, c_type, f_id in (
                        await session.execute(
                            select(DocumentRow.id, DocumentRow.container_type, DocumentRow.folder_id)
                            .where(*kg_filters)
                            .order_by(DocumentRow.updated_at.desc())
                            .limit(300)
                        )
                    ).all()
                    if _readable(str(d_id), c_type, f_id)
                ]
                if graph_doc_ids:
                    kg_res = await query_kg_subgraph_pg(
                        session,
                        document_ids=graph_doc_ids,
                        query=effective_query,
                        seed_chunk_ids=[c.chunk_id for c in candidates[:12]],
                    )
                    graph_paths = list(kg_res.relational_paths)
                    kg_resolved_xref_chunks = kg_res.resolved_cross_ref_chunk_ids
                    existing_cids = {c.chunk_id for c in candidates}
                    extra_ids = [
                        cid
                        for cid in [*list(kg_res.resolved_cross_ref_chunk_ids[:6]), *list(kg_res.ranked_chunk_scores.keys())[:8]]
                        if cid not in existing_cids
                    ][:8]
                    if extra_ids:
                        extra_rows = (
                            await session.execute(
                                select(DocumentChunkRow, DocumentRow)
                                .join(DocumentRow, DocumentRow.id == DocumentChunkRow.document_id)
                                .where(
                                    DocumentChunkRow.id.in_(extra_ids),
                                    DocumentRow.is_deleted.is_(False),
                                )
                            )
                        ).all()
                        candidates.extend(
                            _candidate_from_rows(
                                chk,
                                doc,
                                graph_ppr_score=float(kg_res.ranked_chunk_scores.get(chk.id, 0.35)),
                                parent_section_boost=section_score_by_id.get(str(chk.parent_section_id), 0.0),
                            )
                            for chk, doc in extra_rows
                            if _readable(doc.id, doc.container_type, doc.folder_id)
                        )
                    if kg_res.ranked_chunk_scores:
                        candidates = [
                            replace(c, graph_ppr_score=float(kg_res.ranked_chunk_scores.get(c.chunk_id, c.graph_ppr_score)))
                            for c in candidates
                        ]
        except Exception as kg_exc:
            logger.warning("Knowledge Graph PPR expansion skipped (ws=%s): %s", workspace_id, kg_exc)

    # 4. Exact top-60 parity rescoring -> Abstention Gate (BEFORE sigmoid rerank!) -> 2-stage Reranker cascade.
    await _emit_stage(on_stage, "scoring", {"candidateCount": len(candidates)})
    cosine_floor = float(
        effective_rag_config.get("calibratedCosineFloor")
        if effective_rag_config.get("calibratedCosineFloor") is not None
        else (active_cosine_floor if active_cosine_floor is not None else 0.32)
    )
    top_k = int(effective_rag_config.get("topK") or 8)
    rerank_pool_k = min(40, max(top_k * 3, 24))
    base_ranked = rescore_hybrid_candidates(
        query=effective_query,
        candidates=candidates,
        # Without a question vector every passage has a meaning score of zero.
        semantic_weight=plan.semantic_weight if dense_q is not None else 0.0,
        cosine_floor=cosine_floor,
        target_jalali_year=plan.jalali_year,
        target_jalali_years=plan.jalali_years,
        top_k=rerank_pool_k,
        # From Postgres: the search index learns about a new amendment only at its next sync.
        superseded_by=superseding_map,
    )

    # Gate on base hybrid lexical/semantic evidence BEFORE cross-encoder sigmoid blending can inflate noise.
    abstention = evaluate_abstention_gate(base_ranked)
    # "Summarise this document" shares no words with the document. A document that the user named is evidence.
    if abstention.abstain and not (base_ranked and mentioned_doc_ids):
        reason = abstention.reason or "در سندهای انتخاب‌شده متنی که به این پرسش پاسخ دهد پیدا نشد."
        if dense_q is None and not embedding_error:
            # Keyword search finds a passage only by its own words; the person should know why nothing came up.
            reason += " جست‌وجوی معنایی فعال نیست؛ پرسش را با واژه‌های خود سند بنویسید یا در تنظیمات یک مدل تعبیه انتخاب کنید."
        return _abstained(reason, plan, embedding_error)

    ranked, rerank_failed = await rerank_cascade(
        query=effective_query,
        ranked=base_ranked,
        rag_config=effective_rag_config,
        air_gapped=effective_air_gapped,
        top_k=rerank_pool_k,
    )
    # The reranker scores each passage alone, so it cannot know which of two texts is in force.
    ranked = limit_per_document(amendments_first(ranked, superseding_map), top_k)

    # 5. Hydrate ±1 neighbors, Small-to-Big parent sections, document-wide glossary, bounded 2-hop gap fill, matched tables, and PostgreSQL SQL analytics.
    await _emit_stage(on_stage, "hydrating", {"rankedCount": len(ranked)})
    cited_doc_ids = list({item.candidate.document_id for item in ranked})
    amendment_warnings: list[str] = []
    for doc_id in list(cited_doc_ids):
        latest = superseding_map.get(doc_id)
        if latest and latest not in cited_doc_ids:
            old_title = next(i.candidate.title for i in ranked if i.candidate.document_id == doc_id)
            amendment_warnings.append(f"سند «{old_title}» با نسخه جدیدتر «{amending_titles.get(latest, '')}» جایگزین شده است.")
            cited_doc_ids.append(latest)

    hydrated_texts: dict[str, str] = {item.candidate.chunk_id: item.candidate.text for item in ranked}
    neighbor_context_by_chunk: dict[str, str] = {}
    hydrated_parent_blocks: list[str] = []
    glossary_notes: list[str] = []
    table_blocks: list[str] = []
    # Section or document id to the text of it that the model sees besides the passages.
    shown_beside: dict[str, list[str]] = defaultdict(list)
    math_results: list[MathResult] = []
    section_summaries: list[str] = []
    source_doc_ids: set[str] = set()
    analytics_engine = "none"
    hop_count = 1

    async with tenant_session(session_factory, owner_id) as session:
        # Bounded 2-Hop CRAG Sufficiency Check: pull missing resolved cross-referenced chunks or missing domain evidence (max 1 extra hop).
        ranked_chunk_ids = {item.candidate.chunk_id for item in ranked}
        missing_xref_ids = [cid for cid in kg_resolved_xref_chunks if cid not in ranked_chunk_ids][:3]
        retrieved_domains = {
            canonical_domain(str(d))
            for item in ranked
            for d in ((item.candidate.payload or {}).get("domains") or item.candidate.meta.split())
            if d
        }
        missing_domains = [d for d in plan.target_domains if d not in retrieved_domains]
        if missing_xref_ids or (len(plan.target_domains) >= 2 and missing_domains):
            hop2_added: list[ScoredCandidate] = []
            if missing_xref_ids:
                xr_rows = (
                    await session.execute(
                        select(DocumentChunkRow, DocumentRow)
                        .join(DocumentRow, DocumentRow.id == DocumentChunkRow.document_id)
                        .where(DocumentChunkRow.id.in_(missing_xref_ids), DocumentRow.is_deleted.is_(False))
                    )
                ).all()
                for chk, doc in xr_rows:
                    if not _readable(doc.id, doc.container_type, doc.folder_id):
                        continue
                    hop2_cand = _candidate_from_rows(chk, doc)
                    hop2_added.append(ScoredCandidate(hop2_cand, 0.55, 0.5, 0.5, 0.5, 1.0))
                    ranked_chunk_ids.add(chk.id)
                    hydrated_texts[chk.id] = chk.text
                    if doc.id not in cited_doc_ids:
                        cited_doc_ids.append(doc.id)
            if len(plan.target_domains) >= 2 and missing_domains:
                # Hop-2 multi-domain CRAG gap fill: pull RBAC-checked chunks matching each missing domain.
                domain_filters = _build_pg_base_filters(
                    include_superseded_flag=plan.include_superseded or has_partial_amendments
                )
                dom_rows = (
                    await session.execute(
                        select(DocumentChunkRow, DocumentRow)
                        .join(DocumentRow, DocumentRow.id == DocumentChunkRow.document_id)
                        .where(*domain_filters, DocumentChunkRow.id.not_in(list(ranked_chunk_ids)))
                        .order_by(DocumentRow.updated_at.desc(), DocumentChunkRow.position.asc())
                        .limit(80)
                    )
                ).all()
                filled_domains: set[str] = set()
                for chk, doc in dom_rows:
                    if not _readable(doc.id, doc.container_type, doc.folder_id):
                        continue
                    chk_domains = {canonical_domain(str(d)) for d in ((chk.metadata_json or {}).get("domains") or []) if d}
                    hit_missing = [d for d in missing_domains if d in chk_domains and d not in filled_domains]
                    if not hit_missing:
                        continue
                    filled_domains.update(hit_missing)
                    hop2_cand = _candidate_from_rows(chk, doc)
                    hop2_added.append(ScoredCandidate(hop2_cand, 0.52, 0.48, 0.48, 0.45, 1.0))
                    ranked_chunk_ids.add(chk.id)
                    hydrated_texts[chk.id] = chk.text
                    if doc.id not in cited_doc_ids:
                        cited_doc_ids.append(doc.id)
                    if len(filled_domains) >= len(missing_domains) or len(hop2_added) >= 3:
                        break
            if hop2_added:
                hop_count = 2
                ranked = [*ranked, *hop2_added[:3]]

        chunk_ids = [item.candidate.chunk_id for item in ranked]

        db_chunks = (
            await session.execute(select(DocumentChunkRow).where(DocumentChunkRow.id.in_(chunk_ids)))
        ).scalars().all()
        neighbor_keys: list[tuple[str, int]] = []
        chunk_pos_map: dict[str, tuple[str, int]] = {}
        for c in db_chunks:
            hydrated_texts[c.id] = c.text
            chunk_pos_map[c.id] = (c.document_id, c.position)
            if effective_rag_config.get("enableNeighborExpansion") is False:
                continue
            if c.position > 0:
                neighbor_keys.append((c.document_id, c.position - 1))
            neighbor_keys.append((c.document_id, c.position + 1))

        formats = {
            str(r[0]): str(r[1])
            for r in (
                await session.execute(
                    select(DocumentRow.id, DocumentRow.format).where(DocumentRow.id.in_({c.document_id for c in db_chunks}))
                )
            ).all()
        }

        # Batch-hydrate ±1 adjacent chunks using idx_chunks_doc_position for surrounding context continuity.
        if neighbor_keys:
            neighbor_filters = [
                and_(DocumentChunkRow.document_id == d_id, DocumentChunkRow.position == pos)
                for d_id, pos in set(neighbor_keys)
            ]
            adj_rows = (
                await session.execute(select(DocumentChunkRow).where(or_(*neighbor_filters)))
            ).scalars().all()
            adj_lookup = {(r.document_id, r.position): r.text for r in adj_rows}
            for cid, (d_id, pos) in chunk_pos_map.items():
                prev_txt = adj_lookup.get((d_id, pos - 1), "")
                next_txt = adj_lookup.get((d_id, pos + 1), "")
                parts = [p[:480] for p in (prev_txt, next_txt) if p]
                if parts:
                    neighbor_context_by_chunk[cid] = " … ".join(parts)

        # Small-to-Big Parent Section Hydration (keeps full theorems+proofs, clauses+provisos, clinical panels intact).
        sec_hit_counts: dict[str, int] = {}
        priority_parent_secs: list[str] = []
        for item in ranked:
            sid = item.candidate.parent_section_id
            if not sid:
                continue
            sec_hit_counts[sid] = sec_hit_counts.get(sid, 0) + 1
            p_meta = item.candidate.payload or {}
            is_atomic_domain = bool(
                p_meta.get("has_math")
                or p_meta.get("hasMath")
                or p_meta.get("block_type") in {"math", "table"}
                or p_meta.get("blockType") in {"math", "table"}
                or plan.intent == "math_proof_lookup"
            )
            if (sec_hit_counts[sid] >= 2 or is_atomic_domain) and sid not in priority_parent_secs:
                priority_parent_secs.append(sid)

        if priority_parent_secs:
            parent_rows = (
                await session.execute(
                    select(DocumentSectionRow).where(DocumentSectionRow.id.in_(priority_parent_secs[:3]))
                )
            ).scalars().all()
            for psec in parent_rows:
                hydrated_parent_blocks.append(
                    f"بخش کامل ({psec.heading_path or 'بخش'}):\n{psec.text[:3800]}"
                )
                shown_beside[psec.id].append(psec.text[:3800])

        # Document-wide Glossary Binding: load definedTerms across ALL sections of cited documents, bind only terms used in retrieved chunks.
        if cited_doc_ids:
            all_doc_secs = (
                await session.execute(
                    select(DocumentSectionRow.schema_json).where(
                        DocumentSectionRow.document_id.in_(cited_doc_ids[:10])
                    )
                )
            ).scalars().all()
            doc_glossary_entries: list[dict[str, str]] = []
            seen_terms: set[str] = set()
            for s_json in all_doc_secs:
                for term_obj in (s_json or {}).get("definedTerms") or []:
                    if isinstance(term_obj, dict) and term_obj.get("term"):
                        t_name = str(term_obj["term"]).strip()
                        t_def = str(term_obj.get("definition") or "").strip()
                        if t_name and t_def and t_name not in seen_terms:
                            seen_terms.add(t_name)
                            doc_glossary_entries.append({"term": t_name, "definition": t_def})
            combined_evidence_for_glossary = effective_query + "\n" + "\n".join(
                hydrated_texts.get(item.candidate.chunk_id) or item.candidate.text for item in ranked
            )
            bound_defs = bind_glossary_for_text(combined_evidence_for_glossary, doc_glossary_entries, max_terms=10)
            for b in bound_defs:
                glossary_notes.append(f"«{b['term']}»: {b['definition']}")

        section_docs = {doc_id for doc_id, _ in section_overviews[:6]}
        if section_docs:
            # The folder in a vector point can be out of date, so ask Postgres before the text reaches the prompt.
            readable = {
                str(d_id)
                for d_id, c_type, f_id in (
                    await session.execute(
                        select(DocumentRow.id, DocumentRow.container_type, DocumentRow.folder_id).where(
                            DocumentRow.id.in_(section_docs), DocumentRow.is_deleted.is_(False)
                        )
                    )
                ).all()
                if _readable(str(d_id), c_type, f_id)
            }
            section_summaries = [line for doc_id, line in section_overviews[:6] if doc_id in readable]
            source_doc_ids |= section_docs & readable

        if graph_paths:
            source_doc_ids.update(
                (await session.execute(select(KgEdgeRow.document_id).where(KgEdgeRow.document_id.in_(graph_doc_ids)).distinct())).scalars()
            )

        if matched_table_ids:
            db_tables = (
                await session.execute(
                    select(ExtractedTableRow, DocumentRow.container_type, DocumentRow.folder_id)
                    .join(DocumentRow, DocumentRow.id == ExtractedTableRow.document_id)
                    .where(
                        ExtractedTableRow.id.in_(matched_table_ids[:5]),
                        DocumentRow.is_deleted.is_(False),
                    )
                )
            ).all()
            for tbl, c_type, f_id in db_tables:
                if not _readable(tbl.document_id, c_type, f_id):
                    continue
                if tbl.document_id not in cited_doc_ids:
                    cited_doc_ids.append(tbl.document_id)
                hdr = " | ".join(str(h) for h in (tbl.headers or []))
                scale_note = f" [مقیاس: {tbl.unit_hint} {tbl.currency_hint} ×{tbl.scale_factor}]" if (tbl.scale_factor and tbl.scale_factor != 1.0) or tbl.unit_hint else ""
                sample = "\n".join(
                    " | ".join(str(row.get(h, "")) for h in (tbl.headers or []))
                    for row in (tbl.rows or [])[:8]
                )
                shown_beside[tbl.document_id].append(f"{hdr}\n{sample}")
                table_blocks.append(
                    f"جدول ({tbl.sheet_name}, {tbl.row_count or len(tbl.rows or [])} ردیف){scale_note}: {tbl.table_purpose}\n{hdr}\n{sample}"
                )

        if plan.needs_math_engine:
            # Query ALL active, non-denied, scope-matched documents (not just Top-K cited_doc_ids) so aggregations are complete.
            math_filters = _build_pg_base_filters(
                include_superseded_flag=plan.include_superseded or has_partial_amendments
            )
            math_rows = (
                await session.execute(
                    select(DocumentRow.id, DocumentRow.container_type, DocumentRow.folder_id)
                    .where(*math_filters)
                    .order_by(DocumentRow.updated_at.desc())
                    .limit(MAX_CALCULATION_DOCS + 1)
                )
            ).all()
            if len(math_rows) > MAX_CALCULATION_DOCS:
                amendment_warnings.append(
                    f"هشدار محاسبه: فقط {MAX_CALCULATION_DOCS} سند تازه‌تر در محاسبه عددی به کار رفته است و نتیجه کامل نیست."
                )
            math_doc_ids = [
                str(d_id) for d_id, c_type, f_id in math_rows[:MAX_CALCULATION_DOCS] if _readable(str(d_id), c_type, f_id)
            ]

            # Execute PostgreSQL-native SQL tabular analytics first (handles thousands of rows via GROUP BY / TOP-N / RATIO / MEDIAN / STDDEV).
            if plan.analytics_spec is not None and math_doc_ids:
                try:
                    # A failed statement ends the transaction; the savepoint keeps it for the queries below.
                    async with session.begin_nested():
                        analytics_res = await execute_pg_table_analytics(
                            session,
                            spec=plan.analytics_spec,
                            document_ids=math_doc_ids,
                        )
                    if analytics_res.math_results:
                        math_results.extend(analytics_res.math_results)
                        analytics_engine = analytics_res.engine
                except Exception as pg_ana_exc:
                    logger.warning("PostgreSQL tabular analytics fallback (ws=%s): %s", workspace_id, pg_ana_exc)

            if not math_results:
                facts = await query_sql_numeric_facts(
                    session,
                    document_ids=math_doc_ids,
                    metric_keyword=plan.analytics_spec.metric_keyword if plan.analytics_spec else None,
                    entity_keyword=plan.analytics_spec.entity_keyword if plan.analytics_spec else None,
                    period_year=plan.jalali_year,
                )
                # Never silently drop an explicitly requested period_year to aggregate unrelated years!
                if not facts and plan.jalali_year is not None:
                    amendment_warnings.append(
                        f"هشدار دوره زمانی: هیچ داده عددی برای سال {plan.jalali_year} در اسناد بازیابی‌شده ثبت نشده است."
                    )
                elif facts:
                    analytics_engine = "decimal_fact_math"
                    for op in plan.math_operations or ("sum", "avg"):
                        math_results.extend(compute_fact_math(facts, op, use_normalized_scale=True))

            if math_results:
                source_doc_ids.update(
                    (
                        await session.execute(
                            select(ExtractedFactRow.document_id).where(ExtractedFactRow.document_id.in_(math_doc_ids)).distinct()
                        )
                    ).scalars()
                )

    source_doc_ids.update(cited_doc_ids)

    # 6. Grounded answer synthesis (with prompt boundary escaping) + Post-Generation Numeric Grounding Audit.
    await _emit_stage(on_stage, "synthesizing", {"citations": len(ranked), "mathFacts": len(math_results), "hops": hop_count})
    evidence_blocks: list[str] = []
    citations: list[dict[str, Any]] = []
    for idx, scored in enumerate(ranked, start=1):
        c = scored.candidate
        full_text = hydrated_texts.get(c.chunk_id) or c.text
        neighbor_ctx = neighbor_context_by_chunk.get(c.chunk_id, "")
        p_meta = c.payload or {}
        source_origin = "global" if p_meta.get("container_type") == "global_library" else "workspace"
        page_label = _page_label(p_meta) if formats.get(c.document_id) in PAGED_FORMATS else ""
        amended_by = amending_titles.get(superseding_map.get(c.document_id, "")) or None
        evidence_blocks.append(
            evidence_block(
                idx, title=c.title, heading=c.heading, page_label=page_label, text=full_text,
                neighbour=neighbor_ctx, amended_by=amended_by,
            )
        )
        citations.append(
            {
                "id": f"cit_{idx}",
                "index": idx,
                "documentId": c.document_id,
                "chunkId": c.chunk_id,
                "parentSectionId": c.parent_section_id,
                "documentTitle": c.title,
                "headingPath": c.heading,
                "section": c.heading,
                "folderPath": c.folder_path or None,
                "format": formats.get(c.document_id, "txt"),
                "pageLabel": page_label,
                "supersededByTitle": amended_by,
                "sourceOrigin": source_origin,
                "excerpt": relevant_excerpt(full_text, query, _EXCERPT_CHARS),
                "contextAfter": neighbor_ctx[:360] or None,
                "score": round(scored.final_score * 100),
                "lexicalScore": round(scored.lexical_score * 100),
                "semanticScore": round(scored.semantic_score * 100),
            }
        )

    math_block = "\n".join(
        f"- {m.metric} ({m.operation}): {format_decimal_plain(m.result)} {m.unit} {m.currency} [{m.formula}]"
        for m in math_results[:16]
    )
    glossary_block = "\n".join(glossary_notes[:10])
    amendment_block = "\n".join(amendment_warnings)
    table_context = "\n\n".join(table_blocks[:4])
    section_context = "\n".join(section_summaries[:6])
    parent_sections_context = "\n\n".join(hydrated_parent_blocks[:3])
    graph_relations_context = "\n".join(f"- {p}" for p in graph_paths[:12])

    synthesis_stage = "questionnaire" if mode == "questionnaire" else "research_synthesis"
    resolved_sys = (
        resolve_stage_prompt("research_system", prompt_ctx, runtime_vars={"mode": mode, "question": query})
        if prompt_ctx is not None
        else None
    )
    resolved_synth = (
        resolve_stage_prompt(
            synthesis_stage,
            prompt_ctx,
            runtime_vars={"mode": mode, "question": query},
        )
        if prompt_ctx is not None
        else None
    )
    # The workspace says who answers and what the domain needs. The rules of answering follow it.
    system_instruction = answer_system(
        "\n\n".join(r.system_rendered.strip() for r in (resolved_sys, resolved_synth) if r and r.system_rendered.strip())
    )
    synthesis_prompt = answer_prompt(
        directive=resolved_synth.user_rendered if resolved_synth else "",
        question=query,
        mode=mode,
        history=history,
        blocks=[
            ("retrieved_context", "\n\n".join(evidence_blocks)),
            ("hydrated_parent_sections", parent_sections_context),
            ("graph_relations", graph_relations_context),
            ("matched_tables", table_context),
            ("section_overviews", section_context),
            ("deterministic_math_results", math_block),
            ("bound_definitions", glossary_block),
            ("amendment_warnings", amendment_block),
        ],
    )

    llm_error: str | None = None
    fallback_used = False
    reply_cut = False
    try:
        reply = await generate_text(
            prompt=synthesis_prompt,
            system_instruction=system_instruction,
            rag_config=effective_rag_config,
            air_gapped=effective_air_gapped,
            temperature=0.1,
            max_tokens=2048,
        )
        reply_cut = getattr(reply, "cut", False)
        answer_text = repair_citations(known_citations_only(polish(reply), len(citations)), evidence_blocks)
    except Exception as exc:
        logger.warning("Research LLM synthesis failed (ws=%s); using extractive fallback: %s", workspace_id, exc)
        llm_error = "مدل زبانی پاسخ نداد."
        fallback_used = True
        # Deterministic extractive synthesis fallback in strict Air-Gapped mode with no local LLM.
        answer_text = "مدل زبانی پاسخ نداد؛ این متن فقط گزیده منابع یافته‌شده است:\n\n" + "\n\n".join(
            f"- [{i}] **{c['documentTitle']}**: {c['excerpt']}" for i, c in enumerate(citations[:4], start=1)
        )
        if math_block:
            answer_text += f"\n\n**محاسبات دقیق جدولی:**\n{math_block}"
        if graph_relations_context:
            answer_text += f"\n\n**روابط استخراج‌شده در گراف دانش:**\n{graph_relations_context}"
        if amendment_block:
            answer_text += f"\n\n**هشدار الحاقیه/نسخه جدیدتر:**\n{amendment_block}"
        safety_notice = str(domain_profile.get("safetyNotice") or "").strip()
        if safety_notice and mode != "questionnaire":
            answer_text += f"\n\n> {safety_notice}"

    passages = [
        "\n".join([block, *shown_beside.get(c["parentSectionId"] or "", []), *shown_beside.get(c["documentId"], [])])
        for block, c in zip(evidence_blocks, citations, strict=True)
    ]
    calculated = [m.result for m in math_results]
    checked = check_numbers(
        answer_text,
        passages=passages,
        question="\n".join([query, *(str(h.get("content") or "") for h in history if h.get("role") == "user")]),
        calculated=calculated,
    )
    issues = unsupported(checked)
    numeric_abstained = False
    numeric_warning: str | None = None
    # The fallback text quotes the passages themselves.
    if issues and not fallback_used:
        answer_text = without_unsupported(answer_text, checked)
        numeric_warning = f"جمله‌هایی با عدد {'، '.join(issues[:8])} حذف شد، چون قطعه‌ی منبعشان این عدد را ندارد."
        if _MARKED.search(answer_text) or calculated:
            answer_text = f"{answer_text}\n\n> **⚠️ {numeric_warning}**"
        else:
            numeric_abstained = True
            answer_text = f"پاسخی که منبع داشته باشد به دست نیامد. {numeric_warning} نزدیک‌ترین قطعه‌ها:\n\n" + "\n\n".join(
                f"- [{i}] **{c['documentTitle']}**: {c['excerpt']}" for i, c in enumerate(citations[:4], start=1)
            )
    elif not fallback_used:
        misplaced, subject, nothing_else = numbers_about_something_else(
            question=query,
            answer=answer_text,
            passages=evidence_blocks,
            semantic_scores=[item.semantic_score for item in ranked],
            known=calculated,
        )
        if misplaced:
            numeric_warning = (
                f"عدد {'، '.join(misplaced)} از قطعه‌ای برداشته شده که درباره «{'، '.join(subject[:4])}» نیست."
            )
            if nothing_else and not calculated and dense_q is not None:
                # The answer rests on nothing else, so it answers a question that the documents do not.
                # Without vectors only words say what a passage is about, which is too little to hold an
                # answer back: then the warning below is added and the answer stays.
                numeric_abstained = True
                answer_text = (
                    f"در سندها پاسخی برای این پرسش پیدا نشد. {numeric_warning} نزدیک‌ترین قطعه‌ها:\n\n"
                    + "\n\n".join(f"- [{i}] **{c['documentTitle']}**: {c['excerpt']}" for i, c in enumerate(citations[:4], start=1))
                )
            else:
                answer_text = f"{answer_text}\n\n> **⚠️ {numeric_warning}**"

    if reply_cut:
        answer_text = f"{answer_text}\n\n> **⚠️ {REPLY_CUT}**"

    dense_used = dense_q is not None and qdrant_answered and "chunks" not in failed_branches
    retrieval_mode = "hybrid_dense_bm25f_kg" if (dense_used and graph_paths) else (
        "hybrid_dense_bm25f" if dense_used else "bm25f_lexical_only"
    )
    route = ["جست‌وجوی معنایی و واژگانی" if dense_used else "فقط جست‌وجوی واژگانی"]
    route.append(f"{len(ranked)} قطعه از {len(candidates)} قطعه یافته‌شده در {hop_count} گام")
    if table_blocks:
        route.append(f"{len(table_blocks)} جدول")
    if graph_paths:
        route.append(f"{len(graph_paths)} رابطه از گراف دانش")
    if failed_branches:
        route.append("بخشی از جست‌وجوی برداری پاسخ نداد")
    if rerank_failed:
        route.append("مدل بازچینی پاسخ نداد و ترتیب جست‌وجو ماند")
    if embedding_error:
        route.append(f"خطای مدل تعبیه: {embedding_error}")

    return {
        "content": answer_text,
        "thinkingSummary": "؛ ".join(route) + ".",
        "citations": citations,
        "engineLabel": ENGINE_LABEL,
        "sourceDocumentIds": sorted(source_doc_ids),
        "domainKey": prompt_ctx.domain_key if prompt_ctx else "general",
        "domainName": str(domain_profile.get("name") or ""),
        "promptSource": resolved_synth.source if resolved_synth else "system_default",
        "retrievalMode": retrieval_mode,
        "embeddingError": embedding_error,
        "fallbackUsed": fallback_used,
        "llmError": llm_error,
        "hopCount": hop_count,
        "analyticsEngine": analytics_engine,
        "graphPaths": graph_paths,
        "queryPlan": _query_plan(plan),
        "abstained": numeric_abstained,
        "abstentionReason": numeric_warning if numeric_abstained else None,
        "numericWarning": numeric_warning,
        "mathComputations": [_math_computation(m) for m in math_results],
        "numericAudit": {
            "passed": not issues,
            "totalNumbersChecked": len(checked),
            "groundedCount": sum(c.text not in issues for c in checked),
            "ungroundedIssues": [
                {"numberText": n, "contextSnippet": "", "reason": "این عدد در قطعه‌ی منبع جمله نیست."} for n in issues
            ],
        },
    }
