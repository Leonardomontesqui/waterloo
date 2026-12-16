import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Raycaster, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { streetHeight } from "../src/ion-uptown-city.js";
import { streetLine } from "../src/ion-uptown-route.js";
import { uptownWalls } from "../src/ion-uptown-walls.js";
import { models } from "../src/model-list.js";
import { Walls } from "../src/motion.js";
import { railLine } from "../src/rail.js";
import { surfaceConflicts } from "../scripts/check-faces.mjs";

const asset = (path) =>
  readFileSync(new URL("../public/" + path, import.meta.url));
const glb = asset("art/WaterlooSpur.glb");
const { scene } = await new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(
    glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength),
    "",
  );
const [ox, oz] = models.WaterlooSpur;
scene.updateMatrixWorld(true);
const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0), 0, 0.35);
const rails = [],
  street = [];
scene.traverse((mesh) => {
  if (!mesh.isMesh) return;
  if (mesh.material.name === "Satin stainless") rails.push(mesh);
  if (mesh.material.name.startsWith("Gateway • ")) street.push(mesh);
});
function cast(x, z, meshes) {
  ray.ray.origin.set(x - ox, 0.31, z - oz);
  return ray.intersectObjects(meshes, false)[0]?.point.y;
}

test("Both ION pairs follow the actual train curves through Erb and the freight turnout", () => {
  const { rail } = JSON.parse(asset("campus.json"));
  for (const south of [true, false]) {
    const base = railLine(rail, south ? -6.5 : 0);
    const route = streetLine(base, south);
    for (let d = 0.25; d < (south ? 85.2 : 149); d += 0.25) {
      const s = base.length + d;
      const center = route.sample(s);
      const direction = route.sample(s + 0.05).sub(route.sample(s - 0.05));
      const normal = new Vector3(direction.z, 0, -direction.x).normalize();
      for (const side of [-0.717, 0.717]) {
        const { x, z } = center.clone().addScaledVector(normal, side);
        const top = cast(x, z, rails);
        assert.ok(
          Math.abs(top - (center.y + 0.154)) < 0.01,
          `Rail at ${x}, ${z}`,
        );
      }
    }
  }
  // The diverging blade must join the running rail well before the frog.
  for (const [x, z] of [
    [1064.66, 1377.79],
    [1067.09, 1379.88],
    [1073.09, 1384.85],
  ]) {
    const angle = Math.atan2(x - 1061.66, z - 1375.14);
    for (const side of [-0.717, 0.717])
      assert.ok(
        cast(x + side * Math.cos(angle), z - side * Math.sin(angle), rails) >
          0.03,
      );
  }
});

test("Erb landings match the game floor and the crossing paths clear the signal poles", () => {
  const walls = new Walls();
  uptownWalls({ walls });
  const crossings = [
    [1021.28, 1327.25, 1014.95, 1346.55],
    [1021.03, 1354.6, 1045.7, 1350],
    [1048.72, 1347.37, 1047.17, 1333.08],
    [1025.13, 1322.03, 1036.43, 1321.32],
    [1018.08, 1319.59, 1022.87, 1318.57],
  ];
  for (const [a, b, c, d] of crossings) {
    for (let i = 0; i <= 100; i++) {
      const x = a + ((c - a) * i) / 100,
        z = b + ((d - b) * i) / 100;
      const y = streetHeight(x, z);
      assert.ok(y >= 0.02 && y < 0.18, `Paving at ${x}, ${z}`);
      assert.equal(
        walls.blocked({ x, y, z }, 0.36),
        false,
        `Pole at ${x}, ${z}`,
      );
    }
  }
  for (const [x, z] of [
    [1021.1, 1327.64],
    [1025.7, 1320.5],
    [1035.86, 1320.2],
    [1047.4, 1333.61],
    [1048.34, 1347.36],
    [1045.33, 1351.34],
    [1021.15, 1352.59],
    [1015.17, 1345.8],
    [1022.55, 1318.6],
  ]) {
    const y = streetHeight(x, z);
    assert.ok(
      y <= 0.06 && Math.abs(y - cast(x, z, street)) < 0.025,
      `Landing at ${x}, ${z}`,
    );
  }
});

test("The packed Waterloo Spur has no overlapping finishes at street or rail depth", () => {
  assert.deepEqual(surfaceConflicts(scene, 0.015, 0.0019), []);
});

test("Cycle stencils sit on the green box or path, clear of the island and lane lines", () => {
  const surfaces = new Set();
  scene.traverse((mesh) => {
    if (mesh.material?.name !== "ION • cycle stencil") return;
    const { index, attributes } = mesh.geometry;
    assert.ok(attributes.uv);
    for (let i = 0; i < index.count; i += 3) {
      const p = new Vector3();
      for (let j = 0; j < 3; j++)
        p.add(
          new Vector3()
            .fromBufferAttribute(attributes.position, index.getX(i + j))
            .applyMatrix4(mesh.matrixWorld),
        );
      p.divideScalar(3);
      ray.ray.origin.set(p.x, 0.31, p.z);
      const [hit] = ray.intersectObjects(street, false);
      assert.ok(hit);
      const gap = p.y - hit.point.y;
      assert.ok(gap > 0.005 && gap < 0.028);
      surfaces.add(hit.object.material.name);
    }
  });
  assert.deepEqual(
    surfaces,
    new Set([
      "Gateway • priority",
      "Gateway • concrete",
      "Gateway • dark roll",
    ]),
  );
});
