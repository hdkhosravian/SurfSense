import {
  canAttachServerSecretForUrl,
  validateSafeHttpUrlWithDns,
} from "../outbound-guard";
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
import { toAsciiDigitsOnly } from "./fact-math-engine";
import { getActiveEmbeddingIndex } from "./index-lifecycle";
import { callConfiguredLlm, parseLooseJsonObject } from "./llm-client";
import { expandPersianQueryVariants } from "./query-planner";

/**
 * Zero-normalization Unicode tokenizer matching FTS5 `unicode61` + combining marks (`M*`).
 * Never mutates Persian characters (`ی/ي`, `ک/ك`, ZWNJ) or strips digits/dosages.
 * Only folds ASCII uppercase to lowercase for case-insensitive English acronyms (FBS, HbA1c, MRI).
 */
export function tokenizeUnicodeRaw(text: string): string[] {
  const matches = text.match(/[\p{L}\p{M}\p{N}]+(?:[./][\p{N}]+)*/gu) ?? [];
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
  expandedReference?: boolean;
}

const PERSIAN_QUERY_STOPWORDS = new Set([
  "در", "به", "از", "با", "که", "را", "این", "آن", "های", "است", "هست", "بود",
  "برای", "یا", "اما", "اگر", "چند", "چیست", "کدام", "چگونه", "چرا", "شده", "شود",
  "می", "هایش", "ها", "تا", "بر", "روی", "درباره", "مورد",
  "the", "and", "for", "what", "how", "is", "are", "was", "were", "of", "in",
  "to", "on", "by", "with", "from", "at", "as", "or", "be", "per", "all", "do",
  "does", "did", "has", "have", "this", "that", "which", "who", "an", "a", "it",
  "its", "into", "about",
]);

function isInformativeLexicalToken(token: string): boolean {
  if (PERSIAN_QUERY_STOPWORDS.has(token)) return false;
  return token.length >= 2 || /^[0-9۰-۹٠-٩]$/.test(token);
}

function buildTermFrequencyMap(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    tf.set(tok, (tf.get(tok) ?? 0) + 1);
  }
  return tf;
}

