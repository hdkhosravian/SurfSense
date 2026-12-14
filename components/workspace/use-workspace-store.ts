"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useFirebaseAuth } from "@/components/providers/firebase-provider";
import { useVault } from "@/components/providers/vault-provider";
import {
  ApiClientError,
  type EmbedProbeApiResponse,
  fetchSystemStatus,
  postDirectoryAction,
  postGenerateArtifact,
  postImportWebLink,
  postIngestDocument,
  postProbeEmbedding,
  postReembedWorkspace,
  postResearchQuery,
  postRunPersianEval,
  postRunQuestionnaire,
  postSearchSearx,
  postTestConnection,
  postTransformDocuments,
  postUploadBinaryFile,
  type SystemStatusResponse,
} from "@/lib/api-client";
import {
  canUploadToFolder,
  deleteFolderWithMode,
  getFolderPath,
  planRelativePathFolders,
  refreshDocumentFolderPaths,
  renameDocumentMetadata,
  sanitizeFoldersInput,
  validateAndCreateFolder,
  validateAndUpdateFolder,
  type DeleteDirectoryMode,
} from "@/lib/directory-tree";
import {
  clearKnownFirestoreDocPaths,
  deleteDocumentFromFirestore,
  deleteWorkspaceFromFirestore,
  loadUserWorkspacesFromFirestore,
  syncWorkspaceToFirestore,
} from "@/lib/firebase/workspace-repository";
import {
  clearKnownGlobalDocPaths,
  loadGlobalLibraryFromFirestore,
  syncGlobalLibraryToFirestore,
} from "@/lib/firebase/global-library-repository";
import {
  createDefaultWorkspaceGlobalPolicy,
  resolveEffectiveKnowledgeCorpus,
} from "@/lib/global-library/corpus-resolver";
import {
  DEFAULT_GLOBAL_QUOTA_BYTES,
  GLOBAL_LIBRARY_DOC_ID,
  MAX_GLOBAL_FOLDERS,
} from "@/lib/global-library/policy-engine";
import { INITIAL_GLOBAL_LIBRARY } from "@/lib/global-library/seed";
import { useGlobalLibraryActions } from "@/components/workspace/global-library/use-global-library-actions";
import {
  decryptLocalCachePayload,
  encryptLocalCachePayload,
  isEncryptedLocalCacheString,
} from "@/lib/vault-crypto/encrypted-local-cache";
import {
  createBuildingIndex,
  promoteIndexAtomically,
} from "@/lib/persian-rag/index-state";
import {
  chunkPersianDocument,
  PERSIAN_CHUNKING_POLICY_VERSION,
} from "@/lib/persian-rag/structure-chunker";
import {
  applyRedlineDecision,
  confirmAllQuestionnaireSuggestions,
  createTransformedDocument,
  runSecurityQuestionnaire,
  synthesizeArtifactFromDocs,
  toggleDocumentInScope,
  toggleFolderInScope,
  toPersianDigits,
} from "@/lib/research-engine";
import {
  INITIAL_CONNECTIONS,
  INITIAL_EGRESS_HOSTS,
  INITIAL_JOB_PACKS,
  INITIAL_PERSIAN_RAG_CONFIG,
  INITIAL_PLUGINS,
  INITIAL_REDLINE_CLAUSES,
  INITIAL_WORKSPACES,
} from "@/lib/seed-data";
import type {
  AgentStepStatus,
  ApiConnection,
  ArtifactKind,
  DocumentFormat,
  EgressHost,
  EmbeddingRunnerKind,
  FolderItem,
  GlobalLibraryState,
  JobPack,
  ModelSlot,
  PersianEvalReport,
  PersianRagConfig,
  PluginServer,
  RagProfile,
  RedlineDecision,
  ReduceMotionMode,
  ResearchMode,
  ResearchThread,
  SourceDocument,
  StudioArtifact,
  TransformOperation,
  WorkspaceRecord,
} from "@/lib/types";

const STORAGE_KEY = "lenz-research-state-v1";

const LOCKED_PLACEHOLDER_WORKSPACE: WorkspaceRecord = {
  id: "ws-locked-placeholder",
  name: "گاوصندوق قفل است",
  description: "برای دسترسی به اسناد رمزنگاری‌شده، گاوصندوق را باز کنید.",
  updatedAt: "قفل‌شده",
  folders: [],
  documents: [],
  scope: {
    all: true,
    folderIds: [],
    excludedFolderIds: [],
    documentIds: [],
    excludedDocumentIds: [],
  },
  threads: [
    {
      id: "thread-locked-placeholder",
      title: "گاوصندوق قفل است",
      updatedAt: "قفل‌شده",
      mode: "grounded",
      messages: [],
    },
  ],
  artifacts: [],
  redlines: [],
  questionnaireRows: [],
};

const LOCKED_PLACEHOLDER_GLOBAL_LIBRARY: GlobalLibraryState = {
  id: GLOBAL_LIBRARY_DOC_ID,
  name: "مخزن سراسری (قفل‌شده)",
  description: "برای دسترسی به اسناد رمزنگاری‌شده مخزن سراسری، گاوصندوق را باز کنید.",
  updatedAt: "قفل‌شده",
  quotaLimitBytes: DEFAULT_GLOBAL_QUOTA_BYTES,
  folders: [],
  documents: [],
  trashedFolders: [],
  trashedDocuments: [],
};

interface PersistedWorkspaceSnapshot {
  workspaces: WorkspaceRecord[];
  activeWorkspaceId: string;
  globalLibrary?: GlobalLibraryState;
  airGapped: boolean;
  reduceMotion: ReduceMotionMode;
  searxUrl: string;
  ragConfig: Partial<PersianRagConfig>;
}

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

function isValidWorkspaceRecord(item: unknown): item is WorkspaceRecord {
  if (typeof item !== "object" || item === null) return false;
  const w = item as WorkspaceRecord;
  return (
    typeof w.id === "string" &&
    typeof w.name === "string" &&
    Array.isArray(w.documents) &&
    Array.isArray(w.folders) &&
    Array.isArray(w.threads) &&
    Array.isArray(w.artifacts) &&
    typeof w.scope === "object" &&
    w.scope !== null
  );
}

