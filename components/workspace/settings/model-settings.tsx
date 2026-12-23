"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Lock, Plus, Trash2, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import type { SettingsSlice } from "@/components/workspace/hooks/use-settings-slice";
import { validateSafeHttpUrl } from "@/lib/security";
import type { ApiConnection, EffectiveModel, RagSettings } from "@/lib/types";

const ROLES: Record<EffectiveModel["role"], { title: string; usedFor: string; whenNone: string }> = {
  answer: {
    title: "مدل پاسخ",
    usedFor: "پاسخ پژوهش، خروجی‌های کارگاه، بازبینی سند و پرسش‌نامه",
    whenNone: "پاسخ پژوهش فقط گزیده منابع است و خروجی‌های دیگر از مدل ساخته نمی‌شوند.",
  },
  helper: {
    title: "مدل کمکی",
    usedFor: "برنامه‌ریزی پرسش‌های چندبخشی، توضیح قطعه‌ها و استخراج موجودیت هنگام نمایه‌سازی",
    whenNone: "این مرحله‌ها با قاعده‌های داخلی و بدون مدل انجام می‌شوند.",
  },
  vision: {
    title: "مدل بینایی",
    usedFor: "خواندن صفحه‌های اسکن‌شده یا خراب PDF",
    whenNone: "متن این صفحه‌ها همان است که از فایل خوانده می‌شود.",
  },
  embedding: {
    title: "مدل نمایه‌سازی",
    usedFor: "جست‌وجوی معنایی در اسناد",
    whenNone: "جست‌وجو فقط با واژه‌ها انجام می‌شود.",
  },
  rerank: {
    title: "مدل بازرتبه‌بندی",
    usedFor: "مرتب‌کردن دوباره منابع یافته‌شده",
    whenNone: "منابع با امتیاز ترکیبی جست‌وجو مرتب می‌شوند.",
  },
};

