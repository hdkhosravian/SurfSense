import test from "node:test";
import assert from "node:assert/strict";
import { fromJalali, toJalali } from "./jalali-date";

test("a date keeps its day in both directions", () => {
  assert.equal(toJalali("2024-03-19"), "1402/12/29");
  assert.equal(fromJalali("۱۴۰۲/۱۲/۲۹"), "2024-03-19");
  assert.equal(fromJalali("1403/1/1"), "2024-03-20");
  assert.equal(fromJalali("1403/12/30"), "2025-03-20");
  for (let day = 0; day < 1500; day += 1) {
    const iso = new Date(Date.UTC(2021, 0, 1) + day * 86_400_000).toISOString().slice(0, 10);
    assert.equal(fromJalali(toJalali(iso)), iso);
  }
});

test("a day that does not exist gives nothing", () => {
  for (const text of ["1402/12/30", "1402/13/01", "1402/7/31", "2024-03-19", "", "دیروز"]) {
    assert.equal(fromJalali(text), null, text);
  }
  assert.equal(toJalali(null), "");
});
