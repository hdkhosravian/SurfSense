import assert from "node:assert/strict";
import test from "node:test";
import { persianDateTime } from "./persian-date";

test("a server time is shown in the Persian calendar, and other text is kept", () => {
  assert.match(persianDateTime("2026-12-22T12:00:00+00:00"), /^۱۴۰۵\/۱۰\/۱/);
  assert.equal(persianDateTime("دیروز · ۱۹:۱۰"), "دیروز · ۱۹:۱۰");
});
