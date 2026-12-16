import { isLaurier, laurierLevel } from "../src/laurier.js";
import { uptownLevel } from "../src/uptown-floor.js";
import { platformHeight } from "../src/ion-uptown.js";
import { allenHeight } from "../src/allen-platform.js";
import { hospitalHeight } from "../src/hospital-platform.js";
import { streetHeight } from "../src/ion-uptown-city.js";
import { levels, station } from "../src/engineering-axes.js";
import { kingGrade } from "../src/king-floor.js";
import { courtArrivals, uwpCourtLevel } from "../src/uwp-court-floor.js";
import { towerLevel } from "../src/uwp-floor.js";
import { villageGrade } from "../src/village-grade.js";
import { groundPlan } from "../src/footprints.js";
import { cityExtent } from "../src/city-extent.js";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { inWaterlooPark, parkLevel } from "../src/park-grade.js";
import { places, scooters, arrival } from "../src/places.js";
import { lakeGrade } from "../src/clv-grade.js";
import { brhLevel } from "../src/brh-floor.js";
import { lakeLevel } from "../src/clv-centre.js";
import { Player, Walls, groundY } from "../src/motion.js";
import { parkLocation, parkLength } from "../src/ion-park.js";
import { conestogaLot } from "../src/conestoga-city.js";
import { conestogaLevel as terminalLevel } from "../src/conestoga-station.js";
import { northfieldLevel } from "../src/ion-northfield.js";
import { boardwalkLevel } from "../src/boardwalk-plan.js";
import { researchLevel } from "../src/ion-research.js";
import { eastGrade } from "../src/east-grade.js";
const data = JSON.parse(
  fs.readFileSync(new URL("../public/campus.json", import.meta.url)),
);
const solids = [
  ...data.buildings
    .filter((b) => b[0] !== "DC")
    .map((b) => groundPlan(b[0], b[4])),
  ...data.dc.map((b) => b[2]),
];
function blocked(x, z) {
  return solids.some((p) => {
    let hit = false;
    for (let i = 1; i < p.length; i++) {
      let [a, b] = p[i - 1],
        [c, d] = p[i];
      if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit;
    }
    return hit;
  });
}
test("all fast travel and scooter spawns are outside campus buildings", () => {
  for (const place of places) {
    const { x, z } = arrival(place);
    assert.equal(blocked(x, z), false, place.id);
    if (place.interior && !place.walkIn) {
      const exit = arrival(place, true);
      assert.equal(blocked(exit.x, exit.z), false, place.id + " exit");
    }
  }
  for (const s of scooters)
    assert.equal(blocked(s.x, s.z), false, s.x.toString());
});
function session() {
  const p = new Player(),
    walls = new Walls();
  p.place(0, 0, Math.PI);
  function advance(n, input = {}) {
    for (let i = 0; i < Math.round(n * 90); i++)
      p.step(1 / 90, { x: 0, y: 0, ...input }, 0, walls, false);
  }
  return { p, walls, advance };
}
test("walking, running, and stopping are distance-driven with no residual drift", () => {
  const { p, advance } = session();
  advance(1, { y: 1 });
  assert.equal(p.state, "walk");
  assert.ok(Math.abs(p.speed - 1.88) < 0.001);
  let measured = p.stride;
  for (let i = 0; i < 90; ++i) {
    const before = p.z;
    advance(1 / 90, { y: 1, run: true });
    measured += Math.abs(p.z - before) / Player.strideLength(p.speed);
  }
  assert.equal(p.state, "run");
  assert.ok(Math.abs(measured - p.stride) < 1e-6);
  const fullSpeed = p.stride;
  advance(1, { y: 1, run: true });
  assert.ok(Math.abs(p.stride - fullSpeed - 5.1 / 2.82) < 1e-5);
  advance(1);
  assert.equal(p.state, "idle");
  const pos = p.z;
  advance(10);
  assert.ok(Math.abs(p.z - pos) < 0.00001);
});
test("diagonal movement is normalized and slides along walls", () => {
  const { p, walls, advance } = session();
  walls.add([-20, -3], [20, -3]);
  advance(1, { x: 1, y: 1 });
  assert.ok(p.speed < 1.89);
  advance(2, { x: 1, y: 1, run: true });
  assert.ok(p.x > 6);
  assert.ok(p.z >= -2.691);
});
test("scooter requires braking before parking and leaves the deck behind", () => {
  const { p, advance } = session();
  const deck = { x: 0.5, z: -0.5, angle: Math.PI };
  p.mount(deck);
  advance(p.mountWalk);
  assert.ok(p.ride < 0.05 && Math.hypot(p.x - deck.x, p.z - deck.z) < 0.05);
  advance(0.25);
  assert.ok(p.ride > 0.4 && p.ride < 0.6);
  advance(0.3);
  assert.equal(p.state, "coast");
  advance(2.5, { y: 1 });
  assert.equal(p.state, "ride");
  assert.ok(p.speed > 4.2);
  p.park();
  assert.equal(p.state, "ride");
  advance(0.2, { brake: true });
  assert.equal(p.state, "brake");
  advance(1, { brake: true });
  p.park();
  assert.equal(p.state, "dismount");
  advance(0.75);
  assert.equal(p.board, null);
  assert.equal(p.state, "idle");
  assert.ok(deck.z < -7 && Math.abs(p.x - deck.x) > 0.5);
});
function scooter(x = 0, z = 0, angle = Math.PI, dt = 1 / 90) {
  const p = new Player(),
    walls = new Walls();
  p.place(x, z, angle);
  p.mount({ x, z, angle });
  const advance = (n, input = {}) => {
    for (let i = 0; i < Math.round(n / dt); i++)
      p.step(dt, { x: 0, y: 0, ...input }, 0, walls, false);
  };
  advance(p.mountWalk + 0.5);
  return { p, walls, advance };
}
test("fast riding bounces off a thin barrier without tunnelling", () => {
  for (const dt of [1 / 90, 1 / 15]) {
    const { p, walls, advance } = scooter(0, 0, Math.PI, dt);
    walls.add([-1, -12], [1, -12]);
    let closest = 0,
      impact = 0,
      back = 0;
    for (let t = 0; t < 9; t += dt) {
      const before = p.speed;
      advance(dt, { y: 1 });
      closest = Math.min(closest, p.z);
      if (p.vz > 0 && !impact) impact = before;
      if (impact) back = Math.max(back, p.vz);
    }
    assert.ok(closest >= -11.561, String(closest));
    assert.ok(impact > 4.5 && back > 1 && back < impact * 0.5, `${back}`);
    assert.ok(p.z >= -11.561 && p.z < -11.5 && p.speed < 0.1, String(p.z));
  }
});
test("a glancing hit turns the scooter along the wall", () => {
  const { p, walls, advance } = scooter(0, 0, Math.PI - 0.5);
  walls.add([-50, -8], [50, -8]);
  advance(8, { y: 1 });
  assert.ok(p.z > -7.6 && p.x > 15 && p.speed > 5, `${p.x} ${p.z}`);
});
test("the Lime accelerates quickly, then levels off at 25 km/h", () => {
  const { p, advance } = scooter();
  advance(1, { y: 1 });
  const first = p.speed;
  advance(1, { y: 1 });
  assert.ok(first > 1.8 && p.speed - first < first, `${first} ${p.speed}`);
  advance(10, { y: 1 });
  assert.equal(Math.round(p.speed * 3.6), 25);
  const top = p.speed;
  advance(5, { y: 1 });
  assert.ok(Math.abs(p.speed - top) < 0.01);
});
test("released throttle coasts down gently, and the brake stops hard", () => {
  const { p, advance } = scooter();
  advance(10, { y: 1 });
  const top = p.speed;
  advance(1);
  assert.equal(p.state, "coast");
  assert.ok(p.speed > top - 0.9 && p.speed < top - 0.3, String(p.speed));
  advance(20);
  assert.equal(p.speed, 0);
  const z = p.z;
  advance(5);
  assert.equal(p.z, z);
  const fast = scooter();
  fast.advance(10, { y: 1 });
  const start = fast.p.z;
  fast.advance(1.4, { brake: true });
  assert.equal(fast.p.speed, 0);
  assert.ok(start - fast.p.z < 5, String(start - fast.p.z));
});
test("the turning circle widens with speed and the rider leans into it", () => {
  const curve = (speed, steer) => {
    const { p, advance } = scooter();
    while (p.speed < speed) advance(1 / 90, { y: 1 });
    advance(1, { y: 0.35, x: steer });
    const angle = p.angle,
      x = p.x,
      z = p.z;
    advance(0.25, { y: 0.35, x: steer });
    return {
      p,
      curvature: (p.angle - angle) / Math.hypot(p.x - x, p.z - z),
    };
  };
  const slow = curve(2, 1),
    fast = curve(6.5, 1),
    left = curve(6.5, -1);
  assert.ok(slow.curvature < 0 && fast.curvature < 0);
  assert.ok(-slow.curvature > -fast.curvature * 2);
  assert.ok(fast.p.lean > 0.2 && fast.p.lean < 0.45, String(fast.p.lean));
  assert.ok(left.p.lean < -0.2 && left.p.lean > -0.45);
  assert.ok(Math.abs(fast.p.lean) > Math.abs(slow.p.lean));
  const { p, advance } = scooter();
  advance(10, { y: 1 });
  let jump = 0;
  for (let i = 0; i < 90; i++) {
    const lean = p.lean;
    advance(1 / 90, { y: 1, x: i < 45 ? 1 : -1 });
    jump = Math.max(jump, Math.abs(p.lean - lean));
  }
  assert.ok(jump < 0.04, String(jump));
});
test("a sharp turn at full speed slides a little and scrubs speed", () => {
  const { p, advance } = scooter();
  advance(10, { y: 1 });
  const top = p.speed;
  let slip = 0;
  for (let i = 0; i < 180; i++) {
    advance(1 / 90, { y: 1, x: 1 });
    const heading = Math.atan2(p.vx, p.vz) - p.angle;
    slip = Math.max(
      slip,
      Math.abs(Math.atan2(Math.sin(heading), Math.cos(heading))),
    );
  }
  assert.ok(slip > 0.05 && slip < 0.3, String(slip));
  assert.ok(p.speed < top - 0.5, String(p.speed));
});
test("hills slow the Lime going up and speed it up going down", () => {
  const ride = (x, z, angle) => {
    const { p, advance } = scooter(x, z, angle);
    advance(3, { y: 1 });
    const pushed = p.speed;
    advance(2);
    return [pushed, p.speed];
  };
  // The EC5 forecourt is level. Start both runs on the same 26 m incline.
  const up = ride(440, -392, 0),
    flat = ride(0, 0, Math.PI),
    down = ride(440, -366, Math.PI);
  assert.ok(up[0] < flat[0] - 0.5 && down[0] > flat[0] + 0.5);
  assert.ok(up[1] < flat[1] - 1 && down[1] > flat[1] + 1);
  assert.ok(down[1] > down[0] - 0.3);
  const parked = scooter(440, -370, 0);
  parked.advance(5);
  assert.ok(Math.abs(parked.p.z + 370) < 1e-6);
});
test("all doors, spawns and exits are in the walkable region", () => {
  const stationFloors = {
    "ION-ALL": allenHeight,
    "ION-GRH": hospitalHeight,
    "ION-CON": terminalLevel,
    "ION-NF": northfieldLevel,
    "ION-RT": researchLevel,
    "GRT-BW": boardwalkLevel,
  };
  for (const place of places)
    for (const { x, z } of [place, arrival(place), arrival(place, true)]) {
      // The park island extends beyond the original campus square. Check
      // both its usable width and the actual clipping applied by movement.
      const player = new Player();
      player.place(x, z, 0);
      player.bounds();
      assert.ok(Math.hypot(player.x - x, player.z - z) < 1e-6, place.id);
      const stationLevel = stationFloors[place.id];
      if (stationLevel) {
        assert.ok(Number.isFinite(stationLevel(x, z)), place.id);
        assert.equal(groundY(x, z), stationLevel(x, z));
        continue;
      }
      if (["CM", "CMM", "CMG"].includes(place.id)) {
        assert.ok(conestogaLot(x, z), place.id);
        assert.equal(groundY(...place.walkIn), place.walkHeight, place.id);
        continue;
      }
      if (["WWS", "ION-WPS", "BWP"].includes(place.id)) {
        assert.ok(Number.isFinite(platformHeight(x, z) ?? streetHeight(x, z)), place.id);
        continue;
      }
      if (["WTS", "WPS", "WPL", "CIGI", "CCGG", "BMO"].includes(place.id)) {
        assert.ok(Number.isFinite(uptownLevel(x, z)), place.id);
        continue;
      }
      if (["FAM", "FUW", "KPK", "OSC", "WWB", "PCR"].includes(place.id)) {
        assert.ok(Number.isFinite(kingGrade(x, z)), place.id);
        continue;
      }
      if (courtArrivals.some(({ id }) => id === place.id)) {
        assert.ok(Number.isFinite(uwpCourtLevel(x, z)), place.id);
        assert.equal(uwpCourtLevel(...place.walkIn), place.walkHeight, place.id);
        continue;
      }
      if (place.id === "EH" || place.id === "BH") {
        assert.ok(Number.isFinite(towerLevel(x, z)), place.id);
        assert.equal(towerLevel(...place.walkIn), place.walkHeight, place.id);
        continue;
      }
      if (place.id === "REV" || place.id === "V1") {
        assert.ok(Number.isFinite(villageGrade(x, z)), place.id);
        continue;
      }
      if (place.id === "WP" || place.id === "SL") {
        assert.ok(inWaterlooPark(x, z));
        assert.ok(Number.isFinite(parkLevel(x, z)));
        continue;
      }
      if (isLaurier(place.id)) {
        const y = laurierLevel(x, z);
        assert.ok(Number.isFinite(y), place.id);
        assert.equal(groundY(x, z), y);
        assert.equal(laurierLevel(...place.walkIn), place.walkHeight);
        continue;
      }
      if (place.id === "BRH") {
        const floor = brhLevel(x, z, place.walkHeight);
        assert.ok(Number.isFinite(floor), place.id);
        assert.equal(groundY(x, z, place.walkHeight), floor);
        assert.equal(brhLevel(...place.walkIn, place.walkHeight), place.walkHeight);
        continue;
      }
      if (place.id === "CLV") {
        // The village lies west of the original campus square. The porch,
        // its approach and the exit all sit on the same surveyed hillside.
        assert.ok(Number.isFinite(lakeGrade(x, z)));
        assert.equal(lakeLevel(...place.walkIn, true), place.interior);
        assert.equal(groundY(...place.walkIn), place.walkHeight);
        continue;
      }
      if (place.id === "LWP") {
        const [along, side] = parkLocation(x, z);
        assert.ok(along >= 0 && along <= parkLength && Math.abs(side) < 2);
        continue;
      }
      const e = (2 * x + z) / Math.sqrt(5),
        s = (-x + 2 * z) / Math.sqrt(5);
      assert.ok(
        (e >= -677 && e <= 673 && s >= -646 && s <= 650) ||
          Number.isFinite(eastGrade(x, z)),
        place.id + " " + e + " " + s,
      );
    }
});
test("through roads and bikeways are clear beneath bridges", () => {
  const hits = [];
  for (const [kind, line] of data.paths) {
    if (!["primary", "secondary", "unclassified", "cycleway"].includes(kind))
      continue;
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [u, v] = line[i];
      const steps = Math.ceil(Math.hypot(u - x, v - z) / 0.75);
      for (let j = 0; j < steps; j++) {
        let a = x + ((u - x) * j) / steps,
          b = z + ((v - z) * j) / steps;
        if (blocked(a, b)) {
          hits.push([a, b]);
          break;
        }
      }
    }
  }
  assert.deepEqual(hits, []);
});

