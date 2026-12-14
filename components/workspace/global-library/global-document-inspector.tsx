"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  EyeOff,
  FolderInput,
  Globe,
  Hash,
  Lock,
  Pencil,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FilenameLabel } from "@/components/workspace/filename-label";
import { FormatIcon } from "@/components/workspace/format-icon";
import { buildFolderTree, flattenFolderTree } from "@/lib/directory-tree";
import { computeWorkspaceUsageForGlobalDoc } from "@/lib/global-library/corpus-resolver";
import {
  isGlobalFolderSharedToWorkspaces,
  resolveEffectiveFolderPolicy,
} from "@/lib/global-library/policy-engine";
import { formatBytesPersian, toPersianDigits } from "@/lib/research-engine";
import type {
  GlobalLibraryState,
  SourceDocument,
  WorkspaceRecord,
} from "@/lib/types";

interface GlobalDocumentInspectorProps {
  doc: SourceDocument | null;
  globalLibrary: GlobalLibraryState;
  workspaces: WorkspaceRecord[];
  onClose?: () => void;
  onRenameDocument: (docId: string, newTitle: string) => { ok: boolean; error?: string };
  onMoveDocument: (
    docId: string,
    targetFolderId: string | null
  ) => { ok: boolean; error?: string };
  onToggleLegalHold: (docId: string) => Promise<boolean>;
  onTrashDocument: (docId: string) => { ok: boolean; error?: string };
}

