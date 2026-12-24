"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Dices, Download, Play, Square, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FilenameLabel } from "@/components/workspace/filename-label";
import {
  STATE_LABEL,
  STATUS_LABEL,
  coverageText,
  recallText,
  thresholdText,
} from "@/components/workspace/full-review/review-words";
import { toPersianDigits } from "@/lib/research-engine";
import { saveFile } from "@/lib/save-file";
import type { FullReview, FullReviewItem, FullReviewItemState } from "@/lib/types";
import { v2Client } from "@/lib/v2-client";

type Shown = FullReviewItemState | "sample";
const PAGE = 100;
const EVERY_MS = 4000;

/** One review: what it covered, what it found, and the decisions of the person. */
export function ReviewResult({ review, onChange }: { review: FullReview; onChange: (review: FullReview) => void }) {
  const [shown, setShown] = useState<Shown>("found");
  const [offset, setOffset] = useState(0);
  const [items, setItems] = useState<FullReviewItem[]>([]);
  const { id, status, summary } = review;

  const load = useCallback(
    () =>
      v2Client.openFullReview(id, shown, offset).then((reply) => {
        setItems(reply.items);
        onChange(reply.review);
      }),
    [id, shown, offset, onChange]
  );

  useEffect(() => {
    load().catch((error: Error) => toast.error(error.message));
    if (status !== "running") return;
    const timer = setInterval(() => load().catch(() => undefined), EVERY_MS);
    return () => clearInterval(timer);
  }, [load, status]);

  const run = async (work: Promise<{ review: FullReview }>) => {
    try {
      onChange((await work).review);
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const show = (next: Shown) => {
    setShown(next);
    setOffset(0);
  };

  const count = shown === "sample" ? summary.sample.size : summary.states[shown];
  const tabs: Shown[] = ["found", "uncertain", "not_found", "failed", "unreadable", "pending"];
  if (summary.sample.size) tabs.push("sample");
  return (
    <section className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-4 text-xs">
      <header className="space-y-2">
        <h2 className="text-sm font-bold leading-relaxed">
          {review.criterion}
          {review.threshold && ` — ${thresholdText(review.threshold)}`}
        </h2>
        <p role="status" className={summary.everyDocumentRead || status === "running" ? "" : "font-semibold text-destructive"}>
          {STATUS_LABEL[status]}. {coverageText(review)}
        </p>
        {review.error && <p className="text-destructive">{review.error}</p>}
        <p className="leading-relaxed text-muted-foreground">{recallText(review)}</p>
        <div className="flex flex-wrap gap-2">
          {status === "running" ? (
            <Button type="button" size="sm" variant="outline" onClick={() => run(v2Client.changeFullReview(id, "stop"))}>
              <Square />
              توقف
            </Button>
          ) : (
            summary.states.pending + summary.states.failed > 0 &&
            summary.sample.size === 0 && (
              <Button type="button" size="sm" variant="outline" onClick={() => run(v2Client.changeFullReview(id, "resume"))}>
                <Play />
                ادامه‌ی بررسی
              </Button>
            )
          )}
          {status === "finished" && summary.waiting === 0 && summary.sample.size === 0 && summary.states.not_found > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => run(v2Client.changeFullReview(id, "sample")).then(() => show("sample"))}
            >
              <Dices />
              انتخاب نمونه‌ی تصادفی
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => v2Client.downloadFullReview(id).then(saveFile, (error: Error) => toast.error(error.message))}
          >
            <Download />
            دریافت جدول
          </Button>
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="نتیجه‌ها">
        {tabs.map((state) => (
          <Button
            key={state}
            type="button"
            size="sm"
            variant={shown === state ? "secondary" : "ghost"}
            aria-pressed={shown === state}
            onClick={() => show(state)}
          >
            {state === "sample" ? "نمونه‌ی تصادفی" : STATE_LABEL[state]} (
            {toPersianDigits(state === "sample" ? summary.sample.size : summary.states[state])})
          </Button>
        ))}
      </div>

      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item.id} className="space-y-2 rounded-xl border border-border/80 bg-background/70 p-3">
            <FilenameLabel title={item.title} className="font-semibold" />
            {item.quotes.map((quote) => (
              <blockquote key={quote.start} className="border-s-2 border-primary/50 ps-3 leading-7">
                {quote.text}
              </blockquote>
            ))}
            {item.note && <p className="leading-relaxed text-muted-foreground">{toPersianDigits(item.note)}</p>}
            {(item.state === "found" || item.state === "uncertain" || item.sampled) && (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={item.decision === "relevant" ? "default" : "outline"}
                  aria-pressed={item.decision === "relevant"}
                  onClick={() => run(v2Client.decideFullReviewItem(id, item.id, "relevant"))}
                >
                  <Check />
                  مرتبط است
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={item.decision === "not_relevant" ? "default" : "outline"}
                  aria-pressed={item.decision === "not_relevant"}
                  onClick={() => run(v2Client.decideFullReviewItem(id, item.id, "not_relevant"))}
                >
                  <X />
                  مرتبط نیست
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    v2Client
                      .downloadDocument(item.documentId)
                      .then(saveFile, (error: Error) => toast.error(error.message))
                  }
                >
                  <Download />
                  دریافت سند
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {count === 0 && <p className="text-muted-foreground">سندی در این دسته نیست.</p>}
      {count > PAGE && (
        <div className="flex items-center gap-2">
          <Button type="button" size="sm" variant="outline" disabled={offset === 0} onClick={() => setOffset(offset - PAGE)}>
            قبلی
          </Button>
          <span>
            {toPersianDigits(offset + 1)} تا {toPersianDigits(Math.min(offset + PAGE, count))} از {toPersianDigits(count)}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={offset + PAGE >= count}
            onClick={() => setOffset(offset + PAGE)}
          >
            بعدی
          </Button>
        </div>
      )}
    </section>
  );
}
