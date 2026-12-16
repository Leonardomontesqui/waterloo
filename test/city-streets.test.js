import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { cityLayout } from "../src/city-layout.js";
import { planWalls } from "../src/plan-walk.js";
import { paving } from "../src/king-university-walls.js";
import { groundY, Walls } from "../src/motion.js";
import { cooperative, housingGrade } from "../src/phillip-courts.js";
import { tileSize, roadWidths } from "../src/city-plan.js";
import {
  groundIndices,
  streetFaces,
  streetTile,
  streetWidths,
} from "../src/city-streets.js";
import { kingUniversityLevel } from "../src/king-university.js";
import { parkTile } from "../src/park-city.js";
import { onPlan } from "../src/plan.js";
import keys from "../src/street-tiles.json" with { type: "json" };

const read = (name) =>
  JSON.parse(
    readFileSync(new URL("../public/city/" + name + ".json", import.meta.url)),
  );
const detail = new Map(keys.map((key) => [key, read("streets/" + key)]));
const origin = (key) => key.split("_").map((v) => +v * tileSize);

function covered(x, z, layer = 0) {
  const key = Math.floor(x / tileSize) + "_" + Math.floor(z / tileSize);
  if (!detail.has(key)) return false;
  const [u, v] = origin(key);
  const ring = (flat) =>
    Array.from({ length: flat.length / 2 }, (_, i) => [
      u + flat[2 * i] / 50,
      v + flat[2 * i + 1] / 50,
    ]);
  return detail.get(key).surfaces[layer].some((p) => {
    if (!Array.isArray(p[0])) return onPlan(x, z, ring(p));
    return (
      onPlan(x, z, ring(p[0])) &&
      !p.slice(1).some((hole) => onPlan(x, z, ring(hole)))
    );
  });
}

test("detailed streets replace only matching city ways, independent of row order", () => {
  const tiles = new Set(read("index").tiles);
  for (const [key, plan] of detail) {
    assert.ok(tiles.has(key), key);
    const raw = read("t/" + key);
    const before = JSON.stringify(raw);
    const data = cityLayout(key, parkTile(key, raw));
    assert.equal(JSON.stringify(raw), before, key);
    const widths = streetWidths(data.r, plan);
    assert.equal(widths.filter(Boolean).length, plan.ways.length, key);
    assert.deepEqual(
      streetWidths([...data.r].reverse(), plan),
      [...widths].reverse(),
    );
    for (const [i, width] of widths.entries()) {
      if (!width) continue;
      const kind = data.r[i][0];
      assert.ok(kind < 9, key);
      if (kind < 5) assert.ok(width >= 3 && width <= 20, key);
      else assert.equal(width, roadWidths[kind]);
    }
    assert.equal(plan.verge.length % 2, 0);
    for (let i = 0; i < plan.verge.length; i++) {
      assert.ok(plan.verge[i] > (plan.verge[i - 1] ?? -1));
      assert.ok(plan.verge[i] <= (Math.ceil(tileSize / 3) + 2) ** 2);
    }
  }
});

test("all compiled road, curb, cycle and paint triangles face upward inside their tile", () => {
  for (const [key, plan] of detail) {
    const [x, z] = origin(key);
    streetFaces(plan, [x, z], (_, points, triangles) => {
      for (const [u, v] of points) {
        assert.ok(
          u >= x && u <= x + tileSize && v >= z && v <= z + tileSize,
          key,
        );
      }
      for (const [a, b, c] of triangles) {
        const [u, v] = points[a],
          [s, t] = points[b],
          [m, n] = points[c];
        assert.ok((s - u) * (n - v) - (m - u) * (t - v) > 1e-6, key);
      }
    });
  }
});

test("University keeps its through lanes at Sunview, Albert, Lazaridis and Hazel", () => {
  for (const [x, z] of [
    [919, 177.4],
    [1028.4, 173.6],
    [1224.4, 173.4],
    [1357.8, 174.9],
  ]) {
    for (const offset of [-5.1, 0, 5.1])
      assert.ok(covered(x, z + offset), [x, z, offset].join());
  }
  assert.ok(covered(1223, 173.4, 4));
  assert.ok(!covered(1224.4, 173.4, 5));
  assert.ok(!covered(1252, 118));
  assert.ok(!covered(1706, 52));
  assert.ok(!covered(1628, 176.6));
});

test("the four approaches stay paved through the King and University joins", () => {
  for (const [x, z, dx, dz] of [
    [1500, 174.2, -1, 0],
    [1707.8, 177.3, 1, 0],
    [1654.7, 117.4, 0.31, -0.951],
    [1555.9, 418.9, -0.305, 0.952],
  ]) {
    for (const f of [-5.3, 0, 5.3]) {
      for (let j = -8; j <= 8; j++) {
        const u = x + (dx * j) / 5 - dz * f,
          v = z + (dz * j) / 5 + dx * f;
        assert.ok(
          covered(u, v) || kingUniversityLevel(u, v) !== undefined,
          u + ", " + v,
        );
      }
    }
  }
});

test("Westmount and Columbia preserve the median outside the signal box", () => {
  assert.ok(covered(-1046, -463));
  assert.ok(!covered(-1098, -463));
  assert.ok(covered(-1098, -457.8));
  assert.ok(covered(-1098, -469.4));
});

