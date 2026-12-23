import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { findSameContent } from "@/lib/global-library/duplicate-upload";
import type { SourceDocument } from "@/lib/types";

const text = "متن قرارداد";
const contentSha256 = createHash("sha256").update(text).digest("hex");
const same = (id: string, over: Partial<SourceDocument> = {}) =>
  ({ id, contentSha256, chunks: [], ...over }) as unknown as SourceDocument;

test("the current version wins over an old version and over the recycle bin", async () => {
  const match = await findSameContent(new Blob([text]), {
    documents: [same("old", { isSuperseded: true }), same("current")],
    trashedDocuments: [same("trashed")],
  });
  assert.equal(match?.matchedDoc.id, "current");
  assert.equal(match?.matchedInTrash, false);
});

test("a match in the recycle bin says so, and other content does not match", async () => {
  const library = { documents: [], trashedDocuments: [same("trashed")] };
  assert.equal((await findSameContent(new Blob([text]), library))?.matchedInTrash, true);
  assert.equal(await findSameContent(new Blob(["دیگر"]), library), null);
});
