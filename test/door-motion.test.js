import test from "node:test";
import assert from "node:assert/strict";
import { Group } from "three";
import { driveDoors } from "../src/door-motion.js";
import { Walls } from "../src/motion.js";
import { openings } from "../src/openings.js";

const dt = 1 / 90;
function setup(d, leaves) {
  const walls = new Walls();
  const frame = { d, leaves };
  let writes = 0;
  const doors = driveDoors(walls, [frame], {
    update: () => writes++,
    flush: () => {},
  });
  function advance(seconds, p, peers) {
    for (let i = 0; i < Math.round(seconds / dt); i++) doors.step(p, dt, peers);
    doors.flush(p);
  }
  return { doors, walls, advance, writes: () => writes, frame };
}
function panel(x, z, side, width, bank, slide) {
  const group = new Group();
  group.position.set(x, 0, z);
  return [group, side, { width, bank, depth: z, slide }];
}
const manual = { x: 9.93, z: 10.13, y: 2.4, nx: 0, nz: 1, width: 2.06 };
const outside = { x: 9.93, y: 2.4, z: 11.06 };
const away = { x: 0, y: 0, z: 0 };
function double() {
  return setup(manual, [panel(-1, 0, -1, 1, 0), panel(1, 0, 1, 1, 0)]);
}

test("a closed manual pair blocks the camera and character until use", () => {
  const { walls, doors, advance, writes, frame } = double();
  advance(7, outside);
  assert.equal(writes(), 0);
  assert.equal(walls.resolve({ ...manual }, 0.18, true), true);
  const blocked = { ...outside, z: 10.3 };
  assert.ok(walls.resolve(blocked, 0.31));
  assert.ok(blocked.z >= 10.474);
  assert.equal(doors.use({ ...outside, y: 0 }), undefined);
  assert.equal(doors.use({ ...outside, board: {} }), undefined);
  assert.equal(doors.use(away), undefined);
  assert.equal(doors.use(outside), "9930/10130/2400/0");
  assert.equal(doors.use(outside), undefined);
  advance(0.1, outside);
  const leading = frame.leaves[0][0];
  assert.ok(leading.rotation.y > 0 && leading.rotation.y < 0.15);
  advance(1.1, outside);
  // Two flushes, regardless of the number of simulation steps.
  assert.equal(writes(), 2);
  assert.ok(leading.rotation.y > 1.52);
  assert.equal(walls.resolve({ ...manual }, 0.31), false);
  assert.equal(walls.resolve({ ...manual }, 0.18, true), false);
  assert.equal(walls.resolve({ x: 8.94, y: 2.4, z: 9.25 }, 0.18, true), true);
  assert.equal(walls.resolve({ ...manual, y: 6.3 }, 0.31), false);
  advance(12, { ...manual });
  assert.equal(writes(), 2);
  advance(2, away);
  assert.ok(leading.rotation.y > 0.6 && leading.rotation.y < 1.4);
  advance(5, away);
  assert.equal(Math.abs(leading.rotation.y), 0);
  assert.ok(walls.resolve({ ...manual }, 0.18, true));
  assert.ok(doors.use({ ...outside, z: 9 }));
  advance(0.8, { ...outside, z: 9 });
  assert.ok(leading.rotation.y < -1.5);
});

test("another player can operate only the requested bank from within reach", () => {
  const d = { ...manual, width: 4.4, banks: 2 };
  const left = panel(-2.1, 0, -1, 1, 0);
  const right = panel(2.1, 0, 1, 1, 1);
  const { doors, advance } = setup(d, [
    left,
    panel(-0.1, 0, 1, 1, 0),
    panel(0.1, 0, -1, 1, 1),
    right,
  ]);
  const actor = { ...outside, x: 11.03, zone: "world" };
  const key = "9930/10130/2400/1";
  assert.equal(doors.use(away, key), undefined);
  assert.equal(doors.use(actor, key.slice(0, -1) + "0"), undefined);
  assert.equal(doors.use(actor, key), key);
  advance(12, away, new Map([[2, { ...actor, z: 10.23 }]]));
  assert.ok(right[0].rotation.y < -1.5);
  assert.equal(left[0].rotation.y, 0);
  advance(7, away, new Map([[2, { ...actor, z: 10.23, zone: "other" }]]));
  assert.equal(Math.abs(right[0].rotation.y), 0);
});

