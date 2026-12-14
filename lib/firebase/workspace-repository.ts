"use client";

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import {
  handleFirestoreError,
  OperationType,
} from "@/lib/firebase/firestore-errors";
import {
  refreshDocumentFolderPaths,
  sanitizeFoldersInput,
} from "@/lib/directory-tree";
import {
  buildRecordAad,
  decryptJsonWithDek,
  encryptJsonWithDek,
  isEncryptedEnvelope,
} from "@/lib/vault-crypto/envelope";
import type {
  DocumentChunk,
  ExtractedFact,
  ExtractedTable,
  FolderItem,
  PersianRagConfig,
  ResearchMessage,
  ResearchThread,
  SourceDocument,
  WorkspaceRecord,
} from "@/lib/types";

const TABLE_SHARD_SIZE = 500;
const MAX_TABLE_SHARDS = 20;
const ENCRYPTED_PLACEHOLDER = "[رمزنگاری‌شده]";

export interface VaultEncryptionContext {
  workspaceDeks: Map<string, CryptoKey>;
  keyVersion: number;
}

// Tracks document paths known to already exist in Firestore so updates omit `createdAt`
// and preserve `existing().createdAt` as enforced by firestore.rules.
const knownFirestoreDocPaths = new Set<string>();

/** Clears the cached Firestore document-existence map when switching or signing out of an account. */
export function clearKnownFirestoreDocPaths(): void {
  knownFirestoreDocPaths.clear();
}

export function sanitizeFirestoreId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 110);
  return cleaned || `${fallbackPrefix}_${Date.now()}`;
}

/** Recursively strips undefined keys so Firestore never rejects optional nested fields. */
function deepStripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => deepStripUndefined(item)) as unknown as T;
  }
  if (
    value &&
    typeof value === "object" &&
    Object.getPrototypeOf(value) === Object.prototype
  ) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = deepStripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

async function tryDecryptEnvelope<T>(
  dek: CryptoKey | undefined,
  rawEnvelope: unknown,
  aad: string
): Promise<T | null> {
  if (!dek || !isEncryptedEnvelope(rawEnvelope)) return null;
  try {
    return await decryptJsonWithDek<T>(dek, rawEnvelope, aad);
  } catch {
    return null;
  }
}

interface RawTableShard {
  id: string;
  parentTableId: string;
  shardIndex: number;
  documentId: string;
  documentTitle: string;
  sheetName?: string;
  headers: string[];
  rows: Record<string, string>[];
  rowCount: number;
  truncatedRows?: number;
  currencyUnit?: string;
  jalaliDate?: string;
  isoDate?: string;
}

/**
 * Loads all workspaces owned by the authenticated user along with their subcollections
 * (documents, chunks, sharded tables, facts, threads), transparently decrypting AES-256-GCM
 * `encryptedPayload` envelopes when a Zero-Knowledge Vault DEK is present.
 */
