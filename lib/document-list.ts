import type { SourceDocument } from "@/lib/types";

/** Marks a row that stands for a file still on its way to the server. */
export const PENDING_UPLOAD_PREFIX = "doc_up_";

export function isIndexing(doc: SourceDocument): boolean {
  return (
    (doc.status === "indexing" || doc.status === "transcribing") && !doc.id.startsWith(PENDING_UPLOAD_PREFIX)
  );
}

/** Take the server's list, but keep opened details that are still current, and files still on their way. */
export function mergeDocumentList(
  current: SourceDocument[],
  incoming: SourceDocument[]
): SourceDocument[] {
  const known = new Map(current.map((d) => [d.id, d]));
  return [
    ...current.filter((d) => d.id.startsWith(PENDING_UPLOAD_PREFIX)),
    ...incoming.map((d) => {
      const old = known.get(d.id);
      const isCurrent = old?.detailLoaded && old.updatedAt === d.updatedAt && old.status === d.status;
      return isCurrent ? { ...old, ...d, chunks: old.chunks } : d;
    }),
  ];
}

/** Return the documents whose indexing ended between two lists. */
export function finishedDocuments(
  current: SourceDocument[],
  incoming: SourceDocument[]
): SourceDocument[] {
  const waiting = new Set(current.filter(isIndexing).map((d) => d.id));
  return incoming.filter((d) => waiting.has(d.id) && (d.status === "ready" || d.status === "failed"));
}
