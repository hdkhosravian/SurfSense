import type { GlobalLibraryState, SourceDocument } from "@/lib/types";

export interface SameContent {
  sha256: string;
  matchedDoc: SourceDocument;
  matchedInTrash: boolean;
}

async function sha256Hex(file: Blob): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Find a document of the library with exactly this content: a current version first, then the recycle bin. */
export async function findSameContent(
  file: Blob,
  library: Pick<GlobalLibraryState, "documents" | "trashedDocuments">
): Promise<SameContent | null> {
  // Browsers offer hashing on https and localhost only. Without it the upload goes on without the question.
  if (!globalThis.crypto?.subtle) return null;
  const sha256 = await sha256Hex(file);
  const isSame = (d: SourceDocument) => d.contentSha256 === sha256 && !d.isSuperseded;
  const live = library.documents.find(isSame);
  const matchedDoc = live ?? library.trashedDocuments.find(isSame);
  return matchedDoc ? { sha256, matchedDoc, matchedInTrash: !live } : null;
}
