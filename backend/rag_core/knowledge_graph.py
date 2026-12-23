"""PostgreSQL-backed Dual-Node Knowledge Graph (HippoRAG 2 Personalized PageRank + Cross-Reference Resolver)."""

from __future__ import annotations

import hashlib
import re
from collections import defaultdict
from dataclasses import dataclass
from typing import Any

from rag_core.unified_chunker import ChildChunk, ChunkSection
from rag_core.zero_norm import to_ascii_digits

_PERSIAN_ORDINALS: dict[str, str] = {
    "یکم": "1",
    "اول": "1",
    "نخست": "1",
    "دوم": "2",
    "سوم": "3",
    "چهارم": "4",
    "پنجم": "5",
    "ششم": "6",
    "هفتم": "7",
    "هشتم": "8",
    "نهم": "9",
    "دهم": "10",
    "یازدهم": "11",
    "دوازدهم": "12",
}
_ORDINAL_ALT = "|".join(_PERSIAN_ORDINALS.keys())

# A number ("12", "2.1", "A1", "12b"), a capital letter, a Roman numeral, or a Persian ordinal. Any word
# would make "Section titles" a reference.
_REF_NUMBER = (
    r"[A-Za-z]?[0-9۰-۹٠-٩]+[A-Za-z]?(?:[.\-][0-9۰-۹٠-٩]+)*(?![A-Za-z])|(?-i:[A-Z]|[IVXLC]+)(?![\w])"
    rf"|(?:{_ORDINAL_ALT})(?![\w])"
)

_REF_HEADING_NORMALIZE_RE = re.compile(
    r"(?<![\w])(ماده|بند|تبصره|فصل|پیوست|الحاقیه|جدول|نمودار|یادداشت|قضیه|لم|رابطه|فرمول|"
    r"Article|Section|Clause|Appendix|Schedule|Table|Figure|Note|Theorem|Lemma|Equation|Eq\.?)"
    rf"\s*\(?({_REF_NUMBER})\)?",
    re.IGNORECASE,
)

# Definition-anchor matcher: matches a clause/theorem/table heading at line start (not mid-sentence "بر اساس ماده ۷").
_REF_ANCHOR_LINE_RE = re.compile(
    r"^\s*(?:#{1,4}\s*)?"
    r"(ماده|بند|تبصره|فصل|پیوست|الحاقیه|جدول|نمودار|یادداشت|قضیه|لم|رابطه|فرمول|"
    r"Article|Section|Clause|Appendix|Schedule|Table|Figure|Note|Theorem|Lemma|Equation|Eq\.?)"
    rf"\s*\(?({_REF_NUMBER})\)?",
    re.IGNORECASE | re.MULTILINE,
)


