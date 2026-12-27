import assert from "node:assert/strict";
import { test } from "node:test";
import { buildNetwork, hopsFrom } from "./network.ts";

test("hops are counted along the shortest way", () => {
  const neighbors = [[1, 3], [0, 2], [1], [0], []]; // 2 - 1 - 0 - 3, and 4 on its own
  assert.deepEqual(hopsFrom(neighbors, 2), [2, 1, 0, 3, Infinity]);
});

test("every node can reach every other", () => {
  const { nodes, links, neighbors } = buildNetwork(60, [34, 15, 6], 1);
  assert.equal(nodes.length, 60);
  assert.ok(hopsFrom(neighbors, 0).every(Number.isFinite));
  assert.ok(links.every(([from, to]) => from !== to));
});
