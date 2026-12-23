"use client";

import React, { useEffect, useState } from "react";
import { Gauge, Loader2, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import type { SettingsSlice } from "@/components/workspace/hooks/use-settings-slice";
import { IndexSettings } from "@/components/workspace/settings/index-settings";
import { toPersianDigits } from "@/lib/research-engine";
import type { QualityReport, RagProfile, RagSettings } from "@/lib/types";

const PROFILES: Array<{ id: RagProfile; title: string; text: string }> = [
  { id: "fast", title: "سریع", text: "جست‌وجوی ترکیبی بدون برنامه‌ریز و بازرتبه‌بند، با ۵ منبع" },
  { id: "balanced", title: "متعادل", text: "با برنامه‌ریز پرسش و بازرتبه‌بند (اگر مدل آن تنظیم شده باشد)، با ۸ منبع" },
  { id: "max_precision", title: "بیشترین دقت", text: "مانند متعادل، با نامزدهای بیشتر و ۱۲ منبع" },
];

type SwitchKey = {
  [K in keyof RagSettings]-?: RagSettings[K] extends boolean ? K : never;
}[keyof RagSettings];

const SWITCHES: Array<{ key: SwitchKey; title: string; text: string }> = [
  {
    key: "enableNeighborExpansion",
    title: "افزودن قطعه‌های همسایه",
    text: "قطعه پیش و پس از هر منبع هم به مدل پاسخ داده می‌شود. از پرسش بعدی اثر دارد.",
  },
  {
    key: "enableContextualChunking",
    title: "توضیح هر قطعه با مدل",
    text: "مدل کمکی برای هر قطعه توضیح کوتاهی می‌نویسد تا بهتر پیدا شود. نمایه‌سازی کندتر می‌شود.",
  },
  {
    key: "enableSemanticBoundarySplit",
    title: "برش در محل تغییر موضوع",
    text: "متن بلند بی‌عنوان در جایی بریده می‌شود که موضوع عوض می‌شود. به مدل نمایه‌سازی نیاز دارد.",
  },
  {
    key: "enableFullSchemaExtraction",
    title: "استخراج موجودیت با مدل",
    text: "مدل کمکی نام‌ها، اصطلاح‌ها، تاریخ‌ها و معنای ستون‌ها را از سند بیرون می‌کشد.",
  },
];

const SIZES = [
  { key: "parentMaxTokens", title: "بیشترین اندازه بخش", min: 400, max: 4000, step: 100 },
  { key: "childMaxTokens", title: "بیشترین اندازه قطعه", min: 160, max: 1000, step: 20 },
] as const;

/** Saved when the person leaves the field, so that half-typed numbers are never stored. */
function SizeField({ size, settings }: { size: (typeof SIZES)[number]; settings: SettingsSlice }) {
  const saved = settings.ragSettings[size.key];
  const [text, setText] = useState(String(saved));
  useEffect(() => setText(String(saved)), [saved]);

  const commit = () => {
    const parsed = Number.parseInt(text, 10);
    const next = Number.isFinite(parsed) ? Math.max(size.min, Math.min(size.max, parsed)) : saved;
    setText(String(next));
    if (next !== saved) void settings.updateRagSettings({ [size.key]: next });
  };

  return (
    <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2">
      <label htmlFor={`rag-${size.key}`} className="text-xs font-semibold text-foreground">
        {size.title} (توکن)
      </label>
      <Input
        id={`rag-${size.key}`}
        type="number"
        dir="ltr"
        min={size.min}
        max={size.max}
        step={size.step}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && commit()}
        className="h-9 text-xs font-mono"
      />
      <p className="text-[11px] text-muted-foreground persian-nums">
        از {toPersianDigits(size.min)} تا {toPersianDigits(size.max)}
      </p>
    </div>
  );
}

function QualityResult({ report }: { report: QualityReport }) {
  return (
    <div className="space-y-3 pt-2 border-t border-border/70 persian-nums">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/70 p-3.5">
        <p className="text-xl font-bold text-foreground">{toPersianDigits(report.overallScore)} از ۱۰۰</p>
        <p
          className={`text-xs font-bold ${
            report.passed ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"
          }`}
        >
          {report.passed ? "پذیرفته" : "پایین‌تر از حد پذیرش"} (حد: {toPersianDigits(report.threshold)})
        </p>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {report.slices.map((slice) => (
          <li key={slice.id} className="rounded-xl border border-border bg-background/50 p-3 space-y-1">
            <p className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-foreground">{slice.title}</span>
              <span className={slice.passed ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"}>
                {slice.passed ? "درست" : "نادرست"}
              </span>
            </p>
            <p dir="auto" className="text-[11px] text-muted-foreground break-words">
              {slice.details}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PersianRagSettings({ settings }: { settings: SettingsSlice }) {
  const { ragSettings, updateRagSettings, setRagProfile } = settings;
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Gauge className="h-4 w-4 text-primary" />
            <span>جست‌وجو و پاسخ</span>
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            این تنظیمات برای فضاهایی است که مالک آن‌ها هستید. متن سند هرگز تغییر نمی‌کند.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="شیوه جست‌وجو">
          {PROFILES.map((profile) => {
            const active = ragSettings.profile === profile.id;
            return (
              <button
                key={profile.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setRagProfile(profile.id)}
                className={`rounded-xl border p-3.5 text-start transition-colors cursor-pointer space-y-1.5 ${
                  active ? "border-primary bg-primary/8" : "border-border bg-background/60 hover:bg-muted/60"
                }`}
              >
                <span className="block text-sm font-bold text-foreground">{profile.title}</span>
                <span className="block text-xs text-muted-foreground leading-relaxed">{profile.text}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SWITCHES.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5"
            >
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-foreground">{item.title}</p>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{item.text}</p>
              </div>
              <Switch
                checked={ragSettings[item.key]}
                onCheckedChange={(checked) => void updateRagSettings({ [item.key]: checked })}
                aria-label={item.title}
              />
            </div>
          ))}
        </div>

        <Separator />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SIZES.map((size) => (
            <SizeField key={size.key} size={size} settings={settings} />
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          تنظیم‌های اندازه، برش، توضیح و استخراج از سند بعدی اثر دارند. برای سند موجود، آن را از کتابخانه دوباره
          نمایه‌سازی کنید.
        </p>
      </section>

      <IndexSettings settings={settings} />

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>آزمون پردازش متن فارسی</span>
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              برنامه را با چند نمونه ثابت می‌آزماید: نویسه‌ها، قطعه‌بندی، جدول و محاسبه. اسناد و مدل‌های شما در آن
              نقشی ندارند و کیفیت پاسخ مدل سنجیده نمی‌شود.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            disabled={settings.isRunningQuality}
            onClick={() => void settings.runQualityChecks()}
          >
            {settings.isRunningQuality ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            <span>اجرای آزمون</span>
          </Button>
        </div>
        {settings.lastQualityReport && <QualityResult report={settings.lastQualityReport} />}
      </section>
    </div>
  );
}
