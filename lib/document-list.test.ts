import assert from "node:assert/strict";
import { test } from "node:test";
import { finishedDocuments, mergeDocumentList } from "@/lib/document-list";
import type { SourceDocument } from "@/lib/types";

function doc(id: string, over: Partial<SourceDocument> = {}): SourceDocument {
  return {
    id,
    title: id,
    format: "note",
    folderId: null,
    status: "ready",
    sizeBytes: 1,
    updatedAt: "t1",
    summary: "",
    chunks: [],
    ...over,
  };
}

const opened = doc("a", {
  detailLoaded: true,
  rawText: "متن",
  chunks: [{ id: "c", section: "", pageLabel: "", text: "متن" }],
});

test("a fresh list keeps the opened details and takes the new header", () => {
  const [merged] = mergeDocumentList([opened], [doc("a", { folderId: "f" })]);
  assert.equal(merged.rawText, "متن");
  assert.equal(merged.chunks.length, 1);
  assert.equal(merged.folderId, "f");
});

test("details of a document that changed on the server are dropped, so they are read again", () => {
  const [merged] = mergeDocumentList([opened], [doc("a", { updatedAt: "t2" })]);
  assert.equal(merged.detailLoaded, undefined);
  assert.equal(merged.rawText, undefined);
});

test("a file still on its way stays, and a removed document goes", () => {
  const merged = mergeDocumentList([doc("doc_up_1"), doc("gone")], [doc("b")]);
  assert.deepEqual(merged.map((d) => d.id), ["doc_up_1", "b"]);
});

test("only documents that were waiting count as finished", () => {
  const before = [doc("a", { status: "indexing" }), doc("b"), doc("c", { status: "indexing" })];
  const after = [doc("a"), doc("b"), doc("c", { status: "indexing" })];
  assert.deepEqual(finishedDocuments(before, after).map((d) => d.id), ["a"]);
});