function EffectiveModels({ models }: { models: EffectiveModel[] | null }) {
  if (!models) {
    return (
      <p role="alert" className="text-xs text-destructive">
        مدل‌های در حال استفاده از سرور خوانده نشد.
      </p>
    );
  }
  return (
    <ul className="space-y-2">
      {models.map((model) => {
        const role = ROLES[model.role];
        const missing = model.provider === "none";
        return (
          <li key={model.role} className="rounded-xl border border-border bg-background/60 p-3.5 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-foreground">{role.title}</span>
              {missing ? (
                <span className="text-xs text-muted-foreground">بدون مدل</span>
              ) : (
                <bdi dir="ltr" className="text-xs font-mono text-foreground break-all">
                  {model.modelId}
                </bdi>
              )}
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {role.usedFor}
              {missing && ` · ${role.whenNone}`}
            </p>
            {!missing && (model.baseUrl || model.provider === "gemini") && (
              <p dir="ltr" className="text-[11px] font-mono text-muted-foreground truncate text-end">
                {model.baseUrl || "Gemini"}
              </p>
            )}
            {model.blockedReason && (
              <p className="flex items-start gap-1.5 text-xs text-destructive">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>اکنون فراخوانی نمی‌شود: {model.blockedReason}</span>
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function AnswerModelForm({ settings }: { settings: SettingsSlice }) {
  const { answerModel, connections, connectionModels, saveAnswerModel } = settings;
  const [endpoint, setEndpoint] = useState(answerModel.endpoint);
  const [modelId, setModelId] = useState(answerModel.modelId);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEndpoint(answerModel.endpoint);
    setModelId(answerModel.modelId);
  }, [answerModel]);

  const unchanged = endpoint === answerModel.endpoint && modelId.trim() === answerModel.modelId;
  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        await saveAnswerModel(endpoint, endpoint ? modelId.trim() : "");
        setSaving(false);
      }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label htmlFor="answer-endpoint" className="text-xs font-medium text-foreground">
            سرور مدل
          </label>
          <select
            id="answer-endpoint"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
          >
            <option value="">انتخاب مدیر سرور</option>
            {connections.map((conn) => (
              <option key={conn.id} value={conn.id}>
                {conn.name}
                {conn.enabled ? "" : " (خاموش)"}
              </option>
            ))}
            <option value="gemini">Gemini (با کلید سرور)</option>
            {endpoint && endpoint !== "gemini" && !connections.some((conn) => conn.id === endpoint) && (
              <option value={endpoint}>{endpoint.startsWith("http") ? endpoint : "اتصال حذف‌شده"}</option>
            )}
          </select>
        </div>
        {endpoint && (
          <div className="space-y-1.5">
            <label htmlFor="answer-model" className="text-xs font-medium text-foreground">
              شناسه مدل
            </label>
            <Input
              id="answer-model"
              dir="ltr"
              required
              list="answer-model-options"
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
              placeholder={endpoint === "gemini" ? "gemini-2.5-flash" : "qwen3:8b"}
            />
            <datalist id="answer-model-options">
              {(connectionModels[endpoint] ?? []).map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>
        )}
      </div>
      <Button type="submit" size="sm" disabled={saving || unchanged}>
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>ذخیره مدل پاسخ</span>
      </Button>
    </form>
  );
}

type HelperKey = "utilityLlm" | "visionParseLlm" | "reranker";
interface HelperChoice {
  value: string;
  label: string;
  /** Which fields the choice needs. */
  needs?: "address" | "model";
}

const HELPERS: Array<{ key: HelperKey; title: string; choices: HelperChoice[]; address: string; model: string }> = [
  {
    key: "utilityLlm",
    title: "مدل کمکی",
    choices: [
      { value: "", label: "همان مدل پاسخ" },
      { value: "openai_compatible", label: "سرور جداگانه", needs: "address" },
      { value: "gemini", label: "Gemini", needs: "model" },
    ],
    address: "http://127.0.0.1:11434/v1",
    model: "qwen3:4b",
  },
  {
    key: "visionParseLlm",
    title: "مدل بینایی",
    choices: [
      { value: "", label: "انتخاب مدیر سرور" },
      { value: "openai_compatible", label: "سرور جداگانه", needs: "address" },
      { value: "gemini", label: "Gemini", needs: "model" },
      { value: "disabled", label: "خاموش" },
    ],
    address: "http://127.0.0.1:11434/v1",
    model: "qwen2.5vl:7b",
  },
  {
    key: "reranker",
    title: "بازرتبه‌بندی",
    choices: [
      { value: "", label: "انتخاب مدیر سرور" },
      { value: "llm_listwise", label: "با مدل کمکی" },
      { value: "external_rerank", label: "سرور ‎/rerank‎", needs: "address" },
      { value: "disabled", label: "خاموش" },
    ],
    address: "http://127.0.0.1:8080",
    model: "BAAI/bge-reranker-v2-m3",
  },
];

function HelperModelForm({ helper, settings }: { helper: (typeof HELPERS)[number]; settings: SettingsSlice }) {
  const saved = settings.ragSettings[helper.key];
  const savedKind = !saved ? "" : saved.enabled ? saved.providerKind : helper.key === "utilityLlm" ? "" : "disabled";
  const [kind, setKind] = useState<string>(savedKind);
  const [baseUrl, setBaseUrl] = useState(saved?.baseUrl ?? "");
  const [modelId, setModelId] = useState(saved?.modelId ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setKind(savedKind);
    setBaseUrl(saved?.baseUrl ?? "");
    setModelId(saved?.modelId ?? "");
  }, [saved, savedKind]);

  const needs = helper.choices.find((choice) => choice.value === kind)?.needs;
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (needs === "address") {
      const check = validateSafeHttpUrl(baseUrl.trim(), { allowPrivateHosts: true });
      if (!check.valid) {
        setError(check.error ?? "نشانی سرور معتبر نیست.");
        return;
      }
    }
    setError(null);
    setSaving(true);
    const next = kind
      ? { providerKind: kind, baseUrl: needs === "address" ? baseUrl.trim() : "", modelId: needs ? modelId.trim() : "", enabled: kind !== "disabled" }
      : undefined;
    await settings.updateRagSettings({ [helper.key]: next } as Partial<RagSettings>);
    setSaving(false);
  };

  return (
    <form onSubmit={save} className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2.5">
      <label htmlFor={`helper-${helper.key}`} className="text-xs font-bold text-foreground">
        {helper.title}
      </label>
      <select
        id={`helper-${helper.key}`}
        value={kind}
        onChange={(e) => setKind(e.target.value)}
        className="h-9 w-full rounded-lg border border-border bg-background px-2 text-xs text-foreground"
      >
        {helper.choices.map((choice) => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </select>
      {needs === "address" && (
        <Input
          dir="ltr"
          required
          aria-label={`نشانی سرور ${helper.title}`}
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          placeholder={helper.address}
          className="text-xs h-9"
        />
      )}
      {needs && (
        <Input
          dir="ltr"
          required
          aria-label={`شناسه ${helper.title}`}
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
          placeholder={kind === "gemini" ? "gemini-2.5-flash" : helper.model}
          className="text-xs h-9"
        />
      )}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="sm" variant="outline" disabled={saving}>
        {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        <span>ذخیره</span>
      </Button>
    </form>
  );
}

function AddConnectionDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: SettingsSlice["addConnection"];
}) {
  const [name, setName] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [kind, setKind] = useState<ApiConnection["kind"]>("openai-compatible");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateSafeHttpUrl(baseUrl.trim(), { allowPrivateHosts: true });
    if (!check.valid || !check.normalized) {
      setError(check.error ?? "نشانی پایه اتصال معتبر نیست.");
      return;
    }
    setError(null);
    if (await onAdd({ name: name.trim(), kind, baseUrl: check.normalized })) {
      setName("");
      setBaseUrl("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>افزودن اتصال مدل</DialogTitle>
          <DialogDescription>
            سرور Ollama یا هر سرور سازگار با OpenAI (مانند vLLM و LM Studio) را معرفی کنید. برای میزبان بیرونی، یک
            قانون نوع «مدل» هم در بخش «امنیت و شبکه» لازم است.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="conn-name" className="text-xs font-medium text-foreground">
              نام اتصال
            </label>
            <Input id="conn-name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="conn-kind" className="text-xs font-medium text-foreground">
              نوع سرور
            </label>
            <select
              id="conn-kind"
              value={kind}
              onChange={(e) => setKind(e.target.value as ApiConnection["kind"])}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
            >
              <option value="openai-compatible">سازگار با OpenAI</option>
              <option value="ollama">Ollama</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="conn-url" className="text-xs font-medium text-foreground">
              نشانی پایه
            </label>
            <Input
              id="conn-url"
              dir="ltr"
              required
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder={kind === "ollama" ? "http://127.0.0.1:11434" : "http://127.0.0.1:1234/v1"}
            />
          </div>
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              انصراف
            </Button>
            <Button type="submit">افزودن اتصال</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const STATUS_TEXT: Record<ApiConnection["status"], { text: string; tone: string }> = {
  connected: { text: "آخرین آزمون موفق بود", tone: "text-emerald-700 dark:text-emerald-400" },
  error: { text: "آخرین آزمون ناموفق بود", tone: "text-destructive" },
  untested: { text: "آزمایش‌نشده", tone: "text-muted-foreground" },
};

export function ModelSettings({
  settings,
  workspaceName,
  isOwner,
}: {
  settings: SettingsSlice;
  workspaceName: string;
  isOwner: boolean;
}) {
  const [addOpen, setAddOpen] = useState(false);
  return (
    <>
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-foreground">مدل‌های در حال استفاده در «{workspaceName}»</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            این فهرست را سرور می‌دهد و همان مدلی است که هر بخش اکنون فراخوانی می‌کند.
            {!isOwner &&
              " مدل‌های این فضا را مالک آن تعیین می‌کند؛ تنظیمات پایین فقط در فضاهای خودتان اثر دارد."}
          </p>
        </div>
        <EffectiveModels models={settings.effectiveModels} />
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-foreground">مدل پاسخ</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            یکی از اتصال‌های خود را برگزینید و نام مدل را بنویسید. پس از آزمایش اتصال، نام مدل‌های آن پیشنهاد می‌شود.
          </p>
        </div>
        <AnswerModelForm settings={settings} />
        <Separator />
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-foreground">مدل‌های دیگر</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            مدل نمایه‌سازی در زبانه «موتور فارسی» عوض می‌شود، چون تغییر آن به ساخت دوباره نمایه نیاز دارد.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
          {HELPERS.map((helper) => (
            <HelperModelForm key={helper.key} helper={helper} settings={settings} />
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-foreground">اتصال‌ها</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              اینجا کلیدی ذخیره نمی‌شود. کلید سرورهای مدل را مدیر سامانه در تنظیمات سرور می‌گذارد.
            </p>
          </div>
          <Button type="button" size="sm" className="min-h-10" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>افزودن اتصال</span>
          </Button>
        </div>
        <Separator />
        {settings.connections.length === 0 && (
          <p className="text-xs text-muted-foreground">هنوز اتصالی ثبت نشده است.</p>
        )}
        <div className="space-y-3">
          {settings.connections.map((conn) => (
            <div
              key={conn.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">{conn.name}</span>
                  <span className={`text-[11px] font-medium ${STATUS_TEXT[conn.status].tone}`}>
                    {STATUS_TEXT[conn.status].text}
                  </span>
                </div>
                <p dir="ltr" className="text-xs font-mono text-muted-foreground truncate text-end">
                  {conn.baseUrl}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={settings.testingConnectionId === conn.id}
                  onClick={() => void settings.testConnection(conn)}
                >
                  {settings.testingConnectionId === conn.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Wifi className="h-3.5 w-3.5" />
                  )}
                  <span>آزمایش</span>
                </Button>
                <Switch
                  checked={conn.enabled}
                  onCheckedChange={() => void settings.toggleConnection(conn)}
                  aria-label={`فعال‌سازی اتصال ${conn.name}`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`حذف اتصال ${conn.name}`}
                  onClick={() => void settings.deleteConnection(conn.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
      <AddConnectionDialog open={addOpen} onOpenChange={setAddOpen} onAdd={settings.addConnection} />
    </>
  );
}
