"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { announceFinished, useIndexingPoll } from "@/components/workspace/hooks/use-indexing-poll";
import type { DeleteDirectoryMode } from "@/lib/directory-tree";
import {
  finishedDocuments,
  isIndexing,
  mergeDocumentList,
  PENDING_UPLOAD_PREFIX,
} from "@/lib/document-list";
import { saveFile } from "@/lib/save-file";
import { v2Client } from "@/lib/v2-client";
import type { SourceDocument, WorkspaceRecord } from "@/lib/types";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

export type TransformInput = Omit<Parameters<typeof v2Client.runTransform>[0], "workspaceId">;

interface UseDocumentsSliceParams {
  activeWorkspace: WorkspaceRecord;
  updateActiveWorkspaceLocal: (updater: (ws: WorkspaceRecord) => WorkspaceRecord) => void;
  setSelectedVaultDocId: React.Dispatch<React.SetStateAction<string | null>>;
}

function fail(err: unknown, fallback: string): { ok: false; error: string } {
  const error = err instanceof Error ? err.message : fallback;
  toast.error(error);
  return { ok: false, error };
}

/** Every change waits for the server, so the screen never shows something that was not saved. */
export function useDocumentsSlice({
  activeWorkspace,
  updateActiveWorkspaceLocal,
  setSelectedVaultDocId,
}: UseDocumentsSliceParams) {
  const workspaceId = activeWorkspace.id;
  const [isTransformingDoc, setIsTransformingDoc] = useState(false);
  const [reindexingDocId, setReindexingDocId] = useState<string | null>(null);
  const documentsRef = useRef(activeWorkspace.documents);
  documentsRef.current = activeWorkspace.documents;

  const setDocuments = useCallback(
    (updater: (docs: SourceDocument[]) => SourceDocument[]) =>
      updateActiveWorkspaceLocal((ws) => ({ ...ws, documents: updater(ws.documents) })),
    [updateActiveWorkspaceLocal]
  );

  const replaceDocument = useCallback(
    (doc: SourceDocument) => setDocuments((docs) => docs.map((d) => (d.id === doc.id ? doc : d))),
    [setDocuments]
  );

  const refreshDocuments = useCallback(async () => {
    const { documents } = await v2Client.listDocuments(workspaceId);
    announceFinished(finishedDocuments(documentsRef.current, documents));
    setDocuments((docs) => mergeDocumentList(docs, documents));
  }, [workspaceId, setDocuments]);

  useIndexingPoll(activeWorkspace.documents.some(isIndexing), refreshDocuments);

  const loadDocumentDetail = useCallback(
    async (docId: string) => {
      try {
        const { document } = await v2Client.getDocumentDetail(workspaceId, docId);
        replaceDocument(document);
      } catch (err) {
        fail(err, "بارگذاری جزئیات سند ناموفق بود.");
      }
    },
    [workspaceId, replaceDocument]
  );

  const addText = useCallback(
    async (body: Record<string, unknown>): Promise<ActionResult> => {
      try {
        const { document } = await v2Client.uploadNoteJson({ workspaceId, ...body });
        setDocuments((docs) => [document, ...docs]);
        setSelectedVaultDocId(document.id);
        return { ok: true };
      } catch (err) {
        return fail(err, "ذخیره یادداشت ناموفق بود.");
      }
    },
    [workspaceId, setDocuments, setSelectedVaultDocId]
  );

  const addNote = useCallback(
    async (title: string, bodyText: string, folderId: string | null): Promise<ActionResult> => {
      if (!bodyText.trim()) return { ok: false, error: "متن یادداشت نمی‌تواند خالی باشد." };
      return addText({ folderId, title: title.trim() || "یادداشت جدید", rawText: bodyText, format: "note" });
    },
    [addText]
  );

  const patchDocument = useCallback(
    async (docId: string, body: Record<string, unknown>, failedText: string): Promise<ActionResult> => {
      try {
        const { document } = await v2Client.patchDocument(workspaceId, docId, body);
        replaceDocument(document);
        return { ok: true };
      } catch (err) {
        return fail(err, failedText);
      }
    },
    [workspaceId, replaceDocument]
  );

  const editNote = useCallback(
    async (docId: string, title: string, bodyText: string): Promise<ActionResult> => {
      if (!title.trim() || !bodyText.trim()) {
        return { ok: false, error: "عنوان و متن یادداشت هر دو الزامی هستند." };
      }
      return patchDocument(docId, { title: title.trim(), rawText: bodyText }, "ویرایش یادداشت ناموفق بود.");
    },
    [patchDocument]
  );

  const renameDocument = useCallback(
    async (docId: string, newTitle: string): Promise<ActionResult> => {
      const title = newTitle.trim();
      if (!title) return { ok: false, error: "عنوان سند نمی‌تواند خالی باشد." };
      return patchDocument(docId, { title }, "تغییر نام سند ناموفق بود.");
    },
    [patchDocument]
  );

  const moveDocumentToFolder = useCallback(
    (docId: string, folderId: string | null) =>
      patchDocument(docId, { folderId }, "انتقال سند به پوشه ناموفق بود."),
    [patchDocument]
  );

  const deleteDocument = useCallback(
    async (docId: string) => {
      try {
        await v2Client.trashDocument(workspaceId, docId);
        // Read the list again: trashing a new version brings its older version back into use.
        await refreshDocuments();
        toast.info("سند به سطل بازیافت منتقل شد.");
      } catch (err) {
        fail(err, "حذف سند ناموفق بود.");
      }
    },
    [workspaceId, refreshDocuments]
  );

  const listTrashedDocuments = useCallback(async () => {
    const { documents } = await v2Client.listDocuments(workspaceId, { includeDeleted: true });
    return documents.filter((d) => d.isDeleted);
  }, [workspaceId]);

  const restoreDocument = useCallback(
    async (docId: string): Promise<ActionResult> => {
      try {
        await v2Client.restoreDocument(workspaceId, docId);
        await refreshDocuments();
        toast.success("سند بازیابی شد.");
        return { ok: true };
      } catch (err) {
        return fail(err, "بازیابی سند ناموفق بود.");
      }
    },
    [workspaceId, refreshDocuments]
  );

  const purgeDocument = useCallback(
    async (docId: string): Promise<ActionResult> => {
      try {
        await v2Client.purgeDocument(workspaceId, docId);
        toast.info("سند برای همیشه حذف شد.");
        return { ok: true };
      } catch (err) {
        return fail(err, "حذف دائمی سند ناموفق بود.");
      }
    },
    [workspaceId]
  );

  const downloadDocument = useCallback(async (doc: SourceDocument) => {
    try {
      saveFile(await v2Client.downloadDocument(doc.id));
    } catch (err) {
      fail(err, "دریافت فایل ناموفق بود.");
    }
  }, []);

  const uploadFiles = useCallback(
    async (files: FileList | File[], folderId: string | null = null) => {
      for (const file of Array.from(files)) {
        const pendingId = `${PENDING_UPLOAD_PREFIX}${Math.random().toString(36).slice(2, 10)}`;
        const pending: SourceDocument = {
          id: pendingId,
          title: file.name,
          format: "markdown",
          folderId,
          status: "indexing",
          progressPercent: 0,
          sizeBytes: file.size,
          updatedAt: new Date().toISOString(),
          summary: "در حال ارسال فایل به کارساز…",
          chunks: [],
        };
        setDocuments((docs) => [pending, ...docs]);
        try {
          const form = new FormData();
          form.append("file", file);
          form.append("workspaceId", workspaceId);
          if (folderId) form.append("folderId", folderId);
          const { document } = await v2Client.uploadDocumentForm(form);
          setDocuments((docs) => docs.map((d) => (d.id === pendingId ? document : d)));
        } catch (err) {
          setDocuments((docs) => docs.filter((d) => d.id !== pendingId));
          fail(err, `بارگذاری «${file.name}» ناموفق بود.`);
        }
      }
    },
    [workspaceId, setDocuments]
  );

  const importWebLinkViaApi = useCallback(
    async (url: string, customTitle?: string, folderId: string | null = null): Promise<ActionResult> => {
      try {
        const fetched = await v2Client.fetchWebImport({ url, workspaceId });
        return await addText({
          folderId,
          title: customTitle?.trim() || fetched.title || fetched.url,
          rawText: fetched.content,
          format: "web",
          sourceUrl: fetched.url,
        });
      } catch (err) {
        return fail(err, "دریافت صفحه وب ناموفق بود.");
      }
    },
    [workspaceId, addText]
  );

  const searchSearxViaApi = useCallback(
    (query: string) => v2Client.searchWeb({ query, workspaceId, limit: 8 }),
    [workspaceId]
  );

  const addFolder = useCallback(
    async (input: {
      name: string;
      parentId?: string | null;
      description?: string;
      allowUploads?: boolean;
    }) => {
      const name = input.name.trim();
      if (!name) return { ok: false, error: "نام پوشه الزامی است." };
      try {
        const res = await v2Client.directoryAction({
          action: "create",
          workspaceId,
          name,
          parentId: input.parentId ?? null,
          description: input.description ?? "",
          allowUploads: input.allowUploads ?? true,
        });
        updateActiveWorkspaceLocal((ws) => ({ ...ws, folders: res.folders }));
        return { ok: true, folder: res.folder };
      } catch (err) {
        return fail(err, "ایجاد پوشه ناموفق بود.");
      }
    },
    [workspaceId, updateActiveWorkspaceLocal]
  );

  const updateFolder = useCallback(
    async (input: {
      folderId: string;
      name?: string;
      description?: string;
      parentId?: string | null;
      allowUploads?: boolean;
    }) => {
      try {
        const res = await v2Client.directoryAction({ action: "update", workspaceId, ...input });
        updateActiveWorkspaceLocal((ws) => ({ ...ws, folders: res.folders }));
        await refreshDocuments(); // the folder paths of its documents changed too
        return { ok: true, folder: res.folder };
      } catch (err) {
        return fail(err, "ویرایش پوشه ناموفق بود.");
      }
    },
    [workspaceId, updateActiveWorkspaceLocal, refreshDocuments]
  );

  const toggleFolderUploadPolicy = useCallback(
    async (folderId: string) => {
      const folder = activeWorkspace.folders.find((f) => f.id === folderId);
      if (!folder) return { ok: false, error: "پوشه یافت نشد." };
      return updateFolder({ folderId, allowUploads: folder.allowUploads === false });
    },
    [activeWorkspace.folders, updateFolder]
  );

  const deleteFolder = useCallback(
    async (folderId: string, mode: DeleteDirectoryMode = "move_up") => {
      try {
        const res = await v2Client.directoryAction({
          action: "delete",
          workspaceId,
          folderId,
          deleteMode: mode,
        });
        updateActiveWorkspaceLocal((ws) => ({ ...ws, folders: res.folders }));
        await refreshDocuments();
        return { ok: true, removedFolderIds: res.removedFolderIds ?? [folderId] };
      } catch (err) {
        return fail(err, "حذف پوشه ناموفق بود.");
      }
    },
    [workspaceId, updateActiveWorkspaceLocal, refreshDocuments]
  );

  const runTransform = useCallback(
    async (input: TransformInput) => {
      setIsTransformingDoc(true);
      try {
        const { document } = await v2Client.runTransform({ workspaceId, ...input });
        setDocuments((docs) => [document, ...docs]);
        setSelectedVaultDocId(document.id);
        toast.success(`سند «${document.title}» ساخته شد و در حال نمایه‌سازی است.`);
        return true;
      } catch (err) {
        fail(err, "عملیات تبدیل سند ناموفق بود.");
        return false;
      } finally {
        setIsTransformingDoc(false);
      }
    },
    [workspaceId, setDocuments, setSelectedVaultDocId]
  );

  /** The list reports the end of the job, so nothing is called finished here. */
  const startIndexing = useCallback(
    async (docId: string, start: (docId: string) => Promise<unknown>, failedText: string) => {
      setReindexingDocId(docId);
      try {
        await start(docId);
        await refreshDocuments();
        toast.info("نمایه‌سازی دوباره آغاز شد.");
      } catch (err) {
        fail(err, failedText);
      } finally {
        setReindexingDocId(null);
      }
    },
    [refreshDocuments]
  );

  const reindexDocumentAction = useCallback(
    (docId: string) => startIndexing(docId, v2Client.reindexDocument, "بازنمایه‌سازی سند ناموفق بود."),
    [startIndexing]
  );

  const retryFailedSectionsAction = useCallback(
    (docId: string) =>
      startIndexing(docId, v2Client.retryFailedSections, "تلاش مجدد بخش‌های ناموفق انجام نشد."),
    [startIndexing]
  );

  return {
    refreshDocuments,
    loadDocumentDetail,
    addNote,
    editNote,
    renameDocument,
    moveDocumentToFolder,
    deleteDocument,
    listTrashedDocuments,
    restoreDocument,
    purgeDocument,
    downloadDocument,
    uploadFiles,
    importWebLinkViaApi,
    searchSearxViaApi,
    addFolder,
    updateFolder,
    toggleFolderUploadPolicy,
    deleteFolder,
    runTransform,
    isTransformingDoc,
    reindexingDocId,
    reindexDocumentAction,
    retryFailedSectionsAction,
  };
}