export async function loadUserWorkspacesFromFirestore(
  uid: string,
  vaultContext?: VaultEncryptionContext
): Promise<{ workspaces: WorkspaceRecord[]; ragConfig?: PersianRagConfig }> {
  const wsPath = `users/${uid}/workspaces`;
  let wsDocs;
  try {
    const wsQuery = query(
      collection(db, wsPath),
      where("ownerId", "==", uid),
      limit(20)
    );
    wsDocs = await getDocs(wsQuery);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, wsPath);
  }

  if (wsDocs.empty) {
    return { workspaces: [] };
  }

  let latestRagConfig: PersianRagConfig | undefined;
  const workspaces: WorkspaceRecord[] = [];

  for (const wsSnap of wsDocs.docs) {
    const wsData = wsSnap.data();
    const wsId = wsSnap.id;
    const dek = vaultContext?.workspaceDeks.get(wsId);
    knownFirestoreDocPaths.add(`${wsPath}/${wsId}`);
    if (wsData.ragConfig && !latestRagConfig) {
      latestRagConfig = wsData.ragConfig as PersianRagConfig;
    }

    const decryptedWs = await tryDecryptEnvelope<{
      name?: string;
      description?: string;
      folders?: FolderItem[];
      scope?: WorkspaceRecord["scope"];
      globalLibraryPolicy?: WorkspaceRecord["globalLibraryPolicy"];
    }>(
      dek,
      wsData.encryptedPayload,
      buildRecordAad(uid, wsId, "workspaces", wsId)
    );

    const docsPath = `${wsPath}/${wsId}/documents`;
    const chunksPath = `${wsPath}/${wsId}/chunks`;
    const tablesPath = `${wsPath}/${wsId}/tables`;
    const factsPath = `${wsPath}/${wsId}/facts`;
    const threadsPath = `${wsPath}/${wsId}/threads`;

    try {
      const [docsSnap, chunksSnap, tablesSnap, factsSnap, threadsSnap] =
        await Promise.all([
          getDocs(
            query(collection(db, docsPath), where("ownerId", "==", uid), limit(150))
          ),
          getDocs(
            query(collection(db, chunksPath), where("ownerId", "==", uid), limit(1000))
          ),
          getDocs(
            query(collection(db, tablesPath), where("ownerId", "==", uid), limit(250))
          ),
          getDocs(
            query(collection(db, factsPath), where("ownerId", "==", uid), limit(1500))
          ),
          getDocs(
            query(collection(db, threadsPath), where("ownerId", "==", uid), limit(50))
          ),
        ]);

      const chunksByDoc = new Map<string, DocumentChunk[]>();
      for (const d of chunksSnap.docs) {
        knownFirestoreDocPaths.add(`${chunksPath}/${d.id}`);
        const data = d.data();
        const chunkId = String(data.id ?? d.id);
        const docId = String(data.documentId ?? "");
        const dec = await tryDecryptEnvelope<{
          section?: string;
          pageLabel?: string;
          text?: string;
          headingPath?: string;
          llmContext?: string;
          embedding?: number[];
          crossReferences?: string[];
        }>(
          dek,
          data.encryptedPayload,
          buildRecordAad(uid, wsId, "chunks", chunkId)
        );
        const arr = chunksByDoc.get(docId) ?? [];
        arr.push({
          id: chunkId,
          section: String(dec?.section ?? data.section ?? ""),
          pageLabel: String(dec?.pageLabel ?? data.pageLabel ?? ""),
          text: String(dec?.text ?? data.text ?? ""),
          position: typeof data.position === "number" ? data.position : undefined,
          startLine: typeof data.startLine === "number" ? data.startLine : undefined,
          endLine: typeof data.endLine === "number" ? data.endLine : undefined,
          headingPath:
            typeof (dec?.headingPath ?? data.headingPath) === "string"
              ? (dec?.headingPath ?? data.headingPath)
              : undefined,
          llmContext:
            typeof (dec?.llmContext ?? data.llmContext) === "string"
              ? (dec?.llmContext ?? data.llmContext)
              : undefined,
          embeddingIndexId:
            typeof data.embeddingIndexId === "string"
              ? data.embeddingIndexId
              : undefined,
          embedding: Array.isArray(dec?.embedding)
            ? dec.embedding
            : Array.isArray(data.embedding)
              ? (data.embedding as number[])
              : undefined,
          isTable: typeof data.isTable === "boolean" ? data.isTable : undefined,
          crossReferences: Array.isArray(dec?.crossReferences)
            ? dec.crossReferences
            : Array.isArray(data.crossReferences)
              ? (data.crossReferences as string[])
              : undefined,
        });
        chunksByDoc.set(docId, arr);
      }

      // Reassemble sharded tables cleanly sorted by shardIndex
      const shardsByParent = new Map<string, RawTableShard[]>();
      for (const d of tablesSnap.docs) {
        knownFirestoreDocPaths.add(`${tablesPath}/${d.id}`);
        const data = d.data();
        const shardId = String(data.id ?? d.id);
        const docId = String(data.documentId ?? "");
        const parentTableId =
          typeof data.parentTableId === "string" && data.parentTableId
            ? data.parentTableId
            : shardId;
        const dec = await tryDecryptEnvelope<{
          documentTitle?: string;
          sheetName?: string;
          headers?: string[];
          rows?: Record<string, string>[];
          currencyUnit?: string;
          jalaliDate?: string;
          isoDate?: string;
        }>(
          dek,
          data.encryptedPayload,
          buildRecordAad(uid, wsId, "tables", shardId)
        );
        const key = `${docId}::${parentTableId}`;
        const list = shardsByParent.get(key) ?? [];
        list.push({
          id: shardId,
          parentTableId,
          shardIndex: typeof data.shardIndex === "number" ? data.shardIndex : 0,
          documentId: docId,
          documentTitle: String(dec?.documentTitle ?? data.documentTitle ?? ""),
          sheetName:
            typeof (dec?.sheetName ?? data.sheetName) === "string"
              ? (dec?.sheetName ?? data.sheetName)
              : undefined,
          headers: Array.isArray(dec?.headers)
            ? dec.headers
            : Array.isArray(data.headers)
              ? (data.headers as string[])
              : [],
          rows: Array.isArray(dec?.rows)
            ? dec.rows
            : Array.isArray(data.rows)
              ? (data.rows as Record<string, string>[])
              : [],
          rowCount: typeof data.rowCount === "number" ? data.rowCount : 0,
          truncatedRows:
            typeof data.truncatedRows === "number" ? data.truncatedRows : undefined,
          currencyUnit:
            typeof (dec?.currencyUnit ?? data.currencyUnit) === "string"
              ? (dec?.currencyUnit ?? data.currencyUnit)
              : undefined,
          jalaliDate:
            typeof (dec?.jalaliDate ?? data.jalaliDate) === "string"
              ? (dec?.jalaliDate ?? data.jalaliDate)
              : undefined,
          isoDate:
            typeof (dec?.isoDate ?? data.isoDate) === "string"
              ? (dec?.isoDate ?? data.isoDate)
              : undefined,
        });
        shardsByParent.set(key, list);
      }

      const tablesByDoc = new Map<string, ExtractedTable[]>();
      for (const shards of shardsByParent.values()) {
        shards.sort((a, b) => a.shardIndex - b.shardIndex);
        const first = shards[0];
        const mergedRows = shards.flatMap((s) => s.rows);
        const arr = tablesByDoc.get(first.documentId) ?? [];
        arr.push({
          id: first.parentTableId,
          documentId: first.documentId,
          documentTitle: first.documentTitle,
          sheetName: first.sheetName,
          headers: first.headers,
          rows: mergedRows,
          rowCount: Math.max(first.rowCount, mergedRows.length),
          truncatedRows: first.truncatedRows,
          currencyUnit: first.currencyUnit,
          jalaliDate: first.jalaliDate,
          isoDate: first.isoDate,
        });
        tablesByDoc.set(first.documentId, arr);
      }

      const factsByDoc = new Map<string, ExtractedFact[]>();
      for (const d of factsSnap.docs) {
        knownFirestoreDocPaths.add(`${factsPath}/${d.id}`);
        const data = d.data();
        const factId = String(data.id ?? d.id);
        const docId = String(data.documentId ?? "");
        const dec = await tryDecryptEnvelope<{
          documentTitle?: string;
          metric?: string;
          entity?: string;
          numericValue?: number;
          rawValueText?: string;
          unit?: string;
          currency?: string;
          jalaliDate?: string;
          isoDate?: string;
          fiscalPeriod?: string;
        }>(
          dek,
          data.encryptedPayload,
          buildRecordAad(uid, wsId, "facts", factId)
        );
        const arr = factsByDoc.get(docId) ?? [];
        arr.push({
          id: factId,
          documentId: docId,
          documentTitle: String(dec?.documentTitle ?? data.documentTitle ?? ""),
          chunkId: typeof data.chunkId === "string" ? data.chunkId : undefined,
          metric: String(dec?.metric ?? data.metric ?? ""),
          entity:
            typeof (dec?.entity ?? data.entity) === "string"
              ? (dec?.entity ?? data.entity)
              : undefined,
          numericValue: Number(dec?.numericValue ?? data.numericValue ?? 0),
          rawValueText: String(dec?.rawValueText ?? data.rawValueText ?? ""),
          unit:
            typeof (dec?.unit ?? data.unit) === "string"
              ? (dec?.unit ?? data.unit)
              : undefined,
          currency:
            typeof (dec?.currency ?? data.currency) === "string"
              ? (dec?.currency ?? data.currency)
              : undefined,
          jalaliDate:
            typeof (dec?.jalaliDate ?? data.jalaliDate) === "string"
              ? (dec?.jalaliDate ?? data.jalaliDate)
              : undefined,
          isoDate:
            typeof (dec?.isoDate ?? data.isoDate) === "string"
              ? (dec?.isoDate ?? data.isoDate)
              : undefined,
          fiscalPeriod:
            typeof (dec?.fiscalPeriod ?? data.fiscalPeriod) === "string"
              ? (dec?.fiscalPeriod ?? data.fiscalPeriod)
              : undefined,
          confidence:
            typeof data.confidence === "number" ? data.confidence : undefined,
        });
        factsByDoc.set(docId, arr);
      }

      const documents: SourceDocument[] = [];
      for (const d of docsSnap.docs) {
        knownFirestoreDocPaths.add(`${docsPath}/${d.id}`);
        const data = d.data();
        const id = String(data.id ?? d.id);
        const dec = await tryDecryptEnvelope<{
          title?: string;
          summary?: string;
          folderPath?: string;
          jalaliDate?: string;
          isoDate?: string;
          fiscalPeriod?: string;
          documentCategory?: string;
        }>(
          dek,
          data.encryptedPayload,
          buildRecordAad(uid, wsId, "documents", id)
        );
        const docChunks = (chunksByDoc.get(id) ?? []).sort(
          (a, b) => (a.position ?? 0) - (b.position ?? 0)
        );
        documents.push({
          id,
          title: String(dec?.title ?? data.title ?? "سند بدون عنوان"),
          format: data.format,
          folderId: typeof data.folderId === "string" ? data.folderId : null,
          folderPath:
            typeof (dec?.folderPath ?? data.folderPath) === "string"
              ? (dec?.folderPath ?? data.folderPath)
              : undefined,
          status: data.status ?? "ready",
          sizeBytes: typeof data.sizeBytes === "number" ? data.sizeBytes : 0,
          updatedAt: dek && data.encryptedPayload
            ? "رمزنگاری‌شده (E2E)"
            : "ذخیره‌شده در پایگاه داده",
          summary: String(dec?.summary ?? data.summary ?? ""),
          parseStrategy: data.parseStrategy,
          chunkingPolicyVersion: data.chunkingPolicyVersion,
          embeddingIndexId: data.embeddingIndexId,
          bidiWarning: data.bidiWarning,
          triageScore: data.triageScore,
          jalaliDate: dec?.jalaliDate ?? data.jalaliDate,
          isoDate: dec?.isoDate ?? data.isoDate,
          fiscalPeriod: dec?.fiscalPeriod ?? data.fiscalPeriod,
          documentCategory: dec?.documentCategory ?? data.documentCategory,
          supersedesDocId: data.supersedesDocId,
          extractedTables: tablesByDoc.get(id),
          extractedFacts: factsByDoc.get(id),
          chunks: docChunks,
        });
      }

      const threads: ResearchThread[] = [];
      for (const d of threadsSnap.docs) {
        knownFirestoreDocPaths.add(`${threadsPath}/${d.id}`);
        const data = d.data();
        const threadId = String(data.id ?? d.id);
        const dec = await tryDecryptEnvelope<{
          title?: string;
          includeGlobalLibrary?: boolean;
          messages?: ResearchMessage[];
        }>(
          dek,
          data.encryptedPayload,
          buildRecordAad(uid, wsId, "threads", threadId)
        );
        const rawIncludeGlobal =
          typeof dec?.includeGlobalLibrary === "boolean"
            ? dec.includeGlobalLibrary
            : typeof data.includeGlobalLibrary === "boolean"
              ? data.includeGlobalLibrary
              : undefined;
        threads.push({
          id: threadId,
          title: String(dec?.title ?? data.title ?? "گفت‌وگوی پژوهشی"),
          updatedAt: dek && data.encryptedPayload ? "رمزنگاری‌شده" : "ذخیره‌شده",
          mode: data.mode === "agentic" ? "agentic" : "grounded",
          includeGlobalLibrary: rawIncludeGlobal,
          messages: Array.isArray(dec?.messages)
            ? dec.messages
            : Array.isArray(data.messages)
              ? data.messages
              : [],
        });
      }

      const loadedFolders = sanitizeFoldersInput(
        Array.isArray(decryptedWs?.folders)
          ? decryptedWs.folders
          : Array.isArray(wsData.folders)
            ? wsData.folders
            : []
      );
      const syncedDocs = refreshDocumentFolderPaths(documents, loadedFolders);

      workspaces.push({
        id: wsId,
        name: String(decryptedWs?.name ?? wsData.name ?? "فضای کاری"),
        description: String(decryptedWs?.description ?? wsData.description ?? ""),
        updatedAt: dek && wsData.encryptedPayload ? "همگام‌سازی رمزنگاری‌شده" : "همگام‌سازی‌شده",
        folders: loadedFolders,
        documents: syncedDocs,
        scope: decryptedWs?.scope ??
          wsData.scope ?? {
            all: true,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: [],
          },
        globalLibraryPolicy:
          decryptedWs?.globalLibraryPolicy ??
          wsData.globalLibraryPolicy ?? {
            enabled: true,
            scope: {
              all: true,
              folderIds: [],
              excludedFolderIds: [],
              documentIds: [],
              excludedDocumentIds: [],
            },
          },
        threads:
          threads.length > 0
            ? threads
            : [
                {
                  id: `thread-${wsId}`,
                  title: "پژوهش تازه",
                  updatedAt: "هم‌اکنون",
                  mode: "grounded",
                  messages: [],
                },
              ],
        artifacts: [],
        redlines: [],
        questionnaireRows: [],
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, docsPath);
    }
  }

  return { workspaces, ragConfig: latestRagConfig };
}

