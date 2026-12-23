"use client";

import React, { useState } from "react";
import { Activity, CheckCircle2, Database, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import type { SettingsSlice } from "@/components/workspace/hooks/use-settings-slice";
import type { EmbeddingIndexDraft, EmbedProbeApiResponse } from "@/lib/v2-client";
import { toPersianDigits } from "@/lib/research-engine";
import { validateSafeHttpUrl } from "@/lib/security";
import type { EmbeddingIndex, EmbeddingRunnerKind } from "@/lib/types";

const RUNNERS: Array<{ id: EmbeddingRunnerKind; label: string }> = [
  { id: "openai_compatible", label: "سرور سازگار با OpenAI یا Ollama" },
  { id: "gemini", label: "Gemini (با کلید سرور)" },
  { id: "local_lexical_fallback", label: "فقط واژه‌ها، بدون مدل" },
];

const STATUS: Record<EmbeddingIndex["status"], { text: string; tone: string }> = {
  active: { text: "در حال استفاده", tone: "text-emerald-700 dark:text-emerald-400" },
  building: { text: "در حال ساخت", tone: "text-saffron" },
  inactive: { text: "کنار گذاشته‌شده", tone: "text-muted-foreground" },
  failed: { text: "ساخت ناموفق", tone: "text-destructive" },
};

const EMPTY_DRAFT: EmbeddingIndexDraft = {
  label: "",
  runnerKind: "openai_compatible",
  baseUrl: "",
  modelId: "",
  dimensions: 1024,
  sendDimensionsParam: true,
  cosineFloor: 0.32,
  queryPrefix: "",
  documentPrefix: "",
};

function IndexRow({ index, settings }: { index: EmbeddingIndex; settings: SettingsSlice }) {
  const { documentsDone, documentsTotal } = index;
  const canFillAgain = index.status === "inactive" || index.status === "failed";
  return (
    <li
      className={`rounded-xl border p-3 space-y-2 ${
        index.status === "active" ? "border-primary/50 bg-primary/6" : "border-border bg-background/60"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="space-y-0.5 min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-foreground">{index.label}</span>
            <span className={`text-[11px] font-semibold ${STATUS[index.status].tone}`}>
              {STATUS[index.status].text}
            </span>
          </p>
          {index.runnerKind !== "local_lexical_fallback" && (
            <p dir="ltr" className="text-[11px] font-mono text-muted-foreground truncate text-end">
              {index.modelId} · {index.dimensions} · {index.baseUrl || "Gemini"}
            </p>
          )}
        </div>
        {canFillAgain && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={settings.isStartingIndex}
            onClick={() => void settings.buildIndex({ indexId: index.id })}
            className="shrink-0"
          >
            ساخت دوباره و استفاده
          </Button>
        )}
      </div>
      {index.status === "building" && (
        <div className="space-y-1">
          <progress
            value={documentsDone}
            max={Math.max(1, documentsTotal)}
            aria-label={`پیشرفت ساخت ${index.label}`}
            className="h-1.5 w-full accent-primary"
          />
          <p className="text-[11px] text-muted-foreground persian-nums">
            {toPersianDigits(documentsDone)} از {toPersianDigits(documentsTotal)} سند. جست‌وجو هنوز با نمایه پیشین
            انجام می‌شود.
          </p>
        </div>
      )}
      {index.error && <p className="text-xs text-destructive">{index.error}</p>}
    </li>
  );
}

export function IndexSettings({ settings }: { settings: SettingsSlice }) {
  const [draft, setDraft] = useState<EmbeddingIndexDraft>(EMPTY_DRAFT);
  const [probe, setProbe] = useState<EmbedProbeApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lexicalOnly = draft.runnerKind === "local_lexical_fallback";
  const needsAddress = draft.runnerKind === "openai_compatible";

  const change = (patch: Partial<EmbeddingIndexDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setProbe(null);
    setError(null);
  };

  const problem = (): string | null => {
    if (lexicalOnly) return null;
    if (!draft.modelId.trim()) return "شناسه مدل را وارد کنید.";
    if (!needsAddress) return null;
    const check = validateSafeHttpUrl(draft.baseUrl.trim(), { allowPrivateHosts: true });
    return check.valid ? null : (check.error ?? "نشانی سرور معتبر نیست.");
  };

  const cleaned = (): EmbeddingIndexDraft => ({
    ...draft,
    baseUrl: needsAddress ? draft.baseUrl.trim() : "",
    modelId: lexicalOnly ? "" : draft.modelId.trim(),
    label: draft.label.trim(),
  });

  const runProbe = async () => {
    const found = problem();
    setError(found);
    if (found) return;
    const { label: _label, cosineFloor: _floor, ...request } = cleaned();
    try {
      const res = await settings.probeEmbedding(request);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setDraft((prev) => ({
        ...prev,
        dimensions: res.actualDimensions,
        cosineFloor: res.calibratedCosineFloor,
      }));
      setProbe(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "آزمون مدل نمایه‌سازی ناموفق بود.");
    }
  };

  const build = async () => {
    const found = problem();
    setError(found);
    if (!found && (await settings.buildIndex(cleaned()))) {
      setDraft(EMPTY_DRAFT);
      setProbe(null);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="text-base font-bold text-foreground flex items-center gap-2">
          <Database className="h-4 w-4 text-primary" />
          <span>نمایه جست‌وجوی معنایی</span>
        </h2>
        <p className="text-xs text-muted-foreground leading-relaxed">
          نمایه با مدل برداری ساخته می‌شود و برای همه فضاها و کتابخانه شما یکی است. با تغییر مدل، سرور همه اسناد شما را
          در نمایه تازه می‌ریزد و تا پایان کار، جست‌وجو با نمایه پیشین ادامه دارد.
        </p>
      </div>

      {settings.indexes.length > 0 ? (
        <ul className="space-y-2">
          {settings.indexes.map((index) => (
            <IndexRow key={index.id} index={index} settings={settings} />
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted-foreground">
          هنوز نمایه‌ای نساخته‌اید. تا آن زمان، جست‌وجو با واژه‌ها و مدل پیش‌فرض سرور (اگر تنظیم شده باشد) انجام می‌شود.
        </p>
      )}

      <Separator />
      <h3 className="text-sm font-bold text-foreground">نمایه تازه</h3>

      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="نوع مدل نمایه‌سازی">
        {RUNNERS.map((runner) => (
          <button
            key={runner.id}
            type="button"
            role="radio"
            aria-checked={draft.runnerKind === runner.id}
            onClick={() => change({ runnerKind: runner.id })}
            className={`rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
              draft.runnerKind === runner.id
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            {runner.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <label htmlFor="embed-label" className="text-xs font-medium text-foreground">
            نام نمایه (اختیاری)
          </label>
          <Input id="embed-label" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} />
        </div>
        {!lexicalOnly && (
          <div className="space-y-1.5">
            <label htmlFor="embed-model" className="text-xs font-medium text-foreground">
              شناسه مدل
            </label>
            <Input
              id="embed-model"
              dir="ltr"
              value={draft.modelId}
              onChange={(e) => change({ modelId: e.target.value })}
              placeholder={needsAddress ? "bge-m3" : "gemini-embedding-001"}
            />
          </div>
        )}
        {needsAddress && (
          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="embed-url" className="text-xs font-medium text-foreground">
              نشانی سرور
            </label>
            <Input
              id="embed-url"
              dir="ltr"
              value={draft.baseUrl}
              onChange={(e) => change({ baseUrl: e.target.value })}
              placeholder="http://127.0.0.1:11434/v1"
            />
          </div>
        )}
        {!lexicalOnly && (
          <>
            <div className="space-y-1.5">
              <label htmlFor="embed-dims" className="text-xs font-medium text-foreground">
                تعداد بُعد بردار
              </label>
              <Input
                id="embed-dims"
                dir="ltr"
                type="number"
                min={1}
                max={8192}
                value={draft.dimensions}
                onChange={(e) => change({ dimensions: Number(e.target.value) })}
              />
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <Switch
                  checked={draft.sendDimensionsParam}
                  onCheckedChange={(checked) => change({ sendDimensionsParam: checked })}
                  aria-label="فرستادن تعداد بُعد به مدل"
                />
                <span>تعداد بُعد به مدل فرستاده شود</span>
              </label>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="embed-floor" className="text-xs font-medium text-foreground">
                کمترین شباهت پذیرفته‌شده
              </label>
              <Input
                id="embed-floor"
                dir="ltr"
                type="number"
                step="0.01"
                min={0}
                max={1}
                value={draft.cosineFloor}
                onChange={(e) => setDraft({ ...draft, cosineFloor: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="embed-qprefix" className="text-xs font-medium text-foreground">
                پیشوند پرسش (اختیاری)
              </label>
              <Input
                id="embed-qprefix"
                dir="ltr"
                value={draft.queryPrefix}
                onChange={(e) => change({ queryPrefix: e.target.value })}
                placeholder="query: "
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="embed-dprefix" className="text-xs font-medium text-foreground">
                پیشوند سند (اختیاری)
              </label>
              <Input
                id="embed-dprefix"
                dir="ltr"
                value={draft.documentPrefix}
                onChange={(e) => change({ documentPrefix: e.target.value })}
                placeholder="passage: "
              />
            </div>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
      {probe && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-3 text-xs space-y-1 persian-nums">
          <p className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{probe.message}</span>
          </p>
          <p className="text-muted-foreground">
            شباهت جفت مرتبط: {toPersianDigits(probe.relatedSimilarity)} · شباهت جفت نامرتبط:{" "}
            {toPersianDigits(probe.unrelatedSimilarity)} · زمان پاسخ: {toPersianDigits(probe.latencyMs)} میلی‌ثانیه
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {!lexicalOnly && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={settings.isProbingEmbedding}
            onClick={() => void runProbe()}
          >
            {settings.isProbingEmbedding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Activity className="h-4 w-4" />
            )}
            <span>آزمایش مدل و تنظیم بُعد</span>
          </Button>
        )}
        <Button type="button" size="sm" disabled={settings.isStartingIndex} onClick={() => void build()}>
          {settings.isStartingIndex ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          <span>ساخت نمایه و استفاده از آن</span>
        </Button>
      </div>
    </section>
  );
}
