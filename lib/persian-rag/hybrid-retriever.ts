import { validateSafeHttpUrl } from "../security";
import type {
  CitationHit,
  DocumentChunk,
  EmbeddingIndexRecord,
  PersianRagConfig,
  QueryPlanResult,
  SourceDocument,
} from "../types";
import {
  buildChunkEmbeddingInput,
  cosineSimilarity,
  embedTexts,
} from "./embedder";
import { getActiveEmbeddingIndex } from "./index-lifecycle";
import { callConfiguredLlm, parseLooseJsonObject } from "./llm-client";

/**
 * Zero-normalization Unicode tokenizer matching FTS5 `unicode61` + combining marks (`M*`).
 * Never mutates Persian characters (`ی/ي`, `ک/ك`, ZWNJ) or strips digits/dosages.
 * Only folds ASCII uppercase to lowercase for case-insensitive English medical/tech acronyms (FBS, HbA1c, MRI).
 */
export function tokenizeUnicodeRaw(text: string): string[] {
  const matches = text.match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  return matches.map((tok) => tok.replace(/[A-Z]+/g, (m) => m.toLowerCase()));
}

/**
 * Calibrated asymmetric semantic rescaling (ADR 0033):
 * maps raw cosine similarity above the active embedding model's empirical `cosineFloor`
 * cleanly into `[0, 1]`.
 */
export function rescaleCosineWithFloor(
  cosine: number,
  cosineFloor: number
): number {
  const safeFloor = Math.max(0.05, Math.min(0.92, cosineFloor));
  if (cosine <= safeFloor) return 0;
  return Math.max(0, Math.min(1, (cosine - safeFloor) / (1 - safeFloor)));
}

interface CandidateChunk {
  doc: SourceDocument;
  chunk: DocumentChunk;
  chunkIdx: number;
  lexicalScore: number;
  termCoverage: number;
  rawCosine: number;
  semanticScore: number;
  fusedScore: number;
  rerankScore?: number;
}

/**
 * Computes multi-column BM25 + Term Coverage score (ADR 0031) over untouched raw text,
 * headingPath, and llmContext using both original query tokens and LLM lexicalVariants.
 */
