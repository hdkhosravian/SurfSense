"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  EyeOff,
  FolderLock,
  FolderPlus,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  buildFolderTree,
  flattenFolderTree,
  getDescendantFolderIds,
  MAX_FOLDER_DEPTH,
} from "@/lib/directory-tree";
import {
  ALL_DOCUMENT_FORMATS,
  DEFAULT_DIRECTORY_POLICY,
  sanitizeDirectoryPolicy,
} from "@/lib/global-library/policy-engine";
import { toPersianDigits } from "@/lib/research-engine";
import type { DirectoryPolicy, DocumentFormat, FolderItem } from "@/lib/types";

const FORMAT_LABELS: Record<DocumentFormat, string> = {
  pdf: "PDF",
  docx: "Word (DOCX)",
  xlsx: "Excel (XLSX)",
  pptx: "PowerPoint",
  csv: "CSV",
  markdown: "Markdown / متن",
  note: "یادداشت",
  web: "لینک وب",
  image: "تصویر",
  audio: "صوت",
  epub: "EPUB",
};

interface FolderPolicyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  folders: FolderItem[];
  initialParentId?: string | null;
  editingFolder?: FolderItem | null;
  onSubmit: (payload: {
    name: string;
    parentId: string | null;
    description: string;
    policy: DirectoryPolicy;
  }) => Promise<{ ok: boolean; error?: string }>;
}

