"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { toPersianDigits } from "@/lib/research-engine";
import { v2Client } from "@/lib/v2-client";

/** Documents stored before the ledger existed take no part in calculations until they are read again. */
export function MissingRegisters() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    v2Client
      .countMissingRegisters()
      .then((reply) => setCount(reply.count))
      .catch(() => undefined);
  }, []);

  const readAll = async () => {
    try {
      const reply = await v2Client.readMissingRegisters();
      setCount(0);
      toast.success(`${toPersianDigits(reply.queued)} سند در صف خواندن قرار گرفت.`);
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  if (count === 0) return null;
  return (
    <div className="space-y-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-xs">
      <p className="leading-relaxed">
        {toPersianDigits(count)} سند شما شناسنامه ندارد و رقم‌هایش در محاسبه‌ها نیست. خواندن دوباره برای هر سند یک بار
        مدل زبانی را به کار می‌گیرد.
      </p>
      <Button type="button" size="sm" variant="outline" onClick={readAll}>
        خواندن همه
      </Button>
    </div>
  );
}
