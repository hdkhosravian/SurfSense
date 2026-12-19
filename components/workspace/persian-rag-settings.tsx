"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Database,
  Gauge,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import type { EmbedProbeApiResponse } from "@/lib/v2-client";
import { toPersianDigits } from "@/lib/research-engine";
import { validateSafeHttpUrl } from "@/lib/security";
import type {
  EmbeddingIndexRecord,
  EmbeddingRunnerKind,
  PersianEvalReport,
  PersianRagConfig,
  PrivacyCloudGateMode,
  RagEndpointConfig,
  RagProfile,
  RerankerConfig,
} from "@/lib/types";

interface PersianRagSettingsProps {
  airGapped: boolean;
  ragConfig: PersianRagConfig;
  onUpdateRagConfig: (updater: (prev: PersianRagConfig) => PersianRagConfig) => void;
  onProbeEmbedding: (draft: {
    runnerKind: EmbeddingRunnerKind;
    baseUrl: string;
    modelId: string;
    dimensions: number;
    sendDimensionsParam: boolean;
    queryPrefix?: string;
    documentPrefix?: string;
  }) => Promise<EmbedProbeApiResponse>;
  onBuildAndActivateIndex: (draft: {
    label: string;
    runnerKind: EmbeddingRunnerKind;
    baseUrl: string;
    modelId: string;
    dimensions: number;
    sendDimensionsParam: boolean;
    cosineFloor: number;
    queryPrefix?: string;
    documentPrefix?: string;
    maxTokens: number;
  }) => Promise<void>;
  onActivateExistingIndex: (indexId: string) => void;
  onRunPersianEval: () => Promise<PersianEvalReport | null>;
  lastEvalReport: PersianEvalReport | null;
  isProbingEmbedding: boolean;
  isReembedding: boolean;
  isRunningEval: boolean;
}

const PROFILE_OPTIONS: Array<{
  id: RagProfile;
  title: string;
  subtitle: string;
  latencyHint: string;
}> = [
  {
    id: "fast",
    title: "سریع (Fast)",
    subtitle: "جست‌وجوی ترکیبی کالیبره‌شده بدون Query Planner و Reranker",
    latencyHint: "کمترین تاخیر",
  },
  {
    id: "balanced",
    title: "متعادل (پیشنهادی)",
    subtitle: "LLM Query Planner + Contextual Chunking + Rerank سریع + همسایگی",
    latencyHint: "دقت ≥ ۸۵ · سرعت متعادل",
  },
  {
    id: "max_precision",
    title: "حداکثر دقت (Max Precision)",
    subtitle: "استخر نامزد بزرگ‌تر، بازرتبه‌بندی عمیق و پنجره همسایگی کامل",
    latencyHint: "مناسب پرونده پزشکی و حقوقی",
  },
];

const DIMENSION_PRESETS = [512, 768, 1024, 1536, 3072];