/** Create/Edit Global Directory modal with hierarchical governance, format allowlists, and quota limits. */
export function FolderPolicyDialog({
  open,
  onOpenChange,
  mode,
  folders,
  initialParentId = null,
  editingFolder = null,
  onSubmit,
}: FolderPolicyDialogProps) {
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState<string | null>(initialParentId);
  const [description, setDescription] = useState("");
  const [allowUploads, setAllowUploads] = useState(true);
  const [readOnly, setReadOnly] = useState(false);
  const [preventDelete, setPreventDelete] = useState(false);
  const [defaultSharedToWorkspaces, setDefaultSharedToWorkspaces] = useState(true);
  const [inheritPoliciesToChildren, setInheritPoliciesToChildren] = useState(false);
  const [allowedFormats, setAllowedFormats] = useState<DocumentFormat[]>([]);
  const [maxFileSizeMb, setMaxFileSizeMb] = useState("");
  const [maxTotalSizeMb, setMaxTotalSizeMb] = useState("");
  const [maxFiles, setMaxFiles] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (mode === "edit" && editingFolder) {
      const p = sanitizeDirectoryPolicy(
        editingFolder.policy,
        editingFolder.allowUploads
      );
      setName(editingFolder.name);
      setParentId(editingFolder.parentId ?? null);
      setDescription(editingFolder.description ?? "");
      setAllowUploads(p.allowUploads !== false);
      setReadOnly(Boolean(p.readOnly));
      setPreventDelete(Boolean(p.preventDelete));
      setDefaultSharedToWorkspaces(p.defaultSharedToWorkspaces !== false);
      setInheritPoliciesToChildren(p.inheritPoliciesToChildren !== false);
      setAllowedFormats(p.allowedFormats ?? []);
      setMaxFileSizeMb(p.maxFileSizeMb ? String(p.maxFileSizeMb) : "");
      setMaxTotalSizeMb(p.maxTotalSizeMb ? String(p.maxTotalSizeMb) : "");
      setMaxFiles(p.maxFiles ? String(p.maxFiles) : "");
    } else {
      setName("");
      setParentId(initialParentId ?? null);
      setDescription("");
      setAllowUploads(DEFAULT_DIRECTORY_POLICY.allowUploads !== false);
      setReadOnly(Boolean(DEFAULT_DIRECTORY_POLICY.readOnly));
      setPreventDelete(Boolean(DEFAULT_DIRECTORY_POLICY.preventDelete));
      setDefaultSharedToWorkspaces(
        DEFAULT_DIRECTORY_POLICY.defaultSharedToWorkspaces !== false
      );
      setInheritPoliciesToChildren(
        DEFAULT_DIRECTORY_POLICY.inheritPoliciesToChildren !== false
      );
      setAllowedFormats([]);
      setMaxFileSizeMb("");
      setMaxTotalSizeMb("");
      setMaxFiles("");
    }
  }, [open, mode, editingFolder, initialParentId]);

  const flatFolders = useMemo(
    () => flattenFolderTree(buildFolderTree(folders, [])),
    [folders]
  );

  const forbiddenParentIds = useMemo(() => {
    if (mode !== "edit" || !editingFolder) return new Set<string>();
    const set = new Set<string>(getDescendantFolderIds(editingFolder.id, folders));
    set.add(editingFolder.id);
    return set;
  }, [mode, editingFolder, folders]);

  const relaxingProtection = useMemo(() => {
    if (mode !== "edit" || !editingFolder) return false;
    const prev = sanitizeDirectoryPolicy(
      editingFolder.policy,
      editingFolder.allowUploads
    );
    return (prev.readOnly && !readOnly) || (prev.preventDelete && !preventDelete);
  }, [mode, editingFolder, readOnly, preventDelete]);

  const toggleFormat = (fmt: DocumentFormat) => {
    setAllowedFormats((prev) =>
      prev.includes(fmt) ? prev.filter((f) => f !== fmt) : [...prev, fmt]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) {
      setError("نام پوشه الزامی است.");
      return;
    }

    const parsedMaxFile = maxFileSizeMb.trim() ? Number(maxFileSizeMb) : undefined;
    const parsedMaxTotal = maxTotalSizeMb.trim() ? Number(maxTotalSizeMb) : undefined;
    const parsedMaxFiles = maxFiles.trim() ? Number(maxFiles) : undefined;

    if (
      (parsedMaxFile !== undefined && (!Number.isFinite(parsedMaxFile) || parsedMaxFile <= 0)) ||
      (parsedMaxTotal !== undefined && (!Number.isFinite(parsedMaxTotal) || parsedMaxTotal <= 0)) ||
      (parsedMaxFiles !== undefined && (!Number.isFinite(parsedMaxFiles) || parsedMaxFiles <= 0))
    ) {
      setError("مقادیر سهمیه و محدودیت باید عدد مثبت معتبر باشند.");
      return;
    }

    const policy = sanitizeDirectoryPolicy({
      allowUploads: readOnly ? false : allowUploads,
      readOnly,
      preventDelete,
      defaultSharedToWorkspaces,
      inheritPoliciesToChildren,
      allowedFormats: allowedFormats.length > 0 ? allowedFormats : undefined,
      maxFileSizeMb: parsedMaxFile,
      maxTotalSizeMb: parsedMaxTotal,
      maxFiles: parsedMaxFiles,
    });

    setSubmitting(true);
    setError(null);
    try {
      const res = await onSubmit({
        name: cleaned,
        parentId,
        description: description.trim(),
        policy,
      });
      if (res.ok) {
        onOpenChange(false);
      } else {
        setError(res.error ?? "ذخیره پوشه با خطا مواجه شد.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            {mode === "create" ? (
              <FolderPlus className="h-4 w-4 text-primary" />
            ) : (
              <FolderLock className="h-4 w-4 text-primary" />
            )}
            {mode === "create"
              ? "ایجاد پوشه جدید در مخزن سراسری"
              : `تنظیمات و حاکمیت پوشه «${editingFolder?.name ?? ""}»`}
          </DialogTitle>
          <DialogDescription>
            قوانین بارگذاری، انجماد، نگهداری قانونی، قالب‌های مجاز و سطح اشتراک‌گذاری با فضاهای کاری را تعیین کنید.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="global-folder-name"
                className="text-xs font-medium text-foreground"
              >
                نام پوشه
              </label>
              <Input
                id="global-folder-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً: استانداردهای امنیت اطلاعات"
                maxLength={80}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="global-folder-parent"
                className="text-xs font-medium text-foreground"
              >
                پوشه والد
              </label>
              <select
                id="global-folder-parent"
                value={parentId ?? "__root__"}
                onChange={(e) =>
                  setParentId(e.target.value === "__root__" ? null : e.target.value)
                }
                className="flex h-9 w-full rounded-md border border-border bg-background px-3 text-xs text-foreground outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="__root__">ریشه مخزن سراسری</option>
                {flatFolders.map((node) => {
                  const disabled =
                    forbiddenParentIds.has(node.folder.id) ||
                    node.depth >= MAX_FOLDER_DEPTH;
                  return (
                    <option
                      key={node.folder.id}
                      value={node.folder.id}
                      disabled={disabled}
                    >
                      {"— ".repeat(Math.max(0, node.depth - 1))}
                      {node.folder.name}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="global-folder-desc"
              className="text-xs font-medium text-foreground"
            >
              توضیح و هدف پوشه
            </label>
            <Textarea
              id="global-folder-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="محدوده اسناد و راهنمای استفاده در فضاهای کاری…"
              rows={2}
              maxLength={240}
            />
          </div>

          {/* Core Governance Switches */}
          <div className="rounded-lg border border-border divide-y divide-border bg-muted/20">
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                  اجازه بارگذاری مستقیم در این پوشه
                </div>
                <p className="text-[11px] text-muted-foreground">
                  با غیرفعال کردن، پوشه صرفاً نقش دسته‌بندی والد دارد و فایل مستقیم نمی‌پذیرد.
                </p>
              </div>
              <Switch
                aria-label="اجازه بارگذاری مستقیم در این پوشه"
                checked={!readOnly && allowUploads}
                disabled={readOnly}
                onCheckedChange={setAllowUploads}
              />
            </div>

            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  قفل فقط‌خواندنی (Read-Only Freeze)
                </div>
                <p className="text-[11px] text-muted-foreground">
                  هرگونه بارگذاری، تغییر نام، جابه‌جایی یا حذف داخل این پوشه را مسدود می‌کند.
                </p>
              </div>
              <Switch
                aria-label="قفل فقط‌خواندنی"
                checked={readOnly}
                onCheckedChange={(v) => {
                  setReadOnly(v);
                  if (v) setAllowUploads(false);
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  نگهداری قانونی و جلوگیری از حذف (Legal Hold)
                </div>
                <p className="text-[11px] text-muted-foreground">
                  مانع حذف پوشه و اسناد درون آن می‌شود؛ لغو آن نیازمند تأیید هویت مجدد است.
                </p>
              </div>
              <Switch
                aria-label="نگهداری قانونی و جلوگیری از حذف"
                checked={preventDelete}
                onCheckedChange={setPreventDelete}
              />
            </div>

            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                  اشتراک‌گذاری خودکار با فضاهای کاری و چت‌ها
                </div>
                <p className="text-[11px] text-muted-foreground">
                  در صورت غیرفعال بودن، پوشه در حالت «پیش‌نویس / قرنطینه» می‌ماند و وارد پاسخ چت‌ها نمی‌شود.
                </p>
              </div>
              <Switch
                aria-label="اشتراک‌گذاری خودکار با فضاهای کاری"
                checked={defaultSharedToWorkspaces}
                onCheckedChange={setDefaultSharedToWorkspaces}
              />
            </div>

            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
              <div className="min-w-0">
                <div className="text-xs font-medium text-foreground">
                  وراثت سیاست‌ها به زیرپوشه‌ها
                </div>
                <p className="text-[11px] text-muted-foreground">
                  محدودیت‌های امنیتی، قالب‌های مجاز و وضعیت پیش‌نویس به تمام زیرپوشه‌ها سرایت می‌کند.
                </p>
              </div>
              <Switch
                aria-label="وراثت سیاست‌ها به زیرپوشه‌ها"
                checked={inheritPoliciesToChildren}
                onCheckedChange={setInheritPoliciesToChildren}
              />
            </div>
          </div>

          {/* Format Allowlist */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground">
                قالب‌های مجاز فایل
              </span>
              <span className="text-[11px] text-muted-foreground">
                {allowedFormats.length === 0
                  ? "همه قالب‌ها مجاز هستند"
                  : `${toPersianDigits(allowedFormats.length)} قالب انتخاب‌شده`}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-border p-3 sm:grid-cols-3">
              {ALL_DOCUMENT_FORMATS.map((fmt) => {
                const checked = allowedFormats.includes(fmt);
                return (
                  <label
                    key={fmt}
                    className="flex cursor-pointer items-center gap-2 text-xs text-foreground"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleFormat(fmt)}
                    />
                    <span className="truncate">{FORMAT_LABELS[fmt]}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Per-Folder Quota Controls */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label
                htmlFor="global-folder-max-file"
                className="text-[11px] font-medium text-foreground"
              >
                حداکثر حجم هر فایل (MB)
              </label>
              <Input
                id="global-folder-max-file"
                type="number"
                min={1}
                max={200}
                value={maxFileSizeMb}
                onChange={(e) => setMaxFileSizeMb(e.target.value)}
                placeholder="بدون محدودیت"
                className="persian-nums tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="global-folder-max-total"
                className="text-[11px] font-medium text-foreground"
              >
                حداکثر حجم کل پوشه (MB)
              </label>
              <Input
                id="global-folder-max-total"
                type="number"
                min={1}
                max={2048}
                value={maxTotalSizeMb}
                onChange={(e) => setMaxTotalSizeMb(e.target.value)}
                placeholder="بدون محدودیت"
                className="persian-nums tabular-nums"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="global-folder-max-files"
                className="text-[11px] font-medium text-foreground"
              >
                حداکثر تعداد فایل
              </label>
              <Input
                id="global-folder-max-files"
                type="number"
                min={1}
                max={400}
                value={maxFiles}
                onChange={(e) => setMaxFiles(e.target.value)}
                placeholder="بدون محدودیت"
                className="persian-nums tabular-nums"
              />
            </div>
          </div>

          {relaxingProtection && (
            <div className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
              لغو قفل فقط‌خواندنی یا نگهداری قانونی (Legal Hold) در گزارش ممیزی ثبت و با تأیید هویت مجدد محافظت می‌شود.
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-destructive">{error}</p>
          )}

          <DialogFooter className="gap-2 sm:justify-start">
            <Button type="submit" disabled={submitting} className="whitespace-nowrap">
              {submitting
                ? "در حال ذخیره…"
                : mode === "create"
                  ? "ایجاد پوشه"
                  : "ذخیره سیاست‌ها"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="whitespace-nowrap"
            >
              انصراف
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
