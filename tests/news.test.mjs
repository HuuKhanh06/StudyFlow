import test from "node:test";
import assert from "node:assert/strict";
import { collect, parseNews, sources } from "../lib/news.js";
import { isTask } from "../src/model.ts";
const a =
  '<a href="/vi-vn/thongbao/thongbaochitiet/id/1/bid/456"><span>Hướng dẫn</span> đánh giá rèn luyện</a>';
const b = '<a href="/detail?id=2">Học bổng thực tập mùa hè</a>';
test("Separate opportunities from notices, never follow other origins", () => {
  const rows = parseNews(
    a + b + b.replace("/detail", "https://external.test/detail") + a,
    sources[0],
  );
  assert.deepEqual(
    rows.map((r) => r.opportunity),
    [false, true],
  );
  assert.equal(rows[0].title, "Hướng dẫn đánh giá rèn luyện");
  assert.ok(isTask({ kind: "Tin DUE" }));
});
test("Partial outages and cross-source duplicates", async () => {
  const feed = await collect(async (url) => {
    if (url === sources[1][1]) throw Error();
    return a;
  });
  assert.equal(feed.items.length, 1);
  assert.deepEqual(feed.missing, ["Khoa"]);
});
test("Unexpected HTML does not signal a successful check", async () => {
  const f = await collect(async () => "<h1>Unavailable</h1>");
  assert.equal(f.missing.length, 3);
});
