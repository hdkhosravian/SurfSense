"use client";

import React, { useRef } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { SettingsSlice } from "@/components/workspace/hooks/use-settings-slice";
import { toPersianDigits } from "@/lib/research-engine";
import type { JobPack } from "@/lib/types";

const SCOPES: Record<JobPack["scope"], string> = {
  redline: "بازبینی سند",
  questionnaire: "پرسش‌نامه",
  research: "پژوهش",
  all: "همه بخش‌ها",
};

export function JobPackSettings({ settings }: { settings: SettingsSlice }) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-sm sm:text-base font-bold text-foreground">بسته‌های کاری</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            قاعده‌های بسته‌های روشن، در فضاهایی که مالک آن هستید و دامنه‌شان با بسته یکی است، به مدل داده می‌شود.
          </p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => fileRef.current?.click()}>
          <Upload className="h-4 w-4" />
          <span>نصب از فایل ZIP</span>
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".zip"
          className="sr-only"
          aria-label="فایل بسته کاری"
          tabIndex={-1}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void settings.importJobPack(file);
          }}
        />
      </div>
      {settings.jobPacks.length === 0 && <p className="text-xs text-muted-foreground">بسته‌ای نصب نیست.</p>}
      <ul className="space-y-2">
        {settings.jobPacks.map((pack) => (
          <li
            key={pack.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5"
          >
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs font-semibold text-foreground">{pack.name}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{pack.description}</p>
              <p className="text-[11px] text-muted-foreground persian-nums">
                {SCOPES[pack.scope]} · {toPersianDigits(pack.rules.length)} قاعده · نسخه {toPersianDigits(pack.version)}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`دریافت فایل ${pack.name}`}
                onClick={() => void settings.exportJobPack(pack)}
              >
                <Download className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`حذف ${pack.name}`}
                onClick={() => void settings.deleteJobPack(pack.id)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              <Switch
                checked={pack.enabled}
                onCheckedChange={() => void settings.toggleJobPack(pack)}
                aria-label={`فعال‌سازی ${pack.name}`}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
