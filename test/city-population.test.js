import assert from "node:assert/strict";
import test from "node:test";
import data from "../src/city-population.json" with { type: "json" };
import { tileSize } from "../src/city-plan.js";
import { cityParking, cityScooters, cityWalks } from "../src/city-population.js";
import { vehicleGrid } from "../src/vehicle-grid.js";
import bays from "../src/parking-bays.json" with { type: "json" };

test("Outer parking appends to the multiplayer fleet and leaves the campus spawn alone", () => {
  const cars = Array.from(cityParking([0])).flatMap(({ poses }) => poses);
  assert.ok(cars.length > 1500);
  assert.deepEqual(
    cars.map(([x, z, , , , y = 0.033]) => [
      Math.round(x * 100), Math.round(z * 100), Math.round(y * 100),
    ]),
    bays.slice(-cars.length),
  );
  assert.ok(cityScooters().length > 1500);
  assert.equal(cityWalks({ x: 264, z: -111 }).length, 0);
});

test("Walks span tile edges and stay within the pedestrian pool's release radius", () => {
  let seams = 0;
  for (const [key, [paths]] of Object.entries(data)) {
    const [x, z] = key.split("_").map((n) => +n * tileSize);
    for (let i = 0; i < paths.length; i += 4) {
      const [a, b, c, d] = paths.slice(i, i + 4).map((v) => v / 8);
      const length = Math.hypot(a - c, b - d);
      assert.ok(length > 10 && length < 49);
      if (c >= 0 && c < tileSize && d >= 0 && d < tileSize) continue;
      const near = cityWalks({ x: x + c, z: z + d });
      assert.ok(near.some(({ route }) => route[0] === x + a && route[1] === z + b));
      seams++;
    }
  }
  assert.ok(seams > 100);
});

test("Local vehicle queries follow a ride across the map and forget the old stop", () => {
  const grid = vehicleGrid();
  const stop = { x: -0.1, z: 160.1 };
  const here = { x: 0.1, z: 159.9 };
  const there = { x: -4100, z: 5120 };
  grid.add(stop);
  assert.deepEqual(grid.near(here), [stop]);
  assert.deepEqual(grid.near(there), []);
  Object.assign(stop, there);
  grid.add(stop);
  assert.deepEqual(grid.near(there), [stop]);
  assert.deepEqual(grid.near(here), []);
  grid.remove(stop);
  assert.deepEqual(grid.near(there), []);
});
