"use client";

import {
  collection,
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
  sanitizeFirestoreId,
  type VaultEncryptionContext,
} from "@/lib/firebase/workspace-repository";
import {
  refreshDocumentFolderPaths,
  sanitizeFoldersInput,
} from "@/lib/directory-tree";
import {
  DEFAULT_GLOBAL_QUOTA_BYTES,
  GLOBAL_LIBRARY_DEK_ID,
  GLOBAL_LIBRARY_DOC_ID,
  MAX_GLOBAL_DOCUMENTS,
  MAX_GLOBAL_FOLDERS,
} from "@/lib/global-library/policy-engine";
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
  GlobalLibraryState,
  SourceDocument,
} from "@/lib/types";

const TABLE_SHARD_SIZE = 500;
const MAX_TABLE_SHARDS = 20;
const ENCRYPTED_PLACEHOLDER = "[رمزنگاری‌شده]";

const knownGlobalDocPaths = new Set<string>();

/** Clears cached Firestore existence tracking for Global Library on sign-out. */
export function clearKnownGlobalDocPaths(): void {
  knownGlobalDocPaths.clear();
}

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

interface RawGlobalTableShard {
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
 * Loads the owner's Global Library (/users/{uid}/globalLibrary/main) and all subcollections,
 * transparently decrypting AES-256-GCM envelopes using the dedicated `__global_library__` DEK.
 */
export async function loadGlobalLibraryFromFirestore(
  uid: string,
  vaultContext?: VaultEncryptionContext
): Promise<GlobalLibraryState | null> {
  const libPath = `users/${uid}/globalLibrary/${GLOBAL_LIBRARY_DOC_ID}`;
  const libRef = doc(db, "users", uid, "globalLibrary", GLOBAL_LIBRARY_DOC_ID);
  const dek = vaultContext?.workspaceDeks.get(GLOBAL_LIBRARY_DEK_ID);

  let libSnap;
  try {
    libSnap = await getDoc(libRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, libPath);
  }

  if (!libSnap.exists()) {
    return null;
  }

  knownGlobalDocPaths.add(libPath);
  const libData = libSnap.data();
  const decLib = await tryDecryptEnvelope<{
    name?: string;
    description?: string;
    folders?: FolderItem[];
    trashedFolders?: FolderItem[];
  }>(
    dek,
    libData.encryptedPayload,
    buildRecordAad(uid, GLOBAL_LIBRARY_DEK_ID, "globalLibrary", GLOBAL_LIBRARY_DOC_ID)
  );

  const docsPath = `${libPath}/documents`;
  const chunksPath = `${libPath}/chunks`;
  const tablesPath = `${libPath}/tables`;
  const factsPath = `${libPath}/facts`;

  try {
    const [docsSnap, chunksSnap, tablesSnap, factsSnap] = await Promise.all([
      getDocs(
        query(collection(db, docsPath), where("ownerId", "==", uid), limit(MAX_GLOBAL_DOCUMENTS))
      ),
      getDocs(
        query(collection(db, chunksPath), where("ownerId", "==", uid), limit(1500))
      ),
      getDocs(
        query(collection(db, tablesPath), where("ownerId", "==", uid), limit(300))
      ),
      getDocs(
        query(collection(db, factsPath), where("ownerId", "==", uid), limit(2000))
      ),
    ]);

    const chunksByDoc = new Map<string, DocumentChunk[]>();
    for (const d of chunksSnap.docs) {
      knownGlobalDocPaths.add(`${chunksPath}/${d.id}`);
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
        buildRecordAad(uid, GLOBAL_LIBRARY_DEK_ID, "chunks", chunkId)
      );
      const list = chunksByDoc.get(docId) ?? [];
      list.push({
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
      chunksByDoc.set(docId, list);
    }

    const shardsByParent = new Map<string, RawGlobalTableShard[]>();
    for (const d of tablesSnap.docs) {
      knownGlobalDocPaths.add(`${tablesPath}/${d.id}`);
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
        buildRecordAad(uid, GLOBAL_LIBRARY_DEK_ID, "tables", shardId)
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
      const list = tablesByDoc.get(first.documentId) ?? [];
      list.push({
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
      tablesByDoc.set(first.documentId, list);
    }

    const factsByDoc = new Map<string, ExtractedFact[]>();
    for (const d of factsSnap.docs) {
      knownGlobalDocPaths.add(`${factsPath}/${d.id}`);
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
        buildRecordAad(uid, GLOBAL_LIBRARY_DEK_ID, "facts", factId)
      );
      const list = factsByDoc.get(docId) ?? [];
      list.push({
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
      factsByDoc.set(docId, list);
    }

    const activeDocuments: SourceDocument[] = [];
    const trashedDocuments: SourceDocument[] = [];

    for (const d of docsSnap.docs) {
      knownGlobalDocPaths.add(`${docsPath}/${d.id}`);
      const data = d.data();
      const id = String(data.id ?? d.id);
      const dec = await tryDecryptEnvelope<{
        title?: string;
        summary?: string;
        folderPath?: string;
        originalFolderPath?: string;
        jalaliDate?: string;
        isoDate?: string;
        fiscalPeriod?: string;
        documentCategory?: string;
      }>(
        dek,
        data.encryptedPayload,
        buildRecordAad(uid, GLOBAL_LIBRARY_DEK_ID, "documents", id)
      );
      const docChunks = (chunksByDoc.get(id) ?? []).sort(
        (a, b) => (a.position ?? 0) - (b.position ?? 0)
      );
      const record: SourceDocument = {
        id,
        title: String(dec?.title ?? data.title ?? "سند بدون عنوان"),
        format: data.format,
        folderId: typeof data.folderId === "string" ? data.folderId : null,
        folderPath:
          typeof (dec?.folderPath ?? data.folderPath) === "string"
            ? (dec?.folderPath ?? data.folderPath)
            : undefined,
        origin: "global",
        originLabel: "مخزن سراسری",
        contentSha256:
          typeof data.contentSha256 === "string" ? data.contentSha256 : undefined,
        preventDelete:
          typeof data.preventDelete === "boolean" ? data.preventDelete : undefined,
        deletedAt:
          typeof data.deletedAt === "string" ? data.deletedAt : undefined,
        originalFolderId:
          typeof data.originalFolderId === "string"
            ? data.originalFolderId
            : data.originalFolderId === null
              ? null
              : undefined,
        originalFolderPath:
          typeof (dec?.originalFolderPath ?? data.originalFolderPath) === "string"
            ? (dec?.originalFolderPath ?? data.originalFolderPath)
            : undefined,
        status: data.status ?? "ready",
        sizeBytes: typeof data.sizeBytes === "number" ? data.sizeBytes : 0,
        updatedAt:
          dek && data.encryptedPayload
            ? "رمزنگاری‌شده (E2E)"
            : "ذخیره‌شده در مخزن سراسری",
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
      };
      if (record.deletedAt) {
        trashedDocuments.push(record);
      } else {
        activeDocuments.push(record);
      }
    }

    const loadedFolders = sanitizeFoldersInput(
      Array.isArray(decLib?.folders)
        ? decLib.folders
        : Array.isArray(libData.folders)
          ? libData.folders
          : [],
      MAX_GLOBAL_FOLDERS
    );
    const loadedTrashedFolders = sanitizeFoldersInput(
      Array.isArray(decLib?.trashedFolders)
        ? decLib.trashedFolders
        : Array.isArray(libData.trashedFolders)
          ? libData.trashedFolders
          : [],
      MAX_GLOBAL_FOLDERS
    );

    return {
      id: GLOBAL_LIBRARY_DOC_ID,
      name: String(decLib?.name ?? libData.name ?? "مخزن سراسری"),
      description: String(decLib?.description ?? libData.description ?? ""),
      updatedAt:
        dek && libData.encryptedPayload
          ? "همگام‌سازی رمزنگاری‌شده (Global DEK)"
          : "همگام‌سازی‌شده",
      quotaLimitBytes:
        typeof libData.quotaLimitBytes === "number" && libData.quotaLimitBytes > 0
          ? libData.quotaLimitBytes
          : DEFAULT_GLOBAL_QUOTA_BYTES,
      folders: loadedFolders,
      trashedFolders: loadedTrashedFolders,
      documents: refreshDocumentFolderPaths(activeDocuments, loadedFolders),
      trashedDocuments,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, docsPath);
  }
}

/**
 * Persists Global Library root document and all active + trashed documents, chunks, tables, and facts.
 * Encrypts sensitive fields client-side using the dedicated `__global_library__` DEK when Vault is unlocked.
 */
export async function syncGlobalLibraryToFirestore(
  globalLibrary: GlobalLibraryState,
  vaultContext?: VaultEncryptionContext
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const uid = user.uid;
  const libPath = `users/${uid}/globalLibrary/${GLOBAL_LIBRARY_DOC_ID}`;
  const libRef = doc(db, "users", uid, "globalLibrary", GLOBAL_LIBRARY_DOC_ID);
  const dek = vaultContext?.workspaceDeks.get(GLOBAL_LIBRARY_DEK_ID);
  const keyVersion = vaultContext?.keyVersion ?? 1;

  if (!knownGlobalDocPaths.has(libPath)) {
    try {
      const snap = await getDoc(libRef);
      if (snap.exists()) knownGlobalDocPaths.add(libPath);
    } catch {
      // Proceed with create path
    }
  }

  const libExists = knownGlobalDocPaths.has(libPath);
  const libMutable = dek
    ? deepStripUndefined({
        name: ENCRYPTED_PLACEHOLDER,
        description: "",
        quotaLimitBytes: Math.max(
          1024 * 1024,
          Number(globalLibrary.quotaLimitBytes) || DEFAULT_GLOBAL_QUOTA_BYTES
        ),
        folders: [],
        trashedFolders: [],
        encryptedPayload: await encryptJsonWithDek(
          dek,
          {
            name: (globalLibrary.name || "مخزن سراسری").slice(0, 200),
            description: (globalLibrary.description || "").slice(0, 1000),
            folders: globalLibrary.folders.slice(0, MAX_GLOBAL_FOLDERS),
            trashedFolders: globalLibrary.trashedFolders.slice(0, MAX_GLOBAL_FOLDERS),
          },
          buildRecordAad(
            uid,
            GLOBAL_LIBRARY_DEK_ID,
            "globalLibrary",
            GLOBAL_LIBRARY_DOC_ID
          ),
          keyVersion
        ),
        updatedAt: serverTimestamp(),
      })
    : deepStripUndefined({
        name: (globalLibrary.name || "مخزن سراسری").slice(0, 200),
        description: (globalLibrary.description || "").slice(0, 1000),
        quotaLimitBytes: Math.max(
          1024 * 1024,
          Number(globalLibrary.quotaLimitBytes) || DEFAULT_GLOBAL_QUOTA_BYTES
        ),
        folders: globalLibrary.folders.slice(0, MAX_GLOBAL_FOLDERS),
        trashedFolders: globalLibrary.trashedFolders.slice(0, MAX_GLOBAL_FOLDERS),
        updatedAt: serverTimestamp(),
      });

  try {
    if (libExists) {
      await setDoc(libRef, libMutable, { merge: true });
    } else {
      await setDoc(libRef, {
        id: GLOBAL_LIBRARY_DOC_ID,
        ownerId: uid,
        ...libMutable,
        createdAt: serverTimestamp(),
      });
      knownGlobalDocPaths.add(libPath);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, libPath);
  }

  let batch = writeBatch(db);
  let batchCount = 0;
  let pendingNewPaths: string[] = [];

  const flushBatch = async (pathHint: string) => {
    if (batchCount === 0) return;
    try {
      await batch.commit();
      for (const p of pendingNewPaths) knownGlobalDocPaths.add(p);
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
    const exists = knownGlobalDocPaths.has(fullPath);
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

  const allDocs = [
    ...globalLibrary.documents,
    ...globalLibrary.trashedDocuments,
  ].slice(0, MAX_GLOBAL_DOCUMENTS);

  for (const d of allDocs) {
    const docId = sanitizeFirestoreId(d.id, "gdoc");
    const docPath = `${libPath}/documents/${docId}`;
    const docMutable = dek
      ? {
          title: ENCRYPTED_PLACEHOLDER,
          folderId: d.folderId ? String(d.folderId).slice(0, 128) : null,
          contentSha256: d.contentSha256?.slice(0, 128),
          preventDelete: d.preventDelete === true,
          deletedAt: d.deletedAt ? d.deletedAt.slice(0, 64) : null,
          originalFolderId: d.originalFolderId
            ? String(d.originalFolderId).slice(0, 128)
            : null,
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
              originalFolderPath: d.originalFolderPath?.slice(0, 400),
              jalaliDate: d.jalaliDate?.slice(0, 32),
              isoDate: d.isoDate?.slice(0, 32),
              fiscalPeriod: d.fiscalPeriod?.slice(0, 64),
              documentCategory: d.documentCategory?.slice(0, 64),
            },
            buildRecordAad(uid, GLOBAL_LIBRARY_DEK_ID, "documents", docId),
            keyVersion
          ),
        }
      : {
          title: (d.title || "سند").slice(0, 250),
          folderId: d.folderId ? String(d.folderId).slice(0, 128) : null,
          folderPath: d.folderPath?.slice(0, 400),
          contentSha256: d.contentSha256?.slice(0, 128),
          preventDelete: d.preventDelete === true,
          deletedAt: d.deletedAt ? d.deletedAt.slice(0, 64) : null,
          originalFolderId: d.originalFolderId
            ? String(d.originalFolderId).slice(0, 128)
            : null,
          originalFolderPath: d.originalFolderPath?.slice(0, 400),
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
      doc(db, "users", uid, "globalLibrary", GLOBAL_LIBRARY_DOC_ID, "documents", docId),
      docPath,
      {
        id: docId,
        ownerId: uid,
        libraryId: GLOBAL_LIBRARY_DOC_ID,
        format: d.format,
      },
      docMutable
    );

    for (const ch of d.chunks.slice(0, 160)) {
      const chunkId = sanitizeFirestoreId(ch.id, "gch");
      const chunkPath = `${libPath}/chunks/${chunkId}`;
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
              buildRecordAad(uid, GLOBAL_LIBRARY_DEK_ID, "chunks", chunkId),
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
        doc(db, "users", uid, "globalLibrary", GLOBAL_LIBRARY_DOC_ID, "chunks", chunkId),
        chunkPath,
        {
          id: chunkId,
          ownerId: uid,
          libraryId: GLOBAL_LIBRARY_DOC_ID,
          documentId: docId,
        },
        chunkMutable
      );
    }

    for (const tbl of (d.extractedTables ?? []).slice(0, 20)) {
      const baseTableId = sanitizeFirestoreId(tbl.id, "gtbl");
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
        const tablePath = `${libPath}/tables/${shardId}`;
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
                buildRecordAad(uid, GLOBAL_LIBRARY_DEK_ID, "tables", shardId),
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
          doc(db, "users", uid, "globalLibrary", GLOBAL_LIBRARY_DOC_ID, "tables", shardId),
          tablePath,
          {
            id: shardId,
            ownerId: uid,
            libraryId: GLOBAL_LIBRARY_DOC_ID,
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
      const factId = sanitizeFirestoreId(f.id, "gfact");
      const factPath = `${libPath}/facts/${factId}`;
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
              buildRecordAad(uid, GLOBAL_LIBRARY_DEK_ID, "facts", factId),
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
        doc(db, "users", uid, "globalLibrary", GLOBAL_LIBRARY_DOC_ID, "facts", factId),
        factPath,
        {
          id: factId,
          ownerId: uid,
          libraryId: GLOBAL_LIBRARY_DOC_ID,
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

  await flushBatch(libPath);
}

/** Permanently cascade-deletes a purged Global Library document and its chunks, table shards, and facts. */
export async function purgeGlobalDocumentFromFirestore(
  documentId: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const uid = user.uid;
  const docId = sanitizeFirestoreId(documentId, "gdoc");
  const libPath = `users/${uid}/globalLibrary/${GLOBAL_LIBRARY_DOC_ID}`;

  try {
    const subcollections = ["chunks", "tables", "facts"] as const;
    const refsToDelete: Array<{ ref: ReturnType<typeof doc>; path: string }> = [
      {
        ref: doc(
          db,
          "users",
          uid,
          "globalLibrary",
          GLOBAL_LIBRARY_DOC_ID,
          "documents",
          docId
        ),
        path: `${libPath}/documents/${docId}`,
      },
    ];

    for (const sub of subcollections) {
      const snap = await getDocs(
        query(
          collection(db, `${libPath}/${sub}`),
          where("ownerId", "==", uid),
          where("documentId", "==", docId),
          limit(400)
        )
      );
      snap.docs.forEach((d) => {
        refsToDelete.push({
          ref: d.ref,
          path: `${libPath}/${sub}/${d.id}`,
        });
      });
    }

    for (let i = 0; i < refsToDelete.length; i += 350) {
      const batch = writeBatch(db);
      const slice = refsToDelete.slice(i, i + 350);
      slice.forEach((entry) => batch.delete(entry.ref));
      await batch.commit();
      slice.forEach((entry) => knownGlobalDocPaths.delete(entry.path));
    }
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${libPath}/documents/${docId}`
    );
  }
}
