"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import type { SourceDocument } from "@/lib/types";

const POLL_MS = 3000;

/**
 * Read the list again while something in it is being indexed.
 * shortcut: reads the whole list each time; use the job event stream when lists reach thousands of documents.
 */
export function useIndexingPoll(active: boolean, refresh: () => Promise<void>) {
  useEffect(() => {
    if (!active) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      // A failed read is not reported: the next one follows in a moment.
      await refresh().catch(() => {});
      if (!stopped) timer = setTimeout(tick, POLL_MS);
    };
    timer = setTimeout(tick, POLL_MS);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [active, refresh]);
}

export function announceFinished(documents: SourceDocument[]) {
  for (const doc of documents) {
    if (doc.status === "ready") toast.success(`سند «${doc.title}» آماده استناد است.`);
    else toast.error(`نمایه‌سازی «${doc.title}» ناموفق بود: ${doc.errorReason || "علت نامشخص"}`);
  }
}
