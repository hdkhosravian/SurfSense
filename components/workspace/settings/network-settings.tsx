"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import type { SettingsSlice } from "@/components/workspace/hooks/use-settings-slice";
import { validateSafeHttpUrl } from "@/lib/security";
import type { EgressCategory } from "@/lib/types";

const CATEGORIES: Record<EgressCategory, string> = {
  local_llm: "مدل محلی",
  cloud_llm: "مدل بیرونی",
  web_import: "صفحه و جست‌وجوی وب",
  mcp: "سرور MCP",
  general: "همه موارد",
};

export function NetworkSettings({ settings, airGapped }: { settings: SettingsSlice; airGapped: boolean }) {
  const { egressHosts, serverCeilingHosts, searxUrl } = settings;
  const [host, setHost] = useState("");
  const [purpose, setPurpose] = useState("");
  const [category, setCategory] = useState<EgressCategory>("cloud_llm");
  const [searxDraft, setSearxDraft] = useState(searxUrl);
  const [searxError, setSearxError] = useState<string | null>(null);

  useEffect(() => setSearxDraft(searxUrl), [searxUrl]);

  const addRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await settings.addEgressHost(host.trim(), purpose.trim() || CATEGORIES[category], category)) {
      setHost("");
      setPurpose("");
    }
  };

  const saveSearx = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = searxDraft.trim();
    if (clean) {
      const check = validateSafeHttpUrl(clean, { allowPrivateHosts: true });
      if (!check.valid) {
        setSearxError(check.error ?? "نشانی سرور SearXNG معتبر نیست.");
        return;
      }
    }
    setSearxError(null);
    await settings.setSearxUrl(clean);
  };

  return (
    <>
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-foreground">میزبان‌های مجاز</h2>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
            مدل‌ها فقط به میزبان‌های روشن این فهرست وصل می‌شوند. برای وب و MCP، تا وقتی قانونی از همان نوع یا
            «همه موارد» نساخته‌اید، همه میزبان‌های عمومی مجازند.
            {airGapped && " این فضا آفلاین است؛ پس هیچ میزبان بیرونی، حتی میزبان‌های روشن، فراخوانی نمی‌شود."}
          </p>
        </div>
        <Separator />
        {serverCeilingHosts.length > 0 && (
          <p className="rounded-xl border border-primary/25 bg-primary/5 px-3.5 py-2.5 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">مدیر سرور فقط این میزبان‌ها را اجازه داده است: </span>
            <bdi dir="ltr" className="font-mono">
              {serverCeilingHosts.join(", ")}
            </bdi>
          </p>
        )}
        <form
          onSubmit={addRule}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-xl border border-border bg-muted/30 p-3"
        >
          <Input
            dir="ltr"
            required
            aria-label="میزبان"
            value={host}
            onChange={(e) => setHost(e.target.value)}
            placeholder="api.example.com"
            className="sm:col-span-4 font-mono text-xs"
          />
          <select
            aria-label="نوع اتصال"
            value={category}
            onChange={(e) => setCategory(e.target.value as EgressCategory)}
            className="sm:col-span-3 h-10 rounded-lg border border-border bg-background px-2 text-xs text-foreground"
          >
            {Object.entries(CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <Input
            aria-label="توضیح"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="توضیح (اختیاری)"
            className="sm:col-span-3 text-xs"
          />
          <Button type="submit" size="sm" className="sm:col-span-2 min-h-9">
            <Plus className="h-4 w-4" />
            <span>افزودن</span>
          </Button>
        </form>
        <div className="space-y-3">
          {egressHosts.map((rule) => (
            <div
              key={rule.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-mono font-semibold text-foreground truncate text-end" dir="ltr">
                  {rule.host}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {CATEGORIES[rule.category]} · {rule.purpose}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Switch
                  checked={rule.allowed}
                  onCheckedChange={() => void settings.toggleEgressHost(rule)}
                  aria-label={`اجازه اتصال به ${rule.host}`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => void settings.deleteEgressHost(rule.id)}
                  aria-label={`حذف ${rule.host}`}
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3.5">
        <h3 className="text-sm font-bold text-foreground">سرور جست‌وجوی وب (SearXNG)</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          برای جست‌وجو در «افزودن از وب». اگر خالی باشد، نشانی تنظیم‌شده روی سرور به کار می‌رود.
        </p>
        <form onSubmit={saveSearx} className="flex gap-2">
          <Input
            dir="ltr"
            aria-label="نشانی سرور SearXNG"
            value={searxDraft}
            onChange={(e) => setSearxDraft(e.target.value)}
            placeholder="http://127.0.0.1:8080"
          />
          <Button type="submit" size="sm" disabled={searxDraft.trim() === searxUrl}>
            ذخیره
          </Button>
        </form>
        {searxError && (
          <p role="alert" className="text-xs text-destructive">
            {searxError}
          </p>
        )}
      </section>
    </>
  );
}
