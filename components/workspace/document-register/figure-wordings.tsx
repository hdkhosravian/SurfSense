"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toPersianDigits } from "@/lib/research-engine";
import type { FigureConcept, FigureWording } from "@/lib/types";
import { v2Client } from "@/lib/v2-client";

/** Tell the system that a wording of your own reports, such as «عواید اصلی», is a figure that it knows. */
export function FigureWordings() {
  const [concepts, setConcepts] = useState<FigureConcept[]>([]);
  const [wordings, setWordings] = useState<FigureWording[]>([]);
  const [wording, setWording] = useState("");
  const [concept, setConcept] = useState("");

  const load = () =>
    v2Client
      .listConcepts()
      .then((reply) => {
        setConcepts(reply.concepts);
        setWordings(reply.aliases);
      })
      .catch(() => undefined);
  useEffect(() => {
    void load();
  }, []);

  const set = async (name: string, key: string) => {
    try {
      const reply = await v2Client.setFigureWording({ wording: name, concept: key });
      toast.success(`معنای ${toPersianDigits(reply.changedFacts)} رقم به‌روز شد.`);
      setWording("");
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  if (concepts.length === 0) return null;
  return (
    <section className="space-y-2 border-t border-border/60 pt-3">
      <h4 className="font-semibold text-foreground">عبارت‌های خاص گزارش‌های شما</h4>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        اگر جدول‌های شما رقمی را با نام دیگری می‌نویسند، اینجا بگویید آن عبارت کدام رقم است. این معنی در همه‌ی سندهای شما
        به کار می‌رود.
      </p>
      {wordings.map((item) => (
        <div key={item.name} className="flex items-center justify-between gap-2">
          <span>
            «{item.name}» یعنی {concepts.find((c) => c.key === item.concept)?.label ?? item.concept}
          </span>
          <Button type="button" size="sm" variant="ghost" onClick={() => set(item.name, "")}>
            حذف
          </Button>
        </div>
      ))}
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (wording.trim() && concept) void set(wording.trim(), concept);
        }}
      >
        <Input
          aria-label="عبارت جدول"
          placeholder="عبارت جدول"
          className="w-40 flex-1"
          value={wording}
          onChange={(e) => setWording(e.target.value)}
        />
        <select
          aria-label="رقم"
          className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          value={concept}
          onChange={(e) => setConcept(e.target.value)}
        >
          <option value="">کدام رقم؟</option>
          {concepts.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>
        <Button type="submit" size="sm" variant="outline" disabled={!wording.trim() || !concept}>
          ثبت
        </Button>
      </form>
    </section>
  );
}
