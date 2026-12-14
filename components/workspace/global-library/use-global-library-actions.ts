"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ApiClientError,
  postDirectoryAction,
  postImportWebLink,
  postIngestDocument,
  postReembedWorkspace,
  postUploadBinaryFile,
} from "@/lib/api-client";
import {
  getFolderPath,
  planRelativePathFolders,
  refreshDocumentFolderPaths,
  renameDocumentMetadata,
  validateAndCreateFolder,
  validateAndUpdateFolder,
  type DeleteDirectoryMode,
} from "@/lib/directory-tree";
import {
  purgeGlobalDocumentFromFirestore,
  syncGlobalLibraryToFirestore,
} from "@/lib/firebase/global-library-repository";
import type { VaultEncryptionContext } from "@/lib/firebase/workspace-repository";
import {
  computeSha256Hex,
  evaluateGlobalMutationPolicy,
  evaluateGlobalUploadPolicy,
  findDuplicateBySha256,
  MAX_GLOBAL_FOLDERS,
  resolveEffectiveFolderPolicy,
  sanitizeDirectoryPolicy,
  sanitizeSafeFilename,
} from "@/lib/global-library/policy-engine";
import {
  moveDocumentToGlobalTrash,
  moveFolderToGlobalTrash,
  purgeAllGlobalTrash,
  purgeDocumentFromGlobalTrash,
  restoreDocumentFromGlobalTrash,
  restoreFolderFromGlobalTrash,
} from "@/lib/global-library/trash-manager";
import { getActiveEmbeddingIndex } from "@/lib/persian-rag/index-state";
import {
  chunkPersianDocument,
  PERSIAN_CHUNKING_POLICY_VERSION,
} from "@/lib/persian-rag/structure-chunker";
import { toPersianDigits } from "@/lib/research-engine";
import type {
  DirectoryPolicy,
  DocumentFormat,
  FolderItem,
  GlobalLibraryState,
  PersianRagConfig,
  SourceDocument,
  WorkspaceRecord,
} from "@/lib/types";
import type {
  SecurityAuditEventType,
  SecurityAuditSeverity,
  VaultStatus,
} from "@/lib/vault-crypto/types";

export interface PendingDuplicateUpload {
  file: File;
  targetFolderId: string | null;
  sha256: string;
  matchedDoc: SourceDocument;
  matchedInTrash: boolean;
}

export type DuplicateResolutionChoice = "skip" | "new_version" | "keep_both";

function guessFormat(filename: string): DocumentFormat {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".pdf")) return "pdf";
  if (lower.endsWith(".docx") || lower.endsWith(".doc")) return "docx";
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) return "xlsx";
  if (lower.endsWith(".pptx") || lower.endsWith(".ppt")) return "pptx";
  if (lower.endsWith(".csv")) return "csv";
  if (lower.endsWith(".epub") || lower.endsWith(".mobi")) return "epub";
  if (/\.(png|jpg|jpeg|webp)$/i.test(lower)) return "image";
  if (/\.(mp3|wav|ogg|flac|m4a)$/i.test(lower)) return "audio";
  if (lower.endsWith(".md") || lower.endsWith(".txt")) return "markdown";
  return "note";
}

interface UseGlobalLibraryActionsParams {
  globalLibrary: GlobalLibraryState;
  setGlobalLibrary: React.Dispatch<React.SetStateAction<GlobalLibraryState>>;
  selectedGlobalDocId: string | null;
  setSelectedGlobalDocId: React.Dispatch<React.SetStateAction<string | null>>;
  activeWorkspace: WorkspaceRecord;
  airGapped: boolean;
  ragConfig: PersianRagConfig;
  uid: string | null;
  vaultStatus: VaultStatus;
  getVaultEncryptionContext: () => VaultEncryptionContext | undefined;
  logSecurityEvent: (
    eventType: SecurityAuditEventType,
    severity: SecurityAuditSeverity,
    summary: string
  ) => Promise<void>;
  requestStepUp: (actionLabel: string) => Promise<boolean>;
  rotateGlobalLibraryDek: () => Promise<{ newDekVersion: number } | null>;
}