function scoreLexicalCandidates(
  docs: SourceDocument[],
  query: string,
  queryPlan: QueryPlanResult
): Map<string, { lexicalScore: number; termCoverage: number }> {
  const originalTokens = Array.from(
    new Set(tokenizeUnicodeRaw(query).filter((t) => t.length >= 2))
  );
  const variantPhrases = queryPlan.lexicalVariants
    .map((v) => v.trim())
    .filter((v) => v.length >= 2);
  const variantTokens = Array.from(
    new Set(
      variantPhrases.flatMap((phrase) =>
        tokenizeUnicodeRaw(phrase).filter((t) => t.length >= 2)
      )
    )
  );
  const allTerms = Array.from(new Set([...originalTokens, ...variantTokens]));

  const flatChunks: Array<{
    key: string;
    rawLowerAscii: string;
    textTokens: string[];
    headingTokens: string[];
    contextTokens: string[];
    titleTokens: string[];
    totalLen: number;
  }> = [];

  for (const doc of docs) {
    const titleTokens = tokenizeUnicodeRaw(doc.title);
    for (const chunk of doc.chunks) {
      const textTokens = tokenizeUnicodeRaw(chunk.text);
      const headingTokens = tokenizeUnicodeRaw(
        `${chunk.headingPath ?? ""} ${chunk.section}`
      );
      const contextTokens = tokenizeUnicodeRaw(chunk.llmContext ?? "");
      const combinedRaw = `${doc.title}\n${chunk.headingPath ?? ""}\n${chunk.section}\n${chunk.llmContext ?? ""}\n${chunk.text}`
        .replace(/[A-Z]+/g, (m) => m.toLowerCase());

      flatChunks.push({
        key: `${doc.id}::${chunk.id}`,
        rawLowerAscii: combinedRaw,
        textTokens,
        headingTokens,
        contextTokens,
        titleTokens,
        totalLen: Math.max(1, textTokens.length + contextTokens.length),
      });
    }
  }

  const N = Math.max(1, flatChunks.length);
  const avgLen =
    flatChunks.reduce((acc, c) => acc + c.totalLen, 0) / N || 1;

  // Document frequency per term across multi-column fields
  const df = new Map<string, number>();
  for (const term of allTerms) {
    let count = 0;
    for (const item of flatChunks) {
      if (
        item.textTokens.includes(term) ||
        item.headingTokens.includes(term) ||
        item.contextTokens.includes(term) ||
        item.titleTokens.includes(term)
      ) {
        count += 1;
      }
    }
    df.set(term, count);
  }

  const rawScores = new Map<string, { bm25: number; coverage: number }>();
  let maxBm25 = 0;

  const k1 = 1.5;
  const b = 0.75;

  for (const item of flatChunks) {
    let bm25 = 0;
    let matchedOriginal = 0;
    let matchedVariant = 0;

    for (const term of allTerms) {
      const tfText = item.textTokens.filter((t) => t === term).length;
      const tfHeading = item.headingTokens.filter((t) => t === term).length;
      const tfContext = item.contextTokens.filter((t) => t === term).length;
      const tfTitle = item.titleTokens.filter((t) => t === term).length;

      // Multi-column weighted term frequency (no text normalization)
      const weightedTf =
        tfText * 1.0 + tfHeading * 1.45 + tfContext * 1.3 + tfTitle * 0.7;
      if (weightedTf > 0) {
        const docFreq = df.get(term) ?? 0;
        const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
        bm25 +=
          idf *
          ((weightedTf * (k1 + 1)) /
            (weightedTf + k1 * (1 - b + b * (item.totalLen / avgLen))));

        if (originalTokens.includes(term)) matchedOriginal += 1;
        if (variantTokens.includes(term)) matchedVariant += 1;
      }
    }

    // Bonus for exact phrase match on any LLM-generated lexical variant (multi-word Persian/English idioms)
    let phraseHits = 0;
    for (const phrase of variantPhrases) {
      if (phrase.includes(" ") || phrase.includes("\u200c") || phrase.includes("-")) {
        const phraseAsciiLower = phrase.replace(/[A-Z]+/g, (m) => m.toLowerCase());
        if (item.rawLowerAscii.includes(phraseAsciiLower)) {
          phraseHits += 1;
          bm25 += 2.2;
        }
      }
    }

    const origCov =
      originalTokens.length > 0 ? matchedOriginal / originalTokens.length : 0;
    const varCov =
      variantTokens.length > 0 ? matchedVariant / variantTokens.length : 0;
    const phraseBoost = Math.min(0.25, phraseHits * 0.12);
    const coverage = Math.min(1, Math.max(origCov, varCov * 0.92) + phraseBoost);

    if (bm25 > maxBm25) maxBm25 = bm25;
    rawScores.set(item.key, { bm25, coverage });
  }

  const normalized = new Map<string, { lexicalScore: number; termCoverage: number }>();
  for (const [key, val] of rawScores.entries()) {
    const bm25Norm = maxBm25 > 0 ? val.bm25 / maxBm25 : 0;
    // Blend Term Coverage (ADR 0031) with normalized multi-column BM25
    const lexicalScore =
      val.bm25 > 0
        ? Math.min(1, 0.55 * val.coverage + 0.45 * bm25Norm)
        : 0;
    normalized.set(key, {
      lexicalScore: Number(lexicalScore.toFixed(4)),
      termCoverage: Number(val.coverage.toFixed(4)),
    });
  }
  return normalized;
}

/**
 * External `/rerank` endpoint caller (TEI, vLLM, Jina, Cohere compatible) or
 * single-pass fast LLM Listwise Rerank returning compact ranked IDs.
 */
