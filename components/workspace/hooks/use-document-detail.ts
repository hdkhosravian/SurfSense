"use client";

import { useEffect } from "react";
import { PENDING_UPLOAD_PREFIX } from "@/lib/document-list";
import type { SourceDocument } from "@/lib/types";

/** Lists have no text. Read it when a document is shown, and again after the document changes. */
export function useDocumentDetail(
  doc: SourceDocument | null,
  load: (docId: string) => Promise<void>
) {
  const missingId =
    doc && !doc.detailLoaded && !doc.id.startsWith(PENDING_UPLOAD_PREFIX) ? doc.id : null;
  const version = `${doc?.status}:${doc?.updatedAt}`;
  useEffect(() => {
    if (missingId) void load(missingId);
  }, [missingId, version, load]);
}
