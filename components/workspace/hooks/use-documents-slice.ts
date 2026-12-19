"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { DeleteDirectoryMode } from "@/lib/directory-tree";
import { v2Client } from "@/lib/v2-client";
import type { SourceDocument, TransformOperation, WorkspaceRecord } from "@/lib/types";

interface UseDocumentsSliceParams {
  activeWorkspace: WorkspaceRecord;
  airGapped: boolean;
  updateActiveWorkspaceLocal: (updater: (ws: WorkspaceRecord) => WorkspaceRecord) => void;
  setSelectedVaultDocId: React.Dispatch<React.SetStateAction<string | null>>;
}

export function useDocumentsSlice({
  activeWorkspace,
  airGapped,
  updateActiveWorkspaceLocal,
  setSelectedVaultDocId,
}: UseDocumentsSliceParams) {
  const [isTransformingDoc, setIsTransformingDoc] = useState(false);
  const [reindexingDocId, setReindexingDocId] = useState<string | null>(null);
  const [jobProgressByDocId, setJobProgressByDocId] = useState<
    Record<string, { stage: string; label: string; progress: number }>
  >({});

  const addNote = useCallback(
    (title: string, bodyText: string, folderId: string | null) => {
      const cleanTitle = title.trim() || "یادداشت جدید";
      const cleanBody = bodyText.trim();
      if (!cleanBody) {
        return { ok: false, error: "متن یادداشت نمی‌تواند خالی باشد." };
      }

      const tempId = `doc_tmp_${Date.now().toString(36)}`;
      const now = new Date().toISOString();
      const optimistic: SourceDocument = {
        id: tempId,
        title: cleanTitle,
        format: "note",
        folderId,
        status: "indexing",
        progressPercent: 25,
        sizeBytes: new TextEncoder().encode(cleanBody).length,
        updatedAt: now,
        summary: cleanBody.slice(0, 200),
        chunks: [{ id: `${tempId}_c1`, section: "متن یادداشت", pageLabel: "صفحه ۱", text: cleanBody }],
      };
      updateActiveWorkspaceLocal((ws) => ({ ...ws, documents: [optimistic, ...ws.documents] }));

      void v2Client
        .uploadNoteJson({
          workspaceId: activeWorkspace.id,
          folderId,
          title: cleanTitle,
          rawText: cleanBody,
          format: "note",
        })
        .then((res) => {
          if (res.document) {
            updateActiveWorkspaceLocal((ws) => ({
              ...ws,
              documents: ws.documents.map((d) => (d.id === tempId ? res.document! : d)),
            }));
            setSelectedVaultDocId(res.document.id);
          }
        })
        .catch((err) => {
          updateActiveWorkspaceLocal((ws) => ({
            ...ws,
            documents: ws.documents.filter((d) => d.id !== tempId),
          }));
          toast.error(err instanceof Error ? err.message : "ذخیره یادداشت ناموفق بود.");
        });

      return { ok: true };
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal, setSelectedVaultDocId]
  );

  const editNote = useCallback(
    (docId: string, title: string, bodyText: string) => {
      const cleanTitle = title.trim();
      const cleanBody = bodyText.trim();
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        documents: ws.documents.map((d) =>
          d.id === docId
            ? {
                ...d,
                title: cleanTitle || d.title,
                summary: cleanBody.slice(0, 200),
                updatedAt: new Date().toISOString(),
                chunks: [{ id: `${docId}_c1`, section: "متن یادداشت", pageLabel: "صفحه ۱", text: cleanBody }],
              }
            : d
        ),
      }));
      void v2Client
        .patchDocument(activeWorkspace.id, docId, { title: cleanTitle, rawText: cleanBody })
        .catch((err) => toast.error(err instanceof Error ? err.message : "ویرایش سند ناموفق بود."));
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal]
  );

  const renameDocument = useCallback(
    (docId: string, newTitle: string) => {
      const trimmed = newTitle.trim();
      if (!trimmed) return { ok: false, error: "عنوان سند نمی‌تواند خالی باشد." };
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        documents: ws.documents.map((d) => (d.id === docId ? { ...d, title: trimmed } : d)),
      }));
      void v2Client
        .patchDocument(activeWorkspace.id, docId, { title: trimmed })
        .catch(() => toast.error("تغییر نام سند ناموفق بود."));
      return { ok: true };
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal]
  );

  const moveDocumentToFolder = useCallback(
    (docId: string, targetFolderId: string | null) => {
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        documents: ws.documents.map((d) => (d.id === docId ? { ...d, folderId: targetFolderId } : d)),
      }));
      void v2Client
        .patchDocument(activeWorkspace.id, docId, { folderId: targetFolderId })
        .catch(() => toast.error("انتقال سند به پوشه ناموفق بود."));
      return { ok: true };
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal]
  );

  const deleteDocument = useCallback(
    (docId: string) => {
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        documents: ws.documents.filter((d) => d.id !== docId),
      }));
      void v2Client
        .trashDocument(activeWorkspace.id, docId)
        .then(() => toast.info("سند به سطل بازیافت منتقل شد."))
        .catch(() => toast.error("حذف سند ناموفق بود."));
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal]
  );

  const uploadFiles = useCallback(
    async (files: FileList | File[], folderId: string | null = null) => {
      const list = Array.from(files);
      for (const file of list) {
        const tempId = `doc_up_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        const placeholder: SourceDocument = {
          id: tempId,
          title: file.name,
          format: "pdf",
          folderId,
          status: "indexing",
          progressPercent: 15,
          sizeBytes: file.size,
          updatedAt: new Date().toISOString(),
          summary: "در حال پردازش و نمایه‌سازی سند روی سرور...",
          chunks: [],
        };
        updateActiveWorkspaceLocal((ws) => ({ ...ws, documents: [placeholder, ...ws.documents] }));

        try {
          const fd = new FormData();
          fd.append("file", file);
          fd.append("workspaceId", activeWorkspace.id);
          if (folderId) fd.append("folderId", folderId);

          const uploaded = await v2Client.uploadDocumentForm(fd);
          const realDocId = uploaded.documentId || tempId;
          if (uploaded.document) {
            updateActiveWorkspaceLocal((ws) => ({
              ...ws,
              documents: ws.documents.map((d) =>
                d.id === tempId ? { ...uploaded.document!, status: "indexing", progressPercent: 30 } : d
              ),
            }));
          } else {
            updateActiveWorkspaceLocal((ws) => ({
              ...ws,
              documents: ws.documents.map((d) =>
                d.id === tempId ? { ...d, id: realDocId, status: "indexing", progressPercent: 30 } : d
              ),
            }));
          }

          let jobFailed = false;
          let jobFailureReason = "";

          if (uploaded.jobId) {
            await v2Client.streamIngestionJob(uploaded.jobId, (ev) => {
              const rawStatus = String(ev.data.status || "").toLowerCase();
              const progressVal = Number(ev.data.progress ?? ev.data.progressPct ?? 50);
              const isDoneEvent =
                ev.event === "done" || rawStatus === "ready" || rawStatus === "completed";
              const isErrorEvent = ev.event === "error" || rawStatus === "failed";

              if (isErrorEvent) {
                jobFailed = true;
                jobFailureReason = String(
                  ev.data.error || ev.data.detail || ev.data.message || "پردازش سند روی سرور ناموفق بود."
                );
                updateActiveWorkspaceLocal((ws) => ({
                  ...ws,
                  documents: ws.documents.map((d) =>
                    d.id === realDocId || d.id === tempId
                      ? { ...d, status: "failed", errorReason: jobFailureReason }
                      : d
                  ),
                }));
                setJobProgressByDocId((prev) => {
                  const copy = { ...prev };
                  delete copy[realDocId];
                  return copy;
                });
              } else if (isDoneEvent) {
                updateActiveWorkspaceLocal((ws) => ({
                  ...ws,
                  documents: ws.documents.map((d) =>
                    d.id === realDocId || d.id === tempId
                      ? { ...d, id: realDocId, status: "ready", progressPercent: 100 }
                      : d
                  ),
                }));
                setJobProgressByDocId((prev) => {
                  const copy = { ...prev };
                  delete copy[realDocId];
                  return copy;
                });
              } else if (ev.event === "progress" || ev.event === "stage") {
                const progress = Number.isFinite(progressVal) ? progressVal : 50;
                const label = String(ev.data.label || ev.data.stage || "در حال نمایه‌سازی...");
                setJobProgressByDocId((prev) => ({
                  ...prev,
                  [realDocId]: { stage: String(ev.data.stage || ""), label, progress },
                }));
                updateActiveWorkspaceLocal((ws) => ({
                  ...ws,
                  documents: ws.documents.map((d) =>
                    d.id === realDocId || d.id === tempId
                      ? {
                          ...d,
                          id: realDocId,
                          progressPercent: progress,
                          status: progress >= 100 ? "ready" : "indexing",
                        }
                      : d
                  ),
                }));
              }
            });
          } else {
            updateActiveWorkspaceLocal((ws) => ({
              ...ws,
              documents: ws.documents.map((d) =>
                d.id === realDocId || d.id === tempId
                  ? { ...d, id: realDocId, status: "ready", progressPercent: 100 }
                  : d
              ),
            }));
          }

          if (jobFailed) {
            toast.error(jobFailureReason || `پردازش «${file.name}» ناموفق بود.`);
          } else {
            if (!uploaded.document || (uploaded.document.chunks?.length ?? 0) === 0) {
              const synced = await v2Client.listDocuments(activeWorkspace.id).catch(() => null);
              if (synced?.documents) {
                updateActiveWorkspaceLocal((ws) => ({ ...ws, documents: synced.documents }));
              }
            }
            toast.success(`سند «${file.name}» با موفقیت پردازش و نمایه شد.`);
          }
        } catch (err) {
          updateActiveWorkspaceLocal((ws) => ({
            ...ws,
            documents: ws.documents.map((d) =>
              d.id === tempId
                ? {
                    ...d,
                    status: "failed",
                    errorReason: err instanceof Error ? err.message : "خطا در بارگذاری سند",
                  }
                : d
            ),
          }));
          toast.error(err instanceof Error ? err.message : `بارگذاری «${file.name}» ناموفق بود.`);
        }
      }
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal]
  );

  const importWebLinkViaApi = useCallback(
    async (url: string, customTitle?: string, folderId: string | null = null) => {
      try {
        const fetched = await v2Client.fetchWebImport({ url, airGapped });
        const res = await v2Client.uploadNoteJson({
          workspaceId: activeWorkspace.id,
          folderId: folderId ?? null,
          title: customTitle?.trim() || fetched.title,
          rawText: fetched.content,
          format: "web",
          sourceUrl: fetched.url,
        });
        if (res.document) {
          updateActiveWorkspaceLocal((ws) => ({ ...ws, documents: [res.document!, ...ws.documents] }));
          toast.success(`صفحه وب «${fetched.title}» به کتابخانه افزوده شد.`);
        }
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "دریافت صفحه وب ناموفق بود.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    },
    [activeWorkspace.id, airGapped, updateActiveWorkspaceLocal]
  );

  const searchSearxViaApi = useCallback(
    async (query: string) => {
      const clean = query.trim();
      if (!clean) {
        return {
          results: [] as Array<{ title: string; url: string; snippet: string }>,
          sourceNode: "searxng",
        };
      }
      try {
        const res = await v2Client.searchWeb({ query: clean, airGapped, limit: 8 });
        return {
          results: res.results || [],
          sourceNode: res.sourceNode || "searxng",
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "جست‌وجوی وب ناموفق بود.";
        toast.error(msg);
        return {
          results: [] as Array<{ title: string; url: string; snippet: string }>,
          sourceNode: "searxng",
          error: msg,
        };
      }
    },
    [airGapped]
  );

  const addFolder = useCallback(
    async (input: {
      name: string;
      parentId?: string | null;
      description?: string;
      allowUploads?: boolean;
    }) => {
      const cleanName = input.name.trim();
      if (!cleanName) return { ok: false, error: "نام پوشه الزامی است." };
      try {
        const res = await v2Client.directoryAction({
          action: "create",
          workspaceId: activeWorkspace.id,
          name: cleanName,
          parentId: input.parentId ?? null,
          description: input.description ?? "",
          allowUploads: input.allowUploads ?? true,
        });
        if (res.folders) {
          updateActiveWorkspaceLocal((ws) => ({ ...ws, folders: res.folders! }));
          toast.success(`پوشه «${cleanName}» ایجاد شد.`);
          const created = res.folders.find((f) => f.name === cleanName);
          return { ok: true, folder: created };
        }
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "ایجاد پوشه ناموفق بود.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal]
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
        const res = await v2Client.directoryAction({
          action: "update",
          workspaceId: activeWorkspace.id,
          ...input,
        });
        if (res.folders) {
          updateActiveWorkspaceLocal((ws) => ({ ...ws, folders: res.folders! }));
          toast.success("تغییرات پوشه ذخیره شد.");
          const updated = res.folders.find((f) => f.id === input.folderId);
          return { ok: true, folder: updated };
        }
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "ویرایش پوشه ناموفق بود.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal]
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
          workspaceId: activeWorkspace.id,
          folderId,
          deleteMode: mode,
        });
        let removedFolderIds = [folderId];
        let removedDocumentIds: string[] = [];
        if (res.folders) {
          const nextFolderIdSet = new Set(res.folders.map((f) => f.id));
          updateActiveWorkspaceLocal((ws) => {
            const targetFolder = ws.folders.find((f) => f.id === folderId);
            const fallbackParentId = targetFolder?.parentId ?? null;
            const removedSet = new Set<string>(
              ws.folders.filter((f) => !nextFolderIdSet.has(f.id)).map((f) => f.id)
            );
            removedSet.add(folderId);
            removedFolderIds = Array.from(removedSet);

            let nextDocuments = ws.documents;
            if (mode === "cascade") {
              removedDocumentIds = ws.documents
                .filter((d) => d.folderId && removedSet.has(d.folderId))
                .map((d) => d.id);
              nextDocuments = ws.documents.filter(
                (d) => !d.folderId || !removedSet.has(d.folderId)
              );
            } else {
              nextDocuments = ws.documents.map((d) =>
                d.folderId && removedSet.has(d.folderId)
                  ? { ...d, folderId: fallbackParentId }
                  : d
              );
            }
            return { ...ws, folders: res.folders!, documents: nextDocuments };
          });
          toast.info("پوشه حذف شد.");
        }
        return { ok: true, removedFolderIds, removedDocumentIds };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "حذف پوشه ناموفق بود.";
        toast.error(msg);
        return { ok: false, error: msg };
      }
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal]
  );

  const runTransform = useCallback(
    async (operation: TransformOperation, documentIds: string[], customTitle?: string) => {
      setIsTransformingDoc(true);
      try {
        const res = await v2Client.runTransform({
          workspaceId: activeWorkspace.id,
          operation,
          documentIds,
          outputTitle: customTitle?.trim() || undefined,
        });
        const outDoc = res.document || res.output;
        if (outDoc) {
          updateActiveWorkspaceLocal((ws) => ({ ...ws, documents: [outDoc, ...ws.documents] }));
        }
        toast.success(`عملیات تبدیل «${operation}» انجام شد.`);
        return true;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "عملیات تبدیل سند ناموفق بود.");
        return false;
      } finally {
        setIsTransformingDoc(false);
      }
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal]
  );

  const retryOrCompleteDocument = useCallback(
    (docId: string) => {
      void v2Client
        .reindexDocument(docId)
        .then((res) => {
          updateActiveWorkspaceLocal((ws) => ({
            ...ws,
            documents: ws.documents.map((d) =>
              d.id === docId
                ? res.document
                  ? { ...res.document, status: "ready", progressPercent: 100 }
                  : { ...d, status: "ready", progressPercent: 100 }
                : d
            ),
          }));
          toast.success("سند با موفقیت مجدداً پردازش و آماده شد.");
        })
        .catch((err) => {
          toast.error(err instanceof Error ? err.message : "تلاش مجدد پردازش سند ناموفق بود.");
        });
    },
    [updateActiveWorkspaceLocal]
  );

  const reindexDocumentAction = useCallback(
    async (docId: string) => {
      setReindexingDocId(docId);
      try {
        const res = await v2Client.reindexDocument(docId);
        let jobFailed = false;
        let jobError = "";
        if (res.jobId) {
          await v2Client.streamIngestionJob(res.jobId, (ev) => {
            const rawStatus = String(ev.data.status || "").toLowerCase();
            if (ev.event === "error" || rawStatus === "failed") {
              jobFailed = true;
              jobError = String(ev.data.error || ev.data.detail || "بازنمایه‌سازی سند ناموفق بود.");
            } else if (ev.event === "progress" || ev.event === "stage") {
              const progress = Number(ev.data.progress ?? ev.data.progressPct ?? 50);
              setJobProgressByDocId((prev) => ({
                ...prev,
                [docId]: {
                  stage: String(ev.data.stage || "reindexing"),
                  label: String(ev.data.label || "در حال بازنمایه‌سازی..."),
                  progress: Number.isFinite(progress) ? progress : 50,
                },
              }));
            }
          });
          setJobProgressByDocId((prev) => {
            const copy = { ...prev };
            delete copy[docId];
            return copy;
          });
        }
        if (jobFailed) {
          toast.error(jobError || "بازنمایه‌سازی سند ناموفق بود.");
          return;
        }
        if (res.document) {
          updateActiveWorkspaceLocal((ws) => ({
            ...ws,
            documents: ws.documents.map((d) => (d.id === docId ? res.document! : d)),
          }));
        }
        toast.success("بازنمایه‌سازی سند تکمیل شد.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "بازنمایه‌سازی سند ناموفق بود.");
      } finally {
        setReindexingDocId(null);
      }
    },
    [updateActiveWorkspaceLocal]
  );

  const retryFailedSectionsAction = useCallback(
    async (docId: string) => {
      setReindexingDocId(docId);
      try {
        const res = await v2Client.retryFailedSections(docId);
        if (res.document) {
          updateActiveWorkspaceLocal((ws) => ({
            ...ws,
            documents: ws.documents.map((d) => (d.id === docId ? res.document! : d)),
          }));
        }
        toast.success("بخش‌های ناموفق سند مجدداً استخراج و نمایه شدند.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "تلاش مجدد بخش‌های ناموفق انجام نشد.");
      } finally {
        setReindexingDocId(null);
      }
    },
    [updateActiveWorkspaceLocal]
  );

  return {
    addNote,
    editNote,
    renameDocument,
    moveDocumentToFolder,
    deleteDocument,
    uploadFiles,
    importWebLinkViaApi,
    searchSearxViaApi,
    addFolder,
    updateFolder,
    toggleFolderUploadPolicy,
    deleteFolder,
    runTransform,
    isTransformingDoc,
    retryOrCompleteDocument,
    reindexingDocId,
    reindexDocumentAction,
    retryFailedSectionsAction,
    jobProgressByDocId,
  };
}