/** Right-side detail panel for a Global Library document with Workspace Usage Matrix and Legal Hold controls. */
export function GlobalDocumentInspector({
  doc,
  globalLibrary,
  workspaces,
  onClose,
  onRenameDocument,
  onMoveDocument,
  onToggleLegalHold,
  onTrashDocument,
}: GlobalDocumentInspectorProps) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState("");
  const [copiedHash, setCopiedHash] = useState(false);

  useEffect(() => {
    setIsRenaming(false);
    setRenameDraft(doc?.title ?? "");
  }, [doc?.id, doc?.title]);

  const flatFolders = useMemo(
    () =>
      flattenFolderTree(
        buildFolderTree(globalLibrary.folders, globalLibrary.documents)
      ),
    [globalLibrary.folders, globalLibrary.documents]
  );

  const effectivePolicy = useMemo(
    () =>
      doc
        ? resolveEffectiveFolderPolicy(
            doc.folderId ?? null,
            globalLibrary.folders
          )
        : null,
    [doc, globalLibrary.folders]
  );

  const isStaging = useMemo(
    () =>
      doc
        ? !isGlobalFolderSharedToWorkspaces(
            doc.folderId ?? null,
            globalLibrary.folders
          )
        : false,
    [doc, globalLibrary.folders]
  );

  const workspaceUsage = useMemo(
    () =>
      doc
        ? computeWorkspaceUsageForGlobalDoc(doc, globalLibrary.folders, workspaces)
        : [],
    [doc, globalLibrary.folders, workspaces]
  );

  if (!doc) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-6 text-center text-xs text-muted-foreground">
        <Globe className="mb-2.5 h-6 w-6 opacity-40" />
        <p className="font-medium text-foreground">هیچ سندی انتخاب نشده است</p>
        <p className="mt-1 leading-relaxed">
          برای بررسی اثرانگشت SHA-256، نگهداری قانونی و وضعیت دسترسی در فضاهای کاری، یک سند را از فهرست انتخاب کنید.
        </p>
      </div>
    );
  }

  const isReadOnly = effectivePolicy?.readOnly ?? false;
  const isProtectedFromDelete =
    doc.preventDelete === true ||
    effectivePolicy?.preventDelete === true ||
    isReadOnly;

  const activeWorkspacesCount = workspaceUsage.filter(
    (w) => w.status === "active"
  ).length;

  const handleCommitRename = () => {
    const res = onRenameDocument(doc.id, renameDraft);
    if (res.ok) setIsRenaming(false);
  };

  const handleCopySha = () => {
    if (!doc.contentSha256) return;
    void navigator.clipboard
      ?.writeText(doc.contentSha256)
      .then(() => {
        setCopiedHash(true);
        toast.success("اثرانگشت SHA-256 کپی شد.");
        window.setTimeout(() => setCopiedHash(false), 1800);
      })
      .catch(() => {});
  };

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Inspector Header */}
      <div className="flex items-start justify-between gap-2 border-b border-border px-4 py-3">
        <div className="min-w-0 flex-1 space-y-1">
          {isRenaming ? (
            <div className="flex items-center gap-1.5">
              <Input
                value={renameDraft}
                onChange={(e) => setRenameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCommitRename();
                  if (e.key === "Escape") setIsRenaming(false);
                }}
                className="h-8 text-xs"
                autoFocus
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 px-2"
                onClick={handleCommitRename}
                aria-label="ذخیره نام جدید"
              >
                <Check className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-8 px-2"
                onClick={() => setIsRenaming(false)}
                aria-label="لغو تغییر نام"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <FormatIcon format={doc.format} className="h-4 w-4 shrink-0" />
              <FilenameLabel
                title={doc.title}
                className="truncate text-sm font-semibold text-foreground"
              />
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setRenameDraft(doc.title);
                    setIsRenaming(true);
                  }}
                  className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label={`تغییر نام ${doc.title}`}
                >
                  <Pencil className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
            <span className="uppercase">{doc.format}</span>
            <span>·</span>
            <span className="persian-nums tabular-nums">
              {formatBytesPersian(doc.sizeBytes)}
            </span>
            <span>·</span>
            <span className="persian-nums tabular-nums">
              {toPersianDigits(doc.chunks.length)} قطعه
            </span>
            {isStaging && (
              <>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                  <EyeOff className="h-3 w-3" />
                  پیش‌نویس (غیرمنتشر)
                </span>
              </>
            )}
          </div>
        </div>

        {onClose && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={onClose}
            aria-label="بستن جزئیات سند"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-4 p-4">
          {/* Folder Assignment & Governance Controls */}
          <div className="space-y-2.5 rounded-lg border border-border bg-muted/15 p-3">
            <div className="space-y-1">
              <label
                htmlFor="global-doc-move-select"
                className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
              >
                <FolderInput className="h-3.5 w-3.5" />
                مسیر پوشه در مخزن سراسری
              </label>
              <select
                id="global-doc-move-select"
                value={doc.folderId ?? "__root__"}
                disabled={isReadOnly}
                onChange={(e) =>
                  onMoveDocument(
                    doc.id,
                    e.target.value === "__root__" ? null : e.target.value
                  )
                }
                className="flex h-8 w-full rounded-md border border-border bg-background px-2.5 text-xs text-foreground outline-none disabled:opacity-60"
              >
                <option value="__root__">ریشه مخزن سراسری</option>
                {flatFolders.map((node) => (
                  <option key={node.folder.id} value={node.folder.id}>
                    {"— ".repeat(Math.max(0, node.depth - 1))}
                    {node.folder.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  نگهداری قانونی (Legal Hold)
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {effectivePolicy?.preventDelete
                    ? "فعال از طریق سیاست پوشه والد"
                    : "جلوگیری از حذف تصادفی این سند"}
                </p>
              </div>
              <Switch
                aria-label="نگهداری قانونی این سند"
                checked={doc.preventDelete === true || effectivePolicy?.preventDelete === true}
                disabled={effectivePolicy?.preventDelete === true}
                onCheckedChange={() => void onToggleLegalHold(doc.id)}
              />
            </div>

            {doc.contentSha256 && (
              <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Hash className="h-3 w-3" />
                    اثرانگشت یکپارچگی (SHA-256)
                  </div>
                  <code
                    className="block truncate font-mono text-[11px] text-foreground"
                    dir="ltr"
                  >
                    {doc.contentSha256.slice(0, 24)}…
                  </code>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  onClick={handleCopySha}
                  aria-label="کپی اثرانگشت SHA-256"
                >
                  {copiedHash ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
              {isReadOnly ? (
                <span className="flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-400">
                  <Lock className="h-3.5 w-3.5" />
                  پوشه در حالت فقط‌خواندنی است
                </span>
              ) : (
                <span className="text-[11px] text-muted-foreground">
                  انتقال به سطل بازیافت قابل بازیابی است
                </span>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isProtectedFromDelete}
                onClick={() => onTrashDocument(doc.id)}
                className="h-7 gap-1.5 text-xs text-destructive hover:text-destructive whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                سطل بازیافت
              </Button>
            </div>
          </div>

          {/* Workspace Usage Matrix */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-foreground">
                ماتریس دسترسی در فضاهای کاری
              </h4>
              <span className="text-[11px] text-muted-foreground persian-nums tabular-nums">
                {toPersianDigits(activeWorkspacesCount)} از{" "}
                {toPersianDigits(workspaceUsage.length)} فضای فعال
              </span>
            </div>

            <div className="divide-y divide-border rounded-lg border border-border">
              {workspaceUsage.map((entry) => (
                <div
                  key={entry.workspaceId}
                  className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-foreground">
                    {entry.workspaceName}
                  </span>
                  <span
                    className={
                      entry.status === "active"
                        ? "shrink-0 text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                        : entry.status === "disabled"
                          ? "shrink-0 text-[11px] text-muted-foreground"
                          : "shrink-0 text-[11px] text-amber-700 dark:text-amber-400"
                    }
                  >
                    {entry.status === "active"
                      ? "فعال در چت‌ها و ابزارها"
                      : entry.status === "disabled"
                        ? "غیرفعال در فضای کاری"
                        : entry.status === "staging"
                          ? "پوشه پیش‌نویس (غیرمنتشر)"
                          : "مستثنی در دامنه"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Content Inspection Tabs */}
          <Tabs defaultValue="summary" dir="rtl" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="summary" className="text-xs">
                خلاصه
              </TabsTrigger>
              <TabsTrigger value="chunks" className="text-xs persian-nums">
                قطعات ({toPersianDigits(doc.chunks.length)})
              </TabsTrigger>
              <TabsTrigger value="structured" className="text-xs persian-nums">
                جداول و ارقام
              </TabsTrigger>
            </TabsList>

            <TabsContent value="summary" className="mt-3 space-y-2.5 text-xs">
              <p className="leading-relaxed text-foreground/90">
                {doc.summary || "خلاصه‌ای برای این سند ثبت نشده است."}
              </p>
              <div className="space-y-1 border-t border-border pt-2 text-[11px] text-muted-foreground">
                {doc.jalaliDate && <p>تاریخ شمسی: {doc.jalaliDate}</p>}
                {doc.fiscalPeriod && <p>دوره مالی: {doc.fiscalPeriod}</p>}
                {doc.supersedesDocId && (
                  <p>جایگزین نسخه پیشین: {doc.supersedesDocId}</p>
                )}
                <p>آخرین به‌روزرسانی: {doc.updatedAt}</p>
              </div>
            </TabsContent>

            <TabsContent value="chunks" className="mt-3 space-y-2">
              {doc.chunks.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  قطعه‌ای برای این سند نمایه‌سازی نشده است.
                </p>
              ) : (
                doc.chunks.slice(0, 20).map((ch, idx) => (
                  <div
                    key={ch.id}
                    className="rounded-md border border-border bg-muted/15 p-2.5 text-xs"
                  >
                    <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {ch.section || `قطعه ${toPersianDigits(idx + 1)}`}
                      </span>
                      <span>{ch.pageLabel}</span>
                    </div>
                    <p className="line-clamp-4 leading-relaxed text-foreground/85">
                      {ch.text}
                    </p>
                  </div>
                ))
              )}
            </TabsContent>

            <TabsContent value="structured" className="mt-3 space-y-3 text-xs">
              {(!doc.extractedTables || doc.extractedTables.length === 0) &&
              (!doc.extractedFacts || doc.extractedFacts.length === 0) ? (
                <p className="text-muted-foreground">
                  جدول یا داده عددی ساختاریافته‌ای در این سند استخراج نشده است.
                </p>
              ) : (
                <>
                  {doc.extractedFacts && doc.extractedFacts.length > 0 && (
                    <div className="space-y-1.5">
                      <h5 className="font-medium text-foreground">
                        ارقام استخراج‌شده ({toPersianDigits(doc.extractedFacts.length)})
                      </h5>
                      <div className="divide-y divide-border rounded-md border border-border">
                        {doc.extractedFacts.slice(0, 10).map((f) => (
                          <div
                            key={f.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5"
                          >
                            <span className="truncate text-foreground">
                              {f.metric}
                            </span>
                            <span className="shrink-0 font-medium persian-nums tabular-nums">
                              {f.rawValueText || toPersianDigits(f.numericValue)}{" "}
                              {f.unit ?? f.currency ?? ""}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {doc.extractedTables && doc.extractedTables.length > 0 && (
                    <div className="space-y-1.5">
                      <h5 className="font-medium text-foreground">
                        جداول ({toPersianDigits(doc.extractedTables.length)})
                      </h5>
                      {doc.extractedTables.slice(0, 3).map((t) => (
                        <div
                          key={t.id}
                          className="rounded-md border border-border p-2 text-[11px]"
                        >
                          <p className="font-medium text-foreground">
                            {t.sheetName || t.documentTitle} ·{" "}
                            {toPersianDigits(t.rowCount)} ردیف
                          </p>
                          <p className="mt-0.5 text-muted-foreground">
                            ستون‌ها: {t.headers.join(" · ")}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </ScrollArea>
    </div>
  );
}
