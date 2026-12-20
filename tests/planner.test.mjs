import { test } from "node:test";
import assert from "node:assert/strict";
import { clock, week, agenda, sample, updateItem } from "../src/model.ts";
const day = "2027-01-01";
const now = day + "T11:00";
const data = sample(day);
test("Vietnam midnight", () =>
  assert.equal(clock(Date.parse("2026-12-31T17:00:00Z")), day + "T00:00"));
test("Monday to Sunday across years", () =>
  assert.deepEqual(
    week(day).filter((_, i) => i % 6 === 0),
    ["2026-12-28", "2027-01-03"],
  ));
test("deadline edits preserve progress and original state", () => {
  const before = data.items[0];
  const result = updateItem(data.items, before.id, { due: "2027-01-02T12:00" });
  assert.equal(result[0].progress, 40);
  assert.equal(before.due, day + "T16:30");
  assert(!agenda(result, [day], now).includes(result[0]));
});
test("carry over only unfinished tasks and put completed tasks last", () => {
  const items = updateItem(data.items, "t7", { progress: 30 });
  const result = agenda(items, [day], now);
  assert.equal(result[0].id, "t7");
  assert(!result.some((t) => t.id === "t8"));
  assert.equal(result.at(-1).progress, 100);
});
test("notes do not enter the agenda", () => {
  assert.equal(
    agenda([{ ...data.items[0], kind: "Ghi chú" }], [day], now).length,
    0,
  );
});