test("missing street detail falls back to the original city tile", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("offline");
  });
  assert.equal(await streetTile("20_20"), undefined);
  assert.equal(request.mock.callCount(), 0);
  assert.equal(await streetTile("4_0"), undefined);
  assert.equal(request.mock.callCount(), 1);
  assert.equal(streetWidths([[2, 1, 2, 3, 4]]), undefined);
});

test("terrain clipping keeps upward winding after float conversion", () => {
  const vertices = new Float32Array([
    -1057, 4, -459, -1057.000003, 4, -459, -1055, 4.1, -459, -1057, 4.01, -460,
    -1057, 3.99, -458,
  ]);
  assert.deepEqual(
    groundIndices(vertices, [0, 1, 3, 0, 2, 3, 0, 2, 4]),
    [0, 2, 3, 0, 4, 2],
  );
});

test("King and University crossings keep their paint and have no overlaid path ribbons", () => {
  const key = "4_0";
  const { r } = cityLayout(key, parkTile(key, read("t/" + key)));
  const widths = streetWidths(r, detail.get(key));
  let crossings = 0;
  for (const [i, [cls, ...line]] of r.entries()) {
    if (cls < 6 || cls > 8) continue;
    for (let j = 2; j < line.length; j += 2) {
      const x = 1600 + (line[j - 2] + line[j]) / 20;
      const z = (line[j - 1] + line[j + 1]) / 20;
      if (
        x < 1600 ||
        x > 1660 ||
        z < 151 ||
        z > 205 ||
        kingUniversityLevel(x, z) !== 0.046
      )
        continue;
      assert.ok(widths[i], [i, x, z].join());
      assert.ok(!covered(x, z, 1));
      crossings++;
    }
  }
  assert.ok(crossings >= 6);
});

test("Sunview folds smoothly into the Lester bank and follows the collision surface", () => {
  for (const { points } of cooperative) {
    assert.ok(points.every(([x], i) => !i || x > points[i - 1][0]));
  }
  for (let z = -180; z < 38; z += 0.5) {
    const x = 919.3 + (z - 3.4) * (z < 3.4 ? 2.9 / 190.5 : 4.2 / 174);
    assert.ok(
      Math.abs(housingGrade(x - 3.7, z) - housingGrade(x + 3.7, z)) < 0.16,
    );
    for (const u of [x - 3.7, x, x + 3.7]) {
      const y = housingGrade(u, z);
      assert.ok(Math.abs(y - housingGrade(u, z + 0.5)) < 0.04, [u, z].join());
      assert.equal(groundY(u, z), y);
    }
  }
});

test("both King cycle tracks clear the shelter, trees, lampposts and adjacent buildings", async () => {
  const walls = new Walls();
  for (const [name, mod, plan] of [
    ["athletic", "athletic-complex", "athletic"],
    ["ksr", "king-residence"],
    ["phils", "phils"],
    ["king232", "king-232"],
    ["kingUniversity", "king-university"],
    ["king192", "king-192"],
  ]) {
    const building = await import("../src/" + mod + ".js");
    const { layers } = await import("../src/" + (plan ?? mod) + "-walls.js");
    planWalls(walls, layers, building[name].point);
  }
  const tracks = paving.filter(([y]) => y === 0.136);
  assert.equal(tracks.length, 2);
  for (const [level, , , , , ring] of tracks) {
    for (let v = 15; v <= 231; v += 0.25) {
      const cuts = [];
      for (let i = 0; i < ring.length; i++) {
        const [x, z] = ring[i],
          [a, b] = ring[(i + 1) % ring.length];
        if (v >= z !== v >= b) cuts.push(x + ((a - x) * (v - z)) / (b - z));
      }
      assert.equal(cuts.length, 2);
      const x = 1628 + (cuts[0] + cuts[1]) / 2,
        z = 185 + v,
        y = groundY(x, z);
      assert.equal(y, level);
      assert.ok(!walls.blocked({ x, y, z }, 0.42), [x, z].join());
    }
  }
});

test("King keeps tracks to Uptown and separated lanes on the Columbia approach", () => {
  for (const [x, z] of [
    [1541.06, 441.63],
    [1518.54, 512.08],
    [1509.57, 540.12],
    [1355.86, 1042.23],
    [1335.9, 1158.07],
  ]) {
    assert.ok(covered(x, z, 7));
    assert.ok(!covered(x, z, 0));
  }
  for (const [x, z] of [
    [1437.3, 787.4],
    [1426.8, 821],
    [1415.7, 858.9],
    [1400.3, 910.7],
    [1389.4, 946.1],
  ]) {
    assert.ok(covered(x, z));
    for (const sign of [-1, 1]) {
      const a = x + sign * 6.87,
        b = z + sign * 2.08;
      assert.ok(
        [7, 9, 4].some((layer) => covered(a, b, layer)),
        [a, b].join(),
      );
    }
  }
  for (const [x, z] of [
    [1650.64, 106.4],
    [1672.37, 86.44],
    [1685.12, 47.12],
  ]) {
    assert.ok(covered(x, z));
    assert.ok(!covered(x, z, 7));
  }
  let found = 0;
  for (const [key, plan] of detail) {
    for (const [u, v, dx, dz, raised] of plan.cycles ?? []) {
      const [x, z] = origin(key);
      assert.ok(covered(x + u / 100, z + v / 100, raised ? 7 : 0));
      assert.ok(Math.abs(Math.hypot(dx, dz) - 1000) < 1);
      found++;
    }
  }
  assert.ok(found > 150);
});
