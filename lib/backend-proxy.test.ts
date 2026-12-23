import assert from "node:assert/strict";
import test from "node:test";
import { getBackendBaseUrl, isBackendProxyEnabled } from "./backend-proxy";

test("a mistyped backend address never falls back to the sample data", () => {
  const before = process.env.LENZ_BACKEND_URL;
  try {
    for (const [value, enabled, base] of [
      ["", false, null],
      ["backend:8000", true, null],
      ["http://", true, null],
      ["http://backend:8000/", true, "http://backend:8000"],
    ] as const) {
      process.env.LENZ_BACKEND_URL = value;
      assert.equal(isBackendProxyEnabled(), enabled, value);
      assert.equal(getBackendBaseUrl(), base, value);
    }
  } finally {
    if (before === undefined) delete process.env.LENZ_BACKEND_URL;
    else process.env.LENZ_BACKEND_URL = before;
  }
});