def canonicalize_entity_key(name: str) -> str:
    """Normalize an entity name strictly for graph deduplication keys (never mutates display text)."""
    cleaned = to_ascii_digits((name or "").strip().lower())
    cleaned = cleaned.replace("ي", "ی").replace("ك", "ک").replace("ة", "ه").replace("\u200c", " ")
    cleaned = re.sub(r"[^\w\u0600-\u06FF]+", " ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()[:200]


def normalize_ref_key(ref_label: str) -> str:
    """Normalize explicit cross-reference labels like 'ماده ۱۲' / 'ماده اول' / 'Theorem 2.1' for matching."""
    m = _REF_HEADING_NORMALIZE_RE.search(ref_label or "")
    if not m:
        return canonicalize_entity_key(ref_label)
    kind = canonicalize_entity_key(m.group(1)).rstrip(".")
    if kind == "eq":
        kind = "equation"
    raw_num = to_ascii_digits(m.group(2)).strip().lower()
    num = _PERSIAN_ORDINALS.get(raw_num, raw_num)
    return f"{kind}:{num}"


def _stable_id(prefix: str, *parts: str) -> str:
    digest = hashlib.sha256("|".join(parts).encode("utf-8")).hexdigest()[:24]
    return f"{prefix}_{digest}"


@dataclass(frozen=True, slots=True)
class KgEntityArtifact:
    entity_id: str
    canonical_name: str
    normalized_key: str
    entity_type: str
    aliases: tuple[str, ...] = ()
    domains: tuple[str, ...] = ()


@dataclass(frozen=True, slots=True)
class KgEdgeArtifact:
    edge_id: str
    document_id: str
    source_entity_id: str
    target_entity_id: str
    relation_type: str
    evidence_text: str
    chunk_id: str | None = None
    section_id: str | None = None
    valid_from: str | None = None
    valid_to: str | None = None
    weight: float = 1.0


@dataclass(frozen=True, slots=True)
class KgEntityChunkArtifact:
    link_id: str
    entity_id: str
    document_id: str
    chunk_id: str
    section_id: str | None = None
    mention_count: int = 1
    role: str = "mention"


@dataclass(frozen=True, slots=True)
class KgCrossRefArtifact:
    ref_id: str
    source_document_id: str
    source_chunk_id: str | None
    source_section_id: str | None
    ref_label: str
    ref_type: str
    target_document_id: str | None = None
    target_chunk_id: str | None = None
    target_section_id: str | None = None


@dataclass(frozen=True, slots=True)
class DocumentKgArtifacts:
    entities: tuple[KgEntityArtifact, ...]
    edges: tuple[KgEdgeArtifact, ...]
    entity_chunks: tuple[KgEntityChunkArtifact, ...]
    cross_refs: tuple[KgCrossRefArtifact, ...]


@dataclass(frozen=True, slots=True)
class GraphPprResult:
    ranked_chunk_scores: dict[str, float]
    ranked_section_scores: dict[str, float]
    matched_entities: tuple[str, ...]
    relational_paths: tuple[str, ...] = ()
    resolved_cross_ref_chunk_ids: tuple[str, ...] = ()


def build_document_kg_artifacts(
    *,
    owner_id: str,
    container_type: str,
    container_id: str,
    document_id: str,
    sections: list[ChunkSection],
    chunks: list[ChildChunk],
    section_schemas: dict[str, dict[str, Any]],
) -> DocumentKgArtifacts:
    """Build normalized KG entities (with alias merging), typed edges, chunk links, and resolved cross-references."""
    # 1. Entity resolution & alias lookup within container scope.
    entities_by_key: dict[str, dict[str, Any]] = {}
    alias_to_key: dict[str, str] = {}

    def _register_entity(name: str, etype: str, aliases: list[str], domains: list[str]) -> str | None:
        key = canonicalize_entity_key(name)
        if not key or len(key) < 2:
            return None
        # Merge into existing canonical entity if this name is already a known alias.
        if key in alias_to_key:
            key = alias_to_key[key]
        entry = entities_by_key.get(key)
        if entry is None:
            eid = _stable_id("ent", owner_id, container_type, container_id, key)
            entry = {
                "entity_id": eid,
                "canonical_name": name.strip()[:240],
                "normalized_key": key,
                "entity_type": etype or "concept",
                "aliases": set(),
                "domains": set(),
            }
            entities_by_key[key] = entry
        for al in aliases:
            al_clean = al.strip()[:120]
            al_key = canonicalize_entity_key(al_clean)
            if al_clean and al_key and al_key != key:
                entry["aliases"].add(al_clean)
                alias_to_key.setdefault(al_key, key)
        for dom in domains:
            if dom:
                entry["domains"].add(dom)
        return str(entry["entity_id"])

    chunks_by_section: dict[str, list[ChildChunk]] = defaultdict(list)
    for chk in chunks:
        chunks_by_section[chk.parent_section_id].append(chk)

    # Index definition anchors ONLY from heading leaves or line-start clause headings (never mid-sentence citations).
    ref_target_index: dict[str, tuple[str, str]] = {}  # normalized_ref_key -> (chunk_id, section_id)
    for chk in chunks:
        heading_leaf = (chk.heading_path or "").rsplit(">", 1)[-1].strip()
        if heading_leaf:
            for m in _REF_ANCHOR_LINE_RE.finditer(heading_leaf):
                rk = normalize_ref_key(m.group(0))
                if rk and rk not in ref_target_index:
                    ref_target_index[rk] = (chk.chunk_id, chk.parent_section_id)
        for m in _REF_ANCHOR_LINE_RE.finditer(chk.text or ""):
            rk = normalize_ref_key(m.group(0))
            if rk and rk not in ref_target_index:
                ref_target_index[rk] = (chk.chunk_id, chk.parent_section_id)

    edges_map: dict[str, KgEdgeArtifact] = {}
    links_map: dict[str, KgEntityChunkArtifact] = {}
    cross_refs: list[KgCrossRefArtifact] = []
    seen_xrefs: set[tuple[str | None, str]] = set()

    for sec in sections:
        schema = section_schemas.get(sec.section_id) or {}
        # Model output goes into short columns; one long value must not fail the whole document.
        domains = [str(d)[:64] for d in (schema.get("domains") or []) if d]
        sec_chunks = chunks_by_section.get(sec.section_id) or []
        sec_entity_ids: list[tuple[str, str, set[str]]] = []  # (eid, canonical_name, match_terms)

        for ent in schema.get("entities") or []:
            if not isinstance(ent, dict) or not ent.get("name"):
                continue
            name = str(ent["name"]).strip()
            etype = str(ent.get("type") or "concept").strip()[:64]
            aliases = [str(a) for a in (ent.get("aliases") or []) if isinstance(a, str)]
            eid = _register_entity(name, etype, aliases, domains)
            if eid:
                match_terms = {name, *aliases}
                sec_entity_ids.append((eid, name, match_terms))

        # Link entities to every child chunk where they (or their alias) appear; fallback to first section chunk.
        for eid, cname, match_terms in sec_entity_ids:
            matched_any = False
            for chk in sec_chunks:
                cnt = sum(chk.text.count(term) for term in match_terms if term)
                if cnt > 0:
                    matched_any = True
                    lid = _stable_id("echk", eid, chk.chunk_id)
                    links_map[lid] = KgEntityChunkArtifact(
                        link_id=lid,
                        entity_id=eid,
                        document_id=document_id,
                        chunk_id=chk.chunk_id,
                        section_id=sec.section_id,
                        mention_count=cnt,
                        role="mention",
                    )
            if not matched_any and sec_chunks:
                first_chk = sec_chunks[0]
                lid = _stable_id("echk", eid, first_chk.chunk_id)
                links_map[lid] = KgEntityChunkArtifact(
                    link_id=lid,
                    entity_id=eid,
                    document_id=document_id,
                    chunk_id=first_chk.chunk_id,
                    section_id=sec.section_id,
                    mention_count=1,
                    role="section_entity",
                )

        # Register explicit extracted relations/triples as KG edges.
        for rel in schema.get("relations") or []:
            if not isinstance(rel, dict):
                continue
            src_name = str(rel.get("source") or "").strip()
            tgt_name = str(rel.get("target") or "").strip()
            rel_type = str(rel.get("relation") or "related_to").strip()[:120]
            if not src_name or not tgt_name or src_name == tgt_name:
                continue
            src_id = _register_entity(src_name, "entity", [], domains)
            tgt_id = _register_entity(tgt_name, "entity", [], domains)
            if not src_id or not tgt_id or src_id == tgt_id:
                continue
            # Find best matching chunk inside section for this relation.
            best_chk_id = sec_chunks[0].chunk_id if sec_chunks else None
            for chk in sec_chunks:
                if src_name in chk.text or tgt_name in chk.text:
                    best_chk_id = chk.chunk_id
                    break
            edge_id = _stable_id("edge", document_id, src_id, rel_type, tgt_id)
            edges_map[edge_id] = KgEdgeArtifact(
                edge_id=edge_id,
                document_id=document_id,
                source_entity_id=src_id,
                target_entity_id=tgt_id,
                relation_type=rel_type,
                evidence_text=f"{src_name} —[{rel_type}]→ {tgt_name}",
                chunk_id=best_chk_id,
                section_id=sec.section_id,
                valid_from=str(rel["valid_from"])[:32] if rel.get("valid_from") else None,
                valid_to=str(rel["valid_to"])[:32] if rel.get("valid_to") else None,
                weight=1.0,
            )
            if best_chk_id:
                for eid in (src_id, tgt_id):
                    lid = _stable_id("echk", eid, best_chk_id)
                    links_map.setdefault(
                        lid,
                        KgEntityChunkArtifact(
                            link_id=lid,
                            entity_id=eid,
                            document_id=document_id,
                            chunk_id=best_chk_id,
                            section_id=sec.section_id,
                            mention_count=1,
                            role="relation_participant",
                        ),
                    )

        # Co-occurrence edges between entities sharing the same child chunk (HippoRAG 2 local connectivity).
        chunk_to_eids: dict[str, list[str]] = defaultdict(list)
        for lnk in links_map.values():
            if lnk.section_id == sec.section_id:
                chunk_to_eids[lnk.chunk_id].append(lnk.entity_id)
        for cid, eids in chunk_to_eids.items():
            uniq = sorted(set(eids))[:8]
            for i in range(len(uniq)):
                for j in range(i + 1, len(uniq)):
                    edge_id = _stable_id("edge", document_id, uniq[i], "co_occurs", uniq[j])
                    edges_map.setdefault(
                        edge_id,
                        KgEdgeArtifact(
                            edge_id=edge_id,
                            document_id=document_id,
                            source_entity_id=uniq[i],
                            target_entity_id=uniq[j],
                            relation_type="co_occurs",
                            evidence_text="",
                            chunk_id=cid,
                            section_id=sec.section_id,
                            weight=0.45,
                        ),
                    )

        # Resolve cross-references (ماده ۷, تبصره ۲, قضیه ۲.۱, جدول ۳, Note 12) to target chunks/sections.
        raw_refs = list(schema.get("crossReferences") or [])
        for chk in sec_chunks:
            chunk_refs = [m.group(0).strip() for m in _REF_HEADING_NORMALIZE_RE.finditer(chk.text)]
            for ref_lbl in (chunk_refs or raw_refs):
                rk = normalize_ref_key(ref_lbl)
                if not rk:
                    continue
                dedup = (chk.chunk_id, rk)
                if dedup in seen_xrefs:
                    continue
                seen_xrefs.add(dedup)
                target = ref_target_index.get(rk)
                if target and target[0] == chk.chunk_id:
                    continue  # Ignore self-reference to the exact same chunk.
                ref_type = rk.split(":", 1)[0] if ":" in rk else "clause"
                cross_refs.append(
                    KgCrossRefArtifact(
                        ref_id=_stable_id("xref", document_id, chk.chunk_id, rk),
                        source_document_id=document_id,
                        source_chunk_id=chk.chunk_id,
                        source_section_id=sec.section_id,
                        ref_label=ref_lbl[:160],
                        ref_type=ref_type[:48],
                        target_document_id=document_id if target else None,
                        target_chunk_id=target[0] if target else None,
                        target_section_id=target[1] if target else None,
                    )
                )

    entities = tuple(
        KgEntityArtifact(
            entity_id=str(e["entity_id"]),
            canonical_name=str(e["canonical_name"]),
            normalized_key=str(e["normalized_key"]),
            entity_type=str(e["entity_type"]),
            aliases=tuple(sorted(e["aliases"])),
            domains=tuple(sorted(e["domains"])),
        )
        for e in entities_by_key.values()
    )
    return DocumentKgArtifacts(
        entities=entities,
        edges=tuple(edges_map.values()),
        entity_chunks=tuple(links_map.values()),
        cross_refs=tuple(cross_refs),
    )


def run_hipporag_ppr(
    *,
    query: str,
    entities: list[KgEntityArtifact],
    edges: list[KgEdgeArtifact],
    entity_chunks: list[KgEntityChunkArtifact],
    cross_refs: list[KgCrossRefArtifact] | None = None,
    seed_chunk_ids: list[str] | None = None,
    damping: float = 0.50,
    max_iter: int = 25,
    tol: float = 1e-5,
) -> GraphPprResult:
    """Run HippoRAG 2 Dual-Node Personalized PageRank over entity↔entity and entity↔chunk graph."""
    if not entities and not cross_refs:
        return GraphPprResult(ranked_chunk_scores={}, ranked_section_scores={}, matched_entities=())

    q_norm = canonicalize_entity_key(query)
    q_tokens = {t for t in q_norm.split() if len(t) >= 2}

    # 1. Build undirected weighted adjacency over entity nodes ("E:<id>") and passage nodes ("C:<chunk_id>").
    adj: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    entity_by_id: dict[str, KgEntityArtifact] = {e.entity_id: e for e in entities}
    chunk_to_section: dict[str, str] = {}

    for edge in edges:
        u = f"E:{edge.source_entity_id}"
        v = f"E:{edge.target_entity_id}"
        w = max(0.1, float(edge.weight))
        adj[u][v] += w
        adj[v][u] += w

    for lnk in entity_chunks:
        e_node = f"E:{lnk.entity_id}"
        c_node = f"C:{lnk.chunk_id}"
        w = 0.65 + min(1.5, 0.25 * max(1, lnk.mention_count))
        adj[e_node][c_node] += w
        adj[c_node][e_node] += w
        if lnk.section_id:
            chunk_to_section[lnk.chunk_id] = lnk.section_id

    # Cross-reference directed/undirected passage links so cited articles/theorems/tables pull directly in PPR.
    resolved_xref_targets: list[str] = []
    seed_set = set(seed_chunk_ids or [])
    q_ref_keys = {normalize_ref_key(m.group(0)) for m in _REF_HEADING_NORMALIZE_RE.finditer(query or "")}
    for xr in cross_refs or []:
        if xr.source_chunk_id and xr.target_chunk_id:
            u = f"C:{xr.source_chunk_id}"
            v = f"C:{xr.target_chunk_id}"
            adj[u][v] += 1.4
            adj[v][u] += 0.6
            if xr.source_chunk_id in seed_set or normalize_ref_key(xr.ref_label) in q_ref_keys:
                if xr.target_chunk_id not in resolved_xref_targets:
                    resolved_xref_targets.append(xr.target_chunk_id)

    if not adj:
        return GraphPprResult(
            ranked_chunk_scores={},
            ranked_section_scores={},
            matched_entities=(),
            resolved_cross_ref_chunk_ids=tuple(resolved_xref_targets),
        )

    # 2. Construct personalization vector from query-matched entities (including aliases) + top seed chunks.
    personal: dict[str, float] = defaultdict(float)
    matched_entity_names: list[str] = []
    matched_entity_ids: set[str] = set()

    for ent in entities:
        candidates = [ent.normalized_key, *(canonicalize_entity_key(a) for a in ent.aliases)]
        score = 0.0
        for cand in candidates:
            if not cand:
                continue
            # Require whole-word sequence boundary matching so "ارز" never matches "ارزیابی".
            if re.search(rf"(?<!\S){re.escape(cand)}(?!\S)", q_norm):
                score = max(score, 1.0)
            else:
                c_toks = {t for t in cand.split() if len(t) >= 2}
                if c_toks and q_tokens:
                    overlap = len(c_toks & q_tokens) / len(c_toks)
                    if overlap >= 0.6:
                        score = max(score, 0.7 * overlap)
        if score > 0:
            personal[f"E:{ent.entity_id}"] += score
            matched_entity_ids.add(ent.entity_id)
            matched_entity_names.append(ent.canonical_name)

    for rank, cid in enumerate(seed_chunk_ids or []):
        c_node = f"C:{cid}"
        if c_node in adj:
            personal[c_node] += 0.45 / (1.0 + 0.35 * rank)

    for tcid in resolved_xref_targets:
        c_node = f"C:{tcid}"
        if c_node in adj:
            personal[c_node] += 0.85

    if not personal:
        return GraphPprResult(
            ranked_chunk_scores={},
            ranked_section_scores={},
            matched_entities=(),
            resolved_cross_ref_chunk_ids=tuple(resolved_xref_targets),
        )

    p_sum = sum(personal.values())
    personal_norm = {node: val / p_sum for node, val in personal.items()}

    # 3. Sparse power iteration: r = (1 - d) * personal + d * P^T * r
    out_weight = {node: sum(nbrs.values()) for node, nbrs in adj.items()}
    ranks: dict[str, float] = dict(personal_norm)
    teleport = 1.0 - damping

    for _ in range(max_iter):
        next_ranks: dict[str, float] = {node: teleport * val for node, val in personal_norm.items()}
        for node, r_val in ranks.items():
            if r_val <= 1e-9:
                continue
            total_w = out_weight.get(node, 0.0)
            if total_w <= 0.0:
                continue
            share = damping * r_val / total_w
            for nbr, w in adj[node].items():
                next_ranks[nbr] = next_ranks.get(nbr, 0.0) + share * w
        diff = sum(abs(next_ranks.get(k, 0.0) - ranks.get(k, 0.0)) for k in set(ranks) | set(next_ranks))
        ranks = next_ranks
        if diff < tol:
            break

    # 4. Extract normalized chunk & section PPR scores + readable relational paths.
    raw_chunk_scores = {
        node[2:]: score for node, score in ranks.items() if node.startswith("C:") and score > 0.0
    }
    max_c = max(raw_chunk_scores.values(), default=0.0)
    norm_chunk_scores = (
        {cid: round(sc / max_c, 5) for cid, sc in sorted(raw_chunk_scores.items(), key=lambda kv: kv[1], reverse=True)}
        if max_c > 0
        else {}
    )

    sec_scores: dict[str, float] = {}
    for cid, sc in norm_chunk_scores.items():
        sid = chunk_to_section.get(cid)
        if sid and sc > sec_scores.get(sid, 0.0):
            sec_scores[sid] = sc

    rel_paths: list[str] = []
    for edge in edges:
        if edge.relation_type == "co_occurs":
            continue
        if edge.source_entity_id in matched_entity_ids or edge.target_entity_id in matched_entity_ids:
            src_e = entity_by_id.get(edge.source_entity_id)
            tgt_e = entity_by_id.get(edge.target_entity_id)
            if src_e and tgt_e:
                temporal = f" ({edge.valid_from}..{edge.valid_to})" if (edge.valid_from or edge.valid_to) else ""
                path_str = f"{src_e.canonical_name} —[{edge.relation_type}]→ {tgt_e.canonical_name}{temporal}"
                if path_str not in rel_paths:
                    rel_paths.append(path_str)
            if len(rel_paths) >= 12:
                break

    return GraphPprResult(
        ranked_chunk_scores=norm_chunk_scores,
        ranked_section_scores=sec_scores,
        matched_entities=tuple(dict.fromkeys(matched_entity_names)),
        relational_paths=tuple(rel_paths),
        resolved_cross_ref_chunk_ids=tuple(resolved_xref_targets),
    )


async def persist_document_kg_pg(
    session: Any,
    *,
    owner_id: str,
    container_type: str,
    container_id: str,
    document_id: str,
    artifacts: DocumentKgArtifacts,
) -> None:
    """Persist KG entities, edges, entity-chunk links, and cross-references to PostgreSQL under active RLS."""
    from sqlalchemy import delete, exists, func, or_, select
    from sqlalchemy.dialects.postgresql import insert as pg_insert
    from db.schema import KgCrossRefRow, KgEdgeRow, KgEntityChunkRow, KgEntityRow

    # Documents of one container share entities. Two jobs merging them at once would deadlock, or drop
    # each other's aliases, so they take turns from here to the commit.
    await session.execute(select(func.pg_advisory_xact_lock(func.hashtext(f"kg:{container_type}:{container_id}"))))

    # Clean previous document-scoped graph rows before re-inserting (idempotent re-ingestion).
    await session.execute(delete(KgEdgeRow).where(KgEdgeRow.document_id == document_id))
    await session.execute(delete(KgEntityChunkRow).where(KgEntityChunkRow.document_id == document_id))
    await session.execute(delete(KgCrossRefRow).where(KgCrossRefRow.source_document_id == document_id))

    # Preload existing entities in this container so upsert merges aliases & domains instead of overwriting them.
    entity_ids = [e.entity_id for e in artifacts.entities]
    existing_by_id: dict[str, KgEntityRow] = {}
    if entity_ids:
        existing_rows = (
            await session.execute(select(KgEntityRow).where(KgEntityRow.id.in_(entity_ids)))
        ).scalars().all()
        existing_by_id = {row.id: row for row in existing_rows}

    for ent in artifacts.entities:
        prev = existing_by_id.get(ent.entity_id)
        merged_aliases = sorted(set(list(prev.aliases or []) if prev else []) | set(ent.aliases))
        merged_domains = sorted(set(list(prev.domains or []) if prev else []) | set(ent.domains))
        stmt = (
            pg_insert(KgEntityRow)
            .values(
                id=ent.entity_id,
                owner_id=owner_id,
                container_type=container_type,
                container_id=container_id,
                canonical_name=ent.canonical_name,
                normalized_key=ent.normalized_key,
                entity_type=ent.entity_type,
                aliases=merged_aliases,
                domains=merged_domains,
            )
            .on_conflict_do_update(
                index_elements=["id"],
                set_={
                    "aliases": merged_aliases,
                    "domains": merged_domains,
                },
            )
        )
        await session.execute(stmt)

    if artifacts.edges:
        session.add_all(
            [
                KgEdgeRow(
                    id=e.edge_id,
                    owner_id=owner_id,
                    document_id=e.document_id,
                    source_entity_id=e.source_entity_id,
                    target_entity_id=e.target_entity_id,
                    relation_type=e.relation_type,
                    evidence_text=e.evidence_text,
                    chunk_id=e.chunk_id,
                    section_id=e.section_id,
                    valid_from=e.valid_from,
                    valid_to=e.valid_to,
                    weight=e.weight,
                )
                for e in artifacts.edges
            ]
        )

    if artifacts.entity_chunks:
        session.add_all(
            [
                KgEntityChunkRow(
                    id=lnk.link_id,
                    owner_id=owner_id,
                    entity_id=lnk.entity_id,
                    document_id=lnk.document_id,
                    chunk_id=lnk.chunk_id,
                    section_id=lnk.section_id,
                    mention_count=lnk.mention_count,
                    role=lnk.role,
                )
                for lnk in artifacts.entity_chunks
            ]
        )

    if artifacts.cross_refs:
        session.add_all(
            [
                KgCrossRefRow(
                    id=xr.ref_id,
                    owner_id=owner_id,
                    source_document_id=xr.source_document_id,
                    source_chunk_id=xr.source_chunk_id,
                    source_section_id=xr.source_section_id,
                    ref_label=xr.ref_label,
                    ref_type=xr.ref_type,
                    target_document_id=xr.target_document_id,
                    target_chunk_id=xr.target_chunk_id,
                    target_section_id=xr.target_section_id,
                )
                for xr in artifacts.cross_refs
            ]
        )


    await session.flush()
    # Garbage-collect orphaned entities in this container that are no longer referenced by any chunk or edge.
    has_link = exists(select(KgEntityChunkRow.id).where(KgEntityChunkRow.entity_id == KgEntityRow.id))
    has_edge = exists(
        select(KgEdgeRow.id).where(
            or_(KgEdgeRow.source_entity_id == KgEntityRow.id, KgEdgeRow.target_entity_id == KgEntityRow.id)
        )
    )
    await session.execute(
        delete(KgEntityRow).where(
            KgEntityRow.owner_id == owner_id,
            KgEntityRow.container_type == container_type,
            KgEntityRow.container_id == container_id,
            ~has_link,
            ~has_edge,
        )
    )


async def query_kg_subgraph_pg(
    session: Any,
    *,
    document_ids: list[str],
    query: str,
    seed_chunk_ids: list[str] | None = None,
) -> GraphPprResult:
    """Load the RBAC/RLS-scoped Knowledge Graph subgraph from PostgreSQL and execute HippoRAG 2 PPR."""
    if not document_ids:
        return GraphPprResult(ranked_chunk_scores={}, ranked_section_scores={}, matched_entities=())

    from sqlalchemy import select
    from db.schema import DocumentChunkRow, KgCrossRefRow, KgEdgeRow, KgEntityChunkRow, KgEntityRow

    allowed_doc_set = set(document_ids)
    link_rows = (
        await session.execute(
            select(KgEntityChunkRow)
            .where(KgEntityChunkRow.document_id.in_(document_ids))
            .order_by(KgEntityChunkRow.mention_count.desc(), KgEntityChunkRow.id.asc())
            .limit(8000)
        )
    ).scalars().all()
    edge_rows = (
        await session.execute(
            select(KgEdgeRow)
            .where(KgEdgeRow.document_id.in_(document_ids))
            .order_by(KgEdgeRow.weight.desc(), KgEdgeRow.id.asc())
            .limit(8000)
        )
    ).scalars().all()
    xref_rows = (
        await session.execute(
            select(KgCrossRefRow)
            .where(KgCrossRefRow.source_document_id.in_(document_ids))
            .order_by(KgCrossRefRow.id.asc())
            .limit(4000)
        )
    ).scalars().all()

    # Dynamically resolve unresolved cross-document references within the RBAC-allowed document_ids.
    unresolved_keys = {
        normalize_ref_key(r.ref_label)
        for r in xref_rows
        if not r.target_chunk_id and r.ref_label
    }
    cross_doc_anchors: dict[str, tuple[str, str, str]] = {}  # ref_key -> (doc_id, chunk_id, section_id)
    if unresolved_keys:
        candidate_chunks = (
            await session.execute(
                select(
                    DocumentChunkRow.document_id,
                    DocumentChunkRow.id,
                    DocumentChunkRow.parent_section_id,
                    DocumentChunkRow.heading_path,
                    DocumentChunkRow.text,
                )
                .where(DocumentChunkRow.document_id.in_(document_ids))
                .limit(4000)
            )
        ).all()
        for doc_id_c, chk_id_c, sec_id_c, hpath_c, txt_c in candidate_chunks:
            leaf = (hpath_c or "").rsplit(">", 1)[-1].strip()
            for src_str in (leaf, (txt_c or "")[:240]):
                for m in _REF_ANCHOR_LINE_RE.finditer(src_str):
                    rk = normalize_ref_key(m.group(0))
                    if rk in unresolved_keys and rk not in cross_doc_anchors:
                        cross_doc_anchors[rk] = (doc_id_c, chk_id_c, sec_id_c)

    entity_ids = {r.entity_id for r in link_rows}
    for er in edge_rows:
        entity_ids.add(er.source_entity_id)
        entity_ids.add(er.target_entity_id)

    ent_rows = (
        (await session.execute(select(KgEntityRow).where(KgEntityRow.id.in_(list(entity_ids))))).scalars().all()
        if entity_ids
        else []
    )

    entities = [
        KgEntityArtifact(
            entity_id=e.id,
            canonical_name=e.canonical_name,
            normalized_key=e.normalized_key,
            entity_type=e.entity_type,
            aliases=tuple(e.aliases or ()),
            domains=tuple(e.domains or ()),
        )
        for e in ent_rows
    ]
    edges = [
        KgEdgeArtifact(
            edge_id=e.id,
            document_id=e.document_id,
            source_entity_id=e.source_entity_id,
            target_entity_id=e.target_entity_id,
            relation_type=e.relation_type,
            evidence_text=e.evidence_text,
            chunk_id=e.chunk_id,
            section_id=e.section_id,
            valid_from=e.valid_from,
            valid_to=e.valid_to,
            weight=float(e.weight),
        )
        for e in edge_rows
    ]
    links = [
        KgEntityChunkArtifact(
            link_id=r.id,
            entity_id=r.entity_id,
            document_id=r.document_id,
            chunk_id=r.chunk_id,
            section_id=r.section_id,
            mention_count=r.mention_count,
            role=r.role,
        )
        for r in link_rows
    ]
    xrefs: list[KgCrossRefArtifact] = []
    for r in xref_rows:
        t_doc = r.target_document_id if (r.target_document_id in allowed_doc_set) else None
        t_chk = r.target_chunk_id if t_doc else None
        t_sec = r.target_section_id if t_doc else None
        if not t_chk and r.ref_label:
            resolved = cross_doc_anchors.get(normalize_ref_key(r.ref_label))
            if resolved and resolved[1] != r.source_chunk_id:
                t_doc, t_chk, t_sec = resolved
        xrefs.append(
            KgCrossRefArtifact(
                ref_id=r.id,
                source_document_id=r.source_document_id,
                source_chunk_id=r.source_chunk_id,
                source_section_id=r.source_section_id,
                ref_label=r.ref_label,
                ref_type=r.ref_type,
                target_document_id=t_doc,
                target_chunk_id=t_chk,
                target_section_id=t_sec,
            )
        )
    return run_hipporag_ppr(
        query=query,
        entities=entities,
        edges=edges,
        entity_chunks=links,
        cross_refs=xrefs,
        seed_chunk_ids=seed_chunk_ids,
    )
