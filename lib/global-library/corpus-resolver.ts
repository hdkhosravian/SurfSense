import { resolveScopedDocuments } from "../research-engine";
import type {
  FolderItem,
  GlobalLibraryState,
  GlobalLibraryWorkspacePolicy,
  ResearchThread,
  SourceDocument,
  WorkspaceRecord,
} from "../types";
import { isGlobalFolderSharedToWorkspaces } from "./policy-engine";

export function createDefaultWorkspaceGlobalPolicy(): GlobalLibraryWorkspacePolicy {
  return {
    enabled: true,
    scope: {
      all: true,
      folderIds: [],
      excludedFolderIds: [],
      documentIds: [],
      excludedDocumentIds: [],
    },
  };
}

export interface EffectiveKnowledgeCorpus {
  readyDocs: SourceDocument[];
  workspaceReadyDocs: SourceDocument[];
  globalReadyDocs: SourceDocument[];
  allGlobalShareableDocs: SourceDocument[];
  globalEnabledForWorkspace: boolean;
  globalEnabledForThread: boolean;
  counts: {
    ready: number;
    workspaceReady: number;
    globalReady: number;
    indexing: number;
    failed: number;
    total: number;
  };
}

/**
 * Resolves the unified corpus for Research Desk, Artifact Atelier, and Redline/Questionnaires.
 * Honors workspace-level Global Library disable switches, staging-only global folders,
 * trashed exclusions, and optional per-chat thread overrides.
 */
export function resolveEffectiveKnowledgeCorpus(params: {
  workspace: WorkspaceRecord;
  globalLibrary: GlobalLibraryState;
  thread?: ResearchThread | null;
}): EffectiveKnowledgeCorpus {
  const { workspace, globalLibrary, thread } = params;

  const wsResolved = resolveScopedDocuments(
    workspace.documents,
    workspace.folders,
    workspace.scope
  );
  const workspaceReadyDocs: SourceDocument[] = wsResolved.readyDocs.map((d) => ({
    ...d,
    origin: "workspace",
    originLabel: workspace.name,
  }));

  const policy = workspace.globalLibraryPolicy ?? createDefaultWorkspaceGlobalPolicy();
  const globalEnabledForWorkspace = policy.enabled !== false;
  const globalEnabledForThread =
    globalEnabledForWorkspace && thread?.includeGlobalLibrary !== false;

  // Exclude trashed documents and documents inside Staging/Draft-only global folders.
  const allGlobalShareableDocs: SourceDocument[] = globalLibrary.documents
    .filter(
      (d) =>
        !d.deletedAt &&
        isGlobalFolderSharedToWorkspaces(d.folderId, globalLibrary.folders)
    )
    .map((d) => ({
      ...d,
      origin: "global",
      originLabel: globalLibrary.name || "مخزن سراسری",
    }));

  let globalReadyDocs: SourceDocument[] = [];
  let globalIndexing = 0;
  let globalFailed = 0;
  let globalTotal = 0;

  if (globalEnabledForThread) {
    const globalScoped = resolveScopedDocuments(
      allGlobalShareableDocs,
      globalLibrary.folders,
      policy.scope
    );
    globalReadyDocs = globalScoped.readyDocs.map((d) => ({
      ...d,
      origin: "global",
      originLabel: globalLibrary.name || "مخزن سراسری",
    }));
    globalIndexing = globalScoped.counts.indexing;
    globalFailed = globalScoped.counts.failed;
    globalTotal = globalScoped.counts.total;
  }

  // Deduplicate cleanly by ID with workspace-local documents preserving precedence if an ID ever collides.
  const seenIds = new Set(workspaceReadyDocs.map((d) => d.id));
  const mergedReadyDocs: SourceDocument[] = [...workspaceReadyDocs];
  for (const gd of globalReadyDocs) {
    if (!seenIds.has(gd.id)) {
      seenIds.add(gd.id);
      mergedReadyDocs.push(gd);
    }
  }

  return {
    readyDocs: mergedReadyDocs,
    workspaceReadyDocs,
    globalReadyDocs,
    allGlobalShareableDocs,
    globalEnabledForWorkspace,
    globalEnabledForThread,
    counts: {
      ready: mergedReadyDocs.length,
      workspaceReady: workspaceReadyDocs.length,
      globalReady: globalReadyDocs.length,
      indexing: wsResolved.counts.indexing + globalIndexing,
      failed: wsResolved.counts.failed + globalFailed,
      total: wsResolved.counts.total + globalTotal,
    },
  };
}

export interface GlobalDocWorkspaceUsage {
  workspaceId: string;
  workspaceName: string;
  status: "active" | "excluded" | "disabled" | "staging";
}

/** Computes which workspaces currently receive a given Global Library document (for Inspector visibility). */
export function computeWorkspaceUsageForGlobalDoc(
  doc: SourceDocument,
  globalFolders: FolderItem[],
  workspaces: WorkspaceRecord[]
): GlobalDocWorkspaceUsage[] {
  const isShareable =
    !doc.deletedAt && isGlobalFolderSharedToWorkspaces(doc.folderId, globalFolders);

  return workspaces.map((ws) => {
    if (!isShareable) {
      return {
        workspaceId: ws.id,
        workspaceName: ws.name,
        status: "staging",
      };
    }
    const policy = ws.globalLibraryPolicy ?? createDefaultWorkspaceGlobalPolicy();
    if (!policy.enabled) {
      return {
        workspaceId: ws.id,
        workspaceName: ws.name,
        status: "disabled",
      };
    }
    const resolved = resolveScopedDocuments([doc], globalFolders, policy.scope);
    const active = resolved.readyDocs.some((d) => d.id === doc.id);
    return {
      workspaceId: ws.id,
      workspaceName: ws.name,
      status: active ? "active" : "excluded",
    };
  });
}