function scoreLexicalCandidates(
  docs: SourceDocument[],
  query: string,
  queryPlan: QueryPlanResult
): Map<string, { lexicalScore: number; termCoverage: number; matchedContentTerms: number }> {
  const originalTokens = Array.from(
    new Set(tokenizeUnicodeRaw(query).filter(isInformativeLexicalToken))
  );
  // Query-side-only orthographic/ZWNJ/digit equivalence groups for original query tokens
  // (never mutates stored document text, and prevents coverage dilution when corpus uses Arabic ك/ي or ZWNJ)
  const originalTokenGroups = originalTokens.map((tok) =>
    Array.from(
      new Set([
        tok,
        ...expandPersianQueryVariants([tok])
          .flatMap((v) => tokenizeUnicodeRaw(v))
          .filter(isInformativeLexicalToken),
      ])
    )
  );
  const variantPhrases = queryPlan.lexicalVariants
    .map((v) => v.trim())
    .filter((v) => v.length >= 2 || /^[0-9۰-۹٠-٩]$/.test(v));
  const rawVariantTokens = Array.from(
    new Set(
      variantPhrases.flatMap((phrase) =>
        tokenizeUnicodeRaw(phrase).filter(isInformativeLexicalToken)
      )
    )
  );
  const variantTokenGroups = rawVariantTokens.map((tok) =>
    Array.from(
      new Set([
        tok,
        ...expandPersianQueryVariants([tok])
          .flatMap((v) => tokenizeUnicodeRaw(v))
          .filter(isInformativeLexicalToken),
      ])
    )
  );
  const allTerms = Array.from(
    new Set([
      ...originalTokenGroups.flat(),
      ...variantTokenGroups.flat(),
    ])
  );

  const flatChunks: Array<{
    key: string;
    rawLowerAscii: string;
    textTf: Map<string, number>;
    headingTf: Map<string, number>;
    contextTf: Map<string, number>;
    metaTf: Map<string, number>;
    titleTf: Map<string, number>;
    folderPathTf: Map<string, number>;
    totalLen: number;
  }> = [];

  for (const doc of docs) {
    const titleTf = buildTermFrequencyMap(tokenizeUnicodeRaw(doc.title));
    const folderPathTf = buildTermFrequencyMap(
      doc.folderPath ? tokenizeUnicodeRaw(doc.folderPath) : []
    );
    const sectionById = new Map((doc.sections ?? []).map((s) => [s.id, s]));
    for (const chunk of doc.chunks) {
      const parentSec = chunk.parentSectionId
        ? sectionById.get(chunk.parentSectionId)
        : undefined;
      const textTokens = tokenizeUnicodeRaw(chunk.text);
      const headingTokens = tokenizeUnicodeRaw(
        `${chunk.headingPath ?? ""} ${chunk.section}`
      );
      const contextTokens = tokenizeUnicodeRaw(chunk.llmContext ?? "");
      const metaText = [
        ...(chunk.inheritedDomains ?? parentSec?.domains ?? []),
        ...(chunk.inheritedEntities ?? []),
        ...(chunk.boundDefinitions ?? []),
        ...(parentSec?.keyClaimsOrEvents?.slice(0, 6) ?? []),
      ].join(" ");
      const metaTokens = metaText ? tokenizeUnicodeRaw(metaText) : [];
      const combinedRaw = `${doc.folderPath ?? ""}\n${doc.title}\n${chunk.headingPath ?? ""}\n${chunk.section}\n${chunk.llmContext ?? ""}\n${metaText}\n${chunk.text}`
        .replace(/[A-Z]+/g, (m) => m.toLowerCase());

      flatChunks.push({
        key: `${doc.id}::${chunk.id}`,
        rawLowerAscii: combinedRaw,
        textTf: buildTermFrequencyMap(textTokens),
        headingTf: buildTermFrequencyMap(headingTokens),
        contextTf: buildTermFrequencyMap(contextTokens),
        metaTf: buildTermFrequencyMap(metaTokens),
        titleTf,
        folderPathTf,
        totalLen: Math.max(1, textTokens.length + contextTokens.length),
      });
    }
  }

  const N = Math.max(1, flatChunks.length);
  const avgLen =
    flatChunks.reduce((acc, c) => acc + c.totalLen, 0) / N || 1;

  const df = new Map<string, number>();
  for (const term of allTerms) {
    let count = 0;
    for (const item of flatChunks) {
      if (
        item.textTf.has(term) ||
        item.headingTf.has(term) ||
        item.contextTf.has(term) ||
        item.metaTf.has(term) ||
        item.titleTf.has(term) ||
        item.folderPathTf.has(term)
      ) {
        count += 1;
      }
    }
    df.set(term, count);
  }

  const rawScores = new Map<
    string,
    { bm25: number; coverage: number; matchedContentTerms: number }
  >();
  let maxBm25 = 0;

  const k1 = 1.5;
  const b = 0.75;

  for (const item of flatChunks) {
    let bm25 = 0;
    let matchedContentTerms = 0;
    const matchedTerms = new Set<string>();

    for (const term of allTerms) {
      const tfText = item.textTf.get(term) ?? 0;
      const tfHeading = item.headingTf.get(term) ?? 0;
      const tfContext = item.contextTf.get(term) ?? 0;
      const tfMeta = item.metaTf.get(term) ?? 0;
      const tfTitle = item.titleTf.get(term) ?? 0;
      const tfFolder = item.folderPathTf.get(term) ?? 0;

      const weightedTf =
        tfText * 1.0 +
        tfHeading * 1.45 +
        tfContext * 1.3 +
        tfMeta * 1.15 +
        tfTitle * 0.7 +
        tfFolder * 0.95;
      if (weightedTf > 0) {
        matchedContentTerms += 1;
        matchedTerms.add(term);
        const docFreq = df.get(term) ?? 0;
        const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
        bm25 +=
          idf *
          ((weightedTf * (k1 + 1)) /
            (weightedTf + k1 * (1 - b + b * (item.totalLen / avgLen))));
      }
    }

    let matchedOriginal = 0;
    for (const group of originalTokenGroups) {
      if (group.some((t) => matchedTerms.has(t))) {
        matchedOriginal += 1;
      }
    }
    let matchedVariant = 0;
    for (const group of variantTokenGroups) {
      if (group.some((t) => matchedTerms.has(t))) {
        matchedVariant += 1;
      }
    }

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
      originalTokenGroups.length > 0 ? matchedOriginal / originalTokenGroups.length : 0;
    const varCov =
      variantTokenGroups.length > 0 ? matchedVariant / variantTokenGroups.length : 0;
    const phraseBoost = Math.min(0.25, phraseHits * 0.12);
    const coverage = Math.min(1, Math.max(origCov, varCov * 0.92) + phraseBoost);

    if (bm25 > maxBm25) maxBm25 = bm25;
    rawScores.set(item.key, { bm25, coverage, matchedContentTerms });
  }

  const normalized = new Map<
    string,
    { lexicalScore: number; termCoverage: number; matchedContentTerms: number }
  >();
  for (const [key, val] of rawScores.entries()) {
    const bm25Norm = maxBm25 > 0 ? val.bm25 / maxBm25 : 0;
    // Anchor BM25 normalization with absolute floor so a single incidental token hit cannot score 0.45 alone
    const absSignal = Math.min(1, val.bm25 / 3.2);
    const scaledBm25 = bm25Norm * (0.4 + 0.6 * absSignal);
    const lexicalScore =
      val.bm25 > 0
        ? Math.min(1, 0.55 * val.coverage + 0.45 * scaledBm25)
        : 0;
    normalized.set(key, {
      lexicalScore: Number(lexicalScore.toFixed(4)),
      termCoverage: Number(val.coverage.toFixed(4)),
      matchedContentTerms: val.matchedContentTerms,
    });
  }
  return normalized;
}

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

  if (config.reranker.providerKind === "external_rerank") {
    const urlCheck = await validateSafeHttpUrlWithDns(config.reranker.baseUrl, {
      allowLoopbackOnly: true,
      specificAllowlistEnv: "ALLOWED_RERANKER_HOSTS",
      skipDnsInOffline: airGapped,
    });
    if (urlCheck.valid && urlCheck.normalized && (!airGapped || urlCheck.isInternal)) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9_000);
      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        const apiKey = process.env.RERANKER_API_KEY?.trim();
        if (
          apiKey &&
          canAttachServerSecretForUrl(urlCheck.normalized, "ALLOWED_RERANKER_HOSTS")
        ) {
          headers.Authorization = `Bearer ${apiKey}`;
        }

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
          const json = (await res.json()) as
            | Array<{ index: number; relevance_score?: number; score?: number }>
            | {
                results?: Array<{ index: number; relevance_score?: number; score?: number }>;
              };
          const rows = Array.isArray(json)
            ? json
            : Array.isArray(json.results)
              ? json.results
              : [];
          if (rows.length > 0) {
            const rawScored = new Map<number, number>();
            let needsSigmoid = false;
            for (const row of rows) {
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

              const normalizedScores = new Map<number, number>();
              let minRankedScore = 1;
              for (const [idx, val] of rawScored.entries()) {
                const norm = normalizeScore(val);
                normalizedScores.set(idx, norm);
                if (norm < minRankedScore) minRankedScore = norm;
              }
              const omittedCeiling = Math.max(0.01, minRankedScore * 0.85);

              const reordered = pool
                .map((cand, idx) => ({
                  ...cand,
                  rerankScore: normalizedScores.has(idx)
                    ? normalizedScores.get(idx)!
                    : Number(
                        Math.min(
                          omittedCeiling,
                          Math.max(0.01, cand.fusedScore * 0.5)
                        ).toFixed(4)
                      ),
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
        // Fall through to LLM listwise
      } finally {
        clearTimeout(timer);
      }
    }
  }

  if (config.utilityLlm.enabled && config.utilityLlm.providerKind !== "disabled") {
    const keyedPool = pool.map((c, i) => ({
      slotKey: `c${i + 1}`,
      compositeKey: `${c.doc.id}::${c.chunk.id}`,
      cand: c,
    }));

    const candidateLines = keyedPool.map(
      (entry, i) =>
        `[${i + 1}] id="${entry.slotKey}" | سند: ${entry.cand.doc.title}${
          entry.cand.doc.jalaliDate ? ` (${entry.cand.doc.jalaliDate})` : ""
        } | بخش: ${entry.cand.chunk.headingPath ?? entry.cand.chunk.section}\n${entry.cand.chunk.text.slice(0, 320)}`
    );

    const systemPrompt = [
      "شما بازرتبه‌بندی‌کننده (Listwise Reranker) دقیق برای اسناد فارسی هستید.",
      "قطعات نامزد را بر اساس میزان پاسخ‌دهی مستقیم و دقیق به پرسش کاربر از بیشترین به کمترین مرتب کنید.",
      "در صورت وجود الحاقیه یا اصلاحیه جدیدتر که ماده قبلی را تغییر داده، هر دو را در صدر نگه دارید.",
      'خروجی باید صرفاً یک شیء JSON با کلید "ranked_ids" شامل آرایه‌ای از id قطعات (مانند c1، c2) به ترتیب اولویت باشد.',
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
        let lowestRankedScore = 1;

        orderIds.forEach((id) => {
          const entry = bySlot.get(id) ?? byChunkId.get(id);
          if (entry && !seenSlots.has(entry.slotKey)) {
            const rankPos = seenSlots.size;
            seenSlots.add(entry.slotKey);
            const listwiseScore = Number(
              Math.max(0.1, 1 - rankPos / Math.max(1, pool.length)).toFixed(3)
            );
            if (listwiseScore < lowestRankedScore) {
              lowestRankedScore = listwiseScore;
            }
            ordered.push({ ...entry.cand, rerankScore: listwiseScore });
          }
        });

        const omittedCeiling = Math.max(0.01, lowestRankedScore * 0.85);
        for (const entry of keyedPool) {
          if (!seenSlots.has(entry.slotKey)) {
            const boundedOmitted = Number(
              Math.min(
                omittedCeiling,
                Math.max(0.01, entry.cand.fusedScore * 0.5)
              ).toFixed(4)
            );
            ordered.push({ ...entry.cand, rerankScore: boundedOmitted });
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

/**
 * Applies a Document Diversity Cap (MMR-style per-document cap) for multi-document comparative,
 * analytical, and temporal queries so one long document cannot crowd out other critical sources.
 */
function selectWithDocumentDiversity(
  candidates: CandidateChunk[],
  topK: number,
  enableDiversity: boolean,
  uniqueDocCount: number
): CandidateChunk[] {
  if (!enableDiversity || uniqueDocCount < 2 || topK <= 2) {
    return candidates.slice(0, topK);
  }
  const maxPerDoc = Math.max(2, Math.ceil(topK / 2));
  const picked: CandidateChunk[] = [];
  const overflow: CandidateChunk[] = [];
  const docCounts = new Map<string, number>();

  for (const cand of candidates) {
    const count = docCounts.get(cand.doc.id) ?? 0;
    if (count < maxPerDoc) {
      picked.push(cand);
      docCounts.set(cand.doc.id, count + 1);
      if (picked.length >= topK) break;
    } else {
      overflow.push(cand);
    }
  }

  // Backfill if fewer than topK unique-capped candidates exist
  for (const cand of overflow) {
    if (picked.length >= topK) break;
    picked.push(cand);
  }
  return picked;
}

/**
 * Automatically pulls in referenced clauses (`crossReferences`) and superseding amendment chunks
 * so legal/financial cross-references ("طبق ماده ۷", "الحاقیه شماره ۱") are surfaced alongside the hit.
 */
function expandReferencesAndAmendments(
  selected: CandidateChunk[],
  readyDocs: SourceDocument[],
  supersededMap: Map<string, SourceDocument>
): CandidateChunk[] {
  const existingKeys = new Set(selected.map((c) => `${c.doc.id}::${c.chunk.id}`));
  const extras: CandidateChunk[] = [];
  const maxExtras = 3;

  // 1. Pull superseding amendment chunk if a retrieved document has been amended
  for (const item of selected) {
    if (extras.length >= maxExtras) break;
    const supersedingDoc = supersededMap.get(item.doc.id);
    if (!supersedingDoc) continue;
    const sectionAscii = toAsciiDigitsOnly(item.chunk.section);
    const matchingChunkIdx = supersedingDoc.chunks.findIndex((ch) => {
      const chAscii = toAsciiDigitsOnly(`${ch.section} ${ch.headingPath ?? ""} ${ch.text.slice(0, 240)}`);
      return (
        (sectionAscii.length >= 4 && chAscii.includes(sectionAscii)) ||
        (item.chunk.crossReferences ?? []).some((ref) =>
          chAscii.includes(toAsciiDigitsOnly(ref))
        )
      );
    });
    const targetIdx = matchingChunkIdx >= 0 ? matchingChunkIdx : 0;
    const targetChunk = supersedingDoc.chunks[targetIdx];
    if (!targetChunk) continue;
    const key = `${supersedingDoc.id}::${targetChunk.id}`;
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      extras.push({
        doc: supersedingDoc,
        chunk: targetChunk,
        chunkIdx: targetIdx,
        lexicalScore: Math.max(0.45, item.lexicalScore * 0.9),
        termCoverage: item.termCoverage,
        rawCosine: item.rawCosine,
        semanticScore: item.semanticScore,
        fusedScore: Math.max(0.55, item.fusedScore * 0.95),
        expandedReference: true,
      });
    }
  }

  // 2. Pull chunks matching explicit crossReferences (e.g., "ماده ۷", "تبصره ۲", "پیوست ۱")
  for (const item of selected) {
    if (extras.length >= maxExtras) break;
    const refs = item.chunk.crossReferences ?? [];
    for (const ref of refs) {
      if (extras.length >= maxExtras) break;
      const refAscii = toAsciiDigitsOnly(ref);
      // Skip self-reference to the current chunk's own heading
      if (toAsciiDigitsOnly(item.chunk.section).includes(refAscii)) continue;

      // Search same doc first, then other ready docs
      const searchOrder = [
        item.doc,
        ...readyDocs.filter((d) => d.id !== item.doc.id),
      ];
      let found = false;
      for (const d of searchOrder) {
        for (let idx = 0; idx < d.chunks.length; idx += 1) {
          const ch = d.chunks[idx];
          const key = `${d.id}::${ch.id}`;
          if (existingKeys.has(key)) continue;
          const headAscii = toAsciiDigitsOnly(
            `${ch.section} ${ch.headingPath ?? ""}`
          );
          const escapedRef = refAscii.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const boundaryMatch = new RegExp(
            `(?:^|[\\s:–—\\-()«»>])` +
              escapedRef +
              `(?![.\\d۰-۹٠-٩])(?=$|[\\s:–—\\-()«»،.>])`,
            "i"
          );
          if (boundaryMatch.test(headAscii)) {
            existingKeys.add(key);
            extras.push({
              doc: d,
              chunk: ch,
              chunkIdx: idx,
              lexicalScore: Math.max(0.35, item.lexicalScore * 0.85),
              termCoverage: item.termCoverage * 0.85,
              rawCosine: item.rawCosine,
              semanticScore: item.semanticScore,
              fusedScore: Math.max(0.42, item.fusedScore * 0.88),
              expandedReference: true,
            });
            found = true;
            break;
          }
        }
        if (found) break;
      }
    }
  }

  return [...selected, ...extras];
}

const AMENDMENT_TITLE_RE = /(?:الحاقیه|اصلاحیه|متمم|نسخه\s*اصلاحی|تجدیدنظر|amendment|addendum|revised)/i;
const TITLE_STOPWORDS = new Set([
  "الحاقیه", "اصلاحیه", "متمم", "شماره", "نسخه", "جدید", "اصلاحی", "دوم", "اول", "سوم",
  "قرارداد", "سند", "فایل", "گزارش", "برای", "در", "به", "از", "با",
  "amendment", "addendum", "contract", "agreement", "no", "to", "of", "the",
  "version", "v1", "v2", "v3", "revised", "updated", "document", "report", "file",
]);

function extractAmendmentOrder(doc: SourceDocument): number {
  const ascii = toAsciiDigitsOnly(doc.title);
  const m = ascii.match(/(?:شماره|نسخه|amendment|addendum|v)\s*#?\s*(\d+)/i);
  if (m) return Number(m[1]);
  if (/سوم|third/i.test(ascii)) return 3;
  if (/دوم|second/i.test(ascii)) return 2;
  if (/اول|first/i.test(ascii)) return 1;
  return 0;
}

function compareNewestFirst(a: SourceDocument, b: SourceDocument): number {
  if (a.isoDate && b.isoDate && a.isoDate !== b.isoDate) {
    return b.isoDate.localeCompare(a.isoDate);
  }
  const orderDiff = extractAmendmentOrder(b) - extractAmendmentOrder(a);
  if (orderDiff !== 0) return orderDiff;
  return 0;
}

/**
 * Builds a map of oldDocumentId -> newestSupersedingDocument.
 * Honors explicit `supersedesDocId`, auto-detects Persian & English amendments ordered newest-first,
 * and resolves transitive chains (`A -> B -> C` maps both `A` and `B` to `C`).
 */
export function buildSupersedingDocumentMap(
  docs: SourceDocument[]
): Map<string, SourceDocument> {
  const direct = new Map<string, SourceDocument>();

  // 1. Explicit supersedesDocId links (prefer newest if multiple docs supersede the same target)
  const explicitDocs = docs
    .filter((d) => Boolean(d.supersedesDocId))
    .sort(compareNewestFirst);
  for (const doc of explicitDocs) {
    if (doc.supersedesDocId && !direct.has(doc.supersedesDocId)) {
      direct.set(doc.supersedesDocId, doc);
    }
  }

  // 2. Implicit amendment links based on shared domain tokens & chronology (newest amendment wins)
  const extractCoreTokens = (title: string) =>
    tokenizeUnicodeRaw(toAsciiDigitsOnly(title)).filter(
      (t) => t.length >= 2 && !TITLE_STOPWORDS.has(t) && !/^\d+$/.test(t)
    );

  const amendments = docs
    .filter((d) => !d.supersedesDocId && AMENDMENT_TITLE_RE.test(d.title))
    .sort(compareNewestFirst);

  for (const amend of amendments) {
    const amendTokens = extractCoreTokens(amend.title);
    if (amendTokens.length === 0) continue;

    let bestBase: SourceDocument | null = null;
    let bestOverlap = 0;

    for (const candidate of docs) {
      if (candidate.id === amend.id) continue;
      if (AMENDMENT_TITLE_RE.test(candidate.title)) continue;
      if (amend.isoDate && candidate.isoDate && amend.isoDate < candidate.isoDate) {
        continue;
      }
      const candTokens = extractCoreTokens(candidate.title);
      const overlap = amendTokens.filter((t) => candTokens.includes(t)).length;
      const ratio = overlap / Math.max(1, Math.min(amendTokens.length, candTokens.length));
      if (overlap >= 1 && ratio >= 0.5 && overlap > bestOverlap) {
        bestOverlap = overlap;
        bestBase = candidate;
      }
    }

    if (bestBase && !direct.has(bestBase.id)) {
      direct.set(bestBase.id, amend);
    }
  }

  // Also link older amendments of the same family to the newest amendment
  for (let i = 0; i < amendments.length; i += 1) {
    const newer = amendments[i];
    const newerTokens = extractCoreTokens(newer.title);
    if (newerTokens.length === 0) continue;
    for (let j = i + 1; j < amendments.length; j += 1) {
      const older = amendments[j];
      if (direct.has(older.id)) continue;
      if (newer.isoDate && older.isoDate && newer.isoDate < older.isoDate) continue;
      const olderTokens = extractCoreTokens(older.title);
      const overlap = newerTokens.filter((t) => olderTokens.includes(t)).length;
      const ratio = overlap / Math.max(1, Math.min(newerTokens.length, olderTokens.length));
      if (overlap >= 1 && ratio >= 0.6) {
        direct.set(older.id, newer);
      }
    }
  }

  // 3. Resolve transitive chains (A -> B -> C => A -> C) with cycle protection
  const resolved = new Map<string, SourceDocument>();
  for (const [oldId, nextDoc] of direct.entries()) {
    const visited = new Set<string>([oldId]);
    let terminal = nextDoc;
    while (direct.has(terminal.id) && !visited.has(terminal.id)) {
      visited.add(terminal.id);
      terminal = direct.get(terminal.id)!;
    }
    if (terminal.id !== oldId) {
      resolved.set(oldId, terminal);
    }
  }

  return resolved;
}

export interface HybridRetrievalResult {
  citations: CitationHit[];
  usedVectors: boolean;
  usedReranker: boolean;
  rerankerLabel?: string;
  activeIndexId: string;
  candidateCount: number;
  abstained: boolean;
  abstentionReason?: string;
}

/**
 * Calibrated Deep Persian Hybrid Retriever:
 * 1. Multi-column Zero-Normalization Lexical Leg (BM25 + Term Coverage over text, headingPath, llmContext)
 * 2. Active-Index Vector Leg with asymmetric cosineFloor calibration
 * 3. Jalali temporal window boost when query specifies a date/period
 * 4. Strict Abstention Gate (NEVER returns random chunks when corpus lacks relevant evidence)
 * 5. Fast Reranker + Document Diversity Cap (MMR) for multi-document queries
 * 6. Cross-Reference & Superseding Amendment Expansion + Neighbor Window (`position ± 1`)
 */
export async function retrieveHybridPersian(params: {
  query: string;
  queryPlan: QueryPlanResult;
  docs: SourceDocument[];
  config: PersianRagConfig;
  airGapped: boolean;
  maxHits?: number;
  allowOnDemandEmbedding?: boolean;
  /** Optional precomputed query vector matching activeIndex dimensions. */
  precomputedQueryEmbedding?: number[];
  /** Optional shared per-request chunk vector cache keyed by `${docId}::${chunkId}` to avoid redundant multi-hop re-embedding. */
  sharedChunkVectorCache?: Map<string, number[]>;
}): Promise<HybridRetrievalResult> {
  const { query, queryPlan, docs, config, airGapped, sharedChunkVectorCache } = params;
  const readyDocs = docs.filter(
    (d) => d.status === "ready" && !d.deletedAt && d.chunks.length > 0
  );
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
      abstained: true,
      abstentionReason: "هیچ سند آماده و نمایه‌شده‌ای در دامنه انتخابی وجود ندارد.",
    };
  }

  const supersededMap = buildSupersedingDocumentMap(readyDocs);
  const lexicalMap = scoreLexicalCandidates(readyDocs, query, queryPlan);

  const allCandidates: CandidateChunk[] = [];
  for (const doc of readyDocs) {
    doc.chunks.forEach((chunk, chunkIdx) => {
      const lex = lexicalMap.get(`${doc.id}::${chunk.id}`) ?? {
        lexicalScore: 0,
        termCoverage: 0,
        matchedContentTerms: 0,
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

  let usedVectors = false;
  if (activeIndex && activeIndex.runnerKind !== "local_lexical_fallback") {
    const queryEmbedRes =
      Array.isArray(params.precomputedQueryEmbedding) &&
      params.precomputedQueryEmbedding.length > 0
        ? { ok: true as const, vectors: [params.precomputedQueryEmbedding] }
        : await embedTexts([queryPlan.semanticQuery || query], activeIndex, {
            mode: "query",
            airGapped,
            timeoutMs: 8_000,
          });

    if (queryEmbedRes.ok && queryEmbedRes.vectors.length === 1) {
      const queryVec = queryEmbedRes.vectors[0];
      const targetDim = queryVec.length;

      // Strict vector space isolation: only trust stored embeddings tagged with activeIndex.id
      const hasMatchingStoredVector = (chunk: DocumentChunk) =>
        Array.isArray(chunk.embedding) &&
        chunk.embedding.length === targetDim &&
        chunk.embeddingIndexId === activeIndex.id;

      const getCachedVector = (cand: CandidateChunk) => {
        const cached = sharedChunkVectorCache?.get(`${cand.doc.id}::${cand.chunk.id}`);
        return cached && cached.length === targetDim ? cached : undefined;
      };

      const missingIndices: number[] = [];
      allCandidates.forEach((cand, idx) => {
        if (!hasMatchingStoredVector(cand.chunk) && !getCachedVector(cand)) {
          missingIndices.push(idx);
        }
      });

      const ephemeralVectors = new Map<number, number[]>();
      if (
        missingIndices.length > 0 &&
        (params.allowOnDemandEmbedding ?? true) &&
        missingIndices.length <= 128
      ) {
        const inputs = missingIndices.map((idx) =>
          buildChunkEmbeddingInput(
            allCandidates[idx].chunk,
            allCandidates[idx].doc.title,
            undefined,
            allCandidates[idx].doc.folderPath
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
            const vec = chunkEmbedRes.vectors[pos];
            ephemeralVectors.set(candIdx, vec);
            const c = allCandidates[candIdx];
            sharedChunkVectorCache?.set(`${c.doc.id}::${c.chunk.id}`, vec);
          });
        }
      }

      let scoredWithVec = 0;
      allCandidates.forEach((cand, idx) => {
        const vec = hasMatchingStoredVector(cand.chunk)
          ? cand.chunk.embedding
          : getCachedVector(cand) ?? ephemeralVectors.get(idx);
        if (vec && vec.length === targetDim) {
          const cos = cosineSimilarity(queryVec, vec);
          cand.rawCosine = Number(cos.toFixed(4));
          cand.semanticScore = Number(
            rescaleCosineWithFloor(cos, activeIndex.cosineFloor).toFixed(4)
          );
          scoredWithVec += 1;
        }
      });

      // Partial-embedding bias guard: require >= 60% active-index vector coverage
      // so half-embedded or >128-chunk unembedded corpora do not bury unembedded docs
      const vectorCoverage =
        allCandidates.length > 0 ? scoredWithVec / allCandidates.length : 0;
      if (scoredWithVec > 0 && vectorCoverage >= 0.6) {
        usedVectors = true;
      }
    }
  }

  const w = Math.max(0.25, Math.min(0.85, queryPlan.dynamicSemanticWeight));
  const range = queryPlan.dateRange;

  const docSectionsMap = new Map(
    readyDocs.map((d) => [d.id, new Map((d.sections ?? []).map((s) => [s.id, s]))])
  );

  for (const cand of allCandidates) {
    let base = usedVectors
      ? w * cand.semanticScore + (1 - w) * cand.lexicalScore
      : cand.lexicalScore;

    // Soft bitemporal & Jalali window boost checking section temporalSpans AND document isoDate
    if (base > 0.05 && range) {
      const parentSec = cand.chunk.parentSectionId
        ? docSectionsMap.get(cand.doc.id)?.get(cand.chunk.parentSectionId)
        : undefined;
      const sectionDates: Array<{ start?: string; end?: string }> = [];
      for (const ts of parentSec?.temporalSpans ?? []) {
        if (ts.validFrom || ts.validTo) {
          sectionDates.push({
            start: ts.validFrom ?? ts.isoDate,
            end: ts.validTo ?? ts.isoDate,
          });
        } else if (ts.isoDate) {
          sectionDates.push({ start: ts.isoDate, end: ts.isoDate });
        }
      }

      if (sectionDates.length > 0) {
        const overlaps = sectionDates.some((span) => {
          const spanEnd = span.end ?? span.start ?? "";
          const spanStart = span.start ?? span.end ?? "";
          const afterStart = !range.startIso || !spanEnd || spanEnd >= range.startIso;
          const beforeEnd = !range.endIso || !spanStart || spanStart <= range.endIso;
          return afterStart && beforeEnd;
        });
        base = overlaps ? Math.min(1, base * 1.15) : base * 0.85;
      } else if (cand.doc.isoDate) {
        const inRange =
          (!range.startIso || cand.doc.isoDate >= range.startIso) &&
          (!range.endIso || cand.doc.isoDate <= range.endIso);
        if (inRange) {
          base = Math.min(1, base * 1.15);
        } else {
          base *= 0.82;
        }
      }
    }

    cand.fusedScore = Number(base.toFixed(4));
  }

  const topLexical = [...allCandidates]
    .sort((a, b) => b.lexicalScore - a.lexicalScore)
    .slice(0, 30);
  const topSemantic = usedVectors
    ? [...allCandidates]
        .sort((a, b) => b.semanticScore - a.semanticScore)
        .slice(0, 30)
    : [];

  const unionMap = new Map<string, CandidateChunk>();
  for (const c of [...topLexical, ...topSemantic]) {
    unionMap.set(`${c.doc.id}::${c.chunk.id}`, c);
  }

  // Abstention Gate: strictly filter weak noise instead of returning random unrelated chunks
  const minCandidateScore = usedVectors ? 0.14 : 0.16;
  const rankedPool = Array.from(unionMap.values())
    .filter(
      (c) =>
        c.fusedScore >= minCandidateScore ||
        c.semanticScore >= 0.22 ||
        (c.lexicalScore >= 0.18 && c.termCoverage >= 0.2)
    )
    .sort((a, b) => b.fusedScore - a.fusedScore);

  if (rankedPool.length === 0) {
    return {
      citations: [],
      usedVectors,
      usedReranker: false,
      activeIndexId: activeIndex?.id ?? "none",
      candidateCount: 0,
      abstained: true,
      abstentionReason:
        "در اسناد فعال این فضای کاری، شواهد معتبر و مرتبطی برای پاسخ به این پرسش یافت نشد. برای جلوگیری از حدس یا خطا، از تولید پاسخ بدون سند خودداری شد.",
    };
  }

  const reranked = await rerankCandidates(query, rankedPool, config, airGapped);

  const enableDiversity =
    readyDocs.length >= 2 && queryPlan.queryIntent !== "exact_lookup";

  const diverseSelected = selectWithDocumentDiversity(
    reranked.candidates,
    topK,
    enableDiversity,
    readyDocs.length
  );

  // Reference Expansion + Superseding Amendment Injection
  const withReferences = expandReferencesAndAmendments(
    diverseSelected,
    readyDocs,
    supersededMap
  );

  const expandWindow = config.enableNeighborExpansion
    ? Math.max(1, Math.min(2, config.neighborWindowSize || 1))
    : 0;

  // Pre-build per-document glossary lookup for auto-binding definitions on citations
  const docGlossaryMap = new Map<string, Map<string, { term: string; definition: string }>>();
  for (const doc of readyDocs) {
    const gMap = new Map<string, { term: string; definition: string }>();
    for (const sec of doc.sections ?? []) {
      for (const dt of sec.definedTerms ?? []) {
        const key = dt.term.toLowerCase();
        if (!gMap.has(key)) gMap.set(key, { term: dt.term, definition: dt.definition });
      }
    }
    docGlossaryMap.set(doc.id, gMap);
  }

  const citations: CitationHit[] = withReferences.map((item, idx) => {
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
    const supersedingDoc = supersededMap.get(item.doc.id);
    const parentSection = item.chunk.parentSectionId
      ? docSectionsMap.get(item.doc.id)?.get(item.chunk.parentSectionId)
      : undefined;

    // Resolve bound glossary definitions for this chunk
    const gMap = docGlossaryMap.get(item.doc.id);
    const resolvedDefinitions: Array<{ term: string; definition: string }> = [];
    if (gMap && gMap.size > 0) {
      const boundNames = item.chunk.boundDefinitions ?? [];
      for (const termName of boundNames) {
        const found = gMap.get(termName.toLowerCase());
        if (found) resolvedDefinitions.push(found);
      }
      if (resolvedDefinitions.length === 0) {
        const lowerChunk = item.chunk.text.toLowerCase();
        for (const entry of gMap.values()) {
          if (
            entry.term.length >= 2 &&
            (item.chunk.text.includes(entry.term) ||
              lowerChunk.includes(entry.term.toLowerCase()))
          ) {
            resolvedDefinitions.push(entry);
            if (resolvedDefinitions.length >= 4) break;
          }
        }
      }
    }

    return {
      index: idx + 1,
      chunkId: item.chunk.id,
      documentId: item.doc.id,
      documentTitle: item.doc.title,
      folderId: item.doc.folderId,
      folderPath: item.doc.folderPath,
      sourceOrigin: item.doc.origin,
      sourceOriginLabel: item.doc.originLabel,
      format: item.doc.format,
      section: item.chunk.section,
      headingPath: item.chunk.headingPath ?? item.chunk.section,
      llmContext: item.chunk.llmContext,
      pageLabel: item.chunk.pageLabel,
      pageStart: item.chunk.pageStart ?? parentSection?.pageStart,
      pageEnd: item.chunk.pageEnd ?? parentSection?.pageEnd,
      startLine: item.chunk.startLine,
      endLine: item.chunk.endLine,
      excerpt: item.chunk.text,
      parentSectionId: parentSection?.id ?? item.chunk.parentSectionId,
      parentSectionTitle: parentSection?.title,
      parentSectionText: parentSection?.text,
      parentSectionSummary: parentSection?.sectionSummary,
      parentDomains: parentSection?.domains ?? item.chunk.inheritedDomains,
      boundDefinitions:
        resolvedDefinitions.length > 0 ? resolvedDefinitions.slice(0, 5) : undefined,
      sensitivityFlags: parentSection?.sensitivityFlags,
      contextBefore,
      contextAfter,
      expandedNeighbor: Boolean(contextBefore || contextAfter),
      expandedReference: item.expandedReference,
      jalaliDate: item.doc.jalaliDate,
      isoDate: item.doc.isoDate,
      supersedesDocId: item.doc.supersedesDocId,
      supersededByTitle: supersedingDoc?.title,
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
    abstained: false,
  };
}