export async function rerankCandidates(
  query: string,
  candidates: CandidateChunk[],
  config: PersianRagConfig,
  airGapped: boolean
): Promise<{ candidates: CandidateChunk[]; usedReranker: boolean; label?: string }> {
  if (
    candidates.length <= 1 ||
    config.profile === "fast" ||
    !config.reranker.enabled ||
    config.reranker.providerKind === "disabled"
  ) {
    return { candidates, usedReranker: false };
  }

  const poolSize = Math.min(
    candidates.length,
    config.profile === "max_precision" ? 20 : Math.min(15, config.reranker.candidatePool || 15)
  );
  const pool = candidates.slice(0, poolSize);
  const tail = candidates.slice(poolSize);

  // Path A: External dedicated cross-encoder /rerank URL (e.g., BGE-Reranker-v2-m3 on TEI/vLLM)
  if (config.reranker.providerKind === "external_rerank") {
    const urlCheck = validateSafeHttpUrl(config.reranker.baseUrl, {
      allowPrivateHosts: true,
    });
    if (urlCheck.valid && urlCheck.normalized && (!airGapped || urlCheck.isInternal)) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9_000);
      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        const apiKey = process.env.RERANKER_API_KEY?.trim();
        if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

        const res = await fetch(urlCheck.normalized, {
          method: "POST",
          headers,
          body: JSON.stringify({
            model: config.reranker.modelId,
            query,
            documents: pool.map((c) =>
              [c.chunk.headingPath, c.chunk.llmContext, c.chunk.text]
                .filter(Boolean)
                .join("\n")
                .slice(0, 1500)
            ),
            top_n: pool.length,
          }),
          signal: controller.signal,
          redirect: "error",
        });

        if (res.ok) {
          const json = (await res.json()) as {
            results?: Array<{ index: number; relevance_score?: number; score?: number }>;
          };
          if (Array.isArray(json.results) && json.results.length > 0) {
            const rawScored = new Map<number, number>();
            let needsSigmoid = false;
            for (const row of json.results) {
              if (
                typeof row.index === "number" &&
                row.index >= 0 &&
                row.index < pool.length
              ) {
                const rawVal = Number(row.relevance_score ?? row.score ?? 0);
                if (Number.isFinite(rawVal)) {
                  if (rawVal < 0 || rawVal > 1) needsSigmoid = true;
                  rawScored.set(row.index, rawVal);
                }
              }
            }

            if (rawScored.size > 0) {
              const normalizeScore = (v: number) =>
                needsSigmoid
                  ? Number((1 / (1 + Math.exp(-v))).toFixed(4))
                  : Number(Math.max(0, Math.min(1, v)).toFixed(4));

              const reordered = pool
                .map((cand, idx) => ({
                  ...cand,
                  rerankScore: rawScored.has(idx)
                    ? normalizeScore(rawScored.get(idx)!)
                    : cand.fusedScore,
                }))
                .sort((a, b) => (b.rerankScore ?? 0) - (a.rerankScore ?? 0));

              return {
                candidates: [...reordered, ...tail],
                usedReranker: true,
                label: `Reranker (${config.reranker.modelId})`,
              };
            }
          }
        }
      } catch {
        // Fall through to LLM listwise if external reranker is unreachable
      } finally {
        clearTimeout(timer);
      }
    }
  }

  // Path B: Fast Single-Pass LLM Listwise Rerank using unique composite keys so duplicate chunk.ids never collide
  if (config.utilityLlm.enabled && config.utilityLlm.providerKind !== "disabled") {
    const keyedPool = pool.map((c, i) => ({
      slotKey: `c${i + 1}`,
      compositeKey: `${c.doc.id}::${c.chunk.id}`,
      cand: c,
    }));

    const candidateLines = keyedPool.map(
      (entry, i) =>
        `[${i + 1}] id="${entry.slotKey}" | سند: ${entry.cand.doc.title} | بخش: ${entry.cand.chunk.headingPath ?? entry.cand.chunk.section}\n${entry.cand.chunk.text.slice(0, 320)}`
    );

    const systemPrompt = [
      "شما بازرتبه‌بندی‌کننده (Listwise Reranker) دقیق برای اسناد فارسی هستید.",
      "قطعات نامزد را بر اساس میزان پاسخ‌دهی مستقیم و دقیق به پرسش کاربر از بیشترین به کمترین مرتب کنید.",
      'خروجی باید صرفاً یک شیء JSON با کلید "ranked_ids" شامل آرایه‌ای از id قطعات (مانند c1، c2) به ترتیب اولویت باشد.',
      'مثال: {"ranked_ids": ["c2", "c1", "c3"]}',
    ].join("\n");

    const userPrompt = `پرسش کاربر: ${query}\n\nقطعات نامزد:\n${candidateLines.join("\n\n")}`;

    const llmRes = await callConfiguredLlm({
      endpoint: config.utilityLlm,
      systemPrompt,
      userPrompt,
      airGapped,
      expectJson: true,
      maxOutputTokens: 200,
      timeoutMs: config.profile === "max_precision" ? 9_000 : 5_500,
    });

    if (llmRes?.text) {
      const parsed = parseLooseJsonObject<{ ranked_ids?: unknown }>(llmRes.text);
      if (parsed && Array.isArray(parsed.ranked_ids)) {
        const orderIds = parsed.ranked_ids.filter(
          (id): id is string => typeof id === "string"
        );
        const bySlot = new Map(keyedPool.map((e) => [e.slotKey, e]));
        const byChunkId = new Map<string, (typeof keyedPool)[number]>();
        for (const e of keyedPool) {
          if (!byChunkId.has(e.cand.chunk.id)) {
            byChunkId.set(e.cand.chunk.id, e);
          }
        }

        const ordered: CandidateChunk[] = [];
        const seenSlots = new Set<string>();

        orderIds.forEach((id, rankIdx) => {
          const entry = bySlot.get(id) ?? byChunkId.get(id);
          if (entry && !seenSlots.has(entry.slotKey)) {
            seenSlots.add(entry.slotKey);
            const listwiseScore = Number(
              Math.max(0.1, 1 - rankIdx / Math.max(1, pool.length)).toFixed(3)
            );
            ordered.push({ ...entry.cand, rerankScore: listwiseScore });
          }
        });

        for (const entry of keyedPool) {
          if (!seenSlots.has(entry.slotKey)) {
            ordered.push(entry.cand);
          }
        }

        if (seenSlots.size > 0) {
          return {
            candidates: [...ordered, ...tail],
            usedReranker: true,
            label: `LLM Listwise Rerank (${llmRes.providerLabel})`,
          };
        }
      }
    }
  }

  return { candidates, usedReranker: false };
}

