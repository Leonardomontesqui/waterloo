import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tileSize } from "../src/city-plan.js";
import { kingUniversityLevel, kingUniversityTile } from "../src/king-university.js";

test("King and University replace only fully covered arterial segments", () => {
  for (const [key, count] of [["3_0", 6], ["3_1", 2], ["4_0", 5]]) {
    const tile = JSON.parse(readFileSync(new URL(`../public/city/t/${key}.json`, import.meta.url)));
    const original = tile.r.slice();
    const result = kingUniversityTile(key, tile);
    assert.equal(result.b, tile.b);
    assert.equal(result.a, tile.a);
    assert.deepEqual(tile.r, original);
    const removed = original.filter((road) => !result.r.includes(road));
    assert.equal(removed.length, count);
    const [x, z] = key.split("_").map((v) => Number(v) * tileSize);
    for (const [kind, ...p] of removed) {
      assert.equal(kind, 2);
      for (let j = 2; j < p.length; j += 2) {
        for (let i = 1; i < 20; ++i) {
          const u = x + (p[j - 2] * (20 - i) + p[j] * i) / 200;
          const v = z + (p[j - 1] * (20 - i) + p[j + 1] * i) / 200;
          assert.notEqual(kingUniversityLevel(u, v), undefined, `uncovered road at ${u}, ${v}`);
        }
      }
    }
  }
});
