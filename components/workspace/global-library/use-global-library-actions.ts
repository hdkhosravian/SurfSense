"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/components/workspace/hooks/use-documents-slice";
import { announceFinished, useIndexingPoll } from "@/components/workspace/hooks/use-indexing-poll";
import type { DeleteDirectoryMode } from "@/lib/directory-tree";
import { finishedDocuments, isIndexing } from "@/lib/document-list";
import { findSameContent } from "@/lib/global-library/duplicate-upload";
import { applyGlobalLibrary } from "@/lib/global-library/library-state";
import { v2Client } from "@/lib/v2-client";
import type {
  DirectoryPolicy,
  GlobalLibraryState,
  SourceDocument,
  WorkspaceRecord,
} from "@/lib/types";

export interface PendingDuplicateUpload {
  file: File;
  targetFolderId: string | null;
  sha256: string;
  matchedDoc: SourceDocument;
  matchedInTrash: boolean;
}

export type DuplicateResolutionChoice = "skip" | "new_version" | "keep_both";

interface UseGlobalLibraryActionsParams {
  globalLibrary: GlobalLibraryState;
  setGlobalLibrary: React.Dispatch<React.SetStateAction<GlobalLibraryState>>;
  setSelectedGlobalDocId: React.Dispatch<React.SetStateAction<string | null>>;
  activeWorkspace: WorkspaceRecord;
  rotateGlobalLibraryDek: () => Promise<{ newDekVersion: number } | null>;
}

