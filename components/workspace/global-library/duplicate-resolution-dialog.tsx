"use client";

import React from "react";
import { Copy, FileCheck2, GitBranch, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  DuplicateResolutionChoice,
  PendingDuplicateUpload,
} from "@/components/workspace/global-library/use-global-library-actions";
import { formatBytesPersian } from "@/lib/research-engine";

interface DuplicateResolutionDialogProps {
  pending: PendingDuplicateUpload | null;
  onResolve: (choice: DuplicateResolutionChoice) => void;
  onCancel: () => void;
}

/** Interactive SHA-256 duplicate content conflict resolver for Global Library uploads. */
export function DuplicateResolutionDialog({
  pending,
  onResolve,
  onCancel,
}: DuplicateResolutionDialogProps) {
  if (!pending) return null;

  return (
    <Dialog open={Boolean(pending)} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            شناسایی محتوای تکراری (SHA-256)
          </DialogTitle>
          <DialogDescription>
            اثرانگشت رمزنگاری فایل جدید دقیقاً با یک سند موجود در مخزن سراسری یکسان است.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-3.5 text-xs">
          <div className="space-y-1">
            <span className="text-muted-foreground">فایل جدید:</span>
            <p className="font-medium text-foreground break-all">
              {pending.file.name} ·{" "}
              <span className="persian-nums tabular-nums text-muted-foreground">
                {formatBytesPersian(pending.file.size)}
              </span>
            </p>
          </div>

          <div className="space-y-1 border-t border-border pt-2.5">
            <span className="text-muted-foreground">
              {pending.matchedInTrash
                ? "سند همسان (در سطل بازیافت):"
                : "سند همسان موجود در مخزن سراسری:"}
            </span>
            <p className="font-medium text-foreground">
              {pending.matchedDoc.title}
            </p>
            <p className="text-[11px] text-muted-foreground">
              مسیر:{" "}
              {pending.matchedInTrash
                ? pending.matchedDoc.originalFolderPath ?? "سطل بازیافت"
                : pending.matchedDoc.folderPath ?? "ریشه مخزن سراسری"}
            </p>
          </div>

          <div className="border-t border-border pt-2 text-[11px] text-muted-foreground">
            <span>اثرانگشت SHA-256: </span>
            <code className="font-mono text-foreground" dir="ltr">
              {pending.sha256.slice(0, 20)}…
            </code>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          {!pending.matchedInTrash && (
            <Button
              type="button"
              className="w-full justify-start gap-2"
              onClick={() => onResolve("new_version")}
            >
              <GitBranch className="h-4 w-4" />
              ذخیره به‌عنوان نسخه جدید (جایگزین سند قبلی)
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={() => onResolve("keep_both")}
          >
            <Copy className="h-4 w-4" />
            بارگذاری به‌صورت سند مستقل
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start gap-2 text-muted-foreground"
            onClick={() => onResolve("skip")}
          >
            <FileCheck2 className="h-4 w-4" />
            صرف‌نظر کردن از بارگذاری این فایل
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
