import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { NextRequest } from "next/server";
import { POST as probePost } from "../../app/api/rag/embed-probe/route";
import { POST as evalPost } from "../../app/api/rag/eval/route";
import { POST as ingestPost } from "../../app/api/rag/ingest/route";
import { POST as researchPost } from "../../app/api/research/route";
import { INITIAL_PERSIAN_RAG_CONFIG, INITIAL_WORKSPACES } from "../seed-data";
import type { PersianRagConfig } from "../types";
import { l2Normalize } from "./embedder";
import { clearQueryPlanCache } from "./query-planner";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  clearQueryPlanCache();
});

function makeRequest(path: string, body: unknown): NextRequest {
  return new NextRequest(`http://localhost:3000${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function makeUnitVector(dim: number, hotIndex: number): number[] {
  return l2Normalize(Array.from({ length: dim }, (_, i) => (i === hotIndex ? 1 : 0.05)));
}

describe("API Route: POST /api/rag/embed-probe", () => {
  it("returns 400 when modelId or baseUrl is missing for openai_compatible", async () => {
    const resNoModel = await probePost(
      makeRequest("/api/rag/embed-probe", {
        runnerKind: "openai_compatible",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "",
        dimensions: 1024,
      })
    );
    assert.equal(resNoModel.status, 400);

    const resNoUrl = await probePost(
      makeRequest("/api/rag/embed-probe", {
        runnerKind: "openai_compatible",
        baseUrl: "",
        modelId: "qwen3-embedding:0.6b",
        dimensions: 1024,
      })
    );
    assert.equal(resNoUrl.status, 400);
  });

  it("blocks remote embedding URL when airGapped is true (422)", async () => {
    const res = await probePost(
      makeRequest("/api/rag/embed-probe", {
        runnerKind: "openai_compatible",
        baseUrl: "https://api.openai.com/v1",
        modelId: "text-embedding-3-large",
        dimensions: 1024,
        airGapped: true,
      })
    );
    assert.equal(res.status, 422);
    const json = (await res.json()) as { ok: boolean; message: string };
    assert.equal(json.ok, false);
    assert.ok(json.message.includes("آفلاین"));
  });

  it("probes a mocked local Ollama endpoint and returns calibrated cosineFloor + dimensions", async () => {
    globalThis.fetch = (async () =>
      mockJsonResponse({
        data: [
          { index: 0, embedding: makeUnitVector(128, 0) },
          { index: 1, embedding: makeUnitVector(128, 0) },
          { index: 2, embedding: makeUnitVector(128, 5) },
          { index: 3, embedding: makeUnitVector(128, 10) },
        ],
      })) as typeof fetch;

    const res = await probePost(
      makeRequest("/api/rag/embed-probe", {
        runnerKind: "openai_compatible",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "qwen3-embedding:0.6b",
        dimensions: 128,
        sendDimensionsParam: true,
        airGapped: true,
      })
    );
    assert.equal(res.status, 200);
    const json = (await res.json()) as {
      ok: boolean;
      actualDimensions: number;
      dimensionsMatched: boolean;
      calibratedCosineFloor: number;
    };
    assert.equal(json.ok, true);
    assert.equal(json.actualDimensions, 128);
    assert.equal(json.dimensionsMatched, true);
    assert.ok(json.calibratedCosineFloor >= 0.2 && json.calibratedCosineFloor <= 0.85);
  });
});

describe("API Route: POST /api/rag/ingest", () => {
  it("returns 400 when neither rawText nor imageDataUrl is provided", async () => {
    const res = await ingestPost(
      makeRequest("/api/rag/ingest", {
        title: "سند خالی",
        format: "markdown",
        rawText: "   ",
      })
    );
    assert.equal(res.status, 400);
  });

  it("ingests clean Persian medical Markdown with mocked local enrichment + embeddings without mutating raw text", async () => {
    globalThis.fetch = (async (url: unknown, init?: RequestInit) => {
      const target = String(url);
      if (target.endsWith("/chat/completions")) {
        return mockJsonResponse({
          choices: [
            {
              message: {
                content: "نتایج آزمایش قند ناشتا FBS و شاخص HbA1c در پرونده بیمار.",
              },
            },
          ],
        });
      }
      if (target.endsWith("/embeddings")) {
        const body = JSON.parse(String(init?.body ?? "{}")) as { input: string[] };
        return mockJsonResponse({
          data: body.input.map((_t, i) => ({
            index: i,
            embedding: makeUnitVector(64, i % 64),
          })),
        });
      }
      return new Response("not found", { status: 404 });
    }) as typeof fetch;

    const localRagConfig: PersianRagConfig = {
      ...INITIAL_PERSIAN_RAG_CONFIG,
      profile: "balanced",
      activeIndexId: "idx-local-64",
      embeddingIndexes: [
        {
          ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
          id: "idx-local-64",
          runnerKind: "openai_compatible",
          baseUrl: "http://127.0.0.1:11434/v1",
          modelId: "qwen3-embedding:0.6b",
          dimensions: 64,
          state: "active",
        },
      ],
      utilityLlm: {
        providerKind: "openai_compatible",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "qwen3:4b",
        enabled: true,
      },
    };

    const rawText = [
      "# پرونده پزشکی بیمار",
      "| شاخص | مقدار | واحد |",
      "| --- | --- | --- |",
      "| FBS | 138 | mg/dL |",
      "| HbA1c | 6.9 | % |",
    ].join("\n");

    const res = await ingestPost(
      makeRequest("/api/rag/ingest", {
        title: "آزمایش خون بیمار",
        format: "markdown",
        rawText,
        ragConfig: localRagConfig,
        airGapped: true,
      })
    );
    assert.equal(res.status, 200);
    const json = (await res.json()) as {
      document: {
        chunks: Array<{ text: string; llmContext?: string; embedding?: number[]; embeddingIndexId?: string }>;
        bidiWarning?: boolean;
      };
      triage: { passed: boolean };
      usedVlm: boolean;
      enrichedCount: number;
      embeddedCount: number;
    };

    assert.equal(json.triage.passed, true);
    assert.equal(json.usedVlm, false);
    assert.equal(json.enrichedCount, 1);
    assert.equal(json.embeddedCount, 1);
    assert.equal(json.document.bidiWarning, false);
    assert.ok(json.document.chunks[0].text.includes("| FBS | 138 | mg/dL |"));
    assert.equal(json.document.chunks[0].embedding?.length, 64);
    assert.equal(json.document.chunks[0].embeddingIndexId, "idx-local-64");
  });

  it("routes BiDi-corrupted PDF automatically to Vision Parse LLM and recovers clean Markdown", async () => {
    globalThis.fetch = (async () =>
      mockJsonResponse({
        choices: [
          {
            message: {
              content:
                "# گزارش بازسازی‌شده\n| شاخص | مقدار |\n| --- | --- |\n| کراتینین | 1.15 mg/dL |",
            },
          },
        ],
      })) as typeof fetch;

    const vlmConfig: PersianRagConfig = {
      ...INITIAL_PERSIAN_RAG_CONFIG,
      profile: "fast",
      activeIndexId: "idx-lex",
      embeddingIndexes: [
        {
          ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
          id: "idx-lex",
          runnerKind: "local_lexical_fallback",
          state: "active",
        },
      ],
      visionParseLlm: {
        providerKind: "openai_compatible",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "qwen2.5vl:7b",
        enabled: true,
      },
    };

    const res = await ingestPost(
      makeRequest("/api/rag/ingest", {
        title: "آزمایش معیوب.pdf",
        format: "pdf",
        rawText: "ﮔﺰﺍﺭﺵ ﺁﺯﻣﺎﯾﺶ ﺧﻮﻥ ﺑﯿﻤﺎﺭ ﺷﻤﺎﺭﻩ ۱۲",
        ragConfig: vlmConfig,
        airGapped: true,
      })
    );

    assert.equal(res.status, 200);
    const json = (await res.json()) as {
      triage: { passed: boolean };
      usedVlm: boolean;
      document: { parseStrategy: string; bidiWarning: boolean; chunks: Array<{ text: string }> };
    };
    assert.equal(json.triage.passed, false);
    assert.equal(json.usedVlm, true);
    assert.equal(json.document.parseStrategy, "vlm_markdown");
    assert.equal(json.document.bidiWarning, false);
    assert.ok(json.document.chunks[0].text.includes("1.15 mg/dL"));
  });

  it("handles reembed_workspace validation (400) and successful re-embedding with vectorTableSpec (200)", async () => {
    const badRes = await ingestPost(
      makeRequest("/api/rag/ingest", {
        action: "reembed_workspace",
        documents: [],
        targetIndex: { runnerKind: "openai_compatible", modelId: "" },
      })
    );
    assert.equal(badRes.status, 400);

    globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as { input: string[] };
      return mockJsonResponse({
        data: body.input.map((_t, i) => ({
          index: i,
          embedding: makeUnitVector(128, i % 128),
        })),
      });
    }) as typeof fetch;

    const docs = INITIAL_WORKSPACES[0].documents.slice(0, 1);
    const res = await ingestPost(
      makeRequest("/api/rag/ingest", {
        action: "reembed_workspace",
        documents: docs,
        targetIndex: {
          id: "idx-qwen-128",
          label: "Qwen3 128",
          runnerKind: "openai_compatible",
          baseUrl: "http://127.0.0.1:11434/v1",
          modelId: "qwen3-embedding:0.6b",
          dimensions: 128,
          sendDimensionsParam: true,
          cosineFloor: 0.45,
          semanticWeight: 0.65,
          maxTokens: 8192,
          state: "building",
          chunkCount: 0,
          createdAt: "هم‌اکنون",
        },
        airGapped: true,
      })
    );

    assert.equal(res.status, 200);
    const json = (await res.json()) as {
      ok: boolean;
      embeddedChunkCount: number;
      actualDimensions: number;
      vectorTableSpec: { tableName: string; ddl: string };
    };
    assert.equal(json.ok, true);
    assert.equal(json.actualDimensions, 128);
    assert.equal(json.embeddedChunkCount, docs[0].chunks.length);
    assert.ok(json.vectorTableSpec.ddl.includes("float[128]"));
  });
});

describe("API Route: POST /api/rag/eval", () => {
  it("runs the 10-slice Persian RAG benchmark and passes >= 80/100 target", async () => {
    const res = await evalPost(
      makeRequest("/api/rag/eval", {
        ragConfig: { profile: "balanced" },
        airGapped: true,
      })
    );
    assert.equal(res.status, 200);
    const json = (await res.json()) as {
      report: { overallScore: number; passedTarget80: boolean; slices: unknown[] };
    };
    assert.equal(json.report.passedTarget80, true);
    assert.equal(json.report.slices.length, 10);
    assert.ok(json.report.overallScore >= 85);
  });
});

describe("API Route: POST /api/research", () => {
  it("rejects empty queries with HTTP 400", async () => {
    const res = await researchPost(
      makeRequest("/api/research", { query: "   ", documents: [] })
    );
    assert.equal(res.status, 400);
  });

  it("executes full air-gapped grounded and agentic research with @mention pinning", async () => {
    const docs = INITIAL_WORKSPACES[0].documents;
    const pinnedTitle = docs[0].title;

    const res = await researchPost(
      makeRequest("/api/research", {
        query: "شرط فسخ و سقف جریمه تأخیر چقدر است؟",
        mode: "agentic",
        thinkingEnabled: true,
        airGapped: true,
        mentionedDocTitles: [pinnedTitle],
        documents: docs,
        ragConfig: {
          ...INITIAL_PERSIAN_RAG_CONFIG,
          profile: "fast",
          activeIndexId: "idx-lex",
          embeddingIndexes: [
            {
              ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
              id: "idx-lex",
              runnerKind: "local_lexical_fallback",
              state: "active",
            },
          ],
        },
      })
    );

    assert.equal(res.status, 200);
    const json = (await res.json()) as {
      content: string;
      citations: Array<{ documentTitle: string }>;
      agentSteps?: unknown[];
      queryPlan: { queryIntent: string };
    };
    assert.ok(json.content.length > 20);
    assert.ok(json.citations.length > 0);
    assert.ok(json.citations.every((c) => c.documentTitle === pinnedTitle));
    assert.ok(Array.isArray(json.agentSteps) && json.agentSteps.length > 0);
  });

  it("runs complete mocked local E2E pipeline: Query Planner -> Hybrid Vector Embedder -> External Reranker -> Local LLM Synthesis", async () => {
    let sawPlanner = false;
    let sawEmbed = false;
    let sawRerank = false;
    let sawFinalAnswer = false;

    globalThis.fetch = (async (url: unknown, init?: RequestInit) => {
      const target = String(url);
      if (target.endsWith("/embeddings")) {
        sawEmbed = true;
        const body = JSON.parse(String(init?.body ?? "{}")) as { input: string[] };
        return mockJsonResponse({
          data: body.input.map((text, i) => ({
            index: i,
            embedding: makeUnitVector(64, text.includes("FBS") || text.includes("قند") ? 0 : 12),
          })),
        });
      }
      if (target.endsWith("/rerank")) {
        sawRerank = true;
        const body = JSON.parse(String(init?.body ?? "{}")) as { documents: string[] };
        return mockJsonResponse({
          results: body.documents.map((docText, i) => ({
            index: i,
            relevance_score: docText.includes("138") ? 4.8 : -1.5,
          })),
        });
      }
      if (target.endsWith("/chat/completions")) {
        const body = JSON.parse(String(init?.body ?? "{}")) as {
          response_format?: { type: string };
        };
        if (body.response_format?.type === "json_object") {
          sawPlanner = true;
          return mockJsonResponse({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    semantic_query: "مقدار دقیق قند خون ناشتا FBS و HbA1c در آزمایش خون",
                    lexical_variants: ["FBS", "138", "HbA1c", "قند خون ناشتا"],
                    query_intent: "exact_lookup",
                  }),
                },
              },
            ],
          });
        }
        sawFinalAnswer = true;
        return mockJsonResponse({
          choices: [
            {
              message: {
                content:
                  "بر اساس گزارش آزمایشگاه، قند خون ناشتا (FBS) برابر 138 mg/dL و HbA1c برابر 6.9% است [۱].",
              },
            },
          ],
        });
      }
      return new Response("not found", { status: 404 });
    }) as typeof fetch;

    const fullLocalConfig: PersianRagConfig = {
      ...INITIAL_PERSIAN_RAG_CONFIG,
      profile: "balanced",
      activeIndexId: "idx-local-64",
      embeddingIndexes: [
        {
          ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
          id: "idx-local-64",
          runnerKind: "openai_compatible",
          baseUrl: "http://127.0.0.1:11434/v1",
          modelId: "qwen3-embedding:0.6b",
          dimensions: 64,
          cosineFloor: 0.35,
          state: "active",
        },
      ],
      utilityLlm: {
        providerKind: "openai_compatible",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "qwen3:8b",
        enabled: true,
      },
      reranker: {
        providerKind: "external_rerank",
        baseUrl: "http://127.0.0.1:8080/rerank",
        modelId: "BAAI/bge-reranker-v2-m3",
        enabled: true,
        candidatePool: 10,
      },
    };

    const res = await researchPost(
      makeRequest("/api/research", {
        query: "قند ناشتا چند بود؟",
        history: [
          { role: "user", content: "پرونده آزمایش خون بیمار رو بررسی کن" },
          { role: "assistant", content: "پرونده آماده بررسی است." },
        ],
        mode: "grounded",
        airGapped: true,
        documents: [
          {
            id: "doc-med-1",
            title: "آزمایش خون ۱۴۰۴",
            format: "markdown",
            folderId: null,
            status: "ready",
            sizeBytes: 900,
            updatedAt: "امروز",
            summary: "نتایج آزمایش خون",
            chunks: [
              {
                id: "ch-noise",
                section: "راهنمای پذیرش آزمایش خون",
                pageLabel: "خط ۱",
                text: "پذیرش آزمایش خون ناشتا در آزمایشگاه مرکزی تهران از ساعت ۷ صبح تا ۸ شب انجام می‌شود.",
              },
              {
                id: "ch-lab",
                section: "نتایج بیوشیمی",
                pageLabel: "خط ۵",
                text: "| شاخص | مقدار |\n| --- | --- |\n| FBS | 138 mg/dL |\n| HbA1c | 6.9% |",
              },
            ],
          },
        ],
        ragConfig: fullLocalConfig,
      })
    );

    assert.equal(res.status, 200);
    assert.equal(sawPlanner, true);
    assert.equal(sawEmbed, true);
    assert.equal(sawRerank, true);
    assert.equal(sawFinalAnswer, true);

    const json = (await res.json()) as {
      content: string;
      citations: Array<{ chunkId: string; score: number }>;
      queryPlan: { usedLlm: boolean };
    };
    assert.equal(json.queryPlan.usedLlm, true);
    assert.equal(json.citations[0].chunkId, "ch-lab");
    assert.ok(json.citations[0].score >= 1 && json.citations[0].score <= 100);
    assert.ok(json.content.includes("138 mg/dL"));
  });
});
