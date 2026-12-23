"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ActionResult } from "@/components/workspace/hooks/use-documents-slice";
import type { SourceDocument } from "@/lib/types";

interface DocumentTrashDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onListTrash: () => Promise<SourceDocument[]>;
  onRestore: (docId: string) => Promise<ActionResult>;
  onPurge: (docId: string) => Promise<ActionResult>;
}

export function DocumentTrashDialog({
  open,
  onOpenChange,
  onListTrash,
  onRestore,
  onPurge,
}: DocumentTrashDialogProps) {
  const [documents, setDocuments] = useState<SourceDocument[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setDocuments(null);
    try {
      setDocuments(await onListTrash());
    } catch (err) {
      setError(err instanceof Error ? err.message : "بارگذاری سطل بازیافت ناموفق بود.");
    }
  }, [onListTrash]);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  const run = async (docId: string, action: (docId: string) => Promise<ActionResult>) => {
    setBusyId(docId);
    const res = await action(docId);
    if (res.ok) setDocuments((docs) => docs?.filter((d) => d.id !== docId) ?? null);
    setBusyId(null);
    setConfirmId(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>سطل بازیافت فضای کاری</DialogTitle>
          <DialogDescription>
            سند بازیابی‌شده به پوشه پیشین خود برمی‌گردد. حذف دائمی برگشت‌پذیر نیست.
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <div role="alert" className="space-y-3 text-center text-sm text-destructive">
            <p>{error}</p>
            <Button type="button" size="sm" variant="outline" onClick={() => void load()}>
              تلاش دوباره
            </Button>
          </div>
        ) : documents === null ? (
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" />
        ) : documents.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">سطل بازیافت خالی است.</p>
        ) : (
          <ul className="max-h-[60dvh] overflow-y-auto divide-y divide-border">
            {documents.map((doc) => (
              <li key={doc.id} className="flex flex-wrap items-center gap-2 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-foreground">{doc.title}</p>
                  <p className="text-[11px] text-muted-foreground persian-nums">
                    {[
                      doc.originalFolderPath || "ریشه کتابخانه",
                      doc.deletedAt && new Date(doc.deletedAt).toLocaleDateString("fa-IR"),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={busyId !== null}
                  onClick={() => void run(doc.id, onRestore)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>بازیابی</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={busyId !== null}
                  className="text-destructive"
                  onClick={() =>
                    confirmId === doc.id ? void run(doc.id, onPurge) : setConfirmId(doc.id)
                  }
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{confirmId === doc.id ? "برای همیشه حذف شود؟" : "حذف دائمی"}</span>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