test("M4 has no remaining building, waypoint or footprint", () => {
  assert.ok(!places.some((p) => p.id === "M4"));
  assert.ok(!data.buildings.some((b) => b[0] === "M4" || b[1] === "M4"));
  assert.ok(!blocked(139, -120));
});
test("a jump rises about three quarters of a metre and lands on the ground", () => {
  const { p, advance } = session();
  const floor = p.y;
  assert.ok(p.jump());
  assert.equal(p.jump(), false);
  advance(1 / 90, {});
  assert.equal(p.air, true);
  let top = floor;
  for (let i = 0; i < 90 && p.air; i++) {
    advance(1 / 90, {});
    top = Math.max(top, p.y);
  }
  assert.equal(p.air, false);
  assert.ok(top - floor > 0.6 && top - floor < 0.9);
  assert.ok(Math.abs(p.y - floor) < 0.05);
  assert.notEqual(p.state, "jump");
});
test("a running jump clears a fence but not a wall or a car", () => {
  for (const [kind, cleared] of [
    ["fence", true],
    ["wall", false],
    ["car", false],
  ]) {
    const { p, walls, advance } = session();
    const edge = walls.add([-5, -2], [5, -2], 0.05, kind === "wall");
    if (kind === "car") edge.vehicle = true;
    advance(1, { y: 1, run: true });
    p.jump();
    advance(1.2, { y: 1, run: true });
    assert.equal(p.z < -2, cleared, kind);
  }
  const { p, walls, advance } = session();
  walls.add([-5, -2], [5, -2], 0.05, false);
  advance(3, { y: 1, run: true });
  assert.ok(p.z > -2);
});
test("a jump at a fence vaults it, and a tall fence is a slower climb", () => {
  for (const [top, climb] of [
    [1.1, false],
    [1.6, true],
  ]) {
    const { p, walls, advance } = session();
    walls.add([-5, -2], [5, -2], 0.05, false).top = top;
    advance(1, { y: 1 });
    assert.ok(p.z > -2);
    p.jump();
    advance(1 / 90, { y: 1 });
    assert.equal(p.state, "vault");
    assert.equal(p.hop.climb, climb);
    let high = p.y,
      time = 0;
    while (p.hop && time < 3) {
      advance(1 / 90, { y: 1 });
      high = Math.max(high, p.y);
      time += 1 / 90;
    }
    assert.ok(p.z < -2.3, String(p.z));
    assert.ok(high > top - 0.7 && high < top, String(high));
    assert.ok(climb ? time > 0.9 : time < 0.75, String(time));
    assert.ok(Math.abs(p.y) < 0.1);
  }
});
test("a jump far from a fence or at a fence too tall to climb stays a jump", () => {
  const { p, walls, advance } = session();
  walls.add([-5, -2], [5, -2], 0.05, false).top = 2.2;
  advance(1, { y: 1 });
  p.jump();
  advance(1.5, { y: 1 });
  assert.ok(p.z > -2);
  const far = session();
  far.walls.add([-5, -6], [5, -6], 0.05, false);
  far.p.jump();
  far.advance(1 / 90, {});
  assert.equal(far.p.state, "jump");
});
test("a knock pushes a player away and fades", () => {
  const { p, advance } = session();
  p.knock(0, 1, 2.5);
  advance(1, {});
  assert.ok(p.z < -0.25 && p.z > -0.5, String(p.z));
  const z = p.z;
  advance(1, {});
  assert.ok(Math.abs(p.z - z) < 0.01);
});
test("four hits knock a player down until they stand at full health", () => {
  const { p, advance } = session();
  for (let i = 0; i < 3; i++) assert.equal(p.hurt(25), false);
  assert.equal(p.health, 25);
  assert.equal(p.hurt(25), true);
  assert.equal(p.state, "down");
  assert.equal(p.jump(), false);
  const x = p.x;
  advance(1, { y: 1, run: true });
  assert.equal(p.x, x);
  advance(Player.downTime, {});
  assert.equal(p.down, 0);
  assert.equal(p.health, 100);
  assert.notEqual(p.state, "down");
});
test("health returns after five quiet seconds", () => {
  const { p, advance } = session();
  p.hurt(50);
  advance(4, {});
  assert.equal(p.health, 50);
  advance(3, {});
  assert.ok(p.health > 60);
});
test("a rider turns to the deck's heading while walking up to a Lime", () => {
  const { p, advance } = session();
  const deck = { x: 1.2, z: 0, angle: Math.PI / 2 };
  p.mount(deck);
  advance(p.mountWalk + 0.55);
  assert.equal(p.state, "coast");
  assert.ok(Math.abs(Math.sin(p.angle - deck.angle)) < 0.01);
  assert.ok(Math.hypot(p.x - deck.x, p.z - deck.z) < 0.01);
});