/**
 * Persists a workspace record, its documents, subcollection chunks, sharded tables (>500 rows),
 * facts, and threads safely to Firestore. When `vaultContext` provides a workspace DEK, sensitive
 * content is encrypted client-side with AES-256-GCM + AAD before leaving the browser.
 */
export async function syncWorkspaceToFirestore(
  workspace: WorkspaceRecord,
  ragConfig: PersianRagConfig,
  vaultContext?: VaultEncryptionContext
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const uid = user.uid;
  const wsId = sanitizeFirestoreId(workspace.id, "ws");
  const wsDocPath = `users/${uid}/workspaces/${wsId}`;
  const wsRef = doc(db, "users", uid, "workspaces", wsId);
  const dek =
    vaultContext?.workspaceDeks.get(wsId) ??
    vaultContext?.workspaceDeks.get(workspace.id);
  const keyVersion = vaultContext?.keyVersion ?? 1;

  // Verify whether workspace doc already exists if not yet cached, so `createdAt` stays immutable
  if (!knownFirestoreDocPaths.has(wsDocPath)) {
    try {
      const existingSnap = await getDoc(wsRef);
      if (existingSnap.exists()) {
        knownFirestoreDocPaths.add(wsDocPath);
      }
    } catch {
      // Proceed with create path
    }
  }

  const wsExists = knownFirestoreDocPaths.has(wsDocPath);
  const wsUpdatePayload = dek
    ? deepStripUndefined({
        name: ENCRYPTED_PLACEHOLDER,
        description: "",
        folders: [],
        scope: {
          all: true,
          folderIds: [],
          excludedFolderIds: [],
          documentIds: [],
          excludedDocumentIds: [],
        },
        globalLibraryPolicy: {
          enabled: workspace.globalLibraryPolicy?.enabled !== false,
          scope: {
            all: true,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: [],
          },
        },
        ragConfig,
        encryptedPayload: await encryptJsonWithDek(
          dek,
          {
            name: (workspace.name || "فضای کاری").slice(0, 200),
            description: (workspace.description || "").slice(0, 1000),
            folders: workspace.folders.slice(0, 100),
            scope: workspace.scope,
            globalLibraryPolicy: workspace.globalLibraryPolicy,
          },
          buildRecordAad(uid, wsId, "workspaces", wsId),
          keyVersion
        ),
        updatedAt: serverTimestamp(),
      })
    : deepStripUndefined({
        name: (workspace.name || "فضای کاری").slice(0, 200),
        description: (workspace.description || "").slice(0, 1000),
        folders: workspace.folders.slice(0, 100),
        scope: workspace.scope,
        globalLibraryPolicy: workspace.globalLibraryPolicy,
        ragConfig,
        updatedAt: serverTimestamp(),
      });

  try {
    if (wsExists) {
      await setDoc(wsRef, wsUpdatePayload, { merge: true });
    } else {
      await setDoc(wsRef, {
        id: wsId,
        ownerId: uid,
        ...wsUpdatePayload,
        createdAt: serverTimestamp(),
      });
      knownFirestoreDocPaths.add(wsDocPath);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, wsDocPath);
  }

  // Batch write documents, chunks, sharded tables, facts, and threads in <= 350-op chunks
  let batch = writeBatch(db);
  let batchCount = 0;
  let pendingNewPaths: string[] = [];

  const flushBatch = async (pathHint: string) => {
    if (batchCount === 0) return;
    try {
      await batch.commit();
      for (const p of pendingNewPaths) {
        knownFirestoreDocPaths.add(p);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, pathHint);
    }
    batch = writeBatch(db);
    batchCount = 0;
    pendingNewPaths = [];
  };

  const enqueueUpsert = async (
    ref: ReturnType<typeof doc>,
    fullPath: string,
    immutableFields: Record<string, unknown>,
    mutableFields: Record<string, unknown>
  ) => {
    const exists = knownFirestoreDocPaths.has(fullPath);
    const cleanedMutable = deepStripUndefined({
      ...mutableFields,
      updatedAt: serverTimestamp(),
    });
    if (exists) {
      batch.set(ref, cleanedMutable, { merge: true });
    } else {
      batch.set(
        ref,
        deepStripUndefined({
          ...immutableFields,
          ...cleanedMutable,
          createdAt: serverTimestamp(),
        })
      );
      pendingNewPaths.push(fullPath);
    }
    batchCount += 1;
    if (batchCount >= 350) {
      await flushBatch(fullPath);
    }
  };

  for (const d of workspace.documents.slice(0, 150)) {
    const docId = sanitizeFirestoreId(d.id, "doc");
    const docPath = `${wsDocPath}/documents/${docId}`;
    const docMutable = dek
      ? {
          title: ENCRYPTED_PLACEHOLDER,
          folderId: d.folderId ? String(d.folderId).slice(0, 128) : null,
          status: d.status,
          sizeBytes: Math.max(0, Number(d.sizeBytes) || 0),
          summary: "",
          parseStrategy: d.parseStrategy?.slice(0, 64),
          chunkingPolicyVersion: d.chunkingPolicyVersion?.slice(0, 64),
          embeddingIndexId: d.embeddingIndexId?.slice(0, 128),
          bidiWarning: d.bidiWarning,
          triageScore: d.triageScore,
          supersedesDocId: d.supersedesDocId?.slice(0, 128),
          chunkCount: d.chunks.length,
          tableCount: d.extractedTables?.length ?? 0,
          factCount: d.extractedFacts?.length ?? 0,
          encryptedPayload: await encryptJsonWithDek(
            dek,
            {
              title: (d.title || "سند").slice(0, 250),
              summary: (d.summary || "").slice(0, 4000),
              folderPath: d.folderPath?.slice(0, 400),
              jalaliDate: d.jalaliDate?.slice(0, 32),
              isoDate: d.isoDate?.slice(0, 32),
              fiscalPeriod: d.fiscalPeriod?.slice(0, 64),
              documentCategory: d.documentCategory?.slice(0, 64),
            },
            buildRecordAad(uid, wsId, "documents", docId),
            keyVersion
          ),
        }
      : {
          title: (d.title || "سند").slice(0, 250),
          folderId: d.folderId ? String(d.folderId).slice(0, 128) : null,
          folderPath: d.folderPath?.slice(0, 400),
          status: d.status,
          sizeBytes: Math.max(0, Number(d.sizeBytes) || 0),
          summary: (d.summary || "").slice(0, 4000),
          parseStrategy: d.parseStrategy?.slice(0, 64),
          chunkingPolicyVersion: d.chunkingPolicyVersion?.slice(0, 64),
          embeddingIndexId: d.embeddingIndexId?.slice(0, 128),
          bidiWarning: d.bidiWarning,
          triageScore: d.triageScore,
          jalaliDate: d.jalaliDate?.slice(0, 32),
          isoDate: d.isoDate?.slice(0, 32),
          fiscalPeriod: d.fiscalPeriod?.slice(0, 64),
          documentCategory: d.documentCategory?.slice(0, 64),
          supersedesDocId: d.supersedesDocId?.slice(0, 128),
          chunkCount: d.chunks.length,
          tableCount: d.extractedTables?.length ?? 0,
          factCount: d.extractedFacts?.length ?? 0,
        };

    await enqueueUpsert(
      doc(db, "users", uid, "workspaces", wsId, "documents", docId),
      docPath,
      {
        id: docId,
        ownerId: uid,
        workspaceId: wsId,
        format: d.format,
      },
      docMutable
    );

    for (const ch of d.chunks.slice(0, 160)) {
      const chunkId = sanitizeFirestoreId(ch.id, "ch");
      const chunkPath = `${wsDocPath}/chunks/${chunkId}`;
      const chunkMutable = dek
        ? {
            section: ENCRYPTED_PLACEHOLDER,
            pageLabel: "—",
            text: ENCRYPTED_PLACEHOLDER,
            position: ch.position,
            startLine: ch.startLine,
            endLine: ch.endLine,
            embeddingIndexId: ch.embeddingIndexId?.slice(0, 128),
            isTable: ch.isTable,
            encryptedPayload: await encryptJsonWithDek(
              dek,
              {
                section: (ch.section || "بخش").slice(0, 300),
                pageLabel: (ch.pageLabel || "صفحه ۱").slice(0, 120),
                text: (ch.text || " ").slice(0, 12000),
                headingPath: ch.headingPath?.slice(0, 600),
                llmContext: ch.llmContext?.slice(0, 1200),
                embedding: ch.embedding ? ch.embedding.slice(0, 3072) : undefined,
                crossReferences: ch.crossReferences?.slice(0, 32),
              },
              buildRecordAad(uid, wsId, "chunks", chunkId),
              keyVersion
            ),
          }
        : {
            section: (ch.section || "بخش").slice(0, 300),
            pageLabel: (ch.pageLabel || "صفحه ۱").slice(0, 120),
            text: (ch.text || " ").slice(0, 12000),
            position: ch.position,
            startLine: ch.startLine,
            endLine: ch.endLine,
            headingPath: ch.headingPath?.slice(0, 600),
            llmContext: ch.llmContext?.slice(0, 1200),
            embeddingIndexId: ch.embeddingIndexId?.slice(0, 128),
            embedding: ch.embedding ? ch.embedding.slice(0, 3072) : undefined,
            isTable: ch.isTable,
            crossReferences: ch.crossReferences?.slice(0, 32),
          };

      await enqueueUpsert(
        doc(db, "users", uid, "workspaces", wsId, "chunks", chunkId),
        chunkPath,
        {
          id: chunkId,
          ownerId: uid,
          workspaceId: wsId,
          documentId: docId,
        },
        chunkMutable
      );
    }

    // Shard large tables (> 500 rows) into <= 500-row Firestore docs (up to 10,000 rows per table)
    for (const tbl of (d.extractedTables ?? []).slice(0, 20)) {
      const baseTableId = sanitizeFirestoreId(tbl.id, "tbl");
      const effectiveShardSize = dek ? 250 : TABLE_SHARD_SIZE;
      const totalShards = Math.min(
        MAX_TABLE_SHARDS,
        Math.max(1, Math.ceil(tbl.rows.length / effectiveShardSize))
      );
      const persistTruncated =
        (tbl.truncatedRows ?? 0) +
        Math.max(0, tbl.rows.length - totalShards * effectiveShardSize);

      for (let shardIdx = 0; shardIdx < totalShards; shardIdx += 1) {
        const shardId =
          totalShards === 1 ? baseTableId : `${baseTableId}_s${shardIdx}`;
        const shardRows = tbl.rows.slice(
          shardIdx * effectiveShardSize,
          (shardIdx + 1) * effectiveShardSize
        );
        const tablePath = `${wsDocPath}/tables/${shardId}`;
        const tableMutable = dek
          ? {
              headers: [],
              rows: [],
              rowCount: tbl.rowCount,
              truncatedRows: persistTruncated > 0 ? persistTruncated : undefined,
              parentTableId: baseTableId,
              shardIndex: shardIdx,
              shardCount: totalShards,
              encryptedPayload: await encryptJsonWithDek(
                dek,
                {
                  documentTitle: (tbl.documentTitle || d.title).slice(0, 250),
                  sheetName: tbl.sheetName?.slice(0, 200),
                  headers: tbl.headers.slice(0, 64),
                  rows: shardRows,
                  currencyUnit: tbl.currencyUnit?.slice(0, 64),
                  jalaliDate: tbl.jalaliDate?.slice(0, 32),
                  isoDate: tbl.isoDate?.slice(0, 32),
                },
                buildRecordAad(uid, wsId, "tables", shardId),
                keyVersion
              ),
            }
          : {
              sheetName: tbl.sheetName?.slice(0, 200),
              headers: tbl.headers.slice(0, 64),
              rows: shardRows,
              rowCount: tbl.rowCount,
              truncatedRows: persistTruncated > 0 ? persistTruncated : undefined,
              parentTableId: baseTableId,
              shardIndex: shardIdx,
              shardCount: totalShards,
              currencyUnit: tbl.currencyUnit?.slice(0, 64),
              jalaliDate: tbl.jalaliDate?.slice(0, 32),
              isoDate: tbl.isoDate?.slice(0, 32),
            };

        await enqueueUpsert(
          doc(db, "users", uid, "workspaces", wsId, "tables", shardId),
          tablePath,
          {
            id: shardId,
            ownerId: uid,
            workspaceId: wsId,
            documentId: docId,
            documentTitle: dek
              ? ENCRYPTED_PLACEHOLDER
              : (tbl.documentTitle || d.title).slice(0, 250),
          },
          tableMutable
        );
      }
    }

    for (const f of (d.extractedFacts ?? []).slice(0, 250)) {
      const factId = sanitizeFirestoreId(f.id, "fact");
      const factPath = `${wsDocPath}/facts/${factId}`;
      const factMutable = dek
        ? {
            metric: ENCRYPTED_PLACEHOLDER,
            numericValue: 0,
            confidence: f.confidence,
            encryptedPayload: await encryptJsonWithDek(
              dek,
              {
                documentTitle: (f.documentTitle || d.title).slice(0, 250),
                metric: (f.metric || "شاخص").slice(0, 200),
                entity: f.entity?.slice(0, 200),
                numericValue: Number(f.numericValue) || 0,
                rawValueText: f.rawValueText?.slice(0, 200),
                unit: f.unit?.slice(0, 64),
                currency: f.currency?.slice(0, 32),
                jalaliDate: f.jalaliDate?.slice(0, 32),
                isoDate: f.isoDate?.slice(0, 32),
                fiscalPeriod: f.fiscalPeriod?.slice(0, 64),
              },
              buildRecordAad(uid, wsId, "facts", factId),
              keyVersion
            ),
          }
        : {
            metric: (f.metric || "شاخص").slice(0, 200),
            entity: f.entity?.slice(0, 200),
            numericValue: Number(f.numericValue) || 0,
            rawValueText: f.rawValueText?.slice(0, 200),
            unit: f.unit?.slice(0, 64),
            currency: f.currency?.slice(0, 32),
            jalaliDate: f.jalaliDate?.slice(0, 32),
            isoDate: f.isoDate?.slice(0, 32),
            fiscalPeriod: f.fiscalPeriod?.slice(0, 64),
            confidence: f.confidence,
          };

      await enqueueUpsert(
        doc(db, "users", uid, "workspaces", wsId, "facts", factId),
        factPath,
        {
          id: factId,
          ownerId: uid,
          workspaceId: wsId,
          documentId: docId,
          documentTitle: dek
            ? ENCRYPTED_PLACEHOLDER
            : (f.documentTitle || d.title).slice(0, 250),
          chunkId: f.chunkId?.slice(0, 128),
        },
        factMutable
      );
    }
  }

  for (const th of workspace.threads.slice(0, 40)) {
    const threadId = sanitizeFirestoreId(th.id, "thread");
    const threadPath = `${wsDocPath}/threads/${threadId}`;
    const threadMutable = dek
      ? {
          title: ENCRYPTED_PLACEHOLDER,
          mode: th.mode === "agentic" ? "agentic" : "grounded",
          includeGlobalLibrary:
            typeof th.includeGlobalLibrary === "boolean"
              ? th.includeGlobalLibrary
              : undefined,
          messages: [],
          encryptedPayload: await encryptJsonWithDek(
            dek,
            {
              title: (th.title || "گفت‌وگو").slice(0, 250),
              includeGlobalLibrary: th.includeGlobalLibrary,
              messages: th.messages.slice(-60),
            },
            buildRecordAad(uid, wsId, "threads", threadId),
            keyVersion
          ),
        }
      : {
          title: (th.title || "گفت‌وگو").slice(0, 250),
          mode: th.mode === "agentic" ? "agentic" : "grounded",
          includeGlobalLibrary:
            typeof th.includeGlobalLibrary === "boolean"
              ? th.includeGlobalLibrary
              : undefined,
          messages: th.messages.slice(-60),
        };

    await enqueueUpsert(
      doc(db, "users", uid, "workspaces", wsId, "threads", threadId),
      threadPath,
      {
        id: threadId,
        ownerId: uid,
        workspaceId: wsId,
      },
      threadMutable
    );
  }

  await flushBatch(wsDocPath);
}

