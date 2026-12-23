"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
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
import type { TransformInput } from "@/components/workspace/hooks/use-documents-slice";
import type { DocumentFormat, SourceDocument, TransformOperation } from "@/lib/types";

const isPdf = (format: DocumentFormat) => format === "pdf";

const TRANSFORM_TOOLS: {
  id: TransformOperation;
  title: string;
  description: string;
  accepts: (format: DocumentFormat) => boolean;
}[] = [
  {
    id: "pdf-merge",
    title: "ادغام چند PDF",
    description: "سندهای انتخاب‌شده به ترتیب انتخاب در یک PDF تازه قرار می‌گیرند",
    accepts: isPdf,
  },
  {
    id: "pdf-split",
    title: "جدا کردن صفحه‌های PDF",
    description: "بازه‌ای از صفحه‌ها در یک PDF جداگانه",
    accepts: isPdf,
  },
  {
    id: "pdf-watermark",
    title: "افزودن مهر به PDF",
    description: "نوشتن متن دلخواه روی همه صفحه‌های نسخه تازه",
    accepts: isPdf,
  },
  {
    id: "pdf-page-numbers",
    title: "شماره‌گذاری فارسی صفحه‌ها",
    description: "افزودن شماره به پایین همه صفحه‌ها",
    accepts: isPdf,
  },
  {
    id: "office-to-pdf",
    title: "تبدیل متن سند به PDF",
    description: "متن سند با چیدمان ساده در PDF نوشته می‌شود؛ ظاهر فایل اصلی حفظ نمی‌شود",
    accepts: (format) => !isPdf(format),
  },
  {
    id: "spreadsheet-analysis",
    title: "تحلیل Excel و CSV",
    description: "گزارشی از ستون‌ها، جمع‌ها و میانگین‌های جدول",
    accepts: (format) => format === "xlsx" || format === "csv",
  },
];

interface DocumentTransformDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documents: SourceDocument[];
  initialDocId: string | null;
  isTransforming: boolean;
  onRunTransform: (input: TransformInput) => Promise<boolean>;
}

export function DocumentTransformDialog({
  open,
  onOpenChange,
  documents,
  initialDocId,
  isTransforming,
  onRunTransform,
}: DocumentTransformDialogProps) {
  const [operation, setOperation] = useState<TransformOperation>("pdf-merge");
  const [docIds, setDocIds] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [pageStart, setPageStart] = useState("");
  const [pageEnd, setPageEnd] = useState("");
  const [watermarkText, setWatermarkText] = useState("محرمانه — استفاده داخلی");

  // Runs when the dialog opens, not when the inspected document changes behind it.
  useEffect(() => {
    if (open) setDocIds(initialDocId ? [initialDocId] : []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const tool = TRANSFORM_TOOLS.find((t) => t.id === operation)!;
  const choices = documents.filter((d) => tool.accepts(d.format));
  const selected = docIds.filter((id) => choices.some((d) => d.id === id));
  const takesMany = operation === "pdf-merge";
  const first = Number(pageStart);
  const last = Number(pageEnd);
  const isComplete =
    (takesMany ? selected.length >= 2 : selected.length === 1) &&
    (operation !== "pdf-split" || (first >= 1 && last >= first)) &&
    (operation !== "pdf-watermark" || watermarkText.trim() !== "");

  const toggle = (docId: string) => {
    if (!takesMany) return setDocIds([docId]);
    setDocIds(selected.includes(docId) ? selected.filter((id) => id !== docId) : [...selected, docId]);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isComplete) return;
    const ok = await onRunTransform({
      operation,
      documentIds: selected,
      outputTitle: title.trim() || undefined,
      ...(operation === "pdf-split" ? { pageStart: first, pageEnd: last } : {}),
      ...(operation === "pdf-watermark" ? { watermarkText: watermarkText.trim() } : {}),
    });
    if (ok) {
      setTitle("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>ابزارهای PDF و تبدیل سند</DialogTitle>
          <DialogDescription>
            نتیجه به‌صورت سندی تازه ذخیره می‌شود و فایل‌های اصلی تغییر نمی‌کنند.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {TRANSFORM_TOOLS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === operation}
                onClick={() => setOperation(item.id)}
                className={`rounded-xl border p-3 text-start transition-colors cursor-pointer ${
                  item.id === operation
                    ? "border-primary bg-primary/8"
                    : "border-border bg-background hover:bg-muted/60"
                }`}
              >
                <p className="text-xs font-semibold text-foreground">{item.title}</p>
                <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </button>
            ))}
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-medium text-foreground">
              {takesMany ? "دست‌کم دو سند انتخاب کنید" : "یک سند انتخاب کنید"}
            </legend>
            {choices.length === 0 ? (
              <p className="text-xs text-muted-foreground">سند مناسبی برای این ابزار در این فضای کاری نیست.</p>
            ) : (
              <div className="max-h-44 overflow-y-auto rounded-xl border border-border divide-y divide-border">
                {choices.map((doc) => (
                  <label
                    key={doc.id}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs text-foreground cursor-pointer"
                  >
                    <Checkbox
                      checked={selected.includes(doc.id)}
                      onCheckedChange={() => toggle(doc.id)}
                      aria-label={doc.title}
                    />
                    <span className="truncate">{doc.title}</span>
                    {takesMany && selected.includes(doc.id) && (
                      <span className="ms-auto text-muted-foreground persian-nums">
                        {(selected.indexOf(doc.id) + 1).toLocaleString("fa-IR")}
                      </span>
                    )}
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          {operation === "pdf-split" && (
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1.5 text-xs font-medium text-foreground">
                <span>از صفحه</span>
                <Input
                  type="number"
                  min={1}
                  value={pageStart}
                  onChange={(e) => setPageStart(e.target.value)}
                />
              </label>
              <label className="space-y-1.5 text-xs font-medium text-foreground">
                <span>تا صفحه</span>
                <Input
                  type="number"
                  min={1}
                  value={pageEnd}
                  onChange={(e) => setPageEnd(e.target.value)}
                />
              </label>
            </div>
          )}

          {operation === "pdf-watermark" && (
            <label className="block space-y-1.5 text-xs font-medium text-foreground">
              <span>متن مهر</span>
              <Input
                value={watermarkText}
                maxLength={120}
                onChange={(e) => setWatermarkText(e.target.value)}
              />
            </label>
          )}

          <label className="block space-y-1.5 text-xs font-medium text-foreground">
            <span>نام سند تازه (اختیاری)</span>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: بسته قرارداد ۱۴۰۵"
            />
          </label>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              انصراف
            </Button>
            <Button type="submit" disabled={isTransforming || !isComplete}>
              {isTransforming && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>ساخت سند تازه</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
