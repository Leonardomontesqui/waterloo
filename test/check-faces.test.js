import test from "node:test";
import assert from "node:assert/strict";
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";
import { surfaceConflicts, checkModel } from "../scripts/check-faces.mjs";

test("Coplanar partial coverage survives transforms and counts only once per pair", () => {
  const scene = new Group();
  scene.rotation.set(0.28, 0.52, -0.2);
  const wall = new Mesh(
    new PlaneGeometry(16, 3),
    new MeshBasicMaterial({ name: "brick" }),
  );
  const band = new Mesh(
    new PlaneGeometry(12, 1),
    new MeshBasicMaterial({ name: "stone" }),
  );
  band.position.set(5, 0, 0);
  scene.add(wall, band);
  const [issue] = surfaceConflicts(scene);
  assert.ok(Math.abs(issue.area - 9) < 1e-6);
  band.position.z = 0.001;
  assert.deepEqual(surfaceConflicts(scene), []);
  assert.equal(surfaceConflicts(scene, 0.015, 0.0019).length, 1);
  band.position.z = 0;
  band.rotation.y = Math.PI;
  assert.deepEqual(surfaceConflicts(scene), []);
  band.rotation.y = 0;
  band.position.x = 14;
  assert.deepEqual(surfaceConflicts(scene), []);
});

test("Packed Bricker and Science cladding clears the slab edges", async () => {
  for (const code of ["WBA", "WSC"])
    assert.deepEqual(await checkModel(code, 0.015, 0.0019), [], code);
});