export function PersianRagSettings({
  airGapped,
  ragConfig,
  onUpdateRagConfig,
  onProbeEmbedding,
  onBuildAndActivateIndex,
  onActivateExistingIndex,
  onRunPersianEval,
  lastEvalReport,
  isProbingEmbedding,
  isReembedding,
  isRunningEval,
}: PersianRagSettingsProps) {
  const activeIndex =
    ragConfig.embeddingIndexes.find((i) => i.id === ragConfig.activeIndexId) ??
    ragConfig.embeddingIndexes[0];

  const [runnerKind, setRunnerKind] = useState<EmbeddingRunnerKind>(
    activeIndex?.runnerKind ?? "openai_compatible"
  );
  const [embedLabel, setEmbedLabel] = useState(
    activeIndex?.label ?? "مدل امبدینگ سفارشی فارسی"
  );
  const [embedBaseUrl, setEmbedBaseUrl] = useState(
    activeIndex?.baseUrl ?? "http://127.0.0.1:11434/v1"
  );
  const [embedModelId, setEmbedModelId] = useState(
    activeIndex?.modelId ?? "qwen3-embedding:0.6b"
  );
  const [embedDims, setEmbedDims] = useState<string>(
    String(activeIndex?.dimensions ?? 1024)
  );
  const [sendDimsParam, setSendDimsParam] = useState(
    activeIndex?.sendDimensionsParam ?? true
  );
  const [cosineFloor, setCosineFloor] = useState<string>(
    String(activeIndex?.cosineFloor ?? 0.45)
  );
  const [queryPrefix, setQueryPrefix] = useState(activeIndex?.queryPrefix ?? "");
  const [docPrefix, setDocPrefix] = useState(activeIndex?.documentPrefix ?? "");
  const [probeResult, setProbeResult] = useState<EmbedProbeApiResponse | null>(
    null
  );
  const [embedError, setEmbedError] = useState<string | null>(null);

  // Sync form fields whenever localStorage hydrates or user activates another existing index
  useEffect(() => {
    if (!activeIndex) return;
    setRunnerKind(activeIndex.runnerKind);
    setEmbedLabel(activeIndex.label);
    setEmbedBaseUrl(activeIndex.baseUrl);
    setEmbedModelId(activeIndex.modelId);
    setEmbedDims(String(activeIndex.dimensions));
    setSendDimsParam(activeIndex.sendDimensionsParam);
    setCosineFloor(String(activeIndex.cosineFloor));
    setQueryPrefix(activeIndex.queryPrefix ?? "");
    setDocPrefix(activeIndex.documentPrefix ?? "");
    setEmbedError(null);
  }, [activeIndex?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const parsedDims = Math.max(
    32,
    Math.min(8192, Number.parseInt(embedDims, 10) || 1024)
  );
  const parsedFloor = Math.max(
    0.1,
    Math.min(0.9, Number.parseFloat(cosineFloor) || 0.45)
  );

  const handleProbe = async () => {
    setEmbedError(null);
    if (!embedModelId.trim()) {
      setEmbedError("شناسه مدل امبدینگ (Model ID) نمی‌تواند خالی باشد.");
      return;
    }
    if (runnerKind === "openai_compatible") {
      const check = validateSafeHttpUrl(embedBaseUrl, {
        allowPrivateHosts: true,
      });
      if (!check.valid) {
        setEmbedError(check.error ?? "نشانی Base URL معتبر نیست.");
        return;
      }
    }
    try {
      const res = await onProbeEmbedding({
        runnerKind,
        baseUrl: embedBaseUrl.trim(),
        modelId: embedModelId.trim(),
        dimensions: parsedDims,
        sendDimensionsParam: sendDimsParam,
        queryPrefix,
        documentPrefix: docPrefix,
      });
      setProbeResult(res);
      if (res.ok) {
        setEmbedDims(String(res.actualDimensions));
        setCosineFloor(String(res.calibratedCosineFloor));
        toast.success(res.message);
      } else {
        setEmbedError(res.message);
        toast.warning(res.message);
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "خطا در تست درگاه امبدینگ.";
      setEmbedError(msg);
      toast.error(msg);
    }
  };

  const handleBuildIndex = async () => {
    setEmbedError(null);
    if (runnerKind !== "local_lexical_fallback" && !embedModelId.trim()) {
      setEmbedError("شناسه مدل امبدینگ (Model ID) نمی‌تواند خالی باشد.");
      return;
    }
    if (runnerKind === "openai_compatible") {
      const check = validateSafeHttpUrl(embedBaseUrl, {
        allowPrivateHosts: true,
      });
      if (!check.valid) {
        setEmbedError(check.error ?? "نشانی Base URL معتبر نیست.");
        return;
      }
    }
    await onBuildAndActivateIndex({
      label:
        embedLabel.trim() || `${embedModelId.trim() || "واژگانی محلی"} (${parsedDims} بُعدی)`,
      runnerKind,
      baseUrl: embedBaseUrl.trim(),
      modelId:
        embedModelId.trim() ||
        (runnerKind === "local_lexical_fallback"
          ? "local-lexical-v2"
          : "gemini-embedding-2"),
      dimensions: parsedDims,
      sendDimensionsParam: sendDimsParam,
      cosineFloor: parsedFloor,
      queryPrefix,
      documentPrefix: docPrefix,
      maxTokens: runnerKind === "gemini" ? 2048 : 8192,
    });
  };

  const updateEndpoint = (
    key: "utilityLlm" | "visionParseLlm",
    patch: Partial<RagEndpointConfig>
  ) => {
    onUpdateRagConfig((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const updateReranker = (patch: Partial<RerankerConfig>) => {
    onUpdateRagConfig((prev) => ({
      ...prev,
      reranker: { ...prev.reranker, ...patch },
    }));
  };

  return (
    <div className="space-y-5">
      {/* 1. RAG Quality / Speed Profile */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <Gauge className="h-4 w-4 text-primary" />
              <span>پروفایل بازیابی هوشمند فارسی (بدون نرمال‌سازی قاعده‌ای)</span>
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              متن خام اسناد پزشکی و حقوقی دست‌نخورده باقی می‌ماند؛ شکاف‌های محاوره،
              نیم‌فاصله و اصطلاحات دوزبانه صرفاً با هوش <bdi dir="ltr">LLM</bdi> و
              بردارهای چندزبانه پر می‌شود.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PROFILE_OPTIONS.map((opt) => {
            const active = ragConfig.profile === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onUpdateRagConfig((prev) => ({
                    ...prev,
                    profile: opt.id,
                    topK:
                      opt.id === "max_precision"
                        ? 6
                        : opt.id === "fast"
                          ? 4
                          : 5,
                  }));
                  toast.success(`پروفایل بازیابی روی «${opt.title}» قرار گرفت.`);
                }}
                className={`rounded-xl border p-3.5 text-right transition-colors cursor-pointer space-y-1.5 ${
                  active
                    ? "border-primary bg-primary/8"
                    : "border-border bg-background/60 hover:bg-muted/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-foreground">
                    {opt.title}
                  </span>
                  <span className="text-[10.5px] font-medium text-primary">
                    {opt.latencyHint}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {opt.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-foreground">
                غنی‌سازی زمینه‌ای قطعات با LLM (Contextual Chunking)
              </p>
              <p className="text-[11px] text-muted-foreground">
                تولید خلاصه ۵۰ تا ۸۰ توکنی برای هر قطعه هنگام ایندکس بدون تغییر متن خام
              </p>
            </div>
            <Switch
              checked={ragConfig.enableContextualChunking}
              onCheckedChange={(checked) =>
                onUpdateRagConfig((prev) => ({
                  ...prev,
                  enableContextualChunking: checked,
                }))
              }
              aria-label="تغییر وضعیت غنی‌سازی زمینه‌ای قطعات"
            />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-foreground">
                گسترش پنجره همسایگی (Neighbor Window ±1)
              </p>
              <p className="text-[11px] text-muted-foreground">
                ضمیمه‌کردن قطعات مجاور جداول آزمایشگاهی و بندهای حقوقی در بافت پاسخ
              </p>
            </div>
            <Switch
              checked={ragConfig.enableNeighborExpansion}
              onCheckedChange={(checked) =>
                onUpdateRagConfig((prev) => ({
                  ...prev,
                  enableNeighborExpansion: checked,
                }))
              }
              aria-label="تغییر وضعیت گسترش پنجره همسایگی"
            />
          </div>
        </div>

        <Separator />

        {/* Unified Adaptive Hierarchical Chunking & Full Schema Extraction Controls */}
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              <span>
                بخش‌بندی سلسله‌مراتبی یکپارچه و استخراج کامل فراداده (Unified v4)
              </span>
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              یک خط لوله واحد برای متون کوتاه تا اسناد بسیار بلند چندحوزه‌ای:
              بخش‌های والد، قطعات فرزند، اتصال جداول بین‌صفحه‌ای و استخراج
              ساختاریافته موجودیت، واژه‌نامه و زمان‌بندی روی هر بخش.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="rag-parent-max-tokens"
                  className="text-xs font-semibold text-foreground"
                >
                  سقف توکن بخش والد (Parent Section)
                </label>
                <span className="text-[11px] text-primary font-medium persian-nums">
                  {toPersianDigits(ragConfig.parentMaxTokens ?? 1400)} توکن
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id="rag-parent-max-tokens"
                  type="number"
                  min={400}
                  max={4000}
                  step={100}
                  dir="ltr"
                  value={ragConfig.parentMaxTokens ?? 1400}
                  onChange={(e) => {
                    const parsed = Number.parseInt(e.target.value, 10);
                    if (!Number.isFinite(parsed)) return;
                    const clamped = Math.max(400, Math.min(4000, parsed));
                    onUpdateRagConfig((prev) => ({
                      ...prev,
                      parentMaxTokens: clamped,
                    }));
                  }}
                  className="h-8 text-xs font-mono"
                />
                <div className="flex items-center gap-1 shrink-0">
                  {[1000, 1400, 2000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        onUpdateRagConfig((prev) => ({
                          ...prev,
                          parentMaxTokens: preset,
                        }))
                      }
                      className={`h-8 rounded-md border px-2 text-[11px] persian-nums cursor-pointer transition-colors ${
                        (ragConfig.parentMaxTokens ?? 1400) === preset
                          ? "border-primary bg-primary/10 text-primary font-medium"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {toPersianDigits(preset)}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                بازه پیشنهادی ۱٬۰۰۰ تا ۱٬۶۰۰ توکن برای پوشش کامل بندها و فصل‌ها
              </p>
            </div>

            <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="rag-child-max-tokens"
                  className="text-xs font-semibold text-foreground"
                >
                  سقف توکن قطعه فرزند (Child Chunk)
                </label>
                <span className="text-[11px] text-primary font-medium persian-nums">
                  {toPersianDigits(ragConfig.childMaxTokens ?? 340)} توکن
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id="rag-child-max-tokens"
                  type="number"
                  min={160}
                  max={1000}
                  step={20}
                  dir="ltr"
                  value={ragConfig.childMaxTokens ?? 340}
                  onChange={(e) => {
                    const parsed = Number.parseInt(e.target.value, 10);
                    if (!Number.isFinite(parsed)) return;
                    const clamped = Math.max(160, Math.min(1000, parsed));
                    onUpdateRagConfig((prev) => ({
                      ...prev,
                      childMaxTokens: clamped,
                    }));
                  }}
                  className="h-8 text-xs font-mono"
                />
                <div className="flex items-center gap-1 shrink-0">
                  {[256, 340, 512].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        onUpdateRagConfig((prev) => ({
                          ...prev,
                          childMaxTokens: preset,
                        }))
                      }
                      className={`h-8 rounded-md border px-2 text-[11px] persian-nums cursor-pointer transition-colors ${
                        (ragConfig.childMaxTokens ?? 340) === preset
                          ? "border-primary bg-primary/10 text-primary font-medium"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {toPersianDigits(preset)}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                بازه پیشنهادی ۲۴۰ تا ۳۶۰ توکن برای دقت بالای جست‌وجوی برداری و واژگانی
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-foreground">
                  برش معنایی در دره شباهت (Semantic Valley Split)
                </p>
                <p className="text-[11px] text-muted-foreground">
                  تفکیک خودکار متون بلند بدون تیتر و داستان‌ها در نقاط تغییر موضوع
                </p>
              </div>
              <Switch
                checked={ragConfig.enableSemanticBoundarySplit !== false}
                onCheckedChange={(checked) =>
                  onUpdateRagConfig((prev) => ({
                    ...prev,
                    enableSemanticBoundarySplit: checked,
                  }))
                }
                aria-label="تغییر وضعیت برش معنایی خودکار"
              />
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-foreground">
                  استخراج کامل طرحواره LLM روی همه بخش‌ها و جداول
                </p>
                <p className="text-[11px] text-muted-foreground">
                  استخراج موجودیت، واژه‌نامه، بازه زمانی و معناشناسی ستون‌های جدول بدون سقف ۲۰۰ قطعه
                </p>
              </div>
              <Switch
                checked={ragConfig.enableFullSchemaExtraction !== false}
                onCheckedChange={(checked) =>
                  onUpdateRagConfig((prev) => ({
                    ...prev,
                    enableFullSchemaExtraction: checked,
                  }))
                }
                aria-label="تغییر وضعیت استخراج کامل طرحواره LLM"
              />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span>دروازه حریم خصوصی پیش از فراخوانی ابری (Privacy Cloud Gate)</span>
              </p>
              <span className="text-[11px] text-muted-foreground">
                اعمال هنگام تشخیص داده‌های PHI / PII
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  {
                    id: "off",
                    title: "غیرفعال",
                    desc: "ارسال مستقیم بدون فیلتر اضافه",
                  },
                  {
                    id: "warn",
                    title: "هشدار و برچسب‌گذاری",
                    desc: "ثبت پرچم حساسیت در بخش و سند",
                  },
                  {
                    id: "redact_before_cloud",
                    title: "سانسور خودکار پیش از ابر",
                    desc: "حذف کد ملی، شبا و شماره تماس پیش از ارسال ابری (متن اصلی دست‌نخورده)",
                  },
                ] as { id: PrivacyCloudGateMode; title: string; desc: string }[]
              ).map((mode) => {
                const active = (ragConfig.privacyCloudGate ?? "warn") === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() =>
                      onUpdateRagConfig((prev) => ({
                        ...prev,
                        privacyCloudGate: mode.id,
                      }))
                    }
                    className={`rounded-lg border p-2.5 text-right transition-colors cursor-pointer space-y-0.5 ${
                      active
                        ? "border-primary bg-primary/10"
                        : "border-border bg-card hover:bg-muted/60"
                    }`}
                  >
                    <p className="text-xs font-semibold text-foreground">
                      {mode.title}
                    </p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      {mode.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Configurable Embedding URL + Model ID + Explicit Dimensions + Zero-Downtime Index Lifecycle */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Database className="h-4 w-4 text-primary" />
            <span>
              درگاه امبدینگ قابل‌تنظیم (<bdi dir="ltr">URL + Model ID + Dimensions</bdi>)
            </span>
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            هر مدل محلی (<bdi dir="ltr">Ollama، vLLM، LM Studio، TEI</bdi>) یا
            ابری (<bdi dir="ltr">OpenAI-Compatible</bdi> یا{" "}
            <bdi dir="ltr">Gemini Embedding 2</bdi>) را با نشانی و بُعد بردار
            دلخواه متصل و بدون قطعی جست‌وجو <bdi dir="ltr">Re-embed</bdi> کنید.
          </p>
        </div>

        <Separator />

        {/* Runner Type Switch */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              {
                id: "openai_compatible",
                label: "OpenAI-Compatible (Ollama / vLLM / API)",
              },
              { id: "gemini", label: "Gemini Embedding 2 (سرور امن)" },
              {
                id: "local_lexical_fallback",
                label: "حالت صرفاً واژگانی (بدون بردار)",
              },
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setRunnerKind(r.id);
                if (r.id === "gemini") {
                  setEmbedModelId("gemini-embedding-2");
                  setEmbedBaseUrl("https://generativelanguage.googleapis.com/v1beta");
                  setEmbedDims("1536");
                } else if (r.id === "openai_compatible" && embedModelId === "gemini-embedding-2") {
                  setEmbedModelId("qwen3-embedding:0.6b");
                  setEmbedBaseUrl("http://127.0.0.1:11434/v1");
                  setEmbedDims("1024");
                }
              }}
              className={`rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                runnerKind === r.id
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label htmlFor="embed-label" className="text-xs font-medium text-foreground">
              عنوان خوانا برای این ایندکس
            </label>
            <Input
              id="embed-label"
              dir="rtl"
              value={embedLabel}
              onChange={(e) => setEmbedLabel(e.target.value)}
              placeholder="مثلاً: Qwen3-Embedding-4B محلی (۱۰۲۴ بُعد)"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="embed-model" className="text-xs font-medium text-foreground">
              شناسه مدل امبدینگ (Model ID)
            </label>
            <Input
              id="embed-model"
              dir="ltr"
              value={embedModelId}
              onChange={(e) => setEmbedModelId(e.target.value)}
              placeholder="qwen3-embedding:0.6b / BAAI/bge-m3 / gemini-embedding-2"
            />
          </div>

          {runnerKind === "openai_compatible" && (
            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="embed-url" className="text-xs font-medium text-foreground">
                نشانی پایه درگاه امبدینگ (Base URL)
              </label>
              <Input
                id="embed-url"
                dir="ltr"
                value={embedBaseUrl}
                onChange={(e) => setEmbedBaseUrl(e.target.value)}
                placeholder="http://127.0.0.1:11434/v1"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="embed-dims" className="text-xs font-medium text-foreground">
              بُعد بردار خروجی (Dimensions / MRL)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                id="embed-dims"
                dir="ltr"
                type="number"
                min={32}
                max={8192}
                value={embedDims}
                onChange={(e) => setEmbedDims(e.target.value)}
                className="w-28"
              />
              <div className="flex flex-wrap gap-1">
                {DIMENSION_PRESETS.map((dim) => (
                  <button
                    key={dim}
                    type="button"
                    onClick={() => setEmbedDims(String(dim))}
                    className={`rounded-md border px-2 py-1 text-[11px] font-mono cursor-pointer ${
                      parsedDims === dim
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {dim}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="embed-floor" className="text-xs font-medium text-foreground">
              کف کسینوسی کالیبره‌شده (Cosine Floor)
            </label>
            <div className="flex items-center gap-3">
              <Input
                id="embed-floor"
                dir="ltr"
                type="number"
                step="0.01"
                min="0.10"
                max="0.90"
                value={cosineFloor}
                onChange={(e) => setCosineFloor(e.target.value)}
                className="w-28"
              />
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Switch
                  checked={sendDimsParam}
                  onCheckedChange={setSendDimsParam}
                  aria-label="ارسال پارامتر dimensions به سرور"
                />
                <span>ارسال پارامتر dimensions</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="embed-qprefix" className="text-xs font-medium text-foreground">
              پیشوند پرسش (Query Prefix · اختیاری)
            </label>
            <Input
              id="embed-qprefix"
              dir="ltr"
              value={queryPrefix}
              onChange={(e) => setQueryPrefix(e.target.value)}
              placeholder="query: "
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="embed-dprefix" className="text-xs font-medium text-foreground">
              پیشوند قطعه سند (Document Prefix · اختیاری)
            </label>
            <Input
              id="embed-dprefix"
              dir="ltr"
              value={docPrefix}
              onChange={(e) => setDocPrefix(e.target.value)}
              placeholder="passage: "
            />
          </div>
        </div>

        {embedError && (
          <p role="alert" className="text-xs text-destructive">
            {embedError}
          </p>
        )}

        {probeResult && probeResult.ok && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-3 text-xs space-y-1 persian-nums">
            <p className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{probeResult.message}</span>
            </p>
            <p className="text-muted-foreground">
              شباهت جفت مرتبط فارسی-انگلیسی: {probeResult.relatedSimilarity} · شباهت
              جفت نامرتبط: {probeResult.unrelatedSimilarity} · تاخیر:{" "}
              {toPersianDigits(probeResult.latencyMs)} میلی‌ثانیه
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isProbingEmbedding || runnerKind === "local_lexical_fallback"}
            onClick={() => void handleProbe()}
          >
            {isProbingEmbedding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Activity className="h-4 w-4" />
            )}
            <span>تست و کالیبراسیون خودکار (Probe)</span>
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={isReembedding}
            onClick={() => void handleBuildIndex()}
          >
            {isReembedding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>ساخت ایندکس جدید و Re-embed بدون قطعی</span>
          </Button>
        </div>

        {/* Zero-downtime index registry */}
        <div className="space-y-2 pt-3 border-t border-border/70">
          <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-primary" />
            <span>چرخه‌حیات ایندکس‌های برداری (building → active → retired)</span>
          </p>
          <div className="space-y-2">
            {ragConfig.embeddingIndexes.map((idx: EmbeddingIndexRecord) => {
              const isActive = idx.id === ragConfig.activeIndexId;
              return (
                <div
                  key={idx.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border p-3 ${
                    isActive
                      ? "border-primary/50 bg-primary/6"
                      : "border-border bg-background/60"
                  }`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-foreground">
                        {idx.label}
                      </span>
                      <span
                        className={`text-[10.5px] font-semibold ${
                          idx.state === "active"
                            ? "text-emerald-700 dark:text-emerald-400"
                            : idx.state === "building"
                              ? "text-saffron"
                              : "text-muted-foreground"
                        }`}
                      >
                        {idx.state === "active"
                          ? "فعال (Active)"
                          : idx.state === "building"
                            ? "در حال ساخت (Building)"
                            : "بازنشسته (Retired)"}
                      </span>
                    </div>
                    <p
                      dir="ltr"
                      className="text-[11px] font-mono text-muted-foreground truncate"
                    >
                      {idx.modelId} · dim={idx.dimensions} · floor={idx.cosineFloor} ·{" "}
                      {idx.baseUrl}
                    </p>
                  </div>
                  {!isActive && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onActivateExistingIndex(idx.id)}
                      className="shrink-0"
                    >
                      فعال‌سازی ایندکس
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Utility LLM, Vision Parse LLM & Reranker Endpoints (NO API key fields in UI) */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Wrench className="h-4 w-4 text-primary" />
            <span>مسیر مدل‌های کمکی (Utility LLM، Vision Parse و Reranker)</span>
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            نشانی سرور و شناسه مدل هر نقش را مستقل تعیین کنید. کلیدهای دسترسی خارجی
            صرفاً از متغیرهای محیطی سرور خوانده می‌شوند و هرگز در مرورگر ذخیره نمی‌شوند.
          </p>
        </div>

        <Separator />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
          {/* Utility LLM */}
          <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-foreground">
                Utility LLM (برنامه‌ریز + زمینه)
              </span>
              <Switch
                checked={ragConfig.utilityLlm.enabled}
                onCheckedChange={(checked) =>
                  updateEndpoint("utilityLlm", { enabled: checked })
                }
                aria-label="فعال‌سازی Utility LLM"
              />
            </div>
            <div className="flex gap-1.5">
              {(
                [
                  { id: "gemini", label: "Gemini 4" },
                  { id: "openai_compatible", label: "OpenAI URL" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    updateEndpoint("utilityLlm", {
                      providerKind: p.id,
                      modelId:
                        p.id === "gemini" ? "gemini-4-hydrogen" : "qwen3:4b",
                    })
                  }
                  className={`flex-1 rounded-md border px-2 py-1 text-[11px] cursor-pointer ${
                    ragConfig.utilityLlm.providerKind === p.id
                      ? "border-primary bg-primary/10 text-primary font-medium"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            {ragConfig.utilityLlm.providerKind === "openai_compatible" && (
              <Input
                dir="ltr"
                value={ragConfig.utilityLlm.baseUrl}
                onChange={(e) =>
                  updateEndpoint("utilityLlm", { baseUrl: e.target.value })
                }
                placeholder="http://127.0.0.1:11434/v1"
                className="text-xs h-9"
              />
            )}
            <Input
              dir="ltr"
              value={ragConfig.utilityLlm.modelId}
              onChange={(e) =>
                updateEndpoint("utilityLlm", { modelId: e.target.value })
              }
              placeholder="gemini-4-hydrogen / qwen3:4b"
              className="text-xs h-9"
            />
          </div>

          {/* Vision Parse LLM */}
          <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-foreground">
                Vision Parse (PDF معیوب / اسکن)
              </span>
              <Switch
                checked={ragConfig.visionParseLlm.enabled}
                onCheckedChange={(checked) =>
                  updateEndpoint("visionParseLlm", { enabled: checked })
                }
                aria-label="فعال‌سازی Vision Parse LLM"
              />
            </div>
            <div className="flex gap-1.5">
              {(
                [
                  { id: "gemini", label: "Gemini 4" },
                  { id: "openai_compatible", label: "OpenAI URL" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    updateEndpoint("visionParseLlm", {
                      providerKind: p.id,
                      modelId:
                        p.id === "gemini"
                          ? "gemini-4-hydrogen"
                          : "qwen2.5vl:7b",
                    })
                  }
                  className={`flex-1 rounded-md border px-2 py-1 text-[11px] cursor-pointer ${
                    ragConfig.visionParseLlm.providerKind === p.id
                      ? "border-primary bg-primary/10 text-primary font-medium"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            {ragConfig.visionParseLlm.providerKind === "openai_compatible" && (
              <Input
                dir="ltr"
                value={ragConfig.visionParseLlm.baseUrl}
                onChange={(e) =>
                  updateEndpoint("visionParseLlm", { baseUrl: e.target.value })
                }
                placeholder="http://127.0.0.1:11434/v1"
                className="text-xs h-9"
              />
            )}
            <Input
              dir="ltr"
              value={ragConfig.visionParseLlm.modelId}
              onChange={(e) =>
                updateEndpoint("visionParseLlm", { modelId: e.target.value })
              }
              placeholder="gemini-4-hydrogen / qwen2.5vl:7b"
              className="text-xs h-9"
            />
          </div>

          {/* Reranker */}
          <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-foreground">
                بازرتبه‌بندی (Reranker)
              </span>
              <Switch
                checked={ragConfig.reranker.enabled}
                onCheckedChange={(checked) =>
                  updateReranker({ enabled: checked })
                }
                aria-label="فعال‌سازی Reranker"
              />
            </div>
            <div className="flex gap-1.5">
              {(
                [
                  { id: "llm_listwise", label: "LLM Listwise" },
                  { id: "external_rerank", label: "درگاه /rerank" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => updateReranker({ providerKind: p.id })}
                  className={`flex-1 rounded-md border px-2 py-1 text-[11px] cursor-pointer ${
                    ragConfig.reranker.providerKind === p.id
                      ? "border-primary bg-primary/10 text-primary font-medium"
                      : "border-border text-muted-foreground"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            {ragConfig.reranker.providerKind === "external_rerank" && (
              <Input
                dir="ltr"
                value={ragConfig.reranker.baseUrl}
                onChange={(e) => updateReranker({ baseUrl: e.target.value })}
                placeholder="http://127.0.0.1:8080/rerank"
                className="text-xs h-9"
              />
            )}
            <Input
              dir="ltr"
              value={ragConfig.reranker.modelId}
              onChange={(e) => updateReranker({ modelId: e.target.value })}
              placeholder="BAAI/bge-reranker-v2-m3"
              className="text-xs h-9"
            />
          </div>
        </div>
      </section>

      {/* 4. Built-in 6-Slice Persian RAG Eval Benchmark */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>بنچمارک ارزیابی ۶‌گانه فارسی (هدف ≥ ۸۰ از ۱۰۰)</span>
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              سنجش واقعی دقت بازیابی روی پرونده پزشکی، قرارداد حقوقی، PDF معیوب
              BiDi، اسناد دوزبانه فنی، پرسش‌های محاوره‌ای بدون نرمال‌سازی و گفت‌وگوی چندنوبتی.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            disabled={isRunningEval}
            onClick={() => void onRunPersianEval()}
          >
            {isRunningEval ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            <span>اجرای بنچمارک فارسی</span>
          </Button>
        </div>

        {airGapped && (
          <p className="text-[11px] text-muted-foreground">
            نکته: در حالت کاملاً آفلاین، بنچمارک روی لایه محلی بدون نرمال‌سازی اجرا
            می‌شود؛ با اتصال مدل امبدینگ/LLM محلی یا ابری، امتیاز بخش‌های معنایی بالاتر نیز می‌رود.
          </p>
        )}

        {lastEvalReport && (
          <div className="space-y-3 pt-2 border-t border-border/70 persian-nums">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/70 p-3.5">
              <div className="space-y-0.5">
                <p className="text-xs text-muted-foreground">
                  امتیاز کل موتور فارسی ({lastEvalReport.profile} · ساعت{" "}
                  {lastEvalReport.ranAt})
                </p>
                <p className="text-xl font-bold text-foreground">
                  {toPersianDigits(lastEvalReport.overallScore)} از ۱۰۰
                </p>
              </div>
              <div className="text-left space-y-0.5">
                <p
                  className={`text-xs font-bold ${
                    lastEvalReport.passedTarget80
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-destructive"
                  }`}
                >
                  {lastEvalReport.passedTarget80
                    ? "عبور موفق از آستانه ۸۰+"
                    : "نیاز به تنظیم مدل یا ایندکس"}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  میانگین تاخیر: {toPersianDigits(lastEvalReport.avgLatencyMs)} میلی‌ثانیه
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {lastEvalReport.slices.map((slice) => (
                <div
                  key={slice.id}
                  className="rounded-xl border border-border bg-background/50 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-foreground">
                      {slice.label}
                    </span>
                    <span className="font-bold text-primary shrink-0">
                      {toPersianDigits(slice.scoreOutOf100)} / ۱۰۰
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.min(100, slice.scoreOutOf100)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {slice.notes}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