/** Cascade-deletes a document and its associated chunks, table shards, and facts in Firestore. */
export async function deleteDocumentFromFirestore(
  workspaceId: string,
  documentId: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const uid = user.uid;
  const wsId = sanitizeFirestoreId(workspaceId, "ws");
  const docId = sanitizeFirestoreId(documentId, "doc");
  const wsPath = `users/${uid}/workspaces/${wsId}`;

  try {
    const subcollections = ["chunks", "tables", "facts"] as const;
    const refsToDelete: Array<{ ref: ReturnType<typeof doc>; path: string }> = [
      {
        ref: doc(db, "users", uid, "workspaces", wsId, "documents", docId),
        path: `${wsPath}/documents/${docId}`,
      },
    ];

    for (const sub of subcollections) {
      const snap = await getDocs(
        query(
          collection(db, `${wsPath}/${sub}`),
          where("ownerId", "==", uid),
          where("documentId", "==", docId),
          limit(400)
        )
      );
      snap.docs.forEach((d) => {
        refsToDelete.push({
          ref: d.ref,
          path: `${wsPath}/${sub}/${d.id}`,
        });
      });
    }

    for (let i = 0; i < refsToDelete.length; i += 350) {
      const batch = writeBatch(db);
      const slice = refsToDelete.slice(i, i + 350);
      slice.forEach((entry) => batch.delete(entry.ref));
      await batch.commit();
      slice.forEach((entry) => knownFirestoreDocPaths.delete(entry.path));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${wsPath}/documents/${docId}`);
  }
}

/** Cascade-deletes a workspace and all child subcollections so no orphan records remain. */
export async function deleteWorkspaceFromFirestore(
  workspaceId: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const uid = user.uid;
  const wsId = sanitizeFirestoreId(workspaceId, "ws");
  const wsPath = `users/${uid}/workspaces/${wsId}`;

  try {
    const subcollections = ["documents", "chunks", "tables", "facts", "threads"] as const;
    for (const sub of subcollections) {
      const snap = await getDocs(
        query(collection(db, `${wsPath}/${sub}`), where("ownerId", "==", uid), limit(450))
      );
      for (let i = 0; i < snap.docs.length; i += 350) {
        const batch = writeBatch(db);
        const slice = snap.docs.slice(i, i + 350);
        slice.forEach((d) => {
          batch.delete(d.ref);
          knownFirestoreDocPaths.delete(`${wsPath}/${sub}/${d.id}`);
        });
        await batch.commit();
      }
    }

    await deleteDoc(doc(db, "users", uid, "workspaces", wsId));
    knownFirestoreDocPaths.delete(wsPath);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, wsPath);
  }
}
