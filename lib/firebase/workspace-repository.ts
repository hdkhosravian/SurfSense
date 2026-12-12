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
import type {
  DocumentChunk,
  ExtractedFact,
  ExtractedTable,
  PersianRagConfig,
  ResearchThread,
  SourceDocument,
  WorkspaceRecord,
} from "@/lib/types";

const TABLE_SHARD_SIZE = 500;
const MAX_TABLE_SHARDS = 20;

// Tracks document paths known to already exist in Firestore so updates omit `createdAt`
// and preserve `existing().createdAt` as enforced by firestore.rules.
const knownFirestoreDocPaths = new Set<string>();

function sanitizeId(raw: string, fallbackPrefix: string): string {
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
 * (documents, chunks, sharded tables, facts, threads) using bounded owner-scoped queries.
 */
export async function loadUserWorkspacesFromFirestore(
  uid: string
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
    knownFirestoreDocPaths.add(`${wsPath}/${wsId}`);
    if (wsData.ragConfig && !latestRagConfig) {
      latestRagConfig = wsData.ragConfig as PersianRagConfig;
    }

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
      chunksSnap.docs.forEach((d) => {
        knownFirestoreDocPaths.add(`${chunksPath}/${d.id}`);
        const data = d.data();
        const docId = String(data.documentId ?? "");
        const arr = chunksByDoc.get(docId) ?? [];
        arr.push({
          id: String(data.id ?? d.id),
          section: String(data.section ?? ""),
          pageLabel: String(data.pageLabel ?? ""),
          text: String(data.text ?? ""),
          position: typeof data.position === "number" ? data.position : undefined,
          startLine: typeof data.startLine === "number" ? data.startLine : undefined,
          endLine: typeof data.endLine === "number" ? data.endLine : undefined,
          headingPath:
            typeof data.headingPath === "string" ? data.headingPath : undefined,
          llmContext:
            typeof data.llmContext === "string" ? data.llmContext : undefined,
          embeddingIndexId:
            typeof data.embeddingIndexId === "string"
              ? data.embeddingIndexId
              : undefined,
          embedding: Array.isArray(data.embedding)
            ? (data.embedding as number[])
            : undefined,
          isTable: typeof data.isTable === "boolean" ? data.isTable : undefined,
          crossReferences: Array.isArray(data.crossReferences)
            ? (data.crossReferences as string[])
            : undefined,
        });
        chunksByDoc.set(docId, arr);
      });

      // Reassemble sharded tables cleanly sorted by shardIndex
      const shardsByParent = new Map<string, RawTableShard[]>();
      tablesSnap.docs.forEach((d) => {
        knownFirestoreDocPaths.add(`${tablesPath}/${d.id}`);
        const data = d.data();
        const docId = String(data.documentId ?? "");
        const parentTableId =
          typeof data.parentTableId === "string" && data.parentTableId
            ? data.parentTableId
            : String(data.id ?? d.id);
        const key = `${docId}::${parentTableId}`;
        const list = shardsByParent.get(key) ?? [];
        list.push({
          id: String(data.id ?? d.id),
          parentTableId,
          shardIndex: typeof data.shardIndex === "number" ? data.shardIndex : 0,
          documentId: docId,
          documentTitle: String(data.documentTitle ?? ""),
          sheetName: typeof data.sheetName === "string" ? data.sheetName : undefined,
          headers: Array.isArray(data.headers) ? (data.headers as string[]) : [],
          rows: Array.isArray(data.rows)
            ? (data.rows as Record<string, string>[])
            : [],
          rowCount: typeof data.rowCount === "number" ? data.rowCount : 0,
          truncatedRows:
            typeof data.truncatedRows === "number" ? data.truncatedRows : undefined,
          currencyUnit:
            typeof data.currencyUnit === "string" ? data.currencyUnit : undefined,
          jalaliDate:
            typeof data.jalaliDate === "string" ? data.jalaliDate : undefined,
          isoDate: typeof data.isoDate === "string" ? data.isoDate : undefined,
        });
        shardsByParent.set(key, list);
      });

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
      factsSnap.docs.forEach((d) => {
        knownFirestoreDocPaths.add(`${factsPath}/${d.id}`);
        const data = d.data();
        const docId = String(data.documentId ?? "");
        const arr = factsByDoc.get(docId) ?? [];
        arr.push({
          id: String(data.id ?? d.id),
          documentId: docId,
          documentTitle: String(data.documentTitle ?? ""),
          chunkId: typeof data.chunkId === "string" ? data.chunkId : undefined,
          metric: String(data.metric ?? ""),
          entity: typeof data.entity === "string" ? data.entity : undefined,
          numericValue: Number(data.numericValue ?? 0),
          rawValueText: String(data.rawValueText ?? ""),
          unit: typeof data.unit === "string" ? data.unit : undefined,
          currency: typeof data.currency === "string" ? data.currency : undefined,
          jalaliDate:
            typeof data.jalaliDate === "string" ? data.jalaliDate : undefined,
          isoDate: typeof data.isoDate === "string" ? data.isoDate : undefined,
          fiscalPeriod:
            typeof data.fiscalPeriod === "string" ? data.fiscalPeriod : undefined,
          confidence:
            typeof data.confidence === "number" ? data.confidence : undefined,
        });
        factsByDoc.set(docId, arr);
      });

      const documents: SourceDocument[] = docsSnap.docs.map((d) => {
        knownFirestoreDocPaths.add(`${docsPath}/${d.id}`);
        const data = d.data();
        const id = String(data.id ?? d.id);
        const docChunks = (chunksByDoc.get(id) ?? []).sort(
          (a, b) => (a.position ?? 0) - (b.position ?? 0)
        );
        return {
          id,
          title: String(data.title ?? "سند بدون عنوان"),
          format: data.format,
          folderId: typeof data.folderId === "string" ? data.folderId : null,
          status: data.status ?? "ready",
          sizeBytes: typeof data.sizeBytes === "number" ? data.sizeBytes : 0,
          updatedAt: "ذخیره‌شده در پایگاه داده",
          summary: String(data.summary ?? ""),
          parseStrategy: data.parseStrategy,
          chunkingPolicyVersion: data.chunkingPolicyVersion,
          embeddingIndexId: data.embeddingIndexId,
          bidiWarning: data.bidiWarning,
          triageScore: data.triageScore,
          jalaliDate: data.jalaliDate,
          isoDate: data.isoDate,
          fiscalPeriod: data.fiscalPeriod,
          documentCategory: data.documentCategory,
          supersedesDocId: data.supersedesDocId,
          extractedTables: tablesByDoc.get(id),
          extractedFacts: factsByDoc.get(id),
          chunks: docChunks,
        };
      });

      const threads: ResearchThread[] = threadsSnap.docs.map((d) => {
        knownFirestoreDocPaths.add(`${threadsPath}/${d.id}`);
        const data = d.data();
        return {
          id: String(data.id ?? d.id),
          title: String(data.title ?? "گفت‌وگوی پژوهشی"),
          updatedAt: "ذخیره‌شده",
          mode: data.mode === "agentic" ? "agentic" : "grounded",
          messages: Array.isArray(data.messages) ? data.messages : [],
        };
      });

      workspaces.push({
        id: wsId,
        name: String(wsData.name ?? "فضای کاری"),
        description: String(wsData.description ?? ""),
        updatedAt: "همگام‌سازی‌شده",
        folders: Array.isArray(wsData.folders) ? wsData.folders : [],
        documents,
        scope: wsData.scope ?? {
          all: true,
          folderIds: [],
          excludedFolderIds: [],
          documentIds: [],
          excludedDocumentIds: [],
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
 * facts, and threads safely to Firestore while preserving immutable `createdAt` on updates.
 */
export async function syncWorkspaceToFirestore(
  workspace: WorkspaceRecord,
  ragConfig: PersianRagConfig
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const uid = user.uid;
  const wsId = sanitizeId(workspace.id, "ws");
  const wsDocPath = `users/${uid}/workspaces/${wsId}`;
  const wsRef = doc(db, "users", uid, "workspaces", wsId);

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
  const wsUpdatePayload = deepStripUndefined({
    name: (workspace.name || "فضای کاری").slice(0, 200),
    description: (workspace.description || "").slice(0, 1000),
    folders: workspace.folders.slice(0, 100),
    scope: workspace.scope,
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
    const docId = sanitizeId(d.id, "doc");
    const docPath = `${wsDocPath}/documents/${docId}`;
    await enqueueUpsert(
      doc(db, "users", uid, "workspaces", wsId, "documents", docId),
      docPath,
      {
        id: docId,
        ownerId: uid,
        workspaceId: wsId,
        format: d.format,
      },
      {
        title: (d.title || "سند").slice(0, 250),
        folderId: d.folderId ? String(d.folderId).slice(0, 128) : null,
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
      }
    );

    for (const ch of d.chunks.slice(0, 160)) {
      const chunkId = sanitizeId(ch.id, "ch");
      const chunkPath = `${wsDocPath}/chunks/${chunkId}`;
      await enqueueUpsert(
        doc(db, "users", uid, "workspaces", wsId, "chunks", chunkId),
        chunkPath,
        {
          id: chunkId,
          ownerId: uid,
          workspaceId: wsId,
          documentId: docId,
        },
        {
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
        }
      );
    }

    // Shard large tables (> 500 rows) into <= 500-row Firestore docs (up to 10,000 rows per table)
    for (const tbl of (d.extractedTables ?? []).slice(0, 20)) {
      const baseTableId = sanitizeId(tbl.id, "tbl");
      const totalShards = Math.min(
        MAX_TABLE_SHARDS,
        Math.max(1, Math.ceil(tbl.rows.length / TABLE_SHARD_SIZE))
      );
      const persistTruncated =
        (tbl.truncatedRows ?? 0) +
        Math.max(0, tbl.rows.length - totalShards * TABLE_SHARD_SIZE);

      for (let shardIdx = 0; shardIdx < totalShards; shardIdx += 1) {
        const shardId =
          totalShards === 1 ? baseTableId : `${baseTableId}_s${shardIdx}`;
        const shardRows = tbl.rows.slice(
          shardIdx * TABLE_SHARD_SIZE,
          (shardIdx + 1) * TABLE_SHARD_SIZE
        );
        const tablePath = `${wsDocPath}/tables/${shardId}`;
        await enqueueUpsert(
          doc(db, "users", uid, "workspaces", wsId, "tables", shardId),
          tablePath,
          {
            id: shardId,
            ownerId: uid,
            workspaceId: wsId,
            documentId: docId,
            documentTitle: (tbl.documentTitle || d.title).slice(0, 250),
          },
          {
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
          }
        );
      }
    }

    for (const f of (d.extractedFacts ?? []).slice(0, 250)) {
      const factId = sanitizeId(f.id, "fact");
      const factPath = `${wsDocPath}/facts/${factId}`;
      await enqueueUpsert(
        doc(db, "users", uid, "workspaces", wsId, "facts", factId),
        factPath,
        {
          id: factId,
          ownerId: uid,
          workspaceId: wsId,
          documentId: docId,
          documentTitle: (f.documentTitle || d.title).slice(0, 250),
          chunkId: f.chunkId?.slice(0, 128),
        },
        {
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
        }
      );
    }
  }

  for (const th of workspace.threads.slice(0, 40)) {
    const threadId = sanitizeId(th.id, "thread");
    const threadPath = `${wsDocPath}/threads/${threadId}`;
    await enqueueUpsert(
      doc(db, "users", uid, "workspaces", wsId, "threads", threadId),
      threadPath,
      {
        id: threadId,
        ownerId: uid,
        workspaceId: wsId,
      },
      {
        title: (th.title || "گفت‌وگو").slice(0, 250),
        mode: th.mode === "agentic" ? "agentic" : "grounded",
        messages: th.messages.slice(-60),
      }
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
  const wsId = sanitizeId(workspaceId, "ws");
  const docId = sanitizeId(documentId, "doc");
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
  const wsId = sanitizeId(workspaceId, "ws");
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
