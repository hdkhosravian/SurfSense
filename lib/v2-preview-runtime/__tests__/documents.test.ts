import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { NextRequest } from "next/server";

// Test files run at the same time, so this one keeps its own state file. The store reads the path on import.
const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), "lenz-preview-"));
process.env.LENZ_PREVIEW_STATE_FILE = path.join(stateDir, "state.json");
let handlePreviewV2Request: typeof import("../router").handlePreviewV2Request;
let token = "";

async function call(method: string, route: string, body?: unknown | FormData) {
  const headers = new Headers({ authorization: `Bearer ${token}` });
  const isForm = body instanceof FormData;
  if (body && !isForm) headers.set("content-type", "application/json");
  const request = new NextRequest(`http://localhost:3000/api/v2${route}`, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });
  const res = await handlePreviewV2Request(request, route.split("?")[0]);
  return { status: res.status, body: await res.json() };
}

test.before(async () => {
  ({ handlePreviewV2Request } = await import("../router"));
  const res = await call("POST", "/auth/bootstrap-admin", {
    email: "docs@lenz.local",
    password: "StrongPassword#2026!",
    displayName: "کاربر",
  });
  token = res.body.accessToken;
});

test.after(() => fs.rmSync(stateDir, { recursive: true, force: true }));

test("lists carry headers, and the text comes with one document", async () => {
  const { workspace } = (await call("POST", "/workspaces", { name: "آزمون" })).body;
  assert.equal("documents" in workspace, false);
  const note = await call("POST", "/ingestion/text", {
    workspaceId: workspace.id,
    title: "یادداشت",
    rawText: "متن نخست",
    format: "note",
  });
  assert.equal(note.status, 202);
  const base = `/workspaces/${workspace.id}/documents`;
  const [item] = (await call("GET", base)).body.documents;
  assert.deepEqual([item.chunks, item.chunkCount, item.rawText], [[], 1, undefined]);

  const detail = (await call("GET", `${base}/${item.id}`)).body.document;
  assert.equal(detail.rawText, "متن نخست");
  assert.equal(detail.detailLoaded, true);

  assert.equal((await call("PATCH", `${base}/${item.id}`, { rawText: "  " })).status, 400);
  assert.equal((await call("GET", `${base}/${item.id}`)).body.document.rawText, "متن نخست");

  await call("POST", `${base}/${item.id}/trash`);
  assert.equal((await call("GET", base)).body.documents.length, 0);
  assert.equal((await call("GET", `${base}?include_deleted=true`)).body.documents[0].isDeleted, true);
  await call("POST", `${base}/${item.id}/restore`);
  assert.equal((await call("GET", base)).body.documents[0].isDeleted, false);
});

test("a global folder comes back from the recycle bin, and a held document stays in it", async () => {
  const { folder } = (
    await call("POST", "/workspaces/directories/action", { action: "create", isGlobal: true, name: "آزمایشی" })
  ).body;
  await call("POST", "/workspaces/directories/action", {
    action: "delete",
    isGlobal: true,
    folderId: folder.id,
    deleteMode: "move_up",
  });
  let lib = (await call("GET", "/global-library")).body.globalLibrary;
  assert.ok(lib.trashedFolders.some((f: { id: string }) => f.id === folder.id));
  lib = (await call("POST", `/global-library/folders/${folder.id}/restore`)).body.globalLibrary;
  assert.ok(lib.folders.some((f: { id: string }) => f.id === folder.id));

  const form = new FormData();
  form.append("file", new File(["متن سراسری"], "سند.md"));
  form.append("is_global", "true");
  const { document } = (await call("POST", "/ingestion/upload", form)).body;
  await call("POST", `/global-library/documents/${document.id}/trash`);
  const emptied = (await call("POST", "/global-library/trash/empty")).body;
  assert.equal(emptied.heldCount, 0);
  assert.equal(emptied.globalLibrary.trashedDocuments.length, 0);

  const held = (await call("PATCH", `/global-library/documents/${lib.documents[0].id}`, { preventDelete: true })).body;
  assert.equal(held.document.preventDelete, true);
  assert.equal((await call("POST", `/global-library/documents/${held.document.id}/trash`)).status, 403);
});
