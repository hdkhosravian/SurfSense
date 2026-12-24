"use client";

import React, { useState } from "react";
import { AlertTriangle, Calculator, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { sourcePlace, statusLabel, visibleChecks } from "@/components/workspace/calculation/calculation-words";
import { toPersianDigits } from "@/lib/research-engine";
import type { Calculation, CitationHit } from "@/lib/types";
import { v2Client } from "@/lib/v2-client";

/** Why a calculated answer may be trusted: its checks, and the cell behind every figure. The answer text holds the result. */
export function CalculationCard({
  calculation,
  citations = [],
  onOpenSource,
}: {
  calculation: Calculation;
  /** The passages of the answer. A figure whose passage is not among them stays plain text. */
  citations?: CitationHit[];
  onOpenSource?: (hit: CitationHit) => void;
}) {
  const [repeating, setRepeating] = useState(false);
  const { result, sources, status } = calculation;
  const sure = status === "verified";

  const repeat = async () => {
    setRepeating(true);
    try {
      const reply = await v2Client.repeatCalculation(calculation.runId);
      if (reply.same) toast.success("محاسبه دوباره انجام شد و به همین نتیجه رسید.");
      else if (reply.rulesChanged) toast.warning("قاعده‌های محاسبه از آن زمان تغییر کرده و نتیجه فرق دارد. پرسش را دوباره بپرسید.");
      else toast.warning("سندها از آن زمان تغییر کرده‌اند و نتیجه فرق دارد. پرسش را دوباره بپرسید.");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setRepeating(false);
    }
  };

  return (
    <section
      aria-label="بررسی محاسبه"
      className={`space-y-2.5 rounded-xl border p-3.5 text-xs ${
        sure ? "border-emerald-500/30 bg-emerald-500/5" : "border-amber-500/40 bg-amber-500/5"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-semibold text-foreground">
          <Calculator className="h-4 w-4 shrink-0" aria-hidden />
          محاسبه با کد، از رقم‌های ثبت‌شده‌ی سندها: {statusLabel(status)}
        </span>
        {result.lines.length > 0 && (
          <Button type="button" size="sm" variant="outline" disabled={repeating} onClick={() => void repeat()}>
            {repeating ? "در حال محاسبه…" : "محاسبه‌ی دوباره"}
          </Button>
        )}
      </div>

      <ul className="space-y-1">
        {visibleChecks(result.checks).map((check) => (
          <li key={check.name} className="flex items-start gap-1.5">
            {check.passed ? (
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="درست" />
            ) : (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-label="هشدار" />
            )}
            <span>{check.text}</span>
          </li>
        ))}
      </ul>

      {sources.length > 0 && (
        <details>
          <summary className="cursor-pointer text-primary">رقم‌های به‌کاررفته ({toPersianDigits(sources.length)})</summary>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-start">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-1 pe-3 text-start font-medium">ردیف و ستون</th>
                  <th className="py-1 pe-3 text-start font-medium">عدد چاپ‌شده</th>
                  <th className="py-1 text-start font-medium">جای آن در سند</th>
                </tr>
              </thead>
              <tbody>
                {sources.map((source) => {
                  const hit = citations.find((citation) => citation.chunkId === source.chunkId);
                  return (
                    <tr key={source.factId} className="border-t border-border/60 align-top">
                      <td className="py-1.5 pe-3">
                        {source.row} / {source.column}
                      </td>
                      <td className="py-1.5 pe-3 font-mono" dir="ltr">
                        {source.printed}
                      </td>
                      <td className="py-1.5">
                        {hit && onOpenSource ? (
                          <button
                            type="button"
                            className="cursor-pointer text-start text-primary hover:underline"
                            onClick={() => onOpenSource(hit)}
                          >
                            {sourcePlace(source)}
                          </button>
                        ) : (
                          sourcePlace(source)
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}