/** Every change waits for the server and shows the library that it returns. */
export function useGlobalLibraryActions({
  globalLibrary,
  setGlobalLibrary,
  setSelectedGlobalDocId,
  activeWorkspace,
  rotateGlobalLibraryDek,
}: UseGlobalLibraryActionsParams) {
  const [duplicates, setDuplicates] = useState<PendingDuplicateUpload[]>([]);
  const libraryRef = useRef(globalLibrary);
  libraryRef.current = globalLibrary;

  const show = useCallback(
    (library: GlobalLibraryState) => setGlobalLibrary((current) => applyGlobalLibrary(current, library)),
    [setGlobalLibrary]
  );

  const refreshGlobalLibrary = useCallback(async () => {
    const res = await v2Client.getGlobalLibrary();
    announceFinished(finishedDocuments(libraryRef.current.documents, res.globalLibrary.documents));
    show(res.globalLibrary);
  }, [show]);

  useIndexingPoll(globalLibrary.documents.some(isIndexing), refreshGlobalLibrary);

  const change = useCallback(
    async (
      request: () => Promise<{ globalLibrary: GlobalLibraryState }>,
      failedText: string,
      doneText?: string
    ): Promise<ActionResult> => {
      try {
        show((await request()).globalLibrary);
        if (doneText) toast.success(doneText);
        return { ok: true };
      } catch (err) {
        const error = err instanceof Error ? err.message : failedText;
        toast.error(error);
        return { ok: false, error };
      }
    },
    [show]
  );

  const loadGlobalDocumentDetail = useCallback(
    async (docId: string) => {
      try {
        const { document } = await v2Client.getGlobalDocumentDetail(docId);
        setGlobalLibrary((current) => ({
          ...current,
          documents: current.documents.map((d) => (d.id === docId ? document : d)),
        }));
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "بارگذاری جزئیات سند ناموفق بود.");
      }
    },
    [setGlobalLibrary]
  );

  const reindexGlobalDocument = useCallback(
    async (docId: string) => {
      try {
        await v2Client.reindexDocument(docId);
        await refreshGlobalLibrary();
        toast.info("نمایه‌سازی دوباره آغاز شد.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "بازنمایه‌سازی سند ناموفق بود.");
      }
    },
    [refreshGlobalLibrary]
  );

  const changeFolder = useCallback(
    async (body: Record<string, unknown>, failedText: string, doneText: string) => {
      try {
        const res = await v2Client.directoryAction({ isGlobal: true, ...body });
        // The paths, the sharing and the recycle bin change with the folders.
        await refreshGlobalLibrary();
        toast.success(doneText);
        return { ok: true, folder: res.folder };
      } catch (err) {
        const error = err instanceof Error ? err.message : failedText;
        toast.error(error);
        return { ok: false, error };
      }
    },
    [refreshGlobalLibrary]
  );

  const addGlobalFolder = useCallback(
    async (input: {
      name: string;
      parentId: string | null;
      description?: string;
      allowUploads?: boolean;
      policy?: Partial<DirectoryPolicy>;
    }) => {
      const name = input.name.trim();
      if (!name) return { ok: false, error: "نام پوشه الزامی است." };
      return changeFolder(
        {
          action: "create",
          name,
          parentId: input.parentId,
          description: input.description ?? "",
          policy: input.policy,
          allowUploads: input.allowUploads ?? input.policy?.allowUploads ?? true,
        },
        "ایجاد پوشه سراسری ناموفق بود.",
        `پوشه سراسری «${name}» ایجاد شد.`
      );
    },
    [changeFolder]
  );

  const updateGlobalFolder = useCallback(
    (input: {
      folderId: string;
      name?: string;
      description?: string;
      parentId?: string | null;
      allowUploads?: boolean;
      policy?: Partial<DirectoryPolicy>;
    }) =>
      changeFolder(
        { action: "update", ...input },
        "ویرایش پوشه سراسری ناموفق بود.",
        "پوشه سراسری به‌روزرسانی شد."
      ),
    [changeFolder]
  );

  const trashGlobalFolder = useCallback(
    (folderId: string, mode: DeleteDirectoryMode = "move_up") =>
      changeFolder(
        { action: "delete", folderId, deleteMode: mode },
        "انتقال پوشه به سطل بازیافت ناموفق بود.",
        "پوشه به سطل بازیافت سراسری منتقل شد."
      ),
    [changeFolder]
  );

  const restoreGlobalFolder = useCallback(
    (folderId: string) =>
      change(() => v2Client.restoreGlobalFolder(folderId), "بازیابی پوشه ناموفق بود.", "پوشه بازیابی شد."),
    [change]
  );

  const showNewDocument = useCallback(
    (document: SourceDocument) => {
      setGlobalLibrary((current) => ({ ...current, documents: [document, ...current.documents] }));
      setSelectedGlobalDocId(document.id);
    },
    [setGlobalLibrary, setSelectedGlobalDocId]
  );

  const uploadOne = useCallback(
    async (file: File, folderId: string | null, supersedesDocId?: string) => {
      try {
        const form = new FormData();
        form.append("file", file);
        // The server reads this flag only in snake_case: an absent `is_global` counts as "false" and wins.
        form.append("is_global", "true");
        if (folderId) form.append("folderId", folderId);
        if (supersedesDocId) form.append("supersedesDocId", supersedesDocId);
        const { document } = await v2Client.uploadDocumentForm(form);
        showNewDocument(document);
        toast.success(`سند «${file.name}» بارگذاری شد و در حال نمایه‌سازی است.`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : `بارگذاری «${file.name}» ناموفق بود.`);
      }
    },
    [showNewDocument]
  );

  const uploadGlobalFiles = useCallback(
    async (files: FileList | File[], folderId: string | null = null) => {
      for (const file of Array.from(files)) {
        const match = await findSameContent(file, libraryRef.current);
        if (match) {
          setDuplicates((queue) => [...queue, { file, targetFolderId: folderId, ...match }]);
        } else {
          await uploadOne(file, folderId);
        }
      }
    },
    [uploadOne]
  );

  const pendingDuplicateUpload = duplicates[0] ?? null;
  const cancelPendingDuplicateUpload = useCallback(() => setDuplicates((queue) => queue.slice(1)), []);

  const resolvePendingDuplicateUpload = useCallback(
    async (choice: DuplicateResolutionChoice) => {
      cancelPendingDuplicateUpload();
      if (!pendingDuplicateUpload || choice === "skip") return;
      const { file, targetFolderId, matchedDoc } = pendingDuplicateUpload;
      await uploadOne(file, targetFolderId, choice === "new_version" ? matchedDoc.id : undefined);
    },
    [pendingDuplicateUpload, cancelPendingDuplicateUpload, uploadOne]
  );

  const addText = useCallback(
    async (body: Record<string, unknown>, failedText: string): Promise<ActionResult> => {
      try {
        const { document } = await v2Client.uploadNoteJson({ isGlobal: true, ...body });
        showNewDocument(document);
        toast.success(`«${document.title}» ذخیره شد و در حال نمایه‌سازی است.`);
        return { ok: true };
      } catch (err) {
        const error = err instanceof Error ? err.message : failedText;
        toast.error(error);
        return { ok: false, error };
      }
    },
    [showNewDocument]
  );

  const addGlobalNote = useCallback(
    async (title: string, body: string, folderId: string | null): Promise<ActionResult> => {
      if (!body.trim()) return { ok: false, error: "متن یادداشت نمی‌تواند خالی باشد." };
      return addText(
        { folderId, title: title.trim() || "یادداشت سراسری", rawText: body, format: "note" },
        "ثبت یادداشت ناموفق بود."
      );
    },
    [addText]
  );

  const importGlobalWebLink = useCallback(
    async (url: string, title: string | undefined, folderId: string | null): Promise<ActionResult> => {
      try {
        const fetched = await v2Client.fetchWebImport({ url });
        return await addText(
          {
            folderId,
            title: title?.trim() || fetched.title || fetched.url,
            rawText: fetched.content,
            format: "web",
            sourceUrl: fetched.url,
          },
          "ذخیره صفحه وب ناموفق بود."
        );
      } catch (err) {
        const error = err instanceof Error ? err.message : "دریافت صفحه وب ناموفق بود.";
        toast.error(error);
        return { ok: false, error };
      }
    },
    [addText]
  );

  const renameGlobalDocument = useCallback(
    async (docId: string, newTitle: string): Promise<ActionResult> => {
      const title = newTitle.trim();
      if (!title) return { ok: false, error: "عنوان نامعتبر است." };
      return change(() => v2Client.patchGlobalDocument(docId, { title }), "تغییر نام سند ناموفق بود.");
    },
    [change]
  );

  const moveGlobalDocument = useCallback(
    (docId: string, folderId: string | null) =>
      change(() => v2Client.patchGlobalDocument(docId, { folderId }), "انتقال سند ناموفق بود."),
    [change]
  );

  /** Run one request per document and report the result once. */
  const changeMany = useCallback(
    async (
      docIds: string[],
      request: (docId: string) => Promise<{ globalLibrary: GlobalLibraryState }>,
      doneText: string
    ) => {
      const errors: string[] = [];
      for (const docId of docIds) {
        try {
          show((await request(docId)).globalLibrary);
        } catch (err) {
          errors.push(err instanceof Error ? err.message : "درخواست ناموفق بود.");
        }
      }
      const done = docIds.length - errors.length;
      if (done > 0) toast.success(`${done.toLocaleString("fa-IR")} ${doneText}`);
      if (errors.length > 0) {
        toast.error(`${errors.length.toLocaleString("fa-IR")} سند تغییر نکرد: ${errors[0]}`);
      }
    },
    [show]
  );

  const bulkMoveGlobalDocuments = useCallback(
    (docIds: string[], folderId: string | null) =>
      changeMany(docIds, (id) => v2Client.patchGlobalDocument(id, { folderId }), "سند منتقل شد."),
    [changeMany]
  );

  const bulkTrashGlobalDocuments = useCallback(
    (docIds: string[]) =>
      changeMany(docIds, (id) => v2Client.trashGlobalDoc(id), "سند به سطل بازیافت منتقل شد."),
    [changeMany]
  );

  const toggleGlobalDocumentLegalHold = useCallback(
    async (docId: string) => {
      const doc = libraryRef.current.documents.find((d) => d.id === docId);
      if (!doc) return false;
      const preventDelete = !doc.preventDelete;
      const res = await change(
        () => v2Client.patchGlobalDocument(docId, { preventDelete }),
        "ذخیره نگهداری قانونی ناموفق بود.",
        preventDelete ? "نگهداری قانونی فعال شد." : "نگهداری قانونی برداشته شد."
      );
      return res.ok;
    },
    [change]
  );

  const trashGlobalDocument = useCallback(
    (docId: string) =>
      change(
        () => v2Client.trashGlobalDoc(docId),
        "انتقال به سطل بازیافت ناموفق بود.",
        "سند به سطل بازیافت سراسری منتقل شد."
      ),
    [change]
  );

  const restoreGlobalDocument = useCallback(
    (docId: string) =>
      change(() => v2Client.restoreGlobalDoc(docId), "بازیابی سند ناموفق بود.", "سند از سطل بازیافت بازیابی شد."),
    [change]
  );

  const purgeGlobalDocument = useCallback(
    async (docId: string) =>
      (
        await change(
          () => v2Client.purgeGlobalDoc(docId),
          "پاک‌سازی دائمی ناموفق بود.",
          "سند به‌صورت دائمی پاک‌سازی شد."
        )
      ).ok,
    [change]
  );

  const emptyGlobalTrash = useCallback(async () => {
    let held = 0;
    const res = await change(async () => {
      const answer = await v2Client.emptyGlobalTrash();
      held = answer.heldCount;
      return answer;
    }, "تخلیه سطل بازیافت ناموفق بود.");
    if (!res.ok) return false;
    if (held > 0) {
      toast.warning(`${held.toLocaleString("fa-IR")} سند به‌دلیل نگهداری قانونی در سطل بازیافت ماند.`);
    } else {
      toast.success("سطل بازیافت کتابخانه سراسری تخلیه شد.");
    }
    return true;
  }, [change]);

  const promoteWorkspaceDocToGlobal = useCallback(
    (docId: string, targetFolderId: string | null = null) =>
      change(
        () => v2Client.promoteDocToGlobal(activeWorkspace.id, docId, targetFolderId),
        "ارتقا به کتابخانه سراسری ناموفق بود.",
        "سند به کتابخانه سراسری کپی شد و در حال نمایه‌سازی است."
      ),
    [activeWorkspace.id, change]
  );

  const rotateGlobalLibraryEncryptionKey = useCallback(async () => {
    const res = await rotateGlobalLibraryDek();
    if (res) {
      toast.success("کلید رمزنگاری کتابخانه سراسری چرخش یافت.");
      return true;
    }
    return false;
  }, [rotateGlobalLibraryDek]);

  return {
    loadGlobalDocumentDetail,
    reindexGlobalDocument,
    pendingDuplicateUpload,
    addGlobalFolder,
    updateGlobalFolder,
    trashGlobalFolder,
    restoreGlobalFolder,
    uploadGlobalFiles,
    resolvePendingDuplicateUpload,
    cancelPendingDuplicateUpload,
    addGlobalNote,
    importGlobalWebLink,
    renameGlobalDocument,
    moveGlobalDocument,
    bulkMoveGlobalDocuments,
    toggleGlobalDocumentLegalHold,
    trashGlobalDocument,
    bulkTrashGlobalDocuments,
    restoreGlobalDocument,
    purgeGlobalDocument,
    emptyGlobalTrash,
    promoteWorkspaceDocToGlobal,
    rotateGlobalLibraryEncryptionKey,
  };
}
