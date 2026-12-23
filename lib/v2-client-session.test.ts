import assert from "node:assert/strict";
import test from "node:test";
import { passwordProblem } from "./password-rule";
import { refreshV2Session, V2ApiError } from "./v2-client";

test("only a 401 ends the session; an outage throws and leaves the person signed in", async () => {
  const realFetch = globalThis.fetch;
  const answer = (respond: () => Response) => {
    globalThis.fetch = async () => respond();
  };
  try {
    answer(() => new Response("{}", { status: 401 }));
    assert.equal(await refreshV2Session(), null);

    answer(() => new Response("{}", { status: 503 }));
    await assert.rejects(refreshV2Session(), (err) => err instanceof V2ApiError && err.status === 503);

    answer(() => {
      throw new TypeError("fetch failed");
    });
    await assert.rejects(refreshV2Session(), V2ApiError);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("a code before the sentence is kept as the code and not shown", () => {
  const err = new V2ApiError("INVALID_SHARE_PASSWORD: گذرواژه نادرست است.", 403);
  assert.equal(err.message, "گذرواژه نادرست است.");
  assert.equal(err.code, "INVALID_SHARE_PASSWORD");
  assert.equal(new V2ApiError("HTTP: no", 500).message, "HTTP: no");
});

test("the browser asks for the same password as the server", () => {
  assert.equal(passwordProblem("abcdefg1"), null);
  assert.ok(passwordProblem("abc1"));
  assert.ok(passwordProblem("abcdefgh"));
  assert.ok(passwordProblem("12345678"));
});
