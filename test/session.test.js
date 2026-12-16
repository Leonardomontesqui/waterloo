import test from "node:test";
import assert from "node:assert/strict";
import {
  snapshot,
  validSnapshot,
  roomKey,
  publicKey,
  publicRoom,
  roomCapacity,
  playerName,
  cleanName,
  inSight,
  validDoorRequest,
  carOf,
  states,
  nearest,
  crowdLimit,
} from "../src/session.js";
import { Player } from "../src/motion.js";
import { cityExtent } from "../src/city-extent.js";
test("anonymous invites use exactly 128 bits of hexadecimal", () => {
  assert.ok(roomKey.test(crypto.randomUUID().replaceAll("-", "")));
  for (const s of ["", "lobby", "x".repeat(32), "1".repeat(33)])
    assert.ok(!roomKey.test(s));
});
test("public shards are numbered and hold more players than private rooms", () => {
  assert.ok(publicKey.test(publicRoom(0)));
  assert.ok(publicKey.test(publicRoom(63)));
  for (const s of ["public", "public-64", "public-01", "public-x"])
    assert.ok(!publicKey.test(s));
  assert.equal(roomCapacity(publicRoom(4)), 100);
  assert.equal(roomCapacity("a".repeat(32)), 8);
  const names = new Set(Array.from({ length: 100 }, (_, i) => playerName(i)));
  assert.equal(names.size, 100);
  assert.equal(playerName(0), "Maple");
  assert.equal(playerName(8), "Maple 2");
});
test("display names are short plain text", () => {
  assert.equal(cleanName("  Alex   Kim "), "Alex Kim");
  assert.equal(cleanName("Zoë O'Neil"), "Zoë O'Neil");
  assert.equal(cleanName("李明"), "李明");
  for (const bad of [
    "",
    "   ",
    "<b>x</b>",
    "a".repeat(17),
    "hi\u0000",
    null,
    42 + "&",
  ])
    assert.equal(cleanName(bad), "");
});
test("players see others only in the same zone and nearby", () => {
  const p = new Player();
  p.place(0, 0, 0);
  const a = snapshot(p, "world");
  p.place(60, 60, 0);
  const b = snapshot(p, "world");
  p.place(80, 80, 0);
  const c = snapshot(p, "world");
  assert.ok(inSight(a, b));
  assert.ok(!inSight(a, c));
  assert.ok(!inSight(a, snapshot(p, "MC")));
  assert.ok(!inSight(a, null));
});
test("public packets carry only game state, stay bounded and wrap repeated turns", () => {
  const p = new Player();
  p.place(102, 38, 65 * Math.PI);
  p.waving = 3;
  const s = snapshot(p, "MC");
  assert.ok(validSnapshot(s));
  assert.equal(s[8], 1);
  assert.ok(!validSnapshot([...s, "bogus"]));
  for (const [i, value] of [
    [0, {}],
    [0, "<tag>"],
    [1, Infinity],
    [2, 99999],
    [3, NaN],
    [4, 16],
    [4, -1],
    [6, 1.2],
    [7, null],
    [8, "1"],
  ]) {
    const copy = s.slice();
    copy[i] = value;
    assert.equal(validSnapshot(copy), false);
  }
});
test("a doorway event is transient and requires an on-foot world pose", () => {
  const p = new Player();
  const state = snapshot(p, "world");
  const request = ["open", "37690/-75289/2520/0"];
  assert.ok(validDoorRequest(request, state));
  assert.ok(validDoorRequest(["open", "1240152/151539/80/1"], state));
  assert.ok(validDoorRequest(["open", "-1200000/1450123/160/0"], state));
  assert.equal(validSnapshot(request), false);
  for (const invalid of [
    [],
    null,
    ["open", 17],
    ["open", "../../"],
    [...request, 3],
    ["open", "0/0/0/-1"],
    ["open", "12345678/0/0/0"],
    ["open", "0/12345678/0/0"],
  ])
    assert.equal(validDoorRequest(invalid, state), false);
  assert.equal(validDoorRequest(request, null), false);
  assert.equal(validDoorRequest(request, snapshot(p, "M3")), false);
  p.state = "mount";
  assert.equal(validDoorRequest(request, snapshot(p, "world")), false);
});
test("a driver's snapshot carries the car, steering and lamps", () => {
  const p = new Player();
  p.place(10, 20, 1);
  p.car = { id: 7, brake: true, reverse: true };
  p.steer = -0.4;
  p.change("drive");
  const s = snapshot(p, "world");
  assert.equal(s.length, 14);
  assert.deepEqual(s.slice(11), [7, -0.4, 3]);
  assert.equal(carOf(s), 7);
  assert.ok(validSnapshot(s));
  assert.equal(states[s[4]], "drive");
  p.car.entry = { mode: "in" };
  assert.equal(snapshot(p, "world")[13], 7);
  p.car.entry = { mode: "out" };
  assert.equal(snapshot(p, "world")[13], 11);
  assert.ok(validSnapshot(snapshot(p, "world")));
  p.car.entry = null;
  for (const bad of [
    [...s.slice(0, 11), 7.5, 0, 0],
    [...s.slice(0, 11), -1, 0, 0],
    [...s.slice(0, 11), 7, 2, 0],
    [...s.slice(0, 11), 7, 0, 16],
    [...s.slice(0, 11), 7, 0, 1.5],
    [...s.slice(0, 11), 7, 0],
  ])
    assert.equal(validSnapshot(bad), false);
  p.car = null;
  assert.equal(carOf(snapshot(p, "world")), -1);
});