/** Encapsulates all Global Library directory, file, trash, dedup, and encryption actions. */
export function useGlobalLibraryActions({
  globalLibrary,
  setGlobalLibrary,
  selectedGlobalDocId,
  setSelectedGlobalDocId,
  activeWorkspace,
  airGapped,
  ragConfig,
  uid,
  vaultStatus,
  getVaultEncryptionContext,
  logSecurityEvent,
  requestStepUp,
  rotateGlobalLibraryDek,
}: UseGlobalLibraryActionsParams) {
  const [pendingDuplicateQueue, setPendingDuplicateQueue] = useState<
    PendingDuplicateUpload[]
  >([]);
  const libraryRef = useRef(globalLibrary);
  libraryRef.current = globalLibrary;

  const pendingDuplicateUpload = pendingDuplicateQueue[0] ?? null;

  const commitUploadedGlobalFile = useCallback(
    async (params: {
      file: File;
      targetFolderId: string | null;
      sha256: string;
      foldersSnapshot: FolderItem[];
      titleOverride?: string;
      supersedesDocId?: string;
    }) => {
      const { file, targetFolderId, sha256, foldersSnapshot } = params;
      const safeName = sanitizeSafeFilename(file.name).sanitized;
      const format = guessFormat(safeName);
      const docTitle = (
        params.titleOverride ?? safeName.replace(/\.[^.]+$/, "")
      ).trim() || safeName;
      const folderPath =
        getFolderPath(targetFolderId, foldersSnapshot) || undefined;
      const tempId = `gdoc-up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      const optimisticDoc: SourceDocument = {
        id: tempId,
        title: docTitle,
        format,
        folderId: targetFolderId,
        folderPath,
        origin: "global",
        originLabel: "مخزن سراسری",
        contentSha256: sha256,
        supersedesDocId: params.supersedesDocId,
        status: format === "audio" ? "transcribing" : "indexing",
        sizeBytes: Math.max(1024, file.size),
        updatedAt: "در حال پردازش و رمزنگاری…",
        summary: `در حال استخراج ساختار و نمایه‌سازی در مخزن سراسری (${safeName})…`,
        chunks: [],
      };

      setGlobalLibrary((prev) => ({
        ...prev,
        updatedAt: "هم‌اکنون",
        documents: [optimisticDoc, ...prev.documents],
      }));
      setSelectedGlobalDocId(tempId);

      try {
        const res = await postUploadBinaryFile({
          file,
          folderId: targetFolderId,
          folders: foldersSnapshot,
          ragConfig,
          airGapped,
          isGlobal: true,
          quotaLimitBytes: libraryRef.current.quotaLimitBytes,
          supersedesDocId: params.supersedesDocId,
        });

        const finalDoc: SourceDocument = {
          ...res.document,
          id: res.document.id || tempId,
          title: params.titleOverride ?? res.document.title,
          folderId: targetFolderId,
          folderPath,
          origin: "global",
          originLabel: "مخزن سراسری",
          contentSha256: res.document.contentSha256 ?? sha256,
          supersedesDocId: params.supersedesDocId ?? res.document.supersedesDocId,
        };

        setGlobalLibrary((prev) => ({
          ...prev,
          updatedAt: "هم‌اکنون",
          documents: prev.documents.map((d) => (d.id === tempId ? finalDoc : d)),
        }));
        setSelectedGlobalDocId(finalDoc.id);

        void logSecurityEvent(
          "global_file_uploaded",
          "info",
          `سند «${finalDoc.title}» در ${folderPath ?? "ریشه مخزن سراسری"} بارگذاری شد.`
        );
        toast.success(`سند «${finalDoc.title}» در مخزن سراسری آماده است.`);
      } catch (err) {
        const reason =
          err instanceof ApiClientError
            ? err.message
            : "بارگذاری سند در مخزن سراسری با خطا مواجه شد.";
        setGlobalLibrary((prev) => ({
          ...prev,
          documents: prev.documents.map((d) =>
            d.id === tempId
              ? {
                  ...d,
                  status: "failed",
                  updatedAt: "خطا در پردازش",
                  summary: reason,
                }
              : d
          ),
        }));
        toast.error(reason);
      }
    },
    [airGapped, logSecurityEvent, ragConfig, setGlobalLibrary, setSelectedGlobalDocId]
  );

  // ─── Directory Governance CRUD ──────────────────────────────────────────────

  const addGlobalFolder = useCallback(
    async (input: {
      name: string;
      parentId: string | null;
      description?: string;
      allowUploads?: boolean;
      policy?: Partial<DirectoryPolicy>;
    }): Promise<{ ok: boolean; folder?: FolderItem; error?: string }> => {
      const current = libraryRef.current;
      if (current.folders.length >= MAX_GLOBAL_FOLDERS) {
        const error = `حداکثر تعداد پوشه‌های مخزن سراسری (${toPersianDigits(MAX_GLOBAL_FOLDERS)}) تکمیل شده است.`;
        toast.error(error);
        return { ok: false, error };
      }

      if (input.parentId) {
        const parentCheck = evaluateGlobalMutationPolicy(
          input.parentId,
          current.folders,
          "create_child"
        );
        if (!parentCheck.allowed) {
          toast.error(parentCheck.reason);
          return { ok: false, error: parentCheck.reason };
        }
      }

      const normalizedPolicy = sanitizeDirectoryPolicy({
        ...input.policy,
        allowUploads:
          input.policy?.allowUploads ?? input.allowUploads ?? true,
      });

      const localCheck = validateAndCreateFolder(current.folders, {
        name: input.name,
        parentId: input.parentId,
        description: input.description,
        allowUploads: normalizedPolicy.allowUploads,
        policy: normalizedPolicy,
        maxFolders: MAX_GLOBAL_FOLDERS,
      });
      if (!localCheck.ok) {
        toast.error(localCheck.error ?? "ایجاد پوشه ممکن نیست.");
        return { ok: false, error: localCheck.error };
      }

      let createdFolder = localCheck.data.folder;
      let nextFolders = localCheck.data.folders;
      try {
        const apiRes = await postDirectoryAction({
          action: "create",
          folders: current.folders,
          name: input.name,
          parentId: input.parentId,
          description: input.description,
          allowUploads: normalizedPolicy.allowUploads,
          policy: normalizedPolicy,
          isGlobal: true,
        });
        if (apiRes.folder && apiRes.folders) {
          createdFolder = apiRes.folder;
          nextFolders = apiRes.folders;
        }
      } catch (err) {
        if (err instanceof ApiClientError && err.status >= 400 && err.status < 500) {
          toast.error(err.message);
          return { ok: false, error: err.message };
        }
      }

      setGlobalLibrary((prev) => ({
        ...prev,
        updatedAt: "هم‌اکنون",
        folders: nextFolders,
        documents: refreshDocumentFolderPaths(prev.documents, nextFolders),
      }));

      void logSecurityEvent(
        "global_folder_policy_changed",
        "info",
        `پوشه سراسری «${createdFolder.name}» ایجاد شد.`
      );
      toast.success(`پوشه «${createdFolder.name}» در مخزن سراسری ایجاد شد.`);
      return { ok: true, folder: createdFolder };
    },
    [logSecurityEvent, setGlobalLibrary]
  );

  const updateGlobalFolder = useCallback(
    async (input: {
      folderId: string;
      name?: string;
      parentId?: string | null;
      description?: string;
      allowUploads?: boolean;
      policy?: Partial<DirectoryPolicy>;
    }): Promise<{ ok: boolean; error?: string }> => {
      const current = libraryRef.current;
      const existing = current.folders.find((f) => f.id === input.folderId);
      if (!existing) {
        return { ok: false, error: "پوشه انتخاب‌شده یافت نشد." };
      }

      const prevPolicy = sanitizeDirectoryPolicy(existing.policy, existing.allowUploads);
      const nextPolicy = input.policy
        ? sanitizeDirectoryPolicy(
            {
              ...prevPolicy,
              ...input.policy,
              allowUploads:
                input.policy.allowUploads ?? input.allowUploads ?? prevPolicy.allowUploads,
            },
            input.allowUploads ?? prevPolicy.allowUploads
          )
        : input.allowUploads !== undefined
          ? sanitizeDirectoryPolicy(
              { ...prevPolicy, allowUploads: input.allowUploads },
              input.allowUploads
            )
          : prevPolicy;

      // Require step-up auth when relaxing Read-Only freeze or Legal Hold protection
      const relaxingGuard =
        (prevPolicy.readOnly && !nextPolicy.readOnly) ||
        (prevPolicy.preventDelete && !nextPolicy.preventDelete);

      if (relaxingGuard && (uid || vaultStatus === "unlocked")) {
        const approved = await requestStepUp(
          `تغییر سیاست محافظتی پوشه «${existing.name}»`
        );
        if (!approved) {
          return { ok: false, error: "تأیید هویت مجدد لغو شد." };
        }
      }

      const localCheck = validateAndUpdateFolder(current.folders, {
        folderId: input.folderId,
        name: input.name,
        parentId: input.parentId,
        description: input.description,
        allowUploads: nextPolicy.allowUploads,
        policy: nextPolicy,
      });

      if (!localCheck.ok) {
        toast.error(localCheck.error ?? "به‌روزرسانی پوشه ناموفق بود.");
        return { ok: false, error: localCheck.error };
      }

      let nextFolders = localCheck.data.folders;
      try {
        const apiRes = await postDirectoryAction({
          action: "update",
          folders: current.folders,
          folderId: input.folderId,
          name: input.name,
          parentId: input.parentId,
          description: input.description,
          allowUploads: nextPolicy.allowUploads,
          policy: nextPolicy,
          isGlobal: true,
        });
        if (apiRes.folders) {
          nextFolders = apiRes.folders;
        }
      } catch (err) {
        if (err instanceof ApiClientError && err.status >= 400 && err.status < 500) {
          toast.error(err.message);
          return { ok: false, error: err.message };
        }
      }

      setGlobalLibrary((prev) => ({
        ...prev,
        updatedAt: "هم‌اکنون",
        folders: nextFolders,
        documents: refreshDocumentFolderPaths(prev.documents, nextFolders),
      }));

      void logSecurityEvent(
        "global_folder_policy_changed",
        relaxingGuard ? "warning" : "info",
        `سیاست‌ها و تنظیمات پوشه سراسری «${input.name ?? existing.name}» به‌روزرسانی شد.`
      );
      toast.success("تنظیمات و سیاست‌های پوشه ذخیره شد.");
      return { ok: true };
    },
    [logSecurityEvent, requestStepUp, setGlobalLibrary, uid, vaultStatus]
  );

  const trashGlobalFolder = useCallback(
    (folderId: string, mode: DeleteDirectoryMode = "move_up") => {
      const current = libraryRef.current;
      const folder = current.folders.find((f) => f.id === folderId);
      const trashMode = mode === "cascade" ? "trash_subtree" : "move_up";
      const res = moveFolderToGlobalTrash(current, folderId, trashMode);
      if (!res.ok) {
        toast.error(res.error ?? "انتقال پوشه به سطل بازیافت ممکن نیست.");
        return { ok: false, error: res.error };
      }

      const nextState = res.data.state;
      setGlobalLibrary(nextState);
      if (
        selectedGlobalDocId &&
        !nextState.documents.some((d) => d.id === selectedGlobalDocId)
      ) {
        setSelectedGlobalDocId(nextState.documents[0]?.id ?? null);
      }

      void logSecurityEvent(
        "global_file_trashed",
        "warning",
        `پوشه سراسری «${folder?.name ?? folderId}» به سطل بازیافت منتقل شد.`
      );
      toast.info(
        `پوشه «${folder?.name ?? ""}» به سطل بازیافت منتقل و از دسترسی تمام فضاهای کاری خارج شد.`
      );
      return { ok: true };
    },
    [logSecurityEvent, selectedGlobalDocId, setGlobalLibrary, setSelectedGlobalDocId]
  );

  const restoreGlobalFolder = useCallback(
    (folderId: string) => {
      const current = libraryRef.current;
      const target = current.trashedFolders.find((f) => f.id === folderId);
      const res = restoreFolderFromGlobalTrash(current, folderId);
      if (!res.ok) {
        toast.error(res.error ?? "بازیابی پوشه ناموفق بود.");
        return { ok: false, error: res.error };
      }
      setGlobalLibrary(res.data.state);
      void logSecurityEvent(
        "global_file_restored",
        "info",
        `پوشه سراسری «${target?.name ?? folderId}» از سطل بازیافت بازیابی شد.`
      );
      toast.success(`پوشه «${target?.name ?? ""}» بازیابی شد.`);
      return { ok: true };
    },
    [logSecurityEvent, setGlobalLibrary]
  );

  // ─── Global File Operations ─────────────────────────────────────────────────

  const uploadGlobalFiles = useCallback(
    async (files: FileList | File[], targetFolderId: string | null = null) => {
      const list = Array.from(files);
      if (list.length === 0) return;

      const baseFolderId =
        targetFolderId && targetFolderId !== "__root__" ? targetFolderId : null;
      const current = libraryRef.current;

      // Plan nested folders automatically for OS directory upload
      const relativePaths = list.map(
        (f) =>
          (f as File & { webkitRelativePath?: string }).webkitRelativePath ?? ""
      );
      const hasRelativePaths = relativePaths.some((p) => p.includes("/"));
      let workingFolders = current.folders;
      let folderByIndex = list.map(() => baseFolderId);

      if (hasRelativePaths) {
        if (baseFolderId) {
          const parentCheck = evaluateGlobalMutationPolicy(
            baseFolderId,
            current.folders,
            "create_child"
          );
          if (!parentCheck.allowed) {
            toast.error(parentCheck.reason);
            return;
          }
        }
        const planned = planRelativePathFolders(
          current.folders,
          baseFolderId,
          relativePaths
        );
        if (planned.createdFolders.length > 0) {
          workingFolders = planned.folders.slice(0, MAX_GLOBAL_FOLDERS);
          setGlobalLibrary((prev) => ({
            ...prev,
            updatedAt: "هم‌اکنون",
            folders: workingFolders,
            documents: refreshDocumentFolderPaths(prev.documents, workingFolders),
          }));
          toast.success(
            `${toPersianDigits(planned.createdFolders.length)} زیرپوشه از ساختار سیستم‌عامل ایجاد شد.`
          );
        }
        folderByIndex = relativePaths.map((relPath) => {
          const segments = relPath
            .replace(/\\/g, "/")
            .split("/")
            .map((s) => s.trim())
            .filter(Boolean);
          const dirKey = segments.length > 1 ? segments.slice(0, -1).join("/") : "";
          return planned.pathToFolderId.get(dirKey) ?? baseFolderId;
        });
      }

      let blockedCount = 0;
      let lastBlockedReason = "";
      const newDuplicatePrompts: PendingDuplicateUpload[] = [];

      for (let idx = 0; idx < list.length; idx += 1) {
        const file = list[idx];
        const destFolderId = folderByIndex[idx] ?? baseFolderId;
        const safeName = sanitizeSafeFilename(file.name).sanitized;
        const format = guessFormat(safeName);

        const policyCheck = evaluateGlobalUploadPolicy({
          folderId: destFolderId,
          folders: workingFolders,
          existingDocuments: libraryRef.current.documents,
          trashedDocuments: libraryRef.current.trashedDocuments,
          fileName: safeName,
          format,
          sizeBytes: Math.max(1024, file.size),
          quotaLimitBytes: libraryRef.current.quotaLimitBytes,
        });

        if (!policyCheck.allowed) {
          blockedCount += 1;
          lastBlockedReason =
            policyCheck.reason ?? "سیاست پوشه مقصد اجازه بارگذاری نداد.";
          continue;
        }

        const arrayBuf = await file.arrayBuffer();
        const sha256 = await computeSha256Hex(new Uint8Array(arrayBuf));
        const dup = findDuplicateBySha256(
          sha256,
          libraryRef.current.documents,
          libraryRef.current.trashedDocuments
        );

        if (dup.matched && dup.document) {
          newDuplicatePrompts.push({
            file,
            targetFolderId: destFolderId,
            sha256,
            matchedDoc: dup.document,
            matchedInTrash: dup.location === "trash",
          });
          continue;
        }

        await commitUploadedGlobalFile({
          file,
          targetFolderId: destFolderId,
          sha256,
          foldersSnapshot: workingFolders,
        });
      }

      if (newDuplicatePrompts.length > 0) {
        setPendingDuplicateQueue((prev) => [...prev, ...newDuplicatePrompts]);
      }

      if (blockedCount > 0) {
        toast.error(
          blockedCount === 1
            ? lastBlockedReason
            : `${toPersianDigits(blockedCount)} فایل به دلیل قوانین امنیتی پوشه رد شد (${lastBlockedReason})`
        );
      }
    },
    [commitUploadedGlobalFile, setGlobalLibrary]
  );

  const resolvePendingDuplicateUpload = useCallback(
    async (choice: DuplicateResolutionChoice) => {
      const currentItem = pendingDuplicateQueue[0];
      if (!currentItem) return;
      setPendingDuplicateQueue((prev) => prev.slice(1));

      if (choice === "skip") {
        toast.info(`بارگذاری فایل تکراری «${currentItem.file.name}» صرف‌نظر شد.`);
        return;
      }

      const baseTitle = sanitizeSafeFilename(
        currentItem.file.name
      ).sanitized.replace(/\.[^.]+$/, "");
      await commitUploadedGlobalFile({
        file: currentItem.file,
        targetFolderId: currentItem.targetFolderId,
        sha256: currentItem.sha256,
        foldersSnapshot: libraryRef.current.folders,
        titleOverride:
          choice === "keep_both" ? `${baseTitle} (نسخه کپی)` : `${baseTitle} (نسخه جدید)`,
        supersedesDocId:
          choice === "new_version" ? currentItem.matchedDoc.id : undefined,
      });
    },
    [commitUploadedGlobalFile, pendingDuplicateQueue]
  );

  const cancelPendingDuplicateUpload = useCallback(() => {
    setPendingDuplicateQueue((prev) => prev.slice(1));
  }, []);

  const addGlobalNote = useCallback(
    async (
      title: string,
      content: string,
      folderId: string | null
    ): Promise<{ ok: boolean; error?: string }> => {
      const targetFolderId =
        folderId && folderId !== "__root__" ? folderId : null;
      const current = libraryRef.current;
      const sizeBytes = new Blob([content]).size;
      const safeVirtualNoteName = `${title.trim().replace(/[\\/]+/g, "-").replace(/\.\.+/g, ".") || "note"}.md`;
      const policyCheck = evaluateGlobalUploadPolicy({
        folderId: targetFolderId,
        folders: current.folders,
        existingDocuments: current.documents,
        trashedDocuments: current.trashedDocuments,
        fileName: safeVirtualNoteName,
        format: "note",
        sizeBytes,
        quotaLimitBytes: current.quotaLimitBytes,
      });

      if (!policyCheck.allowed) {
        toast.error(policyCheck.reason);
        return { ok: false, error: policyCheck.reason };
      }

      const sha256 = await computeSha256Hex(content);
      const folderPath =
        getFolderPath(targetFolderId, current.folders) || undefined;
      const docId = `gdoc-note-${Date.now()}`;
      const structuredChunks = chunkPersianDocument(content, {
        documentId: docId,
        documentTitle: title,
      });

      const newDoc: SourceDocument = {
        id: docId,
        title: title.trim(),
        format: "note",
        folderId: targetFolderId,
        folderPath,
        origin: "global",
        originLabel: "مخزن سراسری",
        contentSha256: sha256,
        status: "ready",
        sizeBytes: Math.max(512, sizeBytes),
        updatedAt: "هم‌اکنون",
        summary: content.slice(0, 160),
        parseStrategy: "text_layer",
        chunkingPolicyVersion: PERSIAN_CHUNKING_POLICY_VERSION,
        chunks:
          structuredChunks.length > 0
            ? structuredChunks
            : [
                {
                  id: `gch-note-${Date.now()}`,
                  position: 0,
                  section: "متن کامل یادداشت سراسری",
                  pageLabel: "مخزن سراسری",
                  text: content,
                },
              ],
      };

      setGlobalLibrary((prev) => ({
        ...prev,
        updatedAt: "هم‌اکنون",
        documents: [newDoc, ...prev.documents],
      }));
      setSelectedGlobalDocId(docId);

      void postIngestDocument({
        title: title.trim(),
        format: "note",
        rawText: content,
        folderId: targetFolderId,
        folders: current.folders,
        ragConfig,
        airGapped,
        isGlobal: true,
      })
        .then((res) => {
          setGlobalLibrary((prev) => ({
            ...prev,
            documents: prev.documents.map((d) =>
              d.id === docId
                ? {
                    ...res.document,
                    id: docId,
                    folderId: targetFolderId,
                    folderPath,
                    origin: "global",
                    originLabel: "مخزن سراسری",
                    contentSha256: res.document.contentSha256 ?? sha256,
                  }
                : d
            ),
          }));
        })
        .catch(() => {
          // Local structure-aware chunks already persisted
        });

      void logSecurityEvent(
        "global_file_uploaded",
        "info",
        `یادداشت سراسری «${title.trim()}» ثبت شد.`
      );
      toast.success(`یادداشت «${title.trim()}» در مخزن سراسری ذخیره شد.`);
      return { ok: true };
    },
    [airGapped, logSecurityEvent, ragConfig, setGlobalLibrary, setSelectedGlobalDocId]
  );

  const importGlobalWebLink = useCallback(
    async (
      url: string,
      title: string | undefined,
      folderId: string | null
    ): Promise<{ ok: boolean; error?: string }> => {
      const targetFolderId =
        folderId && folderId !== "__root__" ? folderId : null;
      const current = libraryRef.current;
      const safeVirtualWebName =
        title && title.trim()
          ? title.trim().replace(/[\\/]+/g, "-").replace(/\.\.+/g, ".")
          : "web-source.html";
      const policyCheck = evaluateGlobalUploadPolicy({
        folderId: targetFolderId,
        folders: current.folders,
        existingDocuments: current.documents,
        trashedDocuments: current.trashedDocuments,
        fileName: safeVirtualWebName,
        format: "web",
        sizeBytes: 24_000,
        quotaLimitBytes: current.quotaLimitBytes,
      });

      if (!policyCheck.allowed) {
        toast.error(policyCheck.reason);
        return { ok: false, error: policyCheck.reason };
      }

      try {
        const res = await postImportWebLink({
          url,
          title,
          folderId: targetFolderId,
          folders: current.folders,
          airGapped,
        });
        const folderPath =
          getFolderPath(targetFolderId, current.folders) || undefined;
        const docId = `gdoc-web-${Date.now()}`;
        const rawBody = `${res.title}\nنشانی منبع: ${res.url}\n\n${res.summary}`;
        const sha256 = await computeSha256Hex(rawBody);
        const structuredChunks = chunkPersianDocument(rawBody, {
          documentId: docId,
          documentTitle: res.title,
        });
        const globalDoc: SourceDocument = {
          id: docId,
          title: res.title,
          format: "web",
          folderId: targetFolderId,
          folderPath,
          origin: "global",
          originLabel: "مخزن سراسری",
          contentSha256: sha256,
          status: "ready",
          sizeBytes: Math.max(4096, new Blob([rawBody]).size),
          updatedAt: "هم‌اکنون",
          summary: res.summary,
          sourceUrl: res.url,
          parseStrategy: "text_layer",
          chunkingPolicyVersion: PERSIAN_CHUNKING_POLICY_VERSION,
          chunks:
            structuredChunks.length > 0
              ? structuredChunks
              : [
                  {
                    id: `gch-web-${Date.now()}`,
                    position: 0,
                    section: res.isYouTube ? "خلاصه ویدیو" : "متن استخراج‌شده وب",
                    pageLabel: "منبع وب سراسری",
                    text: rawBody,
                  },
                ],
        };
        setGlobalLibrary((prev) => ({
          ...prev,
          updatedAt: "هم‌اکنون",
          documents: [globalDoc, ...prev.documents],
        }));
        setSelectedGlobalDocId(globalDoc.id);

        // Background contextual enrichment + active-index embedding for Global Library web imports
        void postIngestDocument({
          title: res.title,
          format: "web",
          rawText: rawBody,
          folderId: targetFolderId,
          folders: current.folders,
          ragConfig,
          airGapped,
          isGlobal: true,
        })
          .then((ingestRes) => {
            setGlobalLibrary((prev) => ({
              ...prev,
              documents: prev.documents.map((d) =>
                d.id === docId
                  ? {
                      ...ingestRes.document,
                      id: docId,
                      origin: "global",
                      originLabel: "مخزن سراسری",
                      sourceUrl: res.url,
                      contentSha256: sha256,
                      folderId: d.folderId,
                      folderPath: d.folderPath,
                    }
                  : d
              ),
            }));
          })
          .catch(() => {
            // Structured local chunks remain ready immediately
          });

        void logSecurityEvent(
          "global_file_uploaded",
          "info",
          `صفحه وب «${globalDoc.title}» در مخزن سراسری وارد شد.`
        );
        toast.success(`لینک «${globalDoc.title}» به مخزن سراسری اضافه شد.`);
        return { ok: true };
      } catch (err) {
        const reason =
          err instanceof ApiClientError
            ? err.message
            : "وارد کردن لینک وب در مخزن سراسری ناموفق بود.";
        toast.error(reason);
        return { ok: false, error: reason };
      }
    },
    [
      airGapped,
      logSecurityEvent,
      ragConfig,
      setGlobalLibrary,
      setSelectedGlobalDocId,
    ]
  );

  const renameGlobalDocument = useCallback(
    (docId: string, newTitle: string): { ok: boolean; error?: string } => {
      const cleaned = newTitle.trim();
      if (!cleaned) return { ok: false, error: "عنوان نمی‌تواند خالی باشد." };
      const current = libraryRef.current;
      const target = current.documents.find((d) => d.id === docId);
      if (!target) return { ok: false, error: "سند یافت نشد." };

      const mutationCheck = evaluateGlobalMutationPolicy(
        target.folderId ?? null,
        current.folders,
        "edit"
      );
      if (!mutationCheck.allowed) {
        toast.error(mutationCheck.reason);
        return { ok: false, error: mutationCheck.reason };
      }

      setGlobalLibrary((prev) => ({
        ...prev,
        updatedAt: "هم‌اکنون",
        documents: prev.documents.map((d) =>
          d.id === docId ? renameDocumentMetadata(d, cleaned) : d
        ),
      }));
      toast.success("نام سند سراسری به‌روزرسانی شد.");
      return { ok: true };
    },
    [setGlobalLibrary]
  );

  const moveGlobalDocument = useCallback(
    (
      docId: string,
      targetFolderId: string | null
    ): { ok: boolean; error?: string } => {
      const destId =
        targetFolderId && targetFolderId !== "__root__" ? targetFolderId : null;
      const current = libraryRef.current;
      const target = current.documents.find((d) => d.id === docId);
      if (!target) return { ok: false, error: "سند یافت نشد." };
      if ((target.folderId ?? null) === destId) return { ok: true };

      // Check source folder is not read-only
      const sourceCheck = evaluateGlobalMutationPolicy(
        target.folderId ?? null,
        current.folders,
        "edit"
      );
      if (!sourceCheck.allowed) {
        toast.error(sourceCheck.reason);
        return { ok: false, error: sourceCheck.reason };
      }

      // Check destination folder allows this format/size/count (excluding moving doc itself)
      const destCheck = evaluateGlobalUploadPolicy({
        folderId: destId,
        folders: current.folders,
        existingDocuments: current.documents.filter((d) => d.id !== docId),
        trashedDocuments: current.trashedDocuments,
        fileName: target.title,
        format: target.format,
        sizeBytes: target.sizeBytes,
        quotaLimitBytes: current.quotaLimitBytes,
      });
      if (!destCheck.allowed) {
        toast.error(destCheck.reason);
        return { ok: false, error: destCheck.reason };
      }

      const nextPath = getFolderPath(destId, current.folders) || undefined;
      setGlobalLibrary((prev) => ({
        ...prev,
        updatedAt: "هم‌اکنون",
        documents: refreshDocumentFolderPaths(
          prev.documents.map((d) =>
            d.id === docId
              ? { ...d, folderId: destId, updatedAt: "هم‌اکنون" }
              : d
          ),
          prev.folders
        ),
      }));
      toast.success(
        `سند «${target.title}» به «${nextPath ?? "ریشه مخزن سراسری"}» منتقل شد.`
      );
      return { ok: true };
    },
    [setGlobalLibrary]
  );

  const bulkMoveGlobalDocuments = useCallback(
    (docIds: string[], targetFolderId: string | null) => {
      let moved = 0;
      let failed = 0;
      for (const id of docIds) {
        const res = moveGlobalDocument(id, targetFolderId);
        if (res.ok) moved += 1;
        else failed += 1;
      }
      if (moved > 0 && failed === 0) {
        toast.success(`${toPersianDigits(moved)} سند با موفقیت منتقل شد.`);
      }
      return { moved, failed };
    },
    [moveGlobalDocument]
  );

  const toggleGlobalDocumentLegalHold = useCallback(
    async (docId: string): Promise<boolean> => {
      const current = libraryRef.current;
      const target = current.documents.find((d) => d.id === docId);
      if (!target) return false;

      const nextHold = !target.preventDelete;
      if (!nextHold && (uid || vaultStatus === "unlocked")) {
        const approved = await requestStepUp(
          `لغو محافظت نگهداری قانونی (Legal Hold) برای سند «${target.title}»`
        );
        if (!approved) return false;
      }

      setGlobalLibrary((prev) => ({
        ...prev,
        updatedAt: "هم‌اکنون",
        documents: prev.documents.map((d) =>
          d.id === docId ? { ...d, preventDelete: nextHold } : d
        ),
      }));

      void logSecurityEvent(
        "global_folder_policy_changed",
        nextHold ? "info" : "warning",
        nextHold
          ? `محافظت حذف‌ناپذیر (Legal Hold) برای سند سراسری «${target.title}» فعال شد.`
          : `محافظت حذف‌ناپذیر (Legal Hold) برای سند سراسری «${target.title}» غیرفعال شد.`
      );
      toast.success(
        nextHold
          ? `محافظت نگهداری قانونی (Legal Hold) برای «${target.title}» فعال شد.`
          : `محافظت نگهداری قانونی برای «${target.title}» برداشته شد.`
      );
      return true;
    },
    [logSecurityEvent, requestStepUp, setGlobalLibrary, uid, vaultStatus]
  );

  const trashGlobalDocument = useCallback(
    (docId: string): { ok: boolean; error?: string } => {
      const current = libraryRef.current;
      const target = current.documents.find((d) => d.id === docId);
      const res = moveDocumentToGlobalTrash(current, docId);
      if (!res.ok) {
        toast.error(res.error ?? "انتقال سند به سطل بازیافت ممکن نیست.");
        return { ok: false, error: res.error };
      }

      const nextState = res.data.state;
      setGlobalLibrary(nextState);
      if (selectedGlobalDocId === docId) {
        setSelectedGlobalDocId(nextState.documents[0]?.id ?? null);
      }

      void logSecurityEvent(
        "global_file_trashed",
        "warning",
        `سند سراسری «${target?.title ?? docId}» به سطل بازیافت منتقل شد.`
      );
      toast.info(
        `سند «${target?.title ?? ""}» به سطل بازیافت منتقل و فوراً از دسترسی تمام چت‌ها خارج شد.`
      );
      return { ok: true };
    },
    [logSecurityEvent, selectedGlobalDocId, setGlobalLibrary, setSelectedGlobalDocId]
  );

  const bulkTrashGlobalDocuments = useCallback(
    (docIds: string[]) => {
      let trashed = 0;
      let blocked = 0;
      let state = libraryRef.current;
      for (const id of docIds) {
        const res = moveDocumentToGlobalTrash(state, id);
        if (res.ok) {
          state = res.data.state;
          trashed += 1;
        } else {
          blocked += 1;
        }
      }
      if (trashed > 0) {
        setGlobalLibrary(state);
        if (
          selectedGlobalDocId &&
          !state.documents.some((d) => d.id === selectedGlobalDocId)
        ) {
          setSelectedGlobalDocId(state.documents[0]?.id ?? null);
        }
        void logSecurityEvent(
          "global_file_trashed",
          "warning",
          `${toPersianDigits(trashed)} سند سراسری به‌صورت گروهی به سطل بازیافت منتقل شد.`
        );
        toast.info(
          `${toPersianDigits(trashed)} سند به سطل بازیافت منتقل شد${
            blocked > 0 ? ` (${toPersianDigits(blocked)} سند محافظت‌شده رد شد)` : "."
          }`
        );
      } else if (blocked > 0) {
        toast.error("اسناد انتخاب‌شده دارای محافظت حذف (Legal Hold یا فقط‌خواندنی) هستند.");
      }
      return { trashed, blocked };
    },
    [logSecurityEvent, selectedGlobalDocId, setGlobalLibrary, setSelectedGlobalDocId]
  );

  const restoreGlobalDocument = useCallback(
    (docId: string) => {
      const current = libraryRef.current;
      const target = current.trashedDocuments.find((d) => d.id === docId);
      const res = restoreDocumentFromGlobalTrash(current, docId);
      if (!res.ok) {
        toast.error(res.error ?? "بازیابی سند ناموفق بود.");
        return { ok: false, error: res.error };
      }
      setGlobalLibrary(res.data.state);
      setSelectedGlobalDocId(docId);
      void logSecurityEvent(
        "global_file_restored",
        "info",
        `سند سراسری «${target?.title ?? docId}» از سطل بازیافت بازیابی شد.`
      );
      toast.success(`سند «${target?.title ?? ""}» به مخزن سراسری بازگردانده شد.`);
      return { ok: true };
    },
    [logSecurityEvent, setGlobalLibrary, setSelectedGlobalDocId]
  );

  const purgeGlobalDocument = useCallback(
    async (docId: string): Promise<boolean> => {
      const current = libraryRef.current;
      const target = current.trashedDocuments.find((d) => d.id === docId);
      if (!target) return false;

      if (uid || vaultStatus === "unlocked") {
        const approved = await requestStepUp(
          `حذف دائمی و برگشت‌ناپذیر سند سراسری «${target.title}»`
        );
        if (!approved) return false;
      }

      const res = purgeDocumentFromGlobalTrash(current, docId);
      if (!res.ok) {
        toast.error(res.error ?? "حذف دائمی ممکن نیست.");
        return false;
      }

      setGlobalLibrary(res.data.state);
      if (uid) {
        void purgeGlobalDocumentFromFirestore(docId).catch(() => {
          // Structured error logged in repository
        });
      }
      void logSecurityEvent(
        "global_file_purged",
        "critical",
        `سند سراسری «${target.title}» برای همیشه از سطل بازیافت و پایگاه داده پاک‌سازی شد.`
      );
      toast.info(`سند «${target.title}» برای همیشه پاک‌سازی شد.`);
      return true;
    },
    [logSecurityEvent, requestStepUp, setGlobalLibrary, uid, vaultStatus]
  );

  const emptyGlobalTrash = useCallback(async (): Promise<boolean> => {
    const current = libraryRef.current;
    if (
      current.trashedDocuments.length === 0 &&
      current.trashedFolders.length === 0
    ) {
      return false;
    }

    if (uid || vaultStatus === "unlocked") {
      const approved = await requestStepUp(
        `تخلیه کامل سطل بازیافت مخزن سراسری (${toPersianDigits(current.trashedDocuments.length)} سند)`
      );
      if (!approved) return false;
    }

    const { state: nextState, purgedDocIds } = purgeAllGlobalTrash(current);
    setGlobalLibrary(nextState);

    if (uid) {
      for (const id of purgedDocIds) {
        void purgeGlobalDocumentFromFirestore(id).catch(() => {
          // Logged in repository
        });
      }
    }

    void logSecurityEvent(
      "global_file_purged",
      "critical",
      `سطل بازیافت مخزن سراسری با ${toPersianDigits(purgedDocIds.length)} سند به‌صورت کامل تخلیه شد.`
    );
    toast.info("سطل بازیافت مخزن سراسری به‌طور کامل تخلیه شد.");
    return true;
  }, [logSecurityEvent, requestStepUp, setGlobalLibrary, uid, vaultStatus]);

  const promoteWorkspaceDocToGlobal = useCallback(
    async (
      workspaceDocId: string,
      targetGlobalFolderId: string | null
    ): Promise<{ ok: boolean; error?: string }> => {
      const sourceDoc = activeWorkspace.documents.find(
        (d) => d.id === workspaceDocId
      );
      if (!sourceDoc) {
        return { ok: false, error: "سند مبدأ در فضای کاری یافت نشد." };
      }

      const destId =
        targetGlobalFolderId && targetGlobalFolderId !== "__root__"
          ? targetGlobalFolderId
          : null;
      const current = libraryRef.current;

      const policyCheck = evaluateGlobalUploadPolicy({
        folderId: destId,
        folders: current.folders,
        existingDocuments: current.documents,
        trashedDocuments: current.trashedDocuments,
        fileName: sourceDoc.title,
        format: sourceDoc.format,
        sizeBytes: sourceDoc.sizeBytes,
        quotaLimitBytes: current.quotaLimitBytes,
      });

      if (!policyCheck.allowed) {
        toast.error(policyCheck.reason);
        return { ok: false, error: policyCheck.reason };
      }

      const contentForHash =
        sourceDoc.chunks.map((c) => c.text).join("\n") || sourceDoc.summary || sourceDoc.title;
      const sha256 = sourceDoc.contentSha256 ?? (await computeSha256Hex(contentForHash));
      const dup = findDuplicateBySha256(
        sha256,
        current.documents,
        current.trashedDocuments
      );
      if (dup.matched && dup.document) {
        const msg = `این سند پیش‌تر با عنوان «${dup.document.title}» در مخزن سراسری وجود دارد.`;
        toast.info(msg);
        return { ok: false, error: msg };
      }

      const folderPath = getFolderPath(destId, current.folders) || undefined;
      const promotedId = `gdoc-prom-${Date.now()}`;
      const promotedDraft: SourceDocument = {
        ...sourceDoc,
        id: promotedId,
        folderId: destId,
        // Retain old folderPath briefly so refreshDocumentFolderPaths rewrites chunk.headingPath cleanly
        folderPath: sourceDoc.folderPath,
        origin: "global",
        originLabel: "مخزن سراسری",
        contentSha256: sha256,
        updatedAt: "هم‌اکنون",
        chunks: sourceDoc.chunks.map((ch, idx) => ({
          ...ch,
          id: `${promotedId}-ch-${idx}`,
        })),
        extractedTables: sourceDoc.extractedTables?.map((t, idx) => ({
          ...t,
          id: `${promotedId}-tbl-${idx}`,
          documentId: promotedId,
        })),
        extractedFacts: sourceDoc.extractedFacts?.map((f, idx) => ({
          ...f,
          id: `${promotedId}-fact-${idx}`,
          documentId: promotedId,
        })),
      };
      const [promoted] = refreshDocumentFolderPaths([promotedDraft], current.folders);
      promoted.folderPath = folderPath;

      setGlobalLibrary((prev) => ({
        ...prev,
        updatedAt: "هم‌اکنون",
        documents: [promoted, ...prev.documents],
      }));
      setSelectedGlobalDocId(promotedId);

      // Re-embed the promoted document under its new Global Library folderPath if an embedding index is active
      const activeIndex = getActiveEmbeddingIndex(ragConfig);
      const needsReembed =
        Boolean(activeIndex) &&
        activeIndex.runnerKind !== "local_lexical_fallback" &&
        promoted.chunks.length > 0 &&
        (promoted.folderPath !== sourceDoc.folderPath ||
          promoted.chunks.some(
            (c) =>
              !Array.isArray(c.embedding) ||
              c.embedding.length === 0 ||
              c.embeddingIndexId !== activeIndex.id
          ));

      if (needsReembed && activeIndex) {
        void postReembedWorkspace({
          documents: [promoted],
          targetIndex: activeIndex,
          airGapped,
        })
          .then((reembedRes) => {
            const updatedDoc = reembedRes.ok ? reembedRes.documents[0] : undefined;
            if (!updatedDoc) return;
            setGlobalLibrary((prev) => ({
              ...prev,
              documents: prev.documents.map((d) =>
                d.id === promotedId
                  ? {
                      ...d,
                      embeddingIndexId: updatedDoc.embeddingIndexId,
                      chunks: updatedDoc.chunks,
                    }
                  : d
              ),
            }));
          })
          .catch(() => {
            // Promoted chunks remain searchable lexically and via on-demand embedding
          });
      }

      void logSecurityEvent(
        "global_file_uploaded",
        "info",
        `سند «${promoted.title}» از فضای کاری «${activeWorkspace.name}» به مخزن سراسری ارتقا یافت.`
      );
      toast.success(
        `سند «${promoted.title}» به «${folderPath ?? "ریشه مخزن سراسری"}» کپی شد و در تمام فضاهای کاری در دسترس است.`
      );
      return { ok: true };
    },
    [
      activeWorkspace.documents,
      activeWorkspace.name,
      airGapped,
      logSecurityEvent,
      ragConfig,
      setGlobalLibrary,
      setSelectedGlobalDocId,
    ]
  );

  const rotateGlobalLibraryEncryptionKey = useCallback(async () => {
    if (vaultStatus !== "unlocked") {
      toast.error("برای چرخش کلید مخزن سراسری، ابتدا گاوصندوق را فعال و باز کنید.");
      return false;
    }
    try {
      const rotated = await rotateGlobalLibraryDek();
      if (!rotated) return false;
      if (uid) {
        await syncGlobalLibraryToFirestore(
          libraryRef.current,
          getVaultEncryptionContext()
        );
      }
      toast.success(
        `کلید اختصاصی مخزن سراسری (Global DEK) به نسخه ${toPersianDigits(rotated.newDekVersion)} چرخش یافت و تمام اسناد سراسری بازرمزنگاری شدند.`
      );
      return true;
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "چرخش کلید مخزن سراسری تکمیل نشد."
      );
      return false;
    }
  }, [getVaultEncryptionContext, rotateGlobalLibraryDek, uid, vaultStatus]);

  const getEffectivePolicyForFolder = useCallback(
    (folderId: string | null) =>
      resolveEffectiveFolderPolicy(folderId, globalLibrary.folders),
    [globalLibrary.folders]
  );

  return {
    pendingDuplicateUpload,
    resolvePendingDuplicateUpload,
    cancelPendingDuplicateUpload,
    addGlobalFolder,
    updateGlobalFolder,
    trashGlobalFolder,
    restoreGlobalFolder,
    uploadGlobalFiles,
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
    getEffectivePolicyForFolder,
  };
}