export function useWorkspaceStore() {
  const { user, authReady } = useFirebaseAuth();
  const {
    status: vaultStatus,
    ownerId: vaultOwnerId,
    keyVersion: vaultKeyVersion,
    isLoadingKeyring: vaultIsLoadingKeyring,
    getLocalCacheDek,
    getVaultEncryptionContext,
    ensureWorkspaceDek,
    ensureGlobalLibraryDek,
    logSecurityEvent,
    requestStepUp,
    rotateActiveWorkspaceDek,
    rotateGlobalLibraryDek,
  } = useVault();
  const [darkMode, setDarkMode] = useState(false);
  const [cloudSyncedKey, setCloudSyncedKey] = useState<string | null>(null);
  const [workspaces, setWorkspaces] =
    useState<WorkspaceRecord[]>(INITIAL_WORKSPACES);
  const [globalLibrary, setGlobalLibrary] = useState<GlobalLibraryState>(
    INITIAL_GLOBAL_LIBRARY
  );
  const [selectedGlobalDocId, setSelectedGlobalDocId] = useState<string | null>(
    INITIAL_GLOBAL_LIBRARY.documents[0]?.id ?? null
  );
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(
    INITIAL_WORKSPACES[0].id
  );
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_WORKSPACES[0].threads[0].id
  );
  const [selectedVaultDocId, setSelectedVaultDocId] = useState<string | null>(
    INITIAL_WORKSPACES[0].documents[0]?.id ?? null
  );

  // Async API pending flags
  const [isSending, setIsSending] = useState(false);
  const [isGeneratingArtifact, setIsGeneratingArtifact] = useState(false);
  const [isTransformingDoc, setIsTransformingDoc] = useState(false);
  const [isRunningQuestionnaire, setIsRunningQuestionnaire] = useState(false);
  const [testingConnectionId, setTestingConnectionId] = useState<string | null>(
    null
  );
  const [systemStatus, setSystemStatus] = useState<SystemStatusResponse | null>(
    null
  );

  const researchAbortRef = useRef<AbortController | null>(null);

  // Global App Settings (across workspaces)
  const [airGapped, setAirGapped] = useState(true);
  const [selectedModelsBySlot, setSelectedModelsBySlot] = useState<
    Record<ModelSlot, string>
  >({
    text_gen: "qwen3-8b-local",
    image_gen: "flux-schnell-local",
    audio_gen: "kokoro-82m-local",
    speech_to_text: "whisper-v3-turbo",
    embedder: "bge-m3-embedder",
  });
  const [connections, setConnections] =
    useState<ApiConnection[]>(INITIAL_CONNECTIONS);
  const [egressHosts, setEgressHosts] =
    useState<EgressHost[]>(INITIAL_EGRESS_HOSTS);
  const [searxUrl, setSearxUrl] = useState("https://search.internal.local");
  const [officeSupportEnabled, setOfficeSupportEnabled] = useState(true);
  const [plugins, setPlugins] = useState<PluginServer[]>(INITIAL_PLUGINS);
  const [jobPacks, setJobPacks] = useState<JobPack[]>(INITIAL_JOB_PACKS);
  const [reduceMotion, setReduceMotion] = useState<ReduceMotionMode>("system");
  const [ragConfig, setRagConfig] = useState<PersianRagConfig>(
    INITIAL_PERSIAN_RAG_CONFIG
  );
  const [lastEvalReport, setLastEvalReport] =
    useState<PersianEvalReport | null>(null);
  const [isProbingEmbedding, setIsProbingEmbedding] = useState(false);
  const [isReembedding, setIsReembedding] = useState(false);
  const [isRunningEval, setIsRunningEval] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const applyParsedSnapshot = useCallback(
    (parsed: Partial<PersistedWorkspaceSnapshot>) => {
      if (Array.isArray(parsed.workspaces)) {
        const validList = parsed.workspaces
          .filter(isValidWorkspaceRecord)
          .map((w) => {
            const normalizedFolders = sanitizeFoldersInput(w.folders);
            return {
              ...w,
              folders: normalizedFolders,
              documents: refreshDocumentFolderPaths(w.documents, normalizedFolders),
            };
          });
        if (validList.length > 0) {
          setWorkspaces(validList);
          const targetWs =
            validList.find((w) => w.id === parsed.activeWorkspaceId) ??
            validList[0];
          setActiveWorkspaceId(targetWs.id);
          if (targetWs.threads[0]) {
            setActiveThreadId(targetWs.threads[0].id);
          }
          setSelectedVaultDocId(targetWs.documents[0]?.id ?? null);
        }
      }
      if (
        parsed.globalLibrary &&
        typeof parsed.globalLibrary === "object" &&
        Array.isArray(parsed.globalLibrary.documents) &&
        Array.isArray(parsed.globalLibrary.folders)
      ) {
        const normalizedGlobalFolders = sanitizeFoldersInput(
          parsed.globalLibrary.folders,
          MAX_GLOBAL_FOLDERS
        );
        const normalizedTrashedFolders = sanitizeFoldersInput(
          Array.isArray(parsed.globalLibrary.trashedFolders)
            ? parsed.globalLibrary.trashedFolders
            : [],
          MAX_GLOBAL_FOLDERS
        );
        const hydratedGlobal: GlobalLibraryState = {
          id: GLOBAL_LIBRARY_DOC_ID,
          name: parsed.globalLibrary.name || "مخزن سراسری",
          description: parsed.globalLibrary.description || "",
          updatedAt: parsed.globalLibrary.updatedAt || "هم‌اکنون",
          quotaLimitBytes:
            typeof parsed.globalLibrary.quotaLimitBytes === "number" &&
            parsed.globalLibrary.quotaLimitBytes > 0
              ? parsed.globalLibrary.quotaLimitBytes
              : DEFAULT_GLOBAL_QUOTA_BYTES,
          folders: normalizedGlobalFolders,
          trashedFolders: normalizedTrashedFolders,
          documents: refreshDocumentFolderPaths(
            parsed.globalLibrary.documents.map((d) => ({
              ...d,
              origin: "global",
              originLabel: "مخزن سراسری",
            })),
            normalizedGlobalFolders
          ),
          trashedDocuments: Array.isArray(parsed.globalLibrary.trashedDocuments)
            ? parsed.globalLibrary.trashedDocuments.map((d) => ({
                ...d,
                origin: "global",
                originLabel: "مخزن سراسری",
              }))
            : [],
        };
        setGlobalLibrary(hydratedGlobal);
        setSelectedGlobalDocId(hydratedGlobal.documents[0]?.id ?? null);
      }
      if (typeof parsed.airGapped === "boolean") {
        setAirGapped(parsed.airGapped);
      }
      if (
        parsed.reduceMotion === "system" ||
        parsed.reduceMotion === "on" ||
        parsed.reduceMotion === "off"
      ) {
        setReduceMotion(parsed.reduceMotion);
      }
      if (typeof parsed.searxUrl === "string" && parsed.searxUrl.trim()) {
        setSearxUrl(parsed.searxUrl.trim());
      }
      if (parsed.ragConfig && typeof parsed.ragConfig === "object") {
        setRagConfig((prev) => ({
          ...prev,
          ...parsed.ragConfig,
          embeddingIndexes:
            Array.isArray(parsed.ragConfig?.embeddingIndexes) &&
            parsed.ragConfig.embeddingIndexes.length > 0
              ? parsed.ragConfig.embeddingIndexes
              : prev.embeddingIndexes,
          utilityLlm: parsed.ragConfig?.utilityLlm ?? prev.utilityLlm,
          visionParseLlm:
            parsed.ragConfig?.visionParseLlm ?? prev.visionParseLlm,
          reranker: parsed.ragConfig?.reranker ?? prev.reranker,
        }));
      }
    },
    []
  );

  // Hydrate persisted state safely + load server system status
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem("lenz-theme");
      if (savedTheme === "dark") {
        setDarkMode(true);
        document.documentElement.classList.add("dark");
      }
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw && !isEncryptedLocalCacheString(raw)) {
        const parsed = JSON.parse(raw) as Partial<PersistedWorkspaceSnapshot>;
        applyParsedSnapshot(parsed);
      }
    } catch {
      // Ignore malformed storage gracefully
    } finally {
      setHydrated(true);
    }

    let cancelled = false;
    fetchSystemStatus()
      .then((status) => {
        if (!cancelled) setSystemStatus(status);
      })
      .catch(() => {
        // Non-blocking status check
      });

    return () => {
      cancelled = true;
    };
  }, [applyParsedSnapshot]);

  // Wipe sensitive plaintext workspaces from RAM whenever the Zero-Knowledge Vault is locked,
  // and decrypt localStorage cache automatically as soon as the Vault is unlocked.
  const prevVaultStatusRef = useRef(vaultStatus);
  useEffect(() => {
    const prevStatus = prevVaultStatusRef.current;
    prevVaultStatusRef.current = vaultStatus;

    if (vaultStatus === "locked") {
      researchAbortRef.current?.abort();
      researchAbortRef.current = null;
      setCloudSyncedKey(null);
      setWorkspaces([LOCKED_PLACEHOLDER_WORKSPACE]);
      setActiveWorkspaceId(LOCKED_PLACEHOLDER_WORKSPACE.id);
      setActiveThreadId(LOCKED_PLACEHOLDER_WORKSPACE.threads[0].id);
      setSelectedVaultDocId(null);
      setGlobalLibrary(LOCKED_PLACEHOLDER_GLOBAL_LIBRARY);
      setSelectedGlobalDocId(null);
      return;
    }

    if (vaultStatus === "unlocked" && prevStatus === "locked") {
      const localCacheDek = getLocalCacheDek();
      let cancelled = false;
      const restoreEncryptedLocal = async () => {
        try {
          const raw = window.localStorage.getItem(STORAGE_KEY);
          if (raw && isEncryptedLocalCacheString(raw) && localCacheDek) {
            const decrypted =
              await decryptLocalCachePayload<Partial<PersistedWorkspaceSnapshot>>({
                cacheDek: localCacheDek,
                uid: vaultOwnerId,
                storageKey: STORAGE_KEY,
                raw,
              });
            if (!cancelled && decrypted) {
              applyParsedSnapshot(decrypted);
              return;
            }
          }
          if (!cancelled && !user) {
            setWorkspaces(INITIAL_WORKSPACES);
            setActiveWorkspaceId(INITIAL_WORKSPACES[0].id);
            setActiveThreadId(INITIAL_WORKSPACES[0].threads[0].id);
            setSelectedVaultDocId(INITIAL_WORKSPACES[0].documents[0]?.id ?? null);
            setGlobalLibrary(INITIAL_GLOBAL_LIBRARY);
            setSelectedGlobalDocId(INITIAL_GLOBAL_LIBRARY.documents[0]?.id ?? null);
          }
        } catch {
          if (!cancelled && !user) {
            setWorkspaces(INITIAL_WORKSPACES);
            setActiveWorkspaceId(INITIAL_WORKSPACES[0].id);
            setActiveThreadId(INITIAL_WORKSPACES[0].threads[0].id);
            setGlobalLibrary(INITIAL_GLOBAL_LIBRARY);
            setSelectedGlobalDocId(INITIAL_GLOBAL_LIBRARY.documents[0]?.id ?? null);
          }
        }
      };
      void restoreEncryptedLocal();
      return () => {
        cancelled = true;
      };
    }
  }, [vaultStatus, vaultOwnerId, getLocalCacheDek, user, applyParsedSnapshot]);

  // Debounced persistence to localStorage (AES-256-GCM encrypted when Zero-Knowledge Vault is unlocked)
  useEffect(() => {
    if (!hydrated || vaultStatus === "locked") return;
    if (workspaces[0]?.id === LOCKED_PLACEHOLDER_WORKSPACE.id) return;
    const timer = window.setTimeout(() => {
      const compactDoc = (d: SourceDocument): SourceDocument => ({
        ...d,
        chunks: d.chunks.map((c) => {
          const copy = { ...c };
          delete copy.embedding;
          return copy;
        }),
        extractedTables: d.extractedTables?.map((t) => ({
          ...t,
          rows: t.rows.slice(0, 500),
        })),
        extractedFacts: d.extractedFacts?.slice(0, 400),
      });

      const compactWorkspaces = workspaces.map((ws) => ({
        ...ws,
        documents: ws.documents.map(compactDoc),
      }));

      const compactGlobalLibrary: GlobalLibraryState = {
        ...globalLibrary,
        documents: globalLibrary.documents.map(compactDoc),
        trashedDocuments: globalLibrary.trashedDocuments.map(compactDoc),
      };

      const snapshot: PersistedWorkspaceSnapshot = {
        workspaces: compactWorkspaces,
        activeWorkspaceId,
        globalLibrary: compactGlobalLibrary,
        airGapped,
        reduceMotion,
        searxUrl,
        ragConfig,
      };

      const localDek = getLocalCacheDek();
      if (vaultStatus === "unlocked" && localDek) {
        void encryptLocalCachePayload({
          cacheDek: localDek,
          uid: vaultOwnerId,
          storageKey: STORAGE_KEY,
          payload: snapshot,
          keyVersion: vaultKeyVersion || 1,
        })
          .then((ciphertext) => {
            window.localStorage.setItem(STORAGE_KEY, ciphertext);
          })
          .catch(() => {
            // Ignore quota or Web Crypto errors
          });
      } else if (vaultStatus === "uninitialized") {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
        } catch {
          // Ignore storage quota errors
        }
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    hydrated,
    vaultStatus,
    vaultOwnerId,
    vaultKeyVersion,
    getLocalCacheDek,
    workspaces,
    globalLibrary,
    activeWorkspaceId,
    airGapped,
    reduceMotion,
    searxUrl,
    ragConfig,
  ]);

  const activeWorkspace = useMemo(
    () =>
      workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0],
    [workspaces, activeWorkspaceId]
  );

  // Hydrate workspaces from Firestore once authenticated user & vault state are ready,
  // and purge cached confidential data from localStorage & memory upon sign-out.
  const uid = user?.uid ?? null;
  const previousUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (!authReady || vaultIsLoadingKeyring) return;
    const prevUid = previousUidRef.current;
    previousUidRef.current = uid;

    if (prevUid && !uid) {
      researchAbortRef.current?.abort();
      researchAbortRef.current = null;
      clearKnownFirestoreDocPaths();
      clearKnownGlobalDocPaths();
      setCloudSyncedKey(null);
      setWorkspaces(INITIAL_WORKSPACES);
      setActiveWorkspaceId(INITIAL_WORKSPACES[0].id);
      setActiveThreadId(INITIAL_WORKSPACES[0].threads[0].id);
      setSelectedVaultDocId(INITIAL_WORKSPACES[0].documents[0]?.id ?? null);
      setGlobalLibrary(INITIAL_GLOBAL_LIBRARY);
      setSelectedGlobalDocId(INITIAL_GLOBAL_LIBRARY.documents[0]?.id ?? null);
      setRagConfig(INITIAL_PERSIAN_RAG_CONFIG);
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      return;
    }

    if (!uid) return;
    if (vaultStatus === "locked") return;

    const targetSyncKey = `${uid}:${vaultStatus}:${vaultKeyVersion}`;
    if (cloudSyncedKey === targetSyncKey) return;

    let cancelled = false;
    const vaultCtx = getVaultEncryptionContext();
    Promise.all([
      loadUserWorkspacesFromFirestore(uid, vaultCtx),
      loadGlobalLibraryFromFirestore(uid, vaultCtx).catch(() => null),
    ])
      .then(([res, loadedGlobal]) => {
        if (cancelled) return;
        setCloudSyncedKey(targetSyncKey);
        if (res.workspaces.length > 0) {
          setWorkspaces(res.workspaces);
          setActiveWorkspaceId(res.workspaces[0].id);
          setActiveThreadId(res.workspaces[0].threads[0]?.id ?? "");
          setSelectedVaultDocId(res.workspaces[0].documents[0]?.id ?? null);
          if (res.ragConfig) {
            setRagConfig(res.ragConfig);
          }
        } else {
          setWorkspaces((prev) => {
            if (prev[0]?.id !== LOCKED_PLACEHOLDER_WORKSPACE.id) return prev;
            setActiveWorkspaceId(INITIAL_WORKSPACES[0].id);
            setActiveThreadId(INITIAL_WORKSPACES[0].threads[0].id);
            setSelectedVaultDocId(INITIAL_WORKSPACES[0].documents[0]?.id ?? null);
            return INITIAL_WORKSPACES;
          });
        }
        if (loadedGlobal) {
          setGlobalLibrary(loadedGlobal);
          setSelectedGlobalDocId(loadedGlobal.documents[0]?.id ?? null);
        } else {
          setGlobalLibrary((prev) =>
            prev.updatedAt === "قفل‌شده" ? INITIAL_GLOBAL_LIBRARY : prev
          );
        }
      })
      .catch(() => {
        if (!cancelled) setCloudSyncedKey(targetSyncKey);
      });
    return () => {
      cancelled = true;
    };
  }, [
    authReady,
    uid,
    vaultIsLoadingKeyring,
    vaultStatus,
    vaultKeyVersion,
    getVaultEncryptionContext,
    cloudSyncedKey,
  ]);

  // Debounced Firestore persistence for authenticated users (encrypted when vault is unlocked)
  useEffect(() => {
    if (!authReady || !uid || !hydrated || vaultStatus === "locked") return;
    if (activeWorkspace.id === LOCKED_PLACEHOLDER_WORKSPACE.id) return;
    const expectedKey = `${uid}:${vaultStatus}:${vaultKeyVersion}`;
    if (cloudSyncedKey !== expectedKey) return;

    const timer = window.setTimeout(() => {
      const runSync = async () => {
        if (vaultStatus === "unlocked") {
          await ensureWorkspaceDek(activeWorkspace.id);
        }
        await syncWorkspaceToFirestore(
          activeWorkspace,
          ragConfig,
          getVaultEncryptionContext()
        );
      };
      void runSync().catch(() => {
        // Structured error already logged via handleFirestoreError
      });
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [
    authReady,
    uid,
    cloudSyncedKey,
    hydrated,
    vaultStatus,
    vaultKeyVersion,
    ensureWorkspaceDek,
    getVaultEncryptionContext,
    activeWorkspace,
    ragConfig,
  ]);

  // Debounced Firestore persistence for Global Library using the dedicated `__global_library__` DEK
  useEffect(() => {
    if (!authReady || !uid || !hydrated || vaultStatus === "locked") return;
    if (globalLibrary.updatedAt === "قفل‌شده") return;
    const expectedKey = `${uid}:${vaultStatus}:${vaultKeyVersion}`;
    if (cloudSyncedKey !== expectedKey) return;

    const timer = window.setTimeout(() => {
      const runGlobalSync = async () => {
        if (vaultStatus === "unlocked") {
          await ensureGlobalLibraryDek();
        }
        await syncGlobalLibraryToFirestore(
          globalLibrary,
          getVaultEncryptionContext()
        );
      };
      void runGlobalSync().catch(() => {
        // Structured error already logged via handleFirestoreError
      });
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [
    authReady,
    uid,
    cloudSyncedKey,
    hydrated,
    vaultStatus,
    vaultKeyVersion,
    ensureGlobalLibraryDek,
    getVaultEncryptionContext,
    globalLibrary,
  ]);

  const activeWorkspaceIdRef = useRef(activeWorkspace.id);
  activeWorkspaceIdRef.current = activeWorkspace.id;

  const updateActiveWorkspace = useCallback(
    (updater: (ws: WorkspaceRecord) => WorkspaceRecord) => {
      const targetId = activeWorkspaceIdRef.current;
      setWorkspaces((prev) =>
        prev.map((ws) => (ws.id === targetId ? updater(ws) : ws))
      );
    },
    []
  );

  const effectiveThreadId = useMemo(() => {
    if (activeWorkspace.threads.some((t) => t.id === activeThreadId)) {
      return activeThreadId;
    }
    return activeWorkspace.threads[0]?.id ?? "";
  }, [activeWorkspace.threads, activeThreadId]);

  const activeThread = useMemo(
    () =>
      activeWorkspace.threads.find((t) => t.id === effectiveThreadId) ??
      activeWorkspace.threads[0],
    [activeWorkspace.threads, effectiveThreadId]
  );

  const effectiveCorpus = useMemo(
    () =>
      resolveEffectiveKnowledgeCorpus({
        workspace: activeWorkspace,
        globalLibrary,
        thread: activeThread,
      }),
    [activeWorkspace, globalLibrary, activeThread]
  );

  const resolvedScope = useMemo(() => {
    const excludedStagingCount = Math.max(
      0,
      globalLibrary.documents.filter((d) => !d.deletedAt).length -
        effectiveCorpus.allGlobalShareableDocs.length
    );
    return {
      docs: effectiveCorpus.readyDocs,
      readyDocs: effectiveCorpus.readyDocs,
      pendingCount: effectiveCorpus.counts.indexing,
      counts: effectiveCorpus.counts,
      workspaceDocs: effectiveCorpus.workspaceReadyDocs,
      workspaceReadyDocs: effectiveCorpus.workspaceReadyDocs,
      globalDocs: effectiveCorpus.globalReadyDocs,
      globalReadyDocs: effectiveCorpus.globalReadyDocs,
      globalEnabledInWorkspace: effectiveCorpus.globalEnabledForWorkspace,
      globalEnabledInThread: effectiveCorpus.globalEnabledForThread,
      excludedStagingCount,
    };
  }, [effectiveCorpus, globalLibrary.documents]);

  const globalActions = useGlobalLibraryActions({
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
  });

  const toggleTheme = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        window.localStorage.setItem("lenz-theme", next ? "dark" : "light");
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  // Workspace management
  const selectWorkspace = useCallback(
    (wsId: string) => {
      const target = workspaces.find((w) => w.id === wsId);
      if (!target) return;
      setActiveWorkspaceId(target.id);
      setActiveThreadId(target.threads[0]?.id ?? "");
      setSelectedVaultDocId(target.documents[0]?.id ?? null);
      toast.success(`فضای کاری به «${target.name}» تغییر یافت.`);
    },
    [workspaces]
  );

  const createWorkspace = useCallback((name: string, description: string) => {
    const cleaned = name.trim();
    if (!cleaned) return;
    const freshThreadId = `thread-${Date.now()}`;
    const created: WorkspaceRecord = {
      id: `ws-${Date.now()}`,
      name: cleaned,
      description: description.trim() || "فضای کاری پژوهشی مستقل",
      updatedAt: "هم‌اکنون",
      folders: [
        {
          id: `folder-${Date.now()}`,
          name: "اسناد عمومی",
          parentId: null,
          description: "پوشه پیش‌فرض فضای کاری تازه",
        },
      ],
      documents: [],
      scope: {
        all: true,
        folderIds: [],
        excludedFolderIds: [],
        documentIds: [],
        excludedDocumentIds: [],
      },
      threads: [
        {
          id: freshThreadId,
          title: "پژوهش تازه در این فضای کاری",
          updatedAt: "هم‌اکنون",
          mode: "grounded",
          messages: [],
        },
      ],
      artifacts: [],
      redlines: [],
      questionnaireRows: [],
    };
    setWorkspaces((prev) => [created, ...prev]);
    setActiveWorkspaceId(created.id);
    setActiveThreadId(freshThreadId);
    setSelectedVaultDocId(null);
    toast.success(`فضای کاری «${cleaned}» ایجاد شد.`);
  }, []);

  const renameActiveWorkspace = useCallback(
    (name: string, description: string) => {
      const cleaned = name.trim();
      if (!cleaned) return;
      updateActiveWorkspace((ws) => ({
        ...ws,
        name: cleaned,
        description: description.trim() || ws.description,
      }));
      toast.success("نام فضای کاری به‌روزرسانی شد.");
    },
    [updateActiveWorkspace]
  );

  const deleteWorkspace = useCallback(
    (wsId: string) => {
      if (workspaces.length <= 1) return;
      const target = workspaces.find((w) => w.id === wsId);
      const executeDelete = () => {
        setWorkspaces((prev) => {
          if (prev.length <= 1) return prev;
          const remaining = prev.filter((w) => w.id !== wsId);
          if (activeWorkspaceId === wsId && remaining[0]) {
            setActiveWorkspaceId(remaining[0].id);
            setActiveThreadId(remaining[0].threads[0]?.id ?? "");
            setSelectedVaultDocId(remaining[0].documents[0]?.id ?? null);
          }
          return remaining;
        });
        void deleteWorkspaceFromFirestore(wsId).catch(() => {
          // Logged via handleFirestoreError
        });
        void logSecurityEvent(
          "workspace_deleted",
          "warning",
          `فضای کاری «${target?.name ?? wsId}» به‌صورت دائمی حذف شد.`
        );
        toast.info("فضای کاری انتخاب‌شده حذف شد.");
      };

      if (uid || vaultStatus === "unlocked") {
        void requestStepUp(`حذف دائمی فضای کاری «${target?.name ?? wsId}»`).then(
          (approved) => {
            if (approved) executeDelete();
          }
        );
      } else {
        executeDelete();
      }
    },
    [
      workspaces,
      activeWorkspaceId,
      uid,
      vaultStatus,
      logSecurityEvent,
      requestStepUp,
    ]
  );

  const rotateActiveWorkspaceEncryptionKey = useCallback(async () => {
    if (vaultStatus !== "unlocked") {
      toast.error("برای چرخش کلید فضای کاری، ابتدا گاوصندوق را فعال و باز کنید.");
      return false;
    }
    try {
      const rotated = await rotateActiveWorkspaceDek(activeWorkspace.id);
      if (!rotated) return false;
      if (uid) {
        await syncWorkspaceToFirestore(
          activeWorkspace,
          ragConfig,
          getVaultEncryptionContext()
        );
      }
      toast.success(
        `کلید رمزنگاری فضای کاری «${activeWorkspace.name}» به نسخه ${toPersianDigits(rotated.newDekVersion)} چرخش یافت و تمام اسناد با کلید تازه همگام شدند.`
      );
      return true;
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "چرخش کلید فضای کاری تکمیل نشد."
      );
      return false;
    }
  }, [
    vaultStatus,
    rotateActiveWorkspaceDek,
    getVaultEncryptionContext,
    activeWorkspace,
    uid,
    ragConfig,
  ]);

  const wipeEncryptedLocalCache = useCallback(async () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    await logSecurityEvent(
      "local_cache_wiped",
      "warning",
      "حافظه نهان محلی مرورگر به‌صورت دستی پاک‌سازی شد."
    );
    toast.success("حافظه نهان محلی مرورگر با موفقیت پاک‌سازی شد.");
  }, [logSecurityEvent]);

  // Scope handlers
  const toggleDocumentScope = useCallback(
    (docId: string) => {
      updateActiveWorkspace((ws) => ({
        ...ws,
        scope: toggleDocumentInScope(ws.scope, docId, ws.documents, ws.folders),
      }));
    },
    [updateActiveWorkspace]
  );

  const toggleFolderScope = useCallback(
    (folderId: string) => {
      updateActiveWorkspace((ws) => ({
        ...ws,
        scope: toggleFolderInScope(ws.scope, folderId, ws.documents, ws.folders),
      }));
    },
    [updateActiveWorkspace]
  );

  const toggleAllScope = useCallback(() => {
    updateActiveWorkspace((ws) => {
      const prev = ws.scope;
      const allActive =
        prev.all &&
        prev.excludedDocumentIds.length === 0 &&
        prev.excludedFolderIds.length === 0;
      return {
        ...ws,
        scope: {
          all: !allActive,
          folderIds: [],
          excludedFolderIds: [],
          documentIds: [],
          excludedDocumentIds: [],
        },
      };
    });
  }, [updateActiveWorkspace]);

  const focusScopeOnDocument = useCallback(
    (docId: string) => {
      updateActiveWorkspace((ws) => ({
        ...ws,
        scope: {
          all: false,
          folderIds: [],
          excludedFolderIds: [],
          documentIds: [docId],
          excludedDocumentIds: [],
        },
      }));
    },
    [updateActiveWorkspace]
  );

  // Workspace & Thread Global Library Access Policies
  const toggleWorkspaceGlobalLibrary = useCallback(
    (enabled: boolean) => {
      const wsName = activeWorkspace.name;
      updateActiveWorkspace((ws) => {
        const current =
          ws.globalLibraryPolicy ?? createDefaultWorkspaceGlobalPolicy();
        return {
          ...ws,
          globalLibraryPolicy: {
            ...current,
            enabled,
            updatedAt: new Date().toISOString(),
          },
        };
      });
      void logSecurityEvent(
        "workspace_global_toggle",
        "info",
        enabled
          ? `استفاده از مخزن سراسری در فضای کاری «${wsName}» فعال شد.`
          : `استفاده از مخزن سراسری در فضای کاری «${wsName}» غیرفعال شد.`
      );
      toast.info(
        enabled
          ? `مخزن سراسری برای فضای کاری «${wsName}» فعال شد.`
          : `مخزن سراسری برای فضای کاری «${wsName}» غیرفعال شد؛ چت‌ها و ابزارها فقط از اسناد این فضا استفاده می‌کنند.`
      );
    },
    [activeWorkspace.name, logSecurityEvent, updateActiveWorkspace]
  );

  const toggleWorkspaceGlobalScopeAll = useCallback(() => {
    updateActiveWorkspace((ws) => {
      const current =
        ws.globalLibraryPolicy ?? createDefaultWorkspaceGlobalPolicy();
      const prev = current.scope;
      const allActive =
        prev.all &&
        prev.excludedDocumentIds.length === 0 &&
        prev.excludedFolderIds.length === 0;
      return {
        ...ws,
        globalLibraryPolicy: {
          ...current,
          enabled: true,
          scope: {
            all: !allActive,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: [],
          },
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, [updateActiveWorkspace]);

  const toggleWorkspaceGlobalFolderScope = useCallback(
    (folderId: string) => {
      updateActiveWorkspace((ws) => {
        const current =
          ws.globalLibraryPolicy ?? createDefaultWorkspaceGlobalPolicy();
        return {
          ...ws,
          globalLibraryPolicy: {
            ...current,
            scope: toggleFolderInScope(
              current.scope,
              folderId,
              globalLibrary.documents,
              globalLibrary.folders
            ),
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    [globalLibrary.documents, globalLibrary.folders, updateActiveWorkspace]
  );

  const toggleWorkspaceGlobalDocScope = useCallback(
    (docId: string) => {
      updateActiveWorkspace((ws) => {
        const current =
          ws.globalLibraryPolicy ?? createDefaultWorkspaceGlobalPolicy();
        return {
          ...ws,
          globalLibraryPolicy: {
            ...current,
            scope: toggleDocumentInScope(
              current.scope,
              docId,
              globalLibrary.documents,
              globalLibrary.folders
            ),
            updatedAt: new Date().toISOString(),
          },
        };
      });
    },
    [globalLibrary.documents, globalLibrary.folders, updateActiveWorkspace]
  );

  const toggleThreadGlobalLibrary = useCallback(
    (threadId: string, includeGlobal: boolean) => {
      updateActiveWorkspace((ws) => ({
        ...ws,
        threads: ws.threads.map((t) =>
          t.id === threadId ? { ...t, includeGlobalLibrary: includeGlobal } : t
        ),
      }));
      toast.info(
        includeGlobal
          ? "اسناد مخزن سراسری در این گفت‌وگو فعال شد."
          : "اسناد مخزن سراسری فقط در این گفت‌وگو غیرفعال شد."
      );
    },
    [updateActiveWorkspace]
  );

  // Thread handlers
  const createThread = useCallback(() => {
    const newThread: ResearchThread = {
      id: `thread-${Date.now()}`,
      title: "پژوهش تازه در اسناد محرمانه",
      updatedAt: "هم‌اکنون",
      mode: "grounded",
      messages: [],
    };
    updateActiveWorkspace((ws) => ({
      ...ws,
      threads: [newThread, ...ws.threads],
    }));
    setActiveThreadId(newThread.id);
    toast.success("گفت‌وگوی پژوهشی تازه ایجاد شد.");
    return newThread.id;
  }, [updateActiveWorkspace]);

  const renameThread = useCallback(
    (threadId: string, newTitle: string) => {
      updateActiveWorkspace((ws) => ({
        ...ws,
        threads: ws.threads.map((t) =>
          t.id === threadId ? { ...t, title: newTitle } : t
        ),
      }));
    },
    [updateActiveWorkspace]
  );

  const deleteThread = useCallback(
    (threadId: string) => {
      updateActiveWorkspace((ws) => {
        if (ws.threads.length <= 1) return ws;
        const nextThreads = ws.threads.filter((t) => t.id !== threadId);
        if (effectiveThreadId === threadId) {
          setActiveThreadId(nextThreads[0].id);
        }
        return { ...ws, threads: nextThreads };
      });
      toast.info("گفت‌وگو حذف شد.");
    },
    [updateActiveWorkspace, effectiveThreadId]
  );

  // Research API-backed send message with real AbortController cancellation
  const sendMessage = useCallback(
    async (
      query: string,
      options: {
        mode: ResearchMode;
        thinkingEnabled: boolean;
        attachedImageName?: string;
        mentionedDocIds?: string[];
        mentionedDocTitles?: string[];
        mentionedFolderIds?: string[];
        mentionedFolderPaths?: string[];
      }
    ) => {
      researchAbortRef.current?.abort();
      const controller = new AbortController();
      researchAbortRef.current = controller;

      const nowTime = toPersianDigits(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );

      const targetThreadId = effectiveThreadId;
      const priorMessages =
        activeWorkspace.threads
          .find((t) => t.id === targetThreadId)
          ?.messages.slice(-4)
          .map((m) => ({
            role: m.role,
            content: m.content.slice(0, 480),
          })) ?? [];

      const userMessage = {
        id: `u-${Date.now()}`,
        role: "user" as const,
        content: query,
        createdAt: nowTime,
        attachedImageName: options.attachedImageName,
        mentionedDocIds: options.mentionedDocIds,
        mentionedDocTitles: options.mentionedDocTitles,
        mentionedFolderIds: options.mentionedFolderIds,
        mentionedFolderPaths: options.mentionedFolderPaths,
      };

      updateActiveWorkspace((ws) => ({
        ...ws,
        threads: ws.threads.map((t) => {
          if (t.id !== targetThreadId) return t;
          const shouldRename = t.messages.length === 0;
          return {
            ...t,
            title: shouldRename ? query.slice(0, 56) : t.title,
            updatedAt: `امروز · ${nowTime}`,
            mode: options.mode,
            messages: [...t.messages, userMessage],
          };
        }),
      }));

      setIsSending(true);
      try {
        const useRemoteModel =
          !airGapped && selectedModelsBySlot.text_gen === "gemini-4-hydrogen";

        const payload = await postResearchQuery(
          {
            query,
            mode: options.mode,
            thinkingEnabled: options.thinkingEnabled,
            useRemoteModel,
            airGapped,
            attachedImageName: options.attachedImageName,
            mentionedDocIds: options.mentionedDocIds,
            mentionedDocTitles: options.mentionedDocTitles,
            mentionedFolderIds: options.mentionedFolderIds,
            folders: [
              ...activeWorkspace.folders,
              ...(resolvedScope.globalEnabledInThread ? globalLibrary.folders : []),
            ],
            documents: resolvedScope.readyDocs,
            history: priorMessages,
            ragConfig,
          },
          controller.signal
        );

        if (controller.signal.aborted) return;

        updateActiveWorkspace((ws) => ({
          ...ws,
          threads: ws.threads.map((t) =>
            t.id === targetThreadId
              ? {
                  ...t,
                  messages: [
                    ...t.messages,
                    {
                      id: `a-${Date.now()}`,
                      role: "assistant",
                      content: payload.content,
                      thinkingEnabled: options.thinkingEnabled,
                      thinkingSummary: payload.thinkingSummary,
                      citations: payload.citations,
                      agentSteps: payload.agentSteps,
                      engineLabel: payload.engineLabel,
                      ragProfile: payload.ragProfile,
                      queryPlan: payload.queryPlan,
                      abstained: payload.abstained,
                      abstentionReason: payload.abstentionReason,
                      mathComputations: payload.mathComputations,
                      numericAudit: payload.numericAudit,
                      multiHopTrace: payload.multiHopTrace,
                      mode: options.mode,
                      createdAt: nowTime,
                    },
                  ],
                }
              : t
          ),
        }));
      } catch (err) {
        if ((err as Error)?.name === "AbortError") {
          return;
        }
        const message =
          err instanceof ApiClientError
            ? err.message
            : "ارتباط با سرویس پژوهش برقرار نشد؛ لطفاً دوباره تلاش کنید.";
        toast.error(message);
      } finally {
        if (researchAbortRef.current === controller) {
          researchAbortRef.current = null;
        }
        setIsSending(false);
      }
    },
    [
      activeWorkspace.threads,
      activeWorkspace.folders,
      globalLibrary.folders,
      effectiveThreadId,
      airGapped,
      selectedModelsBySlot.text_gen,
      resolvedScope.readyDocs,
      resolvedScope.globalEnabledInThread,
      ragConfig,
      updateActiveWorkspace,
    ]
  );

  const stopGenerating = useCallback(() => {
    researchAbortRef.current?.abort();
    researchAbortRef.current = null;
    setIsSending(false);
    toast.info("تولید پاسخ متوقف شد.");
  }, []);

  const retryLastMessage = useCallback(async () => {
    const thread = activeWorkspace.threads.find(
      (t) => t.id === effectiveThreadId
    );
    if (!thread) return;
    const lastUser = [...thread.messages]
      .reverse()
      .find((m) => m.role === "user");
    if (!lastUser) return;
    await sendMessage(lastUser.content, {
      mode: thread.mode,
      thinkingEnabled: true,
      attachedImageName: lastUser.attachedImageName,
      mentionedDocIds: lastUser.mentionedDocIds,
      mentionedDocTitles: lastUser.mentionedDocTitles,
      mentionedFolderIds: lastUser.mentionedFolderIds,
      mentionedFolderPaths: lastUser.mentionedFolderPaths,
    });
  }, [activeWorkspace.threads, effectiveThreadId, sendMessage]);

  const decideAgentStep = useCallback(
    (messageId: string, stepId: string, decision: AgentStepStatus) => {
      updateActiveWorkspace((ws) => ({
        ...ws,
        threads: ws.threads.map((t) =>
          t.id === effectiveThreadId
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === messageId && m.agentSteps
                    ? {
                        ...m,
                        agentSteps: m.agentSteps.map((s) =>
                          s.id === stepId ? { ...s, status: decision } : s
                        ),
                      }
                    : m
                ),
              }
            : t
        ),
      }));
    },
    [updateActiveWorkspace, effectiveThreadId]
  );

  // Vault handlers (Zero-Normalization Structure-Aware Chunking + Async Contextual Enrichment)
  const addNote = useCallback(
    (
      title: string,
      content: string,
      folderId: string | null
    ): { ok: boolean; error?: string } => {
      const targetFolderId =
        folderId && folderId !== "__root__" ? folderId : null;
      const policy = canUploadToFolder(targetFolderId, activeWorkspace.folders);
      if (!policy.allowed) {
        const reason =
          policy.reason ?? "بارگذاری یا ثبت سند در این پوشه غیرفعال است.";
        toast.error(reason);
        return { ok: false, error: reason };
      }

      const folderPath =
        getFolderPath(targetFolderId, activeWorkspace.folders) || undefined;
      const docId = `doc-note-${Date.now()}`;
      const structuredChunks = chunkPersianDocument(content, {
        documentId: docId,
        documentTitle: title,
      });
      const newDoc: SourceDocument = {
        id: docId,
        title,
        format: "note",
        folderId: targetFolderId,
        folderPath,
        status: "ready",
        sizeBytes: new Blob([content]).size,
        updatedAt: "هم‌اکنون",
        summary: content.slice(0, 140),
        parseStrategy: "text_layer",
        chunkingPolicyVersion: PERSIAN_CHUNKING_POLICY_VERSION,
        chunks:
          structuredChunks.length > 0
            ? structuredChunks
            : [
                {
                  id: `ch-note-${Date.now()}`,
                  position: 0,
                  section: "متن کامل یادداشت",
                  pageLabel: "یادداشت داخلی",
                  text: content,
                },
              ],
      };
      updateActiveWorkspace((ws) => ({
        ...ws,
        documents: [newDoc, ...ws.documents],
      }));
      setSelectedVaultDocId(newDoc.id);

      // Run background server ingest (LLM Contextual Enrichment + Active Index Embedding)
      void postIngestDocument({
        title,
        format: "note",
        rawText: content,
        folderId: targetFolderId,
        folders: activeWorkspace.folders,
        ragConfig,
        airGapped,
      })
        .then((res) => {
          updateActiveWorkspace((ws) => ({
            ...ws,
            documents: ws.documents.map((d) =>
              d.id === docId
                ? {
                    ...res.document,
                    id: docId,
                    folderPath:
                      res.document.folderPath ??
                      (getFolderPath(d.folderId, ws.folders) || undefined),
                  }
                : d
            ),
          }));
        })
        .catch(() => {
          // Local structured chunks are already indexed & ready
        });

      return { ok: true };
    },
    [activeWorkspace.folders, airGapped, ragConfig, updateActiveWorkspace]
  );

  const editNote = useCallback(
    (docId: string, title: string, content: string) => {
      const editStamp = `هم‌اکنون · ویرایش‌شده`;
      const existing = activeWorkspace.documents.find((d) => d.id === docId);
      const structuredChunks = chunkPersianDocument(content, {
        documentId: docId,
        documentTitle: title,
      });
      updateActiveWorkspace((ws) => ({
        ...ws,
        documents: ws.documents.map((d) =>
          d.id === docId
            ? {
                ...d,
                title,
                updatedAt: editStamp,
                sizeBytes: new Blob([content]).size,
                summary: content.slice(0, 140),
                chunkingPolicyVersion: PERSIAN_CHUNKING_POLICY_VERSION,
                chunks:
                  structuredChunks.length > 0
                    ? structuredChunks
                    : [
                        {
                          id: `ch-note-ed-${Date.now()}`,
                          position: 0,
                          section: "متن کامل یادداشت",
                          pageLabel: "یادداشت داخلی",
                          text: content,
                        },
                      ],
              }
            : d
        ),
      }));

      // Refresh LLM contextual enrichment and active index embeddings for the edited note
      void postIngestDocument({
        title,
        format: "note",
        rawText: content,
        folderId: existing?.folderId ?? null,
        folders: activeWorkspace.folders,
        ragConfig,
        airGapped,
      })
        .then((res) => {
          updateActiveWorkspace((ws) => ({
            ...ws,
            documents: ws.documents.map((d) =>
              d.id === docId && d.title === title
                ? {
                    ...res.document,
                    id: docId,
                    folderId: d.folderId,
                    folderPath: d.folderPath,
                    updatedAt: editStamp,
                  }
                : d
            ),
          }));
        })
        .catch(() => {
          // Local structured chunks are already applied
        });
    },
    [
      activeWorkspace.documents,
      activeWorkspace.folders,
      airGapped,
      ragConfig,
      updateActiveWorkspace,
    ]
  );

  const renameDocument = useCallback(
    (docId: string, newTitle: string) => {
      const cleaned = newTitle.trim();
      if (!cleaned) return;
      updateActiveWorkspace((ws) => ({
        ...ws,
        documents: ws.documents.map((d) =>
          d.id === docId ? renameDocumentMetadata(d, cleaned) : d
        ),
      }));
    },
    [updateActiveWorkspace]
  );

  const moveDocumentToFolder = useCallback(
    (
      docId: string,
      folderId: string | null
    ): { ok: boolean; error?: string } => {
      const targetFolderId =
        folderId && folderId !== "__root__" ? folderId : null;
      const policy = canUploadToFolder(targetFolderId, activeWorkspace.folders);
      if (!policy.allowed) {
        const reason =
          policy.reason ??
          "انتقال سند به این پوشه مجاز نیست زیرا بارگذاری در آن غیرفعال است.";
        toast.error(reason);
        return { ok: false, error: reason };
      }
      updateActiveWorkspace((ws) => ({
        ...ws,
        documents: refreshDocumentFolderPaths(
          ws.documents.map((d) =>
            d.id === docId ? { ...d, folderId: targetFolderId } : d
          ),
          ws.folders
        ),
      }));
      return { ok: true };
    },
    [activeWorkspace.folders, updateActiveWorkspace]
  );

  const retryOrCompleteDocument = useCallback(
    (docId: string) => {
      updateActiveWorkspace((ws) => ({
        ...ws,
        documents: ws.documents.map((d) =>
          d.id === docId
            ? {
                ...d,
                status: "ready",
                progressPercent: 100,
                updatedAt: "هم‌اکنون · تکمیل‌شده",
              }
            : d
        ),
      }));
    },
    [updateActiveWorkspace]
  );

  const importWebLinkViaApi = useCallback(
    async (
      url: string,
      customTitle?: string,
      folderId: string | null = null
    ): Promise<{ ok: boolean; error?: string }> => {
      const targetFolderId =
        folderId && folderId !== "__root__" ? folderId : null;
      const policy = canUploadToFolder(targetFolderId, activeWorkspace.folders);
      if (!policy.allowed) {
        const reason =
          policy.reason ?? "بارگذاری منبع وب در این پوشه غیرفعال است.";
        return { ok: false, error: reason };
      }

      try {
        const res = await postImportWebLink({
          url,
          title: customTitle,
          airGapped,
          folderId: targetFolderId,
          folders: activeWorkspace.folders,
        });
        const folderPath =
          getFolderPath(targetFolderId, activeWorkspace.folders) || undefined;
        const docId = `doc-web-${Date.now()}`;
        const rawBody = `${res.title}\nنشانی منبع: ${res.url}\n\n${res.summary}`;
        const structuredChunks = chunkPersianDocument(rawBody, {
          documentId: docId,
          documentTitle: folderPath ? `${folderPath} / ${res.title}` : res.title,
        });
        const newDoc: SourceDocument = {
          id: docId,
          title: res.title,
          format: "web",
          folderId: targetFolderId,
          folderPath,
          status: "ready",
          sizeBytes: Math.max(4096, new Blob([rawBody]).size),
          updatedAt: "هم‌اکنون",
          sourceUrl: res.url,
          summary: res.summary,
          parseStrategy: "text_layer",
          chunkingPolicyVersion: PERSIAN_CHUNKING_POLICY_VERSION,
          chunks:
            structuredChunks.length > 0
              ? structuredChunks
              : [
                  {
                    id: `ch-web-${Date.now()}`,
                    position: 0,
                    section: res.isYouTube
                      ? "رونوشت استخراج‌شده ویدیو"
                      : "بخش اصلی منبع وب",
                    pageLabel: "منبع وب",
                    text: rawBody,
                  },
                ],
        };
        updateActiveWorkspace((ws) => ({
          ...ws,
          documents: [newDoc, ...ws.documents],
        }));
        setSelectedVaultDocId(newDoc.id);

        // Background contextual enrichment + active-index vector embedding for the imported web page
        void postIngestDocument({
          title: res.title,
          format: "web",
          rawText: rawBody,
          folderId: targetFolderId,
          folders: activeWorkspace.folders,
          ragConfig,
          airGapped,
        })
          .then((ingestRes) => {
            updateActiveWorkspace((ws) => ({
              ...ws,
              documents: ws.documents.map((d) =>
                d.id === docId
                  ? {
                      ...ingestRes.document,
                      id: docId,
                      sourceUrl: res.url,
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

        return { ok: true };
      } catch (err) {
        const msg =
          err instanceof ApiClientError
            ? err.message
            : "خطا در افزودن نشانی وب.";
        return { ok: false, error: msg };
      }
    },
    [airGapped, activeWorkspace.folders, ragConfig, updateActiveWorkspace]
  );

  const searchSearxViaApi = useCallback(
    async (query: string) => {
      return postSearchSearx({ query, searxUrl, airGapped });
    },
    [searxUrl, airGapped]
  );

  const addFolder = useCallback(
    async (input: {
      name: string;
      parentId?: string | null;
      description?: string;
      allowUploads?: boolean;
    }): Promise<{ ok: boolean; error?: string; folder?: FolderItem }> => {
      const parentId =
        input.parentId && input.parentId !== "__root__" ? input.parentId : null;
      const localCheck = validateAndCreateFolder(activeWorkspace.folders, {
        name: input.name,
        parentId,
        description: input.description,
        allowUploads: input.allowUploads ?? true,
      });
      if (!localCheck.ok) {
        return { ok: false, error: localCheck.error };
      }

      try {
        const res = await postDirectoryAction({
          action: "create",
          folders: activeWorkspace.folders,
          name: input.name,
          parentId,
          description: input.description ?? "",
          allowUploads: input.allowUploads ?? true,
        });
        const nextFolders = res.folders ?? localCheck.data.folders;
        const created = res.folder ?? localCheck.data.folder;
        updateActiveWorkspace((ws) => ({
          ...ws,
          folders: nextFolders,
          documents: refreshDocumentFolderPaths(ws.documents, nextFolders),
        }));
        return { ok: true, folder: created };
      } catch (err) {
        if (err instanceof ApiClientError && err.status >= 400 && err.status < 500) {
          return { ok: false, error: err.message };
        }
        // Fallback cleanly to locally validated state when offline
        updateActiveWorkspace((ws) => ({
          ...ws,
          folders: localCheck.data.folders,
          documents: refreshDocumentFolderPaths(
            ws.documents,
            localCheck.data.folders
          ),
        }));
        return { ok: true, folder: localCheck.data.folder };
      }
    },
    [activeWorkspace.folders, updateActiveWorkspace]
  );

  const updateFolder = useCallback(
    async (input: {
      folderId: string;
      name?: string;
      description?: string;
      parentId?: string | null;
      allowUploads?: boolean;
    }): Promise<{ ok: boolean; error?: string; folder?: FolderItem }> => {
      const normalizedParent =
        input.parentId === undefined
          ? undefined
          : input.parentId && input.parentId !== "__root__"
            ? input.parentId
            : null;
      const localCheck = validateAndUpdateFolder(activeWorkspace.folders, {
        folderId: input.folderId,
        name: input.name,
        description: input.description,
        parentId: normalizedParent,
        allowUploads: input.allowUploads,
      });
      if (!localCheck.ok) {
        return { ok: false, error: localCheck.error };
      }

      try {
        const res = await postDirectoryAction({
          action: "update",
          folders: activeWorkspace.folders,
          folderId: input.folderId,
          name: input.name,
          description: input.description,
          parentId: normalizedParent,
          allowUploads: input.allowUploads,
        });
        const nextFolders = res.folders ?? localCheck.data.folders;
        const updated = res.folder ?? localCheck.data.folder;
        updateActiveWorkspace((ws) => ({
          ...ws,
          folders: nextFolders,
          documents: refreshDocumentFolderPaths(ws.documents, nextFolders),
        }));
        return { ok: true, folder: updated };
      } catch (err) {
        if (err instanceof ApiClientError && err.status >= 400 && err.status < 500) {
          return { ok: false, error: err.message };
        }
        updateActiveWorkspace((ws) => ({
          ...ws,
          folders: localCheck.data.folders,
          documents: refreshDocumentFolderPaths(
            ws.documents,
            localCheck.data.folders
          ),
        }));
        return { ok: true, folder: localCheck.data.folder };
      }
    },
    [activeWorkspace.folders, updateActiveWorkspace]
  );

  const toggleFolderUploadPolicy = useCallback(
    async (folderId: string): Promise<{ ok: boolean; error?: string }> => {
      const target = activeWorkspace.folders.find((f) => f.id === folderId);
      if (!target) {
        return { ok: false, error: "پوشه مورد نظر یافت نشد." };
      }
      const nextAllow = target.allowUploads === false ? true : false;
      const res = await updateFolder({ folderId, allowUploads: nextAllow });
      if (res.ok) {
        toast.success(
          nextAllow
            ? `بارگذاری فایل در پوشه «${target.name}» فعال شد.`
            : `بارگذاری فایل در پوشه «${target.name}» قفل شد (ایجاد زیرپوشه همچنان مجاز است).`
        );
      } else if (res.error) {
        toast.error(res.error);
      }
      return res;
    },
    [activeWorkspace.folders, updateFolder]
  );

  const deleteFolder = useCallback(
    async (
      folderId: string,
      mode: DeleteDirectoryMode
    ): Promise<{
      ok: boolean;
      error?: string;
      removedFolderIds?: string[];
      removedDocumentIds?: string[];
    }> => {
      const localRes = deleteFolderWithMode(
        activeWorkspace.folders,
        activeWorkspace.documents,
        activeWorkspace.scope,
        folderId,
        mode
      );
      if (!localRes.ok) {
        return { ok: false, error: localRes.error };
      }

      try {
        await postDirectoryAction({
          action: "delete",
          folders: activeWorkspace.folders,
          documents: activeWorkspace.documents,
          scope: activeWorkspace.scope,
          folderId,
          deleteMode: mode,
        });
      } catch (err) {
        if (err instanceof ApiClientError && err.status >= 400 && err.status < 500) {
          return { ok: false, error: err.message };
        }
      }

      const {
        folders: nextFolders,
        documents: nextDocuments,
        scope: nextScope,
        removedFolderIds,
        removedDocumentIds,
      } = localRes.data;

      updateActiveWorkspace((ws) => ({
        ...ws,
        folders: nextFolders,
        documents: nextDocuments,
        scope: nextScope,
      }));

      if (
        selectedVaultDocId &&
        removedDocumentIds.includes(selectedVaultDocId)
      ) {
        setSelectedVaultDocId(nextDocuments[0]?.id ?? null);
      }

      if (user && removedDocumentIds.length > 0) {
        removedDocumentIds.forEach((docId) => {
          void deleteDocumentFromFirestore(activeWorkspace.id, docId).catch(
            () => {
              // Non-fatal cleanup
            }
          );
        });
      }

      return { ok: true, removedFolderIds, removedDocumentIds };
    },
    [
      activeWorkspace.documents,
      activeWorkspace.folders,
      activeWorkspace.id,
      activeWorkspace.scope,
      selectedVaultDocId,
      updateActiveWorkspace,
      user,
    ]
  );

  const uploadFiles = useCallback(
    (files: FileList, targetFolderId: string | null = null) => {
      const fileArray = Array.from(files);
      if (fileArray.length === 0) return;

      const normalizedTarget =
        targetFolderId && targetFolderId !== "__root__" ? targetFolderId : null;

      // Detect OS directory import (webkitRelativePath with nested segments)
      const relativePaths = fileArray.map(
        (f) => (f as File & { webkitRelativePath?: string }).webkitRelativePath ?? ""
      );
      const hasRelativeHierarchy = relativePaths.some(
        (p) => p.includes("/") && p.split("/").filter(Boolean).length > 1
      );

      let workingFolders = activeWorkspace.folders;
      let folderIdPerFile: (string | null)[] = fileArray.map(() => normalizedTarget);

      if (hasRelativeHierarchy) {
        const planned = planRelativePathFolders(
          activeWorkspace.folders,
          normalizedTarget,
          relativePaths
        );
        workingFolders = planned.folders;
        folderIdPerFile = relativePaths.map(
          (rel) => planned.pathToFolderId.get(rel) ?? normalizedTarget
        );
        if (planned.createdFolders.length > 0) {
          updateActiveWorkspace((ws) => ({
            ...ws,
            folders: workingFolders,
            documents: refreshDocumentFolderPaths(ws.documents, workingFolders),
          }));
          toast.info(
            `${toPersianDigits(planned.createdFolders.length)} زیرپوشه مطابق ساختار پوشه محلی ساخته شد.`
          );
        }
        if (planned.warnings.length > 0) {
          toast.warning(planned.warnings[0]);
        }
      } else {
        // Direct file upload into normalizedTarget: check upload policy before inserting placeholders
        const policy = canUploadToFolder(normalizedTarget, workingFolders);
        if (!policy.allowed) {
          toast.error(
            policy.reason ??
              "بارگذاری فایل در این پوشه غیرفعال است؛ زیرپوشه‌ای مجاز انتخاب کنید."
          );
          return;
        }
      }

      let blockedCount = 0;

      fileArray.forEach((file, index) => {
        const destFolderId = folderIdPerFile[index] ?? null;
        const policy = canUploadToFolder(destFolderId, workingFolders);
        if (!policy.allowed) {
          blockedCount += 1;
          return;
        }

        const format = guessFormat(file.name);
        const placeholderId = `doc-up-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`;
        const destFolderPath =
          getFolderPath(destFolderId, workingFolders) || undefined;

        // Insert immediate indexing indicator while server parses binary Excel/CSV/DOCX/PDF/Image natively
        const pendingDoc: SourceDocument = {
          id: placeholderId,
          title: file.name,
          format,
          folderId: destFolderId,
          folderPath: destFolderPath,
          status: "indexing",
          progressPercent: 35,
          sizeBytes: file.size || 1024,
          updatedAt: "در حال پارس و استخراج…",
          chunkingPolicyVersion: PERSIAN_CHUNKING_POLICY_VERSION,
          summary: `در حال پارس واقعی قالب ${format.toUpperCase()} و استخراج جداول و فکت‌های عددی…`,
          chunks: [],
        };

        updateActiveWorkspace((ws) => ({
          ...ws,
          documents: [pendingDoc, ...ws.documents],
        }));
        setSelectedVaultDocId(placeholderId);

        void postUploadBinaryFile({
          file,
          folderId: destFolderId,
          folders: workingFolders,
          ragConfig,
          airGapped,
        })
          .then((res) => {
            updateActiveWorkspace((ws) => ({
              ...ws,
              documents: ws.documents.map((d) =>
                d.id === placeholderId
                  ? {
                      ...res.document,
                      id: placeholderId,
                      folderId: destFolderId,
                      folderPath:
                        res.document.folderPath ??
                        (getFolderPath(destFolderId, ws.folders) || undefined),
                    }
                  : d
              ),
            }));
            const extraBits = [
              res.tableCount ? `${toPersianDigits(res.tableCount)} جدول` : "",
              res.factCount ? `${toPersianDigits(res.factCount)} فکت عددی` : "",
              res.pageCount ? `${toPersianDigits(res.pageCount)} صفحه` : "",
            ]
              .filter(Boolean)
              .join(" · ");
            toast.success(
              `سند «${file.name}» با موفقیت پارس و نمایه شد${extraBits ? ` (${extraBits})` : ""}.`
            );
          })
          .catch((err) => {
            const msg =
              err instanceof ApiClientError
                ? err.message
                : `خطا در پارس فایل «${file.name}».`;
            if (err instanceof ApiClientError && err.status === 403) {
              // Remove rejected placeholder if server blocked upload policy
              updateActiveWorkspace((ws) => ({
                ...ws,
                documents: ws.documents.filter((d) => d.id !== placeholderId),
              }));
              toast.error(msg);
              return;
            }
            updateActiveWorkspace((ws) => ({
              ...ws,
              documents: ws.documents.map((d) =>
                d.id === placeholderId
                  ? {
                      ...d,
                      status: "failed",
                      errorReason: msg,
                      updatedAt: "خطا در پردازش",
                    }
                  : d
              ),
            }));
            toast.error(msg);
          });
      });

      if (blockedCount > 0) {
        toast.error(
          `${toPersianDigits(blockedCount)} فایل به دلیل قفل بودن بارگذاری در پوشه مقصد رد شد.`
        );
      }
    },
    [activeWorkspace.folders, airGapped, ragConfig, updateActiveWorkspace]
  );

  // API-backed PDF / Office Transform
  const runTransform = useCallback(
    async (
      operation: TransformOperation,
      docIds: string[],
      customTitle?: string
    ): Promise<boolean> => {
      const sourceDocs = activeWorkspace.documents.filter((d) =>
        docIds.includes(d.id)
      );
      const targetDocs =
        sourceDocs.length > 0 ? sourceDocs : activeWorkspace.documents.slice(0, 2);

      if (targetDocs.length === 0) {
        toast.error("سندی برای اجرای تبدیل در این فضای کاری موجود نیست.");
        return false;
      }

      const normalizeTransformedDoc = (
        doc: SourceDocument,
        wsFolders: FolderItem[]
      ): SourceDocument => {
        const safeFolderId =
          doc.folderId && canUploadToFolder(doc.folderId, wsFolders).allowed
            ? doc.folderId
            : null;
        const [refreshed] = refreshDocumentFolderPaths(
          [{ ...doc, folderId: safeFolderId, origin: "workspace" }],
          wsFolders
        );
        return refreshed;
      };

      setIsTransformingDoc(true);
      try {
        const res = await postTransformDocuments({
          operation,
          customTitle,
          documents: targetDocs,
        });
        updateActiveWorkspace((ws) => ({
          ...ws,
          documents: [normalizeTransformedDoc(res.document, ws.folders), ...ws.documents],
        }));
        setSelectedVaultDocId(res.document.id);
        return true;
      } catch {
        const fallback = createTransformedDocument(
          operation,
          targetDocs,
          customTitle
        );
        updateActiveWorkspace((ws) => ({
          ...ws,
          documents: [normalizeTransformedDoc(fallback, ws.folders), ...ws.documents],
        }));
        setSelectedVaultDocId(fallback.id);
        return true;
      } finally {
        setIsTransformingDoc(false);
      }
    },
    [activeWorkspace.documents, updateActiveWorkspace]
  );

  const deleteDocument = useCallback(
    (docId: string) => {
      const target = activeWorkspace.documents.find((d) => d.id === docId);
      const wsId = activeWorkspace.id;
      updateActiveWorkspace((ws) => ({
        ...ws,
        documents: ws.documents.filter((d) => d.id !== docId),
      }));
      if (selectedVaultDocId === docId) {
        setSelectedVaultDocId(null);
      }
      if (uid) {
        void deleteDocumentFromFirestore(wsId, docId).catch(() => {
          // Structured error logged in repository
        });
      }
      if (target) {
        toast.info(`سند «${target.title}» از کتابخانه حذف شد.`);
      }
    },
    [activeWorkspace.documents, activeWorkspace.id, selectedVaultDocId, uid, updateActiveWorkspace]
  );

  // API-backed Studio Artifact generation
  const generateArtifact = useCallback(
    async (kind: ArtifactKind, title: string): Promise<StudioArtifact> => {
      setIsGeneratingArtifact(true);
      try {
        const res = await postGenerateArtifact({
          kind,
          title,
          documents: resolvedScope.readyDocs,
        });
        updateActiveWorkspace((ws) => ({
          ...ws,
          artifacts: [res.artifact, ...ws.artifacts],
        }));
        return res.artifact;
      } catch {
        const created = synthesizeArtifactFromDocs(
          kind,
          title,
          resolvedScope.readyDocs
        );
        updateActiveWorkspace((ws) => ({
          ...ws,
          artifacts: [created, ...ws.artifacts],
        }));
        return created;
      } finally {
        setIsGeneratingArtifact(false);
      }
    },
    [resolvedScope.readyDocs, updateActiveWorkspace]
  );

  const regenerateArtifact = useCallback(
    async (artifact: StudioArtifact): Promise<StudioArtifact> => {
      return generateArtifact(artifact.kind, `${artifact.title} (نسخه تازه)`);
    },
    [generateArtifact]
  );

  const renameArtifact = useCallback(
    (artifactId: string, newTitle: string) => {
      updateActiveWorkspace((ws) => ({
        ...ws,
        artifacts: ws.artifacts.map((a) =>
          a.id === artifactId ? { ...a, title: newTitle } : a
        ),
      }));
    },
    [updateActiveWorkspace]
  );

  const deleteArtifact = useCallback(
    (artifactId: string) => {
      updateActiveWorkspace((ws) => ({
        ...ws,
        artifacts: ws.artifacts.filter((a) => a.id !== artifactId),
      }));
    },
    [updateActiveWorkspace]
  );

  // Jobs & Redline handlers (API-backed questionnaire)
  const decideClause = useCallback(
    (clauseId: string, decision: RedlineDecision) => {
      updateActiveWorkspace((ws) => ({
        ...ws,
        redlines: applyRedlineDecision(ws.redlines, clauseId, decision),
      }));
    },
    [updateActiveWorkspace]
  );

  const resetRedlines = useCallback(() => {
    updateActiveWorkspace((ws) => ({
      ...ws,
      redlines: INITIAL_REDLINE_CLAUSES,
    }));
  }, [updateActiveWorkspace]);

  const runQuestionnaire = useCallback(async () => {
    setIsRunningQuestionnaire(true);
    try {
      const res = await postRunQuestionnaire({
        rows: activeWorkspace.questionnaireRows,
        documents: resolvedScope.readyDocs,
      });
      updateActiveWorkspace((ws) => ({
        ...ws,
        questionnaireRows: res.rows,
      }));
    } catch {
      updateActiveWorkspace((ws) => ({
        ...ws,
        questionnaireRows: runSecurityQuestionnaire(
          ws.questionnaireRows,
          resolvedScope.readyDocs
        ),
      }));
    } finally {
      setIsRunningQuestionnaire(false);
    }
  }, [
    activeWorkspace.questionnaireRows,
    resolvedScope.readyDocs,
    updateActiveWorkspace,
  ]);

  const toggleConfirmRow = useCallback(
    (rowId: string) => {
      updateActiveWorkspace((ws) => ({
        ...ws,
        questionnaireRows: ws.questionnaireRows.map((r) =>
          r.id === rowId ? { ...r, confirmed: !r.confirmed } : r
        ),
      }));
    },
    [updateActiveWorkspace]
  );

  const confirmAllSuggestions = useCallback(() => {
    updateActiveWorkspace((ws) => ({
      ...ws,
      questionnaireRows: confirmAllQuestionnaireSuggestions(
        ws.questionnaireRows
      ),
    }));
  }, [updateActiveWorkspace]);

  const importJobPack = useCallback((fileName: string) => {
    setJobPacks((prev) => [
      ...prev,
      {
        id: `pack-${Date.now()}`,
        name: fileName.replace(/\.zip$/i, ""),
        kind: "word-clauses/1",
        version: "۱.۰",
        description: "بسته وظیفه سفارشی واردشده توسط کاربر.",
        installedAt: "هم‌اکنون",
      },
    ]);
  }, []);

  // Settings & Connections (API-backed testConnection & system updates)
  const toggleAirGapped = useCallback((enabled: boolean) => {
    setAirGapped(enabled);
    if (enabled) {
      setSelectedModelsBySlot((prev) =>
        prev.text_gen === "gemini-4-hydrogen"
          ? { ...prev, text_gen: "qwen3-8b-local" }
          : prev
      );
    }
  }, []);

  const selectModelForSlot = useCallback((slot: ModelSlot, modelId: string) => {
    setSelectedModelsBySlot((prev) => ({
      ...prev,
      [slot]: modelId,
    }));
  }, []);

  const addConnection = useCallback(
    (conn: Omit<ApiConnection, "id" | "status">) => {
      setConnections((prev) => [
        ...prev,
        { ...conn, id: `conn-${Date.now()}`, status: "untested" },
      ]);
    },
    []
  );

  const testConnection = useCallback(
    async (id: string) => {
      const target = connections.find((c) => c.id === id);
      if (!target) return;
      setTestingConnectionId(id);
      try {
        const result = await postTestConnection({
          name: target.name,
          baseUrl: target.baseUrl,
          kind: target.kind,
          airGapped,
        });
        setConnections((prev) =>
          prev.map((c) =>
            c.id === id ? { ...c, status: result.status } : c
          )
        );
        if (result.status === "connected") {
          toast.success(result.message);
        } else {
          toast.warning(result.message);
        }
      } catch (err) {
        setConnections((prev) =>
          prev.map((c) => (c.id === id ? { ...c, status: "error" } : c))
        );
        toast.error(
          err instanceof ApiClientError
            ? err.message
            : "آزمایش اتصال با خطا مواجه شد."
        );
      } finally {
        setTestingConnectionId(null);
      }
    },
    [connections, airGapped]
  );

  const toggleConnection = useCallback((id: string) => {
    setConnections((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
  }, []);

  const deleteConnection = useCallback((id: string) => {
    setConnections((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const toggleEgressHost = useCallback((id: string) => {
    setEgressHosts((prev) =>
      prev.map((h) => (h.id === id ? { ...h, allowed: !h.allowed } : h))
    );
  }, []);

  const togglePlugin = useCallback((id: string) => {
    setPlugins((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
    );
  }, []);

  const addCustomPlugin = useCallback(
    (name: string, url: string, description: string) => {
      setPlugins((prev) => [
        ...prev,
        {
          id: `pl-${Date.now()}`,
          name,
          url,
          description,
          transport: "MCP · Streamable HTTP",
          enabled: true,
          verified: false,
        },
      ]);
    },
    []
  );

  const checkSystemUpdates = useCallback(async () => {
    const status = await fetchSystemStatus();
    setSystemStatus(status);
    return status;
  }, []);

  // Persian RAG Config, URL+Dimensions Embedding Probe, Zero-Downtime Re-embed & Eval
  const updateRagConfig = useCallback(
    (updater: (prev: PersianRagConfig) => PersianRagConfig) => {
      setRagConfig((prev) => updater(prev));
    },
    []
  );

  const setRagProfile = useCallback((profile: RagProfile) => {
    setRagConfig((prev) => ({
      ...prev,
      profile,
      topK: profile === "max_precision" ? 6 : profile === "fast" ? 4 : 5,
    }));
  }, []);

  const probeEmbeddingEndpointAction = useCallback(
    async (draft: {
      runnerKind: EmbeddingRunnerKind;
      baseUrl: string;
      modelId: string;
      dimensions: number;
      sendDimensionsParam: boolean;
      queryPrefix?: string;
      documentPrefix?: string;
    }): Promise<EmbedProbeApiResponse> => {
      setIsProbingEmbedding(true);
      try {
        return await postProbeEmbedding({ ...draft, airGapped });
      } finally {
        setIsProbingEmbedding(false);
      }
    },
    [airGapped]
  );

  const buildAndActivateEmbeddingIndex = useCallback(
    async (draft: {
      label: string;
      runnerKind: EmbeddingRunnerKind;
      baseUrl: string;
      modelId: string;
      dimensions: number;
      sendDimensionsParam: boolean;
      cosineFloor: number;
      queryPrefix?: string;
      documentPrefix?: string;
      maxTokens: number;
    }) => {
      setIsReembedding(true);
      // 1. Construct the `building` index synchronously BEFORE state update (safe under React 19 concurrent batching)
      const { newIndex } = createBuildingIndex(ragConfig, {
        ...draft,
        semanticWeight: 0.65,
      });
      const createdIndexId = newIndex.id;

      setRagConfig((prev) => ({
        ...prev,
        embeddingIndexes: [newIndex, ...prev.embeddingIndexes],
      }));

      const rollbackBuildingIndex = () => {
        setRagConfig((prev) => ({
          ...prev,
          embeddingIndexes: prev.embeddingIndexes.filter(
            (idx) => idx.id !== createdIndexId
          ),
        }));
      };

      try {
        const allWorkspaceDocs = workspaces.flatMap((ws) => ws.documents);
        const combinedDocs: SourceDocument[] = [
          ...allWorkspaceDocs,
          ...globalLibrary.documents,
        ];

        if (draft.runnerKind === "local_lexical_fallback") {
          setRagConfig((prev) =>
            promoteIndexAtomically(
              prev,
              createdIndexId,
              combinedDocs.reduce((acc, d) => acc + d.chunks.length, 0)
            )
          );
          toast.success("ایندکس واژگانی بدون بردار فعال شد.");
          return;
        }

        const res = await postReembedWorkspace({
          documents: combinedDocs,
          targetIndex: newIndex,
          airGapped,
        });

        if (res.ok) {
          const updatedById = new Map(res.documents.map((doc) => [doc.id, doc]));
          setWorkspaces((prev) =>
            prev.map((ws) => ({
              ...ws,
              documents: ws.documents.map((d) => updatedById.get(d.id) ?? d),
            }))
          );
          setGlobalLibrary((prev) => ({
            ...prev,
            documents: prev.documents.map((d) => {
              const updated = updatedById.get(d.id);
              return updated
                ? {
                    ...updated,
                    origin: "global",
                    originLabel: "مخزن سراسری",
                  }
                : d;
            }),
          }));
          setRagConfig((prev) =>
            promoteIndexAtomically(
              {
                ...prev,
                embeddingIndexes: prev.embeddingIndexes.map((idx) =>
                  idx.id === createdIndexId
                    ? { ...idx, dimensions: res.actualDimensions }
                    : idx
                ),
              },
              createdIndexId,
              res.embeddedChunkCount
            )
          );
          toast.success(
            `ایندکس جدید (${toPersianDigits(res.actualDimensions)} بُعدی) با ${toPersianDigits(res.embeddedChunkCount)} قطعه (تمام فضاهای کاری + مخزن سراسری) ساخته و بدون قطعی فعال شد.`
          );
        } else {
          rollbackBuildingIndex();
          toast.warning(
            res.error ??
              "درگاه امبدینگ در دسترس نبود؛ ایندکس قبلی بدون قطعی فعال باقی ماند."
          );
        }
      } catch (err) {
        rollbackBuildingIndex();
        toast.warning(
          err instanceof ApiClientError
            ? `${err.message} (ایندکس قبلی بدون قطعی فعال باقی ماند.)`
            : "بازبرداری‌سازی انجام نشد؛ ایندکس قبلی بدون قطعی فعال باقی ماند."
        );
      } finally {
        setIsReembedding(false);
      }
    },
    [
      airGapped,
      globalLibrary.documents,
      ragConfig,
      workspaces,
    ]
  );

  const activateExistingEmbeddingIndex = useCallback((indexId: string) => {
    setRagConfig((prev) => promoteIndexAtomically(prev, indexId));
    toast.success("ایندکس برداری انتخاب‌شده فعال شد.");
  }, []);

  const runPersianEvalAction = useCallback(async () => {
    setIsRunningEval(true);
    try {
      const res = await postRunPersianEval({ ragConfig, airGapped });
      setLastEvalReport(res.report);
      toast.success(
        `بنچمارک فارسی کامل شد · امتیاز کل: ${toPersianDigits(res.report.overallScore)} از ۱۰۰`
      );
      return res.report;
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "اجرای بنچمارک ارزیابی فارسی با خطا مواجه شد."
      );
      return null;
    } finally {
      setIsRunningEval(false);
    }
  }, [airGapped, ragConfig]);

  return {
    darkMode,
    toggleTheme,
    workspaces,
    activeWorkspace,
    globalLibrary,
    selectedGlobalDocId,
    setSelectedGlobalDocId,
    effectiveThreadId,
    setActiveThreadId,
    selectedVaultDocId,
    setSelectedVaultDocId,
    resolvedScope,
    effectiveCorpus,
    systemStatus,
    // Async pending flags
    isSending,
    isGeneratingArtifact,
    isTransformingDoc,
    isRunningQuestionnaire,
    testingConnectionId,
    // Settings
    airGapped,
    toggleAirGapped,
    selectedModelsBySlot,
    selectModelForSlot,
    connections,
    addConnection,
    testConnection,
    toggleConnection,
    deleteConnection,
    egressHosts,
    toggleEgressHost,
    searxUrl,
    setSearxUrl,
    officeSupportEnabled,
    setOfficeSupportEnabled,
    plugins,
    togglePlugin,
    addCustomPlugin,
    jobPacks,
    importJobPack,
    reduceMotion,
    setReduceMotion,
    checkSystemUpdates,
    // Persian RAG Engine
    ragConfig,
    updateRagConfig,
    setRagProfile,
    lastEvalReport,
    isProbingEmbedding,
    isReembedding,
    isRunningEval,
    probeEmbeddingEndpointAction,
    buildAndActivateEmbeddingIndex,
    activateExistingEmbeddingIndex,
    runPersianEvalAction,
    // Workspace CRUD & Zero-Knowledge Security
    selectWorkspace,
    createWorkspace,
    renameActiveWorkspace,
    deleteWorkspace,
    rotateActiveWorkspaceEncryptionKey,
    wipeEncryptedLocalCache,
    // Scope & Global Workspace Policy
    toggleDocumentScope,
    toggleFolderScope,
    toggleAllScope,
    focusScopeOnDocument,
    toggleWorkspaceGlobalLibrary,
    toggleWorkspaceGlobalScopeAll,
    toggleWorkspaceGlobalFolderScope,
    toggleWorkspaceGlobalDocScope,
    toggleThreadGlobalLibrary,
    // Global Library Actions
    ...globalActions,
    // Research
    createThread,
    renameThread,
    deleteThread,
    sendMessage,
    stopGenerating,
    retryLastMessage,
    decideAgentStep,
    // Vault
    addNote,
    editNote,
    renameDocument,
    moveDocumentToFolder,
    retryOrCompleteDocument,
    importWebLinkViaApi,
    searchSearxViaApi,
    addFolder,
    updateFolder,
    toggleFolderUploadPolicy,
    deleteFolder,
    uploadFiles,
    runTransform,
    deleteDocument,
    // Studio
    generateArtifact,
    regenerateArtifact,
    renameArtifact,
    deleteArtifact,
    // Jobs & Redline
    decideClause,
    resetRedlines,
    runQuestionnaire,
    toggleConfirmRow,
    confirmAllSuggestions,
  };
}
