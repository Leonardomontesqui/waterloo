import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { MeshBasicMaterial, Vector3 } from "three";
import { cityBlocks, cityEntrances } from "../src/city-buildings.js";
import { cityLayout } from "../src/city-layout.js";
import { parkTile } from "../src/park-city.js";
import { tileSize } from "../src/city-plan.js";

const read = (file) =>
  JSON.parse(
    readFileSync(new URL("../public/city/" + file + ".json", import.meta.url)),
  );
const material = new MeshBasicMaterial();

test("A generated entrance points toward the road and has the same threshold as its path", () => {
  const row = [7, 0, 0, 100, 0, 100, 160, 0, 160];
  const data = { b: [row], r: [[4, -50, -85, 200, -85]] };
  const origin = [300, 150],
    grade = (x, z) => (x - 300) * 0.02 + (z - 150) * 0.03;
  const [[x, z, nx, nz]] = cityEntrances("sample", data, origin);
  const { mesh, edges } = cityBlocks("sample", data, origin, grade, material);
  assert.deepEqual([x, z, nx, nz], [305, 150, 0, -1]);
  assert.equal(edges.length, 4);
  const { position: p, uv, facade } = mesh.geometry.attributes;
  assert.equal(facade.getW(0), 1);
  const t = -uv.getY(0) / (uv.getY(1) - uv.getY(0));
  assert.ok(
    Math.abs(p.getY(0) + t * (p.getY(1) - p.getY(0)) - grade(x, z) - 0.017) <
      1e-5,
  );
  const shifted = { ...data, b: [[3, 200, 0, 250, 0, 250, 50, 200, 50], row] };
  assert.deepEqual(cityEntrances("sample", shifted, origin), [[x, z, nx, nz]]);
});

test("Packed city coordinates preserve every footprint and upward roof panel", () => {
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3();
  for (const key of read("index").tiles) {
    const origin = key.split("_").map((i) => Number(i) * tileSize);
    const data = cityLayout(key, parkTile(key, read("t/" + key)));
    if (!data.b.length) continue;
    const { mesh, edges } = cityBlocks(key, data, origin, () => 0, material);
    const g = mesh.geometry;
    const { position, facade } = g.attributes;
    const ids = g.index.array;
    const area = edges.reduce(
      (sum, [x, z, u, v]) => sum + (x * v - z * u) / 2,
      0,
    );
    assert.equal(
      edges.length,
      data.b.reduce((n, row) => n + (row.length - 1) / 2, 0),
      key,
    );
    let cover = 0;
    for (let i = 0; i < ids.length; i += 3) {
      a.fromBufferAttribute(position, ids[i]);
      b.fromBufferAttribute(position, ids[i + 1]).sub(a);
      c.fromBufferAttribute(position, ids[i + 2]).sub(a);
      b.cross(c);
      assert.ok(b.lengthSq() > 0, key);
      if (facade.getZ(ids[i]) % 8 === 4) {
        assert.ok(b.y > 0, key);
        cover += b.y / 2;
      }
    }
    assert.ok(Math.abs(cover - area) < 0.15 + area * 1e-5, key);
    g.dispose();
  }
});
