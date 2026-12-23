"use client";

import React, { useState } from "react";
import { Loader2, Play, Plus, RefreshCw, Trash2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import type { SettingsSlice } from "@/components/workspace/hooks/use-settings-slice";
import type { McpServer } from "@/lib/v2-client";
import { validateSafeHttpUrl } from "@/lib/security";

/** The text parts of an MCP answer, or the whole answer when it has another form. */
function readableResult(result: unknown): string {
  const content = (result as { content?: Array<{ type?: string; text?: string }> } | null)?.content;
  const texts = Array.isArray(content) ? content.filter((part) => part.type === "text").map((part) => part.text) : [];
  return texts.length > 0 ? texts.join("\n") : JSON.stringify(result, null, 2);
}

function RunToolDialog({
  server,
  toolName,
  onClose,
  onRun,
}: {
  server: McpServer;
  toolName: string;
  onClose: () => void;
  onRun: SettingsSlice["runMcpTool"];
}) {
  const tool = server.discoveredTools.find((t) => t.name === toolName);
  const [args, setArgs] = useState("{}");
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<{ ok: boolean; text: string } | null>(null);
  const [running, setRunning] = useState(false);

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    let parsed: unknown;
    try {
      parsed = JSON.parse(args || "{}");
    } catch {
      parsed = null;
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      setError("ورودی باید یک شیء JSON درست باشد.");
      return;
    }
    setError(null);
    setAnswer(null);
    setRunning(true);
    const res = await onRun(server.id, toolName, parsed as Record<string, unknown>);
    setRunning(false);
    if (res) setAnswer({ ok: res.ok, text: readableResult(res.result) });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            اجرای <bdi dir="ltr">{toolName}</bdi>
          </DialogTitle>
          <DialogDescription>{tool?.description || `ابزار سرور «${server.name}»`}</DialogDescription>
        </DialogHeader>
        <form onSubmit={run} className="space-y-3">
          {tool?.inputSchema && (
            <details className="text-xs text-muted-foreground">
              <summary className="cursor-pointer">ورودی‌های این ابزار</summary>
              <pre dir="ltr" className="mt-2 max-h-40 overflow-auto rounded-lg bg-muted/40 p-2 text-[11px]">
                {JSON.stringify(tool.inputSchema, null, 2)}
              </pre>
            </details>
          )}
          <Textarea
            dir="ltr"
            aria-label="ورودی ابزار به شکل JSON"
            value={args}
            onChange={(e) => setArgs(e.target.value)}
            className="min-h-24 font-mono text-xs"
          />
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
          {answer && (
            <div className="space-y-1">
              <p className={`text-xs font-semibold ${answer.ok ? "text-foreground" : "text-destructive"}`}>
                {answer.ok ? "پاسخ ابزار" : "ابزار خطا برگرداند"}
              </p>
              <pre
                dir="auto"
                className="max-h-60 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-muted/40 p-2 text-xs"
              >
                {answer.text}
              </pre>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              بستن
            </Button>
            <Button type="submit" disabled={running}>
              {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              <span>اجرا</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const EMPTY_SERVER = { name: "", url: "", description: "", authHeader: "" };

function AddServerDialog({ onClose, onAdd }: { onClose: () => void; onAdd: SettingsSlice["addMcpServer"] }) {
  const [draft, setDraft] = useState(EMPTY_SERVER);
  const [error, setError] = useState<string | null>(null);
  const field = (key: keyof typeof EMPTY_SERVER) => ({
    id: `mcp-${key}`,
    value: draft[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, [key]: e.target.value }),
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateSafeHttpUrl(draft.url.trim(), { allowPrivateHosts: true });
    if (!check.valid || !check.normalized) {
      setError(check.error ?? "نشانی سرور MCP معتبر نیست.");
      return;
    }
    setError(null);
    const added = await onAdd({
      name: draft.name.trim(),
      url: check.normalized,
      description: draft.description.trim(),
      ...(draft.authHeader.trim() ? { authHeader: draft.authHeader.trim() } : {}),
    });
    if (added) onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>افزودن سرور MCP</DialogTitle>
          <DialogDescription>سرورهایی پشتیبانی می‌شوند که با روش Streamable HTTP پاسخ می‌دهند.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="mcp-name" className="text-xs font-medium text-foreground">
              نام
            </label>
            <Input required minLength={2} {...field("name")} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="mcp-url" className="text-xs font-medium text-foreground">
              نشانی
            </label>
            <Input required dir="ltr" placeholder="https://mcp.example.com/mcp" {...field("url")} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="mcp-description" className="text-xs font-medium text-foreground">
              توضیح (اختیاری)
            </label>
            <Input {...field("description")} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="mcp-authHeader" className="text-xs font-medium text-foreground">
              مقدار سرآیند Authorization (اختیاری)
            </label>
            <Input type="password" dir="ltr" autoComplete="off" placeholder="Bearer …" {...field("authHeader")} />
            <p className="text-[11px] text-muted-foreground">رمزنگاری‌شده روی سرور می‌ماند و دیگر نمایش داده نمی‌شود.</p>
          </div>
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              انصراف
            </Button>
            <Button type="submit">ثبت سرور</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function McpSettings({ settings }: { settings: SettingsSlice }) {
  const [addOpen, setAddOpen] = useState(false);
  const [running, setRunning] = useState<{ serverId: string; toolName: string } | null>(null);
  const runningServer = settings.mcpServers.find((server) => server.id === running?.serverId);

  const allow = (server: McpServer, toolName: string, allowed: boolean) =>
    void settings.updateMcpServer(server.id, {
      allowedToolNames: allowed
        ? [...server.allowedToolNames, toolName]
        : server.allowedToolNames.filter((name) => name !== toolName),
    });

  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-foreground">سرورهای MCP</h2>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
            ابزارها فقط از همین صفحه و به دستور شما اجرا می‌شوند. پژوهش و بخش‌های دیگر از آن‌ها استفاده نمی‌کنند. هر
            ابزار تا وقتی اجازه نداده‌اید بسته است.
          </p>
        </div>
        <Button type="button" size="sm" className="min-h-10" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>افزودن سرور</span>
        </Button>
      </div>
      <Separator />
      {settings.mcpServers.length === 0 && (
        <p className="text-xs text-muted-foreground">هنوز سروری ثبت نشده است.</p>
      )}
      <div className="space-y-3">
        {settings.mcpServers.map((server) => {
          const isSyncing = settings.syncingMcpId === server.id;
          return (
            <article key={server.id} className="rounded-xl border border-border bg-background/60 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <h3 className="text-sm font-semibold text-foreground">{server.name}</h3>
                  <p dir="ltr" className="text-[11px] font-mono text-muted-foreground truncate text-end">
                    {server.url}
                  </p>
                  {server.description && (
                    <p className="text-xs text-muted-foreground leading-relaxed">{server.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSyncing || !server.enabled}
                    onClick={() => void settings.syncMcpServer(server.id)}
                    className="h-8 text-xs gap-1"
                  >
                    {isSyncing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                    <span>دریافت ابزارها</span>
                  </Button>
                  <Switch
                    checked={server.enabled}
                    onCheckedChange={(enabled) => void settings.updateMcpServer(server.id, { enabled })}
                    aria-label={`فعال‌سازی سرور ${server.name}`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => void settings.deleteMcpServer(server.id)}
                    aria-label={`حذف سرور ${server.name}`}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {server.lastError && (
                <p className="text-xs text-destructive">آخرین دریافت ناموفق بود: {server.lastError}</p>
              )}
              {server.discoveredTools.length > 0 && (
                <ul className="divide-y divide-border/70 border-t border-border/70">
                  {server.discoveredTools.map((tool) => {
                    const allowed = server.allowedToolNames.includes(tool.name);
                    return (
                      <li key={tool.name} className="flex items-center justify-between gap-3 py-2">
                        <div className="min-w-0">
                          <p className="text-xs font-mono text-foreground">
                            <bdi dir="ltr">{tool.name}</bdi>
                          </p>
                          {tool.description && (
                            <p dir="auto" className="text-[11px] text-muted-foreground line-clamp-2">
                              {tool.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={!allowed || !server.enabled}
                            onClick={() => setRunning({ serverId: server.id, toolName: tool.name })}
                          >
                            <Play className="h-3.5 w-3.5" />
                            <span>اجرا</span>
                          </Button>
                          <Switch
                            checked={allowed}
                            onCheckedChange={(checked) => allow(server, tool.name, checked)}
                            aria-label={`اجازه اجرای ${tool.name}`}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </article>
          );
        })}
      </div>
      {addOpen && <AddServerDialog onClose={() => setAddOpen(false)} onAdd={settings.addMcpServer} />}
      {running && runningServer && (
        <RunToolDialog
          server={runningServer}
          toolName={running.toolName}
          onClose={() => setRunning(null)}
          onRun={settings.runMcpTool}
        />
      )}
    </section>
  );
}