for (const d of openings.filter((d) => d.kind === "slide")) {
  test("both automatic banks follow the approach at " + d.x, () => {
    const leaves = [0, -d.vestibule].flatMap((z, bank) =>
      [-1, 1].map((side) => panel(side * 0.6715, z, side, 1.337, bank, 1.302)),
    );
    const { doors, walls, advance, writes } = setup(d, leaves);
    const at = (v, speed = 0) => ({
      x: d.x + d.nx * v,
      y: d.y,
      z: d.z + d.nz * v,
      vx: d.nx * speed,
      vz: d.nz * speed,
    });
    assert.equal(doors.nearby(at(1)), undefined);
    advance(2, at(4.8, 5));
    advance(2, { ...at(0), y: d.y + 4.23 });
    assert.equal(writes(), 0);
    advance(1, at(5, -5.1));
    for (const [leaf, side] of leaves) {
      assert.equal(leaf.rotation.y, 0);
      assert.ok(side * leaf.position.x > 1.06 && side * leaf.position.x < 1.19);
      assert.equal(leaf.position.x * side, leaves[1][0].position.x);
    }
    for (const z of [0, -d.vestibule])
      assert.equal(walls.resolve(at(z), 0.31, true), false);
    advance(8, at(-1.6));
    advance(9, at(-d.vestibule - 1.5));
    assert.ok(Math.abs(leaves[1][0].position.x - 1.9735) < 1e-7);
    advance(8, away);
    assert.equal(leaves[1][0].position.x, 0.6715);
    for (const z of [0, -d.vestibule])
      assert.equal(walls.resolve(at(z), 0.31, true), true);
  });
  test("a rider opens the automatic banks at " + d.x, () => {
    const leaves = [0, -d.vestibule].flatMap((z, bank) =>
      [-1, 1].map((side) => panel(side * 0.6715, z, side, 1.337, bank, 1.302)),
    );
    const { advance, writes } = setup(d, leaves);
    advance(2, {
      x: d.x + d.nx * 1.5,
      y: d.y,
      z: d.z + d.nz * 1.5,
      board: {},
    });
    assert.ok(writes() > 0);
  });
}

for (const sign of [-1, 1]) {
  test(`full-swing pair (${sign}) folds against both returns and clears the passage`, () => {
    const d = { ...manual, swing: sign, swingLimit: Math.PI };
    const { doors, walls, advance, frame } = setup(d, [
      panel(-1, 0, -1, 1, 0),
      panel(1, 0, 1, 1, 0),
    ]);
    const left = frame.leaves[0][0],
      right = frame.leaves[1][0];
    const byReturn = { x: d.x - 1.79, z: d.z + sign * 0.39, y: d.y };
    assert.ok(doors.use(outside));
    advance(0.8, away);
    assert.ok(sign * right.rotation.y > 1.5 && sign * right.rotation.y < 1.8);
    advance(1, away);
    advance(3, byReturn);
    assert.equal(left.rotation.y, -sign * Math.PI);
    assert.equal(right.rotation.y, sign * Math.PI);
    assert.ok(!walls.blocked({ ...d }, 0.31));
    for (const side of [-1, 1]) {
      assert.ok(walls.blocked({ ...d, x: d.x + side * 1.85 }, 0.31));
      assert.ok(
        !walls.blocked({ ...d, x: d.x + side, z: d.z + sign * 0.64 }, 0.31),
      );
    }
    advance(3, away);
    assert.ok(
      sign * right.rotation.y < Math.PI - 0.75 &&
        sign * right.rotation.y > Math.PI / 2,
    );
    advance(8, away);
    assert.equal(Math.abs(left.rotation.y), 0);
    assert.ok(walls.blocked({ ...d }, 0.31));
  });

  test(`full-swing pair (${sign}) pauses before a person at a sidelight`, () => {
    const d = { ...manual, swing: sign, swingLimit: Math.PI };
    const { doors, walls, advance, frame } = setup(d, [
      panel(-1, 0, -1, 1, 0),
      panel(1, 0, 1, 1, 0),
    ]);
    const leaf = frame.leaves[1][0];
    const actor = {
      x: d.x + 1.73,
      z: d.z + sign * 0.58,
      y: d.y,
      zone: "world",
    };
    assert.ok(doors.use(outside));
    advance(4, actor);
    const held = leaf.rotation.y * sign;
    assert.ok(held > Math.PI / 2 && held < Math.PI);
    assert.ok(!walls.resolve({ ...actor }, 0.31));
    advance(2, d, new Map([[3, actor]]));
    assert.equal(leaf.rotation.y * sign, held);
    advance(2, d);
    assert.equal(leaf.rotation.y * sign, Math.PI);
    advance(2, away);
    assert.ok(leaf.rotation.y * sign < Math.PI);
    advance(2, actor);
    assert.equal(leaf.rotation.y * sign, Math.PI);
    advance(9, away);
    assert.equal(Math.abs(leaf.rotation.y), 0);
  });
}
