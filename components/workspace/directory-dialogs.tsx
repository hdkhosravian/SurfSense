"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpFromLine,
  FolderLock,
  FolderOpen,
  Loader2,
  Trash2,
} from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import {
  buildFolderTree,
  flattenFolderTree,
  getDescendantFolderIds,
  getFolderPath,
  getSubtreeDocuments,
  isInvalidMoveTarget,
  MAX_FOLDER_DEPTH,
  type DeleteDirectoryMode,
} from "@/lib/directory-tree";
import { toPersianDigits } from "@/lib/research-engine";
import type { FolderItem, SourceDocument } from "@/lib/types";

interface DirectoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  editingFolder: FolderItem | null;
  defaultParentId: string | null;
  folders: FolderItem[];
  onSubmit: (payload: {
    folderId?: string;
    name: string;
    description: string;
    parentId: string | null;
    allowUploads: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
}

export function DirectoryFormDialog({
  open,
  onOpenChange,
  mode,
  editingFolder,
  defaultParentId,
  folders,
  onSubmit,
}: DirectoryFormDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState<string>("");
  const [allowUploads, setAllowUploads] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (mode === "edit" && editingFolder) {
      setName(editingFolder.name);
      setDescription(editingFolder.description ?? "");
      setParentId(editingFolder.parentId ?? "");
      setAllowUploads(editingFolder.allowUploads !== false);
    } else {
      setName("");
      setDescription("");
      setParentId(
        defaultParentId && defaultParentId !== "__root__" ? defaultParentId : ""
      );
      setAllowUploads(true);
    }
  }, [open, mode, editingFolder, defaultParentId]);

  const flatFolders = useMemo(
    () => flattenFolderTree(buildFolderTree(folders, [])),
    [folders]
  );

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("نام پوشه نمی‌تواند خالی باشد.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await onSubmit({
        folderId: editingFolder?.id,
        name: name.trim(),
        description: description.trim(),
        parentId: parentId || null,
        allowUploads,
      });
      if (!res.ok) {
        setError(res.error ?? "ذخیره تنظیمات پوشه با خطا مواجه شد.");
        return;
      }
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "edit"
              ? "ویرایش پوشه و مجوز بارگذاری"
              : defaultParentId
                ? "ساخت زیرپوشه جدید"
                : "ساخت پوشه جدید"}
          </DialogTitle>
          <DialogDescription>
            ساختار پوشه‌ها و زیرپوشه‌ها را سازمان‌دهی کنید و مشخص نمایید آیا
            بارگذاری مستقیم فایل در این پوشه مجاز است یا خیر.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="dir-name-input"
              className="text-xs font-medium text-foreground"
            >
              نام پوشه
            </label>
            <Input
              id="dir-name-input"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="مثلاً: قراردادهای محرمانه ۱۴۰۵"
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="dir-parent-select"
              className="text-xs font-medium text-foreground"
            >
              پوشه والد
            </label>
            <select
              id="dir-parent-select"
              value={parentId}
              onChange={(e) => {
                setParentId(e.target.value);
                if (error) setError(null);
              }}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">بدون والد (سطح ریشه کتابخانه)</option>
              {flatFolders.map((item) => {
                const invalidMoveCheck =
                  mode === "edit" && editingFolder
                    ? isInvalidMoveTarget(
                        editingFolder.id,
                        item.folder.id,
                        folders
                      )
                    : { invalid: false };
                const invalidMove = invalidMoveCheck.invalid;
                const tooDeep = item.depth >= MAX_FOLDER_DEPTH;
                const disabled = invalidMove || tooDeep;
                const indentLevel = Math.max(0, item.depth - 1);
                const prefix =
                  indentLevel > 0 ? `${"— ".repeat(indentLevel)}` : "";
                return (
                  <option
                    key={item.folder.id}
                    value={item.folder.id}
                    disabled={disabled}
                  >
                    {prefix}
                    {item.folder.name}
                    {invalidMove
                      ? " (نامعتبر — چرخه)"
                      : tooDeep
                        ? " (حداکثر عمق)"
                        : ""}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="dir-desc-input"
              className="text-xs font-medium text-foreground"
            >
              توضیح کوتاه (اختیاری)
            </label>
            <Input
              id="dir-desc-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="توضیح مختصر درباره کاربرد این پوشه"
            />
          </div>

          <div className="rounded-xl border border-border bg-background/70 p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <label
                  htmlFor="dir-allow-uploads-switch"
                  className="flex items-center gap-1.5 text-xs font-semibold text-foreground cursor-pointer"
                >
                  {allowUploads ? (
                    <FolderOpen className="h-3.5 w-3.5 text-primary shrink-0" />
                  ) : (
                    <FolderLock className="h-3.5 w-3.5 text-saffron shrink-0" />
                  )}
                  <span>مجاز به بارگذاری فایل در این پوشه</span>
                </label>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {allowUploads
                    ? "بارگذاری فایل، کشیدن و رها کردن، ثبت یادداشت و انتقال اسناد به این پوشه مجاز است."
                    : "بارگذاری مستقیم و انتقال سند به این پوشه مسدود می‌شود؛ این پوشه فقط به‌عنوان دسته‌بندی والد برای ساخت زیرپوشه‌ها عمل می‌کند."}
                </p>
              </div>
              <Switch
                id="dir-allow-uploads-switch"
                checked={allowUploads}
                onCheckedChange={setAllowUploads}
                aria-label="مجاز به بارگذاری فایل در این پوشه"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              انصراف
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{mode === "edit" ? "ذخیره تغییرات" : "ایجاد پوشه"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface DirectoryDeleteDialogProps {
  folder: FolderItem | null;
  folders: FolderItem[];
  documents: SourceDocument[];
  onClose: () => void;
  onConfirmDelete: (
    folderId: string,
    mode: DeleteDirectoryMode
  ) => Promise<{ ok: boolean; error?: string }>;
}

export function DirectoryDeleteDialog({
  folder,
  folders,
  documents,
  onClose,
  onConfirmDelete,
}: DirectoryDeleteDialogProps) {
  const [deleteMode, setDeleteMode] = useState<DeleteDirectoryMode>("move_up");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (folder) {
      setDeleteMode("move_up");
      setError(null);
    }
  }, [folder]);

  const stats = useMemo(() => {
    if (!folder) {
      return {
        path: "",
        parentName: "ریشه کتابخانه",
        descendantFolderCount: 0,
        subtreeDocCount: 0,
      };
    }
    const descendants = getDescendantFolderIds(folder.id, folders);
    const docs = getSubtreeDocuments(folder.id, documents, folders);
    const parentFolder = folder.parentId
      ? folders.find((f) => f.id === folder.parentId)
      : null;
    return {
      path: getFolderPath(folder.id, folders),
      parentName: parentFolder ? `«${parentFolder.name}»` : "ریشه کتابخانه",
      descendantFolderCount: descendants.length,
      subtreeDocCount: docs.length,
    };
  }, [folder, folders, documents]);

  const handleConfirm = async () => {
    if (!folder) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await onConfirmDelete(folder.id, deleteMode);
      if (!res.ok) {
        setError(res.error ?? "حذف پوشه انجام نشد.");
        return;
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={folder !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>حذف پوشه «{folder?.name}»</DialogTitle>
          <DialogDescription>
            مسیر: {stats.path} · شامل{" "}
            {toPersianDigits(stats.descendantFolderCount)} زیرپوشه و{" "}
            {toPersianDigits(stats.subtreeDocCount)} سند است. نحوه برخورد با
            محتویات داخلی را انتخاب کنید.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5" role="radiogroup" aria-label="شیوه حذف پوشه غیرخالی">
          <button
            type="button"
            role="radio"
            aria-checked={deleteMode === "move_up"}
            onClick={() => setDeleteMode("move_up")}
            className={`w-full rounded-xl border p-3.5 text-right transition-colors cursor-pointer flex items-start gap-3 ${
              deleteMode === "move_up"
                ? "border-primary bg-primary/6"
                : "border-border bg-background hover:bg-muted/50"
            }`}
          >
            <ArrowUpFromLine className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-foreground">
                انتقال زیرمجموعه‌ها به {stats.parentName} و حذف پوشه (پیشنهادی)
              </p>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                اسناد و زیرپوشه‌های مستقیم حفظ می‌شوند و یک سطح بالاتر منتقل
                می‌گردند؛ هیچ سندی از بین نمی‌رود.
              </p>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={deleteMode === "cascade"}
            onClick={() => setDeleteMode("cascade")}
            className={`w-full rounded-xl border p-3.5 text-right transition-colors cursor-pointer flex items-start gap-3 ${
              deleteMode === "cascade"
                ? "border-destructive bg-destructive/8"
                : "border-border bg-background hover:bg-muted/50"
            }`}
          >
            <AlertTriangle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-destructive">
                حذف کامل پوشه، زیرپوشه‌ها و اسناد داخلی
              </p>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                پوشه فعلی به‌همراه {toPersianDigits(stats.descendantFolderCount)}{" "}
                زیرپوشه و {toPersianDigits(stats.subtreeDocCount)} سند به‌طور
                دائم حذف می‌شوند.
              </p>
            </div>
          </button>
        </div>

        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={submitting}
          >
            انصراف
          </Button>
          <Button
            type="button"
            variant={deleteMode === "cascade" ? "destructive" : "default"}
            onClick={() => void handleConfirm()}
            disabled={submitting}
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            <span>
              {deleteMode === "cascade"
                ? "حذف کامل و دائمی"
                : "انتقال محتوا و حذف پوشه"}
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