test("a jump pressed as the player is knocked down does not fire on getting up", () => {
  const p = new Player(),
    walls = new Walls();
  p.place(0, 0, 0);
  assert.ok(p.jump());
  assert.ok(p.hurt(200));
  const dt = 1 / 90;
  let jumped = false;
  for (let t = 0; t < Player.downTime + 1; t += dt) {
    p.step(dt, { x: 0, y: 0 }, 0, walls, false);
    jumped ||= p.air;
  }
  assert.equal(p.down, 0);
  assert.equal(jumped, false);
});
test("a player walks out past the campus into the city and stops at its edge", () => {
  const { p, advance } = session();
  p.place(700, 300, Math.PI);
  advance(4, { y: 1 });
  assert.ok(p.x > 700 + 5 || Math.hypot(p.x - 700, p.z - 300) > 5);
  p.place(cityExtent[2] - 1, 0, 0);
  p.x = cityExtent[2] + 20;
  p.bounds();
  assert.ok(p.x <= cityExtent[2]);
});

test("A jetpack climbs while held, steers over low walls, stops at tall ones and settles", () => {
  const walls = new Walls();
  walls.between(-1, 3).add([-150, 400], [-150, 420]);
  walls.add([-140, 400], [-140, 420]);
  const p = new Player();
  p.place(-160, 410, 0);
  const ground = p.y;
  p.jet = true;
  const run = (n, input) => {
    for (let i = 0; i < n; i++)
      p.step(1 / 90, { x: 0, y: 0, ...input }, 0, walls, false);
  };
  assert.equal(p.jump(), false);
  run(180, { up: true });
  assert.ok(p.air && p.y > ground + 8, `climbed to ${p.y}`);
  assert.equal(p.state, "jump");
  run(400, { x: 1 });
  assert.ok(p.x > -148 && p.x < -140, `over the low wall, stopped by the tall one at ${p.x}`);
  run(5000, { up: true });
  assert.ok(p.y <= Player.ceiling && p.y > Player.ceiling - 1, `ceiling ${p.y}`);
  p.place(-160, 410, 0);
  p.jet = true;
  run(200, { up: true });
  const top = p.y;
  let fastest = 0;
  for (let i = 0; i < 1200 && p.air; i++) {
    run(1, {});
    fastest = Math.max(fastest, -p.vy);
  }
  assert.ok(!p.air && Math.abs(p.y - ground) < 0.05, `landed at ${p.y}`);
  assert.ok(fastest < 3 + 2.5 * (top - ground));
});

test("E7 landings follow the bridges, RoboHub and atrium openings", () => {
  const p = new Player();
  for (const [u, v, start, end] of [
    [570, 260, 7, 1],
    [615, 510, 2, 1],
    [820, 621, 2, 1],
    [520, 165, 7, 6],
    [557, 782, 7, 2],
    [570, 647, 7, 7],
  ]) {
    p.place(...station(u, v), 0, levels[start - 1]);
    assert.equal(p.y, levels[end - 1], `station ${u}, ${v} from ${start}`);
  }
});