test("a crowded public room shows each player only the nearest others in sight", () => {
  const at = (id, x, zone = "world") => ({
    id,
    known: new Map(),
    state: [zone, x, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  });
  const me = at(0, 0);
  const others = Array.from({ length: 60 }, (_, i) => at(i + 1, i + 1));
  others.push(at(61, 0.5, "MC"), at(62, 95));
  const shown = nearest(me, [me, ...others]);
  assert.equal(shown.length, crowdLimit);
  assert.deepEqual(
    shown.map((o) => o.id).sort((a, b) => a - b),
    Array.from({ length: crowdLimit }, (_, i) => i + 1),
  );
  me.known.set(28, 1);
  assert.ok(nearest(me, others).some((o) => o.id === 28));
  assert.ok(!nearest(me, others).some((o) => o.id === 31));
});

test("a player anywhere in the city is a valid position and one past its edge is not", () => {
  const at = (x, z) => ["world", x, z, 0, 0, 0, 0, 0, 0, 0, 0];
  assert.ok(validSnapshot(at(1368, 1515)));
  assert.ok(validSnapshot(at(cityExtent[0], cityExtent[3])));
  assert.ok(!validSnapshot(at(cityExtent[2] + 100, 0)));
});

test("a crouch adds up to 0.2 to the jetpack slot, below the jetpack thresholds", () => {
  const p = new Player();
  p.place(0, 0, 0);
  const walls = { resolve() {}, blocked: () => false };
  for (let i = 0; i < 60; i++)
    p.step(1 / 60, { x: 0, y: 1, crouch: true, run: true }, 0, walls, true);
  const s = snapshot(p, "world");
  assert.ok(validSnapshot(s));
  assert.ok(Math.abs(s[6] - 0.2) < 0.002 && s[4] < 3);
  p.jet = true;
  assert.ok(Math.abs(snapshot(p, "world")[6] - 0.7) < 0.002);
  p.jet = false;
  assert.ok(p.speed <= 1.01);
  assert.equal(p.jump(), false);
  for (let i = 0; i < 60; i++)
    p.step(1 / 60, { x: 0, y: 0 }, 0, walls, true);
  assert.ok(snapshot(p, "world")[6] < 0.01);
  assert.equal(p.jump(), true);
});
