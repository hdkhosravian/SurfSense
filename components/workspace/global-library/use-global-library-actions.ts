"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { DeleteDirectoryMode } from "@/lib/directory-tree";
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
  airGapped: boolean;
  rotateGlobalLibraryDek: () => Promise<{ newDekVersion: number } | null>;
}

export function useGlobalLibraryActions({
  globalLibrary,
  setGlobalLibrary,
  setSelectedGlobalDocId,
  activeWorkspace,
  airGapped,
  rotateGlobalLibraryDek,
}: UseGlobalLibraryActionsParams) {
  const [pendingDuplicateUpload, setPendingDuplicateUpload] =
    useState<PendingDuplicateUpload | null>(null);

  const syncGlobalPatch = useCallback(
    async (next: GlobalLibraryState) => {
      setGlobalLibrary(next);
      try {
        const res = await v2Client.updateGlobalLibrary(next);
        setGlobalLibrary(res.globalLibrary);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "ذخیره کتابخانه سراسری ناموفق بود.");
      }
    },
    [setGlobalLibrary]
  );

  const addGlobalFolder = useCallback(
    async (input: {
      name: string;
      parentId: string | null;
      description?: string;
      allowUploads?: boolean;
      policy?: Partial<DirectoryPolicy>;
    }) => {
      const cleanName = input.name.trim();
      if (!cleanName) return { ok: false, error: "نام پوشه الزامی است." };
      try {
        const res = await v2Client.directoryAction({
          action: "create",
          isGlobal: true,
          name: cleanName,
          parentId: input.parentId,
          description: input.description ?? "",
          policy: input.policy,
          allowUploads: input.allowUploads ?? input.policy?.allowUploads ?? true,
        });
        if (res.folders) {
          setGlobalLibrary((prev) => ({
            ...prev,
            folders: res.folders!,
            updatedAt: new Date().toISOString(),
          }));
          toast.success(`پوشه سراسری «${cleanName}» ایجاد شد.`);
          return { ok: true, folder: res.folders.find((f) => f.name === cleanName) };
        }
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "ایجاد پوشه سراسری ناموفق بود.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    },
    [setGlobalLibrary]
  );

  const updateGlobalFolder = useCallback(
    async (input: {
      folderId: string;
      name?: string;
      description?: string;
      parentId?: string | null;
      allowUploads?: boolean;
      policy?: Partial<DirectoryPolicy>;
    }) => {
      try {
        const res = await v2Client.directoryAction({
          action: "update",
          isGlobal: true,
          ...input,
        });
        if (res.folders) {
          setGlobalLibrary((prev) => ({
            ...prev,
            folders: res.folders!,
            updatedAt: new Date().toISOString(),
          }));
          toast.success("پوشه سراسری به‌روزرسانی شد.");
          return { ok: true, folder: res.folders.find((f) => f.id === input.folderId) };
        }
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "ویرایش پوشه سراسری ناموفق بود.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    },
    [setGlobalLibrary]
  );

  const trashGlobalFolder = useCallback(
    (folderId: string, mode: DeleteDirectoryMode = "move_up") => {
      const target = globalLibrary.folders.find((f) => f.id === folderId);
      if (!target) return { ok: false, error: "پوشه یافت نشد." };
      if (target.policy?.preventDelete) {
        toast.error("این پوشه تحت قفل حقوقی (Legal Hold) قرار دارد.");
        return { ok: false, error: "Legal Hold فعال است." };
      }
      const next: GlobalLibraryState = {
        ...globalLibrary,
        folders: globalLibrary.folders.filter((f) => f.id !== folderId),
        trashedFolders: [
          { ...target, deletedAt: new Date().toISOString(), originalParentId: target.parentId },
          ...globalLibrary.trashedFolders,
        ],
        documents:
          mode === "cascade"
            ? globalLibrary.documents.filter((d) => d.folderId !== folderId)
            : globalLibrary.documents.map((d) =>
                d.folderId === folderId ? { ...d, folderId: target.parentId } : d
              ),
        updatedAt: new Date().toISOString(),
      };
      void syncGlobalPatch(next);
      toast.info(`پوشه «${target.name}» به سطل بازیافت سراسری منتقل شد.`);
      return { ok: true };
    },
    [globalLibrary, syncGlobalPatch]
  );

  const restoreGlobalFolder = useCallback(
    (folderId: string) => {
      const target = globalLibrary.trashedFolders.find((f) => f.id === folderId);
      if (!target) return { ok: false, error: "پوشه در سطل بازیافت یافت نشد." };
      const restored = { ...target };
      delete restored.deletedAt;
      const next: GlobalLibraryState = {
        ...globalLibrary,
        trashedFolders: globalLibrary.trashedFolders.filter((f) => f.id !== folderId),
        folders: [...globalLibrary.folders, restored],
        updatedAt: new Date().toISOString(),
      };
      void syncGlobalPatch(next);
      toast.success(`پوشه «${target.name}» بازیابی شد.`);
      return { ok: true };
    },
    [globalLibrary, syncGlobalPatch]
  );

  const uploadGlobalFiles = useCallback(
    async (files: FileList | File[], folderId: string | null = null) => {
      for (const file of Array.from(files)) {
        try {
          const fd = new FormData();
          fd.append("file", file);
          fd.append("isGlobal", "true");
          if (folderId) fd.append("folderId", folderId);
          const res = await v2Client.uploadDocumentForm(fd);
          if (res.document) {
            setGlobalLibrary((prev) => ({
              ...prev,
              documents: [res.document!, ...prev.documents],
              updatedAt: new Date().toISOString(),
            }));
            setSelectedGlobalDocId(res.document.id);
            toast.success(`سند «${file.name}» به کتابخانه سراسری اضافه شد.`);
          }
        } catch (err) {
          toast.error(err instanceof Error ? err.message : `بارگذاری «${file.name}» ناموفق بود.`);
        }
      }
    },
    [setGlobalLibrary, setSelectedGlobalDocId]
  );

  const resolvePendingDuplicateUpload = useCallback(
    async (choice: DuplicateResolutionChoice) => {
      const pending = pendingDuplicateUpload;
      setPendingDuplicateUpload(null);
      if (!pending || choice === "skip") return;
      await uploadGlobalFiles([pending.file], pending.targetFolderId);
    },
    [pendingDuplicateUpload, uploadGlobalFiles]
  );

  const cancelPendingDuplicateUpload = useCallback(() => setPendingDuplicateUpload(null), []);

  const addGlobalNote = useCallback(
    async (title: string, body: string, folderId: string | null) => {
      const cleanTitle = title.trim() || "یادداشت سراسری";
      const cleanBody = body.trim();
      if (!cleanBody) return { ok: false, error: "متن یادداشت نمی‌تواند خالی باشد." };
      try {
        const res = await v2Client.uploadNoteJson({
          isGlobal: true,
          folderId,
          title: cleanTitle,
          rawText: cleanBody,
          format: "note",
        });
        if (res.document) {
          setGlobalLibrary((prev) => ({
            ...prev,
            documents: [res.document!, ...prev.documents],
            updatedAt: new Date().toISOString(),
          }));
          setSelectedGlobalDocId(res.document.id);
          toast.success("یادداشت در کتابخانه سراسری ذخیره شد.");
        }
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "ثبت یادداشت ناموفق بود.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    },
    [setGlobalLibrary, setSelectedGlobalDocId]
  );

  const importGlobalWebLink = useCallback(
    async (url: string, title: string | undefined, folderId: string | null) => {
      try {
        const fetched = await v2Client.fetchWebImport({ url, airGapped });
        const res = await v2Client.uploadNoteJson({
          isGlobal: true,
          folderId,
          title: title?.trim() || fetched.title,
          rawText: fetched.content,
          format: "web",
          sourceUrl: fetched.url,
        });
        if (res.document) {
          setGlobalLibrary((prev) => ({
            ...prev,
            documents: [res.document!, ...prev.documents],
            updatedAt: new Date().toISOString(),
          }));
          toast.success(`صفحه وب «${fetched.title}» در کتابخانه سراسری ذخیره شد.`);
        }
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "دریافت صفحه وب ناموفق بود.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    },
    [airGapped, setGlobalLibrary]
  );

  const renameGlobalDocument = useCallback(
    (docId: string, newTitle: string) => {
      const clean = newTitle.trim();
      if (!clean) return { ok: false, error: "عنوان نامعتبر است." };
      const next: GlobalLibraryState = {
        ...globalLibrary,
        documents: globalLibrary.documents.map((d) => (d.id === docId ? { ...d, title: clean } : d)),
        updatedAt: new Date().toISOString(),
      };
      void syncGlobalPatch(next);
      return { ok: true };
    },
    [globalLibrary, syncGlobalPatch]
  );

  const moveGlobalDocument = useCallback(
    (docId: string, targetFolderId: string | null) => {
      const next: GlobalLibraryState = {
        ...globalLibrary,
        documents: globalLibrary.documents.map((d) =>
          d.id === docId ? { ...d, folderId: targetFolderId } : d
        ),
        updatedAt: new Date().toISOString(),
      };
      void syncGlobalPatch(next);
      return { ok: true };
    },
    [globalLibrary, syncGlobalPatch]
  );

  const bulkMoveGlobalDocuments = useCallback(
    (docIds: string[], targetFolderId: string | null) => {
      const setIds = new Set(docIds);
      const next: GlobalLibraryState = {
        ...globalLibrary,
        documents: globalLibrary.documents.map((d) =>
          setIds.has(d.id) ? { ...d, folderId: targetFolderId } : d
        ),
        updatedAt: new Date().toISOString(),
      };
      void syncGlobalPatch(next);
      return { moved: docIds.length, failed: 0 };
    },
    [globalLibrary, syncGlobalPatch]
  );

  const toggleGlobalDocumentLegalHold = useCallback(
    async (docId: string) => {
      const next: GlobalLibraryState = {
        ...globalLibrary,
        documents: globalLibrary.documents.map((d) =>
          d.id === docId ? { ...d, preventDelete: !d.preventDelete } : d
        ),
        updatedAt: new Date().toISOString(),
      };
      await syncGlobalPatch(next);
      return true;
    },
    [globalLibrary, syncGlobalPatch]
  );

  const trashGlobalDocument = useCallback(
    (docId: string) => {
      void v2Client
        .trashGlobalDoc(docId)
        .then((res) => {
          setGlobalLibrary(res.globalLibrary);
          toast.info("سند به سطل بازیافت سراسری منتقل شد.");
        })
        .catch((err) => toast.error(err instanceof Error ? err.message : "انتقال به سطل بازیافت ناموفق بود."));
      return { ok: true };
    },
    [setGlobalLibrary]
  );

  const bulkTrashGlobalDocuments = useCallback(
    (docIds: string[]) => {
      for (const id of docIds) {
        void v2Client.trashGlobalDoc(id).then((res) => setGlobalLibrary(res.globalLibrary)).catch(() => {});
      }
      return { trashed: docIds.length, blocked: 0 };
    },
    [setGlobalLibrary]
  );

  const restoreGlobalDocument = useCallback(
    (docId: string) => {
      void v2Client
        .restoreGlobalDoc(docId)
        .then((res) => {
          setGlobalLibrary(res.globalLibrary);
          toast.success("سند از سطل بازیافت بازیابی شد.");
        })
        .catch((err) => toast.error(err instanceof Error ? err.message : "بازیابی سند ناموفق بود."));
      return { ok: true };
    },
    [setGlobalLibrary]
  );

  const purgeGlobalDocument = useCallback(
    async (docId: string) => {
      try {
        const res = await v2Client.purgeGlobalDoc(docId);
        setGlobalLibrary(res.globalLibrary);
        toast.info("سند به‌صورت دائمی پاک‌سازی شد.");
        return true;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "پاک‌سازی دائمی ناموفق بود.");
        return false;
      }
    },
    [setGlobalLibrary]
  );

  const emptyGlobalTrash = useCallback(async () => {
    try {
      const res = await v2Client.emptyGlobalTrash();
      setGlobalLibrary(res.globalLibrary);
      toast.info("سطل بازیافت کتابخانه سراسری تخلیه شد.");
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "تخلیه سطل بازیافت ناموفق بود.");
      return false;
    }
  }, [setGlobalLibrary]);

  const promoteWorkspaceDocToGlobal = useCallback(
    async (docId: string, targetFolderId: string | null = null) => {
      try {
        const res = await v2Client.promoteDocToGlobal(activeWorkspace.id, docId, targetFolderId);
        setGlobalLibrary(res.globalLibrary);
        toast.success(`سند «${res.document.title}» به کتابخانه سراسری ارتقا یافت.`);
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "ارتقا به کتابخانه سراسری ناموفق بود.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    },
    [activeWorkspace.id, setGlobalLibrary]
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