export interface HybridRetrievalResult {
  citations: CitationHit[];
  usedVectors: boolean;
  usedReranker: boolean;
  rerankerLabel?: string;
  activeIndexId: string;
  candidateCount: number;
}

/**
 * Calibrated Persian Hybrid Retriever:
 * 1. Multi-column Zero-Normalization Lexical Leg (BM25 + Term Coverage over text, headingPath, llmContext)
 * 2. Active-Index Vector Leg (uses stored chunk embeddings or computes on-demand when configured)
 * 3. Calibrated Asymmetric Absolute-Scale Fusion with dynamic intent weight + `cosineFloor`
 * 4. Optional Fast Reranker (External `/rerank` or single-pass LLM Listwise)
 * 5. Neighbor Window Expansion (`position ± 1`) for tables, medical blocks, and legal clauses
 */
export async function retrieveHybridPersian(params: {
  query: string;
  queryPlan: QueryPlanResult;
  docs: SourceDocument[];
  config: PersianRagConfig;
  airGapped: boolean;
  maxHits?: number;
  allowOnDemandEmbedding?: boolean;
}): Promise<HybridRetrievalResult> {
  const { query, queryPlan, docs, config, airGapped } = params;
  const readyDocs = docs.filter((d) => d.status === "ready" && d.chunks.length > 0);
  const activeIndex: EmbeddingIndexRecord = getActiveEmbeddingIndex(config);
  const topK =
    params.maxHits ??
    (config.profile === "max_precision"
      ? Math.max(6, config.topK)
      : config.profile === "fast"
        ? Math.min(4, config.topK)
        : config.topK || 5);

  if (readyDocs.length === 0) {
    return {
      citations: [],
      usedVectors: false,
      usedReranker: false,
      activeIndexId: activeIndex?.id ?? "none",
      candidateCount: 0,
    };
  }

  // Step 1: Multi-column zero-normalization lexical scoring
  const lexicalMap = scoreLexicalCandidates(readyDocs, query, queryPlan);

  const allCandidates: CandidateChunk[] = [];
  for (const doc of readyDocs) {
    doc.chunks.forEach((chunk, chunkIdx) => {
      const lex = lexicalMap.get(`${doc.id}::${chunk.id}`) ?? {
        lexicalScore: 0,
        termCoverage: 0,
      };
      allCandidates.push({
        doc,
        chunk,
        chunkIdx,
        lexicalScore: lex.lexicalScore,
        termCoverage: lex.termCoverage,
        rawCosine: 0,
        semanticScore: 0,
        fusedScore: lex.lexicalScore,
      });
    });
  }

  // Step 2: Vector leg using active EmbeddingIndexRecord (pre-embedded or bounded on-demand)
  let usedVectors = false;
  if (
    activeIndex &&
    activeIndex.runnerKind !== "local_lexical_fallback"
  ) {
    const queryEmbedRes = await embedTexts([queryPlan.semanticQuery || query], activeIndex, {
      mode: "query",
      airGapped,
      timeoutMs: 8_000,
    });

    if (queryEmbedRes.ok && queryEmbedRes.vectors.length === 1) {
      const queryVec = queryEmbedRes.vectors[0];
      const targetDim = queryVec.length;

      // Only reuse a stored vector when it belongs to the active embedding index (never mix spaces!)
      const hasMatchingStoredVector = (chunk: DocumentChunk) =>
        Array.isArray(chunk.embedding) &&
        chunk.embedding.length === targetDim &&
        (!chunk.embeddingIndexId || chunk.embeddingIndexId === activeIndex.id);

      // Embed missing or stale-index chunks on demand only if corpus is small (<= 48 chunks) and allowed
      const missingIndices: number[] = [];
      allCandidates.forEach((cand, idx) => {
        if (!hasMatchingStoredVector(cand.chunk)) {
          missingIndices.push(idx);
        }
      });

      const ephemeralVectors = new Map<number, number[]>();
      if (
        missingIndices.length > 0 &&
        (params.allowOnDemandEmbedding ?? true) &&
        missingIndices.length <= 48
      ) {
        const inputs = missingIndices.map((idx) =>
          buildChunkEmbeddingInput(
            allCandidates[idx].chunk,
            allCandidates[idx].doc.title,
            activeIndex.documentPrefix
          )
        );
        const chunkEmbedRes = await embedTexts(inputs, activeIndex, {
          mode: "document",
          airGapped,
          batchSize: 32,
          timeoutMs: 12_000,
        });
        if (chunkEmbedRes.ok && chunkEmbedRes.vectors.length === missingIndices.length) {
          missingIndices.forEach((candIdx, pos) => {
            ephemeralVectors.set(candIdx, chunkEmbedRes.vectors[pos]);
          });
        }
      }

      // Compute true cosine similarity for all candidates with valid vectors (ADR 0033 asymmetric calibration)
      let scoredWithVec = 0;
      allCandidates.forEach((cand, idx) => {
        const vec = hasMatchingStoredVector(cand.chunk)
          ? cand.chunk.embedding
          : ephemeralVectors.get(idx);
        if (vec && vec.length === targetDim) {
          const cos = cosineSimilarity(queryVec, vec);
          cand.rawCosine = Number(cos.toFixed(4));
          cand.semanticScore = Number(
            rescaleCosineWithFloor(cos, activeIndex.cosineFloor).toFixed(4)
          );
          scoredWithVec += 1;
        }
      });

      if (scoredWithVec > 0) {
        usedVectors = true;
      }
    }
  }

  // Step 3: Asymmetric calibrated fusion
  const w = Math.max(0.25, Math.min(0.85, queryPlan.dynamicSemanticWeight));
  for (const cand of allCandidates) {
    if (usedVectors) {
      cand.fusedScore = Number(
        (w * cand.semanticScore + (1 - w) * cand.lexicalScore).toFixed(4)
      );
    } else {
      cand.fusedScore = cand.lexicalScore;
    }
  }

  // Union of top-25 lexical and top-25 semantic candidates
  const topLexical = [...allCandidates]
    .sort((a, b) => b.lexicalScore - a.lexicalScore)
    .slice(0, 25);
  const topSemantic = usedVectors
    ? [...allCandidates]
        .sort((a, b) => b.semanticScore - a.semanticScore)
        .slice(0, 25)
    : [];

  const unionMap = new Map<string, CandidateChunk>();
  for (const c of [...topLexical, ...topSemantic]) {
    unionMap.set(`${c.doc.id}::${c.chunk.id}`, c);
  }

  let rankedPool = Array.from(unionMap.values())
    .filter((c) => c.fusedScore > 0.01)
    .sort((a, b) => b.fusedScore - a.fusedScore);

  if (rankedPool.length === 0) {
    // Graceful fallback: return top document chunks so the workspace never returns an empty dead-end
    rankedPool = allCandidates.slice(0, topK);
  }

  // Step 4: Fast Reranker on top candidate pool
  const reranked = await rerankCandidates(query, rankedPool, config, airGapped);
  const selected = reranked.candidates.slice(0, topK);

  // Step 5: Neighbor Window Expansion (`position ± 1`) without mutating raw `excerpt`
  const expandWindow = config.enableNeighborExpansion
    ? Math.max(1, Math.min(2, config.neighborWindowSize || 1))
    : 0;

  const citations: CitationHit[] = selected.map((item, idx) => {
    const prevParts: string[] = [];
    const nextParts: string[] = [];

    if (expandWindow > 0) {
      for (let offset = expandWindow; offset >= 1; offset -= 1) {
        const prev = item.doc.chunks[item.chunkIdx - offset];
        if (prev?.text) prevParts.push(prev.text);
      }
      for (let offset = 1; offset <= expandWindow; offset += 1) {
        const next = item.doc.chunks[item.chunkIdx + offset];
        if (next?.text) nextParts.push(next.text);
      }
    }

    const maxNeighborChars = expandWindow === 2 ? 600 : 380;
    const contextBefore =
      prevParts.length > 0
        ? prevParts.join("\n").slice(-maxNeighborChars)
        : undefined;
    const contextAfter =
      nextParts.length > 0
        ? nextParts.join("\n").slice(0, maxNeighborChars)
        : undefined;
    const finalScore = Math.max(0, Math.min(1, item.rerankScore ?? item.fusedScore));

    return {
      index: idx + 1,
      chunkId: item.chunk.id,
      documentId: item.doc.id,
      documentTitle: item.doc.title,
      format: item.doc.format,
      section: item.chunk.section,
      headingPath: item.chunk.headingPath ?? item.chunk.section,
      llmContext: item.chunk.llmContext,
      pageLabel: item.chunk.pageLabel,
      startLine: item.chunk.startLine,
      endLine: item.chunk.endLine,
      excerpt: item.chunk.text,
      contextBefore,
      contextAfter,
      expandedNeighbor: Boolean(contextBefore || contextAfter),
      score: Math.max(1, Math.min(100, Math.round(finalScore * 100))),
      semanticScore: usedVectors ? Math.round(item.semanticScore * 100) : undefined,
      lexicalScore: Math.round(item.lexicalScore * 100),
      rerankScore:
        item.rerankScore !== undefined
          ? Math.max(0, Math.min(100, Math.round(item.rerankScore * 100)))
          : undefined,
    };
  });

  return {
    citations,
    usedVectors,
    usedReranker: reranked.usedReranker,
    rerankerLabel: reranked.label,
    activeIndexId: activeIndex?.id ?? "none",
    candidateCount: rankedPool.length,
  };
}
