import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  leafKinds,
  packDistance,
  unpackDistance,
} from "../src/distant-mesh.js";

test("Leaf indices use their own UVs and stay out of solid and sun passes", () => {
  const inputs = {
    lower: [-3, 2, 4],
    upper: [4, 6, 7],
    scale: 0.01,
    hash: new Uint8Array(20),
    positions: [0, 0, 0, 50, 0, 0, 0, 100, 0, 0, 0, 0, 50, 0, 0, 0, 100, 0],
    colours: new Uint8Array(18).fill(140),
    solid: [0, 1, 2],
    glass: [],
    sun: [1, 0, 2],
    kind: leafKinds.canopy,
    leaves: [2, 0, 1],
    uv: [0, 0, 255, 0, 0, 255],
  };
  const bytes = packDistance(inputs);
  const parsed = unpackDistance(bytes);
  for (const k of ["solid", "glass", "sun", "leaves", "uv", "positions"])
    assert.deepEqual([...parsed[k]], inputs[k], k);
  assert.equal(parsed.kind, inputs.kind);
  assert.throws(() => unpackDistance(bytes.slice(0, -2)), /Invalid/);
});

test("Shipped trees and perennial beds retain their cutouts at distance", () => {
  for (const [code, kind] of [
    ["WBA", leafKinds.canopy],
    ["LAZ", leafKinds.canopy],
    ["KingErb", leafKinds.bed],
  ]) {
    const b = gunzipSync(
      readFileSync(
        new URL("../public/mobile/art/" + code + ".distant", import.meta.url),
      ),
    );
    const d = unpackDistance(
      b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
    );
    assert.equal(d.kind, kind);
    const count = d.uv.length / 2;
    assert.ok(count && d.leaves.length);
    assert.ok(d.leaves.every((i) => i < count));
    assert.ok(new Set(d.uv).size > 1);
    const start = d.positions.length / 3 - count;
    for (const ids of [d.solid, d.glass, d.sun])
      assert.ok(ids.every((i) => i < start));
  }
});
