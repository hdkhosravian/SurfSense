import { mergeDocumentList } from "@/lib/document-list";
import type { GlobalLibraryState } from "@/lib/types";

export const EMPTY_GLOBAL_LIBRARY: GlobalLibraryState = {
  id: "global-library",
  name: "کتابخانه سراسری",
  description: "",
  updatedAt: "",
  quotaLimitBytes: 0,
  folders: [],
  trashedFolders: [],
  documents: [],
  trashedDocuments: [],
};

/** Turn the server's answer into the state of the screen, keeping the details that are already open. */
export function applyGlobalLibrary(
  current: GlobalLibraryState,
  incoming: Partial<GlobalLibraryState>
): GlobalLibraryState {
  return {
    ...EMPTY_GLOBAL_LIBRARY,
    updatedAt: incoming.updatedAt || current.updatedAt,
    quotaLimitBytes: incoming.quotaLimitBytes ?? current.quotaLimitBytes,
    folders: incoming.folders ?? [],
    trashedFolders: incoming.trashedFolders ?? [],
    documents: mergeDocumentList(current.documents, incoming.documents ?? []),
    trashedDocuments: incoming.trashedDocuments ?? [],
  };
}
