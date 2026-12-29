import { test } from "node:test";
import assert from "node:assert/strict";
import { rank, keywords } from "../src/rank.ts";
test("Spanish questions retain keywords", () =>
  assert.deepEqual(keywords("¿Cómo influye la Luna en las mareas?"), [
    "luna",
    "mareas",
  ]));
test("Ranks relevant evidence above unrelated text and suppresses duplicates", () => {
  const pages = [
    "Stars have been observed for many centuries.",
    "The tides change because the moon exerts gravity on oceans.",
    "The tides change because the moon exerts gravity on oceans.",
  ].map((extract, index) => ({
    pageid: index,
    index,
    title: "Science",
    extract,
  }));
  const rows = rank("moon tides gravity", pages, false);
  assert.equal(rows[0].page.pageid, 1);
  assert.equal(rows.length, 2);
  assert.deepEqual(rank("unknown", [], true), []);
});
