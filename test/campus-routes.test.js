import { osmows } from "../src/osmows.js";
import { bhimas } from "../src/bhimas-warung.js";
import { woods } from "../src/alvin-woods.js";
import { classrooms as woodsRooms } from "../src/alvin-woods-walls.js";
import { services } from "../src/student-services.js";
import { macdonald } from "../src/macdonald-house.js";
import { theatre } from "../src/theatre-auditorium.js";
import { mortys } from "../src/mortys-pub.js";
import { quad } from "../src/laurier-quad.js";
import { dining } from "../src/laurier-dining.js";
import { alumni } from "../src/alumni-field.js";
import { bricker } from "../src/bricker-academic.js";
import { science } from "../src/laurier-science.js";
import { king248, king248Approach as branch } from "../src/king-248.js";
import { king247 } from "../src/king-247.js";
import { kingUniversity } from "../src/king-university.js";
import { schlegel } from "../src/schlegel-building.js";
import { peters } from "../src/peters-building.js";
import { king192 } from "../src/king-192.js";
import { king232 } from "../src/king-232.js";
import { phils } from "../src/phils.js";
import { fncc } from "../src/fred-nichols.js";
import { wll } from "../src/laurier-library.js";
import { ksr } from "../src/king-residence.js";
import { music } from "../src/music-building.js";
import { athletic } from "../src/athletic-complex.js";
import { laz, laurierName } from "../src/laurier.js";
import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { indexRoutes } from "../scripts/route-geometry.js";
import { walks } from "../scripts/walk-routes.js";
import { openings } from "../src/openings.js";
import { groundY, Player } from "../src/motion.js";
import {
  arrival, byId, counterAction, counterArrival, firstArrival, scooters,
} from "../src/places.js";
import { outlets } from "../src/directory.js";
import { studentLocation } from "../src/student-floor.js";
import { walkBothWays } from "./walk.js";

const { world, doors } = await offlineWorld({ withBuildings: ["MC", "SLC"] });
const cast = indexRoutes(world.group);
function clear(groups, start, end) {
  const objects = groups.map((name) => world.group.getObjectByName(name));
  assert.ok(objects.every(Boolean), groups.join(", "));
  const from = new Vector3(...start);
  const delta = new Vector3(...end).sub(from);
  const length = delta.length();
  const hit = cast(objects, new Raycaster(from, delta.normalize(), 0, length));
  assert.ok(!hit, groups.join(" / ") + " blocked at " + hit?.point.toArray());
}

test("The fully loaded MC stair wall stays below the turn from 3012A onto the skywalk", () => {
  for (const y of [6.58, 7.94, 8.96]) {
    for (const x of [34.5, 36.298, 38.1])
      clear(["MC", "SLC"], [x, y, -141.4], [x, y, -146.98]);
    if (y < 8.9)
      for (const z of [-142.45, -141.84, -141.2])
        clear(["MC", "SLC"], [39.45, y, z], [36.298, y, z]);
  }
});
test("The third-floor ceiling beams end at the Dana Porter stairwell", () => {
  clear(["LIB Plate 3"], [50.747, 8.6, 190.587], [50.747, 9.12, 190.587]);
});
test("The Davis Library window graphics leave both doors clear", () => {
  for (const x of [218.436, 223.438])
    for (const v of [-0.65, 0, 0.65])
      for (const h of [0.28, 1.65])
        clear(["DC 01"], [x + v, h, -106.3], [x + v, h, -105.84]);
});
test("New players start in full view and can walk straight to the first Lime", () => {
  for (const area of [0, 0.25, 0.75, 1]) {
    for (let i = 0; i < 64; i++) {
      const { x, z, yaw } = firstArrival(i / 64, area);
      const at = (d) => ({
        x: x + Math.sin(yaw) * d,
        z: z + Math.cos(yaw) * d,
      });
      for (let d = 0; d < 5.55; d += 0.1)
        assert.ok(
          !world.walls.resolve(at(d), 0.18, true),
          "Camera at " + [x, z, d],
        );
      const length = Math.hypot(x - scooters[0].x, z - scooters[0].z);
      for (let d = 0; d < length - 2; d += 0.1)
        assert.ok(!world.walls.blocked(at(-d), 0.31), "Walk from " + [x, z, d]);
      const end = at(-length);
      assert.ok(
        Math.hypot(end.x - scooters[0].x, end.z - scooters[0].z) < 0.001,
      );
    }
  }
});
test("Shop destinations face the right counter from a clear position", () => {
  for (const id of ["SLC", "SLCB", "HH", "GH", "AL", "CPH"]) {
    for (const [index, store] of outlets[id].entries()) {
      const zone = counterAction(world.actions, byId[id], index);
      assert.equal(zone?.store, store, store.name);
      const view = counterArrival(zone);
      const p = new Player();
      p.place(view.x, view.z, view.yaw + Math.PI, view.y);
      assert.ok(!world.walls.blocked(p, 0.31), store.name);
      if (store.name === "Bike Centre") assert.ok(!doors.nearby(p));
    }
  }
});

test("every manual doorway is reachable from each side at the correct elevation", () => {
  for (const d of openings) {
    if (d.kind === "slide") continue;
    const count = d.banks ?? 1;
    for (let i = 0; i < count; i++) {
      const u = ((d.clear ?? d.width) / count) * (i + 0.5 - count / 2);
      for (const v of [-0.38, 0.38]) {
        const p = {
          x: d.x + u * d.nz + v * d.nx,
          z: d.z + v * d.nz - u * d.nx,
          y: d.y,
        };
        const bank = doors.nearby(p);
        assert.equal(bank?.frame.d, d, d.name || d.building);
      }
    }
  }
});
for (const [name, route] of walks)
  test("Walk there and back · " + name, () => {
    // Return every closer to rest between independent routes. The walk
    // itself turns around straight away to catch a still-moving panel.
    for (let i = 0; i < 9 * 90; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, route[0][2], doors);
  });

test("Walking straight from PAC fast travel crosses a single pair of SLC doors", () => {
  const { x, z, yaw } = arrival(byId.PAC);
  const p = new Player();
  p.place(x, z, yaw + Math.PI);
  for (let i = 0; i < 9 * 90; i++) doors.step(null, 1 / 90);
  let opened = false;
  for (let i = 0; i < 8 * 90; i++) {
    if (!opened && doors.nearby(p)) {
      assert.ok(doors.use(p));
      opened = true;
    }
    doors.step(p, 1 / 90);
    p.step(1 / 90, { x: 0, y: 1, run: false }, yaw, world.walls, false);
  }
  assert.ok(opened);
  assert.equal(studentLocation(p.x, p.z, p.y), "SLC · PAC expansion");
});

for (const run of [false, true])
  test(
    "MC 2085 map arrival crosses both hinged pairs on foot " +
      (run ? "running" : "walking"),
    () => {
      const { x, z, yaw } = arrival(byId.MC);
      const p = new Player();
      p.place(x, z, yaw + Math.PI);
      world.walls.resolve(p, 0.33);
      for (let i = 0; i < 9 * 90; i++) doors.step(null, 1 / 90);
      // Follow only the initial heading. Press once per prompt, without
      // steering around obstructions or repeatedly triggering a closer.
      let previous;
      const used = [];
      for (const direction of [1, -1]) {
        for (let i = 0; i < 32 * 90; i++) {
          const nearby = doors.nearby(p);
          if (nearby && previous !== nearby) {
            assert.ok(doors.use(p));
            used.push(nearby.frame.d.name);
          }
          previous = nearby;
          doors.step(p, 1 / 90);
          p.step(1 / 90, { x: 0, y: direction, run }, yaw, world.walls, false);
          if (direction > 0 ? p.z < -77.6 : p.z > -52) break;
        }
        assert.ok(
          direction > 0 ? p.z < -77.6 : p.z > -52,
          "Blocked at " + [p.x, p.y, p.z],
        );
        assert.equal(p.y, direction > 0 ? 2.52 : 0);
      }
      assert.deepEqual(used, ["2085", "2085 inner", "2085 inner", "2085"]);
    },
  );

test("The covered walk reaches each restaurant counter through its manual door", () => {
  // Include the map perimeters as well as the detailed shop walls. An old
  // roof outline blocked the player before they could reach the handle.
  for (const id of ["AK", "CLK", "SP", "RF"]) {
    const place = byId[id];
    const start = arrival(place);
    const till = world.actions.find((a) => a.shop && a.building === id);
    assert.equal(till.store, place.store);
    const at = (d) => [
      place.x + Math.sin(place.angle) * d,
      place.z + Math.cos(place.angle) * d,
    ];
    const route = [
      [start.x, start.z],
      at(1.1),
      [place.x, place.z, place.walkHeight],
      place.walkIn,
      [
        till.x + Math.sin(till.face) * 1.32,
        till.z + Math.cos(till.face) * 1.32,
        till.y,
      ],
    ];
    walkBothWays(world.walls, route, 0, doors);
  }
});

for (const id of ["WAN", "WAS", "WON", "WOS", "WIN", "WIS", "WEN", "WES"]) {
  test(
    "UW Place · " + id + " arrival through the vestibule to a shared room",
    () => {
      const place = byId[id];
      const start = arrival(place);
      const outer = openings.find((door) => door.court === id);
      const room = openings.find(
        (door) =>
          door.name?.startsWith(place.name + " · ") &&
          / · (Laundry|Lounge)$/.test(door.name),
      );
      assert.ok(outer && room);
      // Turn clear of the inside leaf before crossing to the shared room.
      const [x, z] = place.walkIn;
      const along = (room.x - x) * room.nx + (room.z - z) * room.nz + 0.719;
      for (let i = 0; i < 9 * 90; i++) doors.step(null, 1 / 90);
      walkBothWays(
        world.walls,
        [
          [start.x, start.z],
          [outer.x, outer.z, outer.y],
          place.walkIn,
          [x + along * room.nx, z + along * room.nz],
          [room.x + 0.719 * room.nx, room.z + 0.719 * room.nz],
          [room.x - 1.944 * room.nx, room.z - 1.944 * room.nz, room.y],
        ],
        groundY(start.x, start.z),
        doors,
      );
    },
  );
}

test("Lazaridis Hall public entrances, atrium and lecture room aisles connect", () => {
  const { x, z } = arrival(byId.LAZ);
  const front = [[x, z], byId.LAZ.walkIn, laz.point(-11.31, 13)];
  const path = (...points) => points.map(([u, v]) => laz.point(u, v));
  for (const route of [
    [...front, ...path([-11.31, -20], [-11.31, -31])],
    [...front, ...path([-11.31, 12], [-16.99, 12.35])],
    [...front, ...path([-11.31, -11.59], [54, -11.59])],
    path([37.62, 41], [37.62, 18.79], [-11.31, 18.79]),
    ...[0, 1, 2].map((i) => {
      const u = -1.26 + i * 18.44;
      return path([u, -11], [u, -16.76]);
    }),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  assert.match(laurierName(...laz.point(-16.99, 12.35)), /LH1001/);
  assert.match(laurierName(...laz.point(12, -4)), /Atrium/);
});

test("Laurier Athletic Complex connects both entrances with the gallery, gym and weights", () => {
  const { x, z } = arrival(byId.WAC);
  const path = (...points) =>
    points.map(([u, v, y]) => [...athletic.point(u, v), y]);
  const door = [[x, z], byId.WAC.walkIn];
  const lobby = path([-13.62, 5.27, 0.08], [-13.62, -4.62], [0, -4.62]);
  for (const route of [
    [...door, ...path([-24, 4.87], [-33.82, 4.87, 0.08])],
    [...door, ...lobby, ...path([12.2, -4.62], [12.2, -8.56, 0.08])],
    [...door, ...lobby, ...path([32.5, -4.62], [37.2, -5.34], [43.5, -5.34], [46.6, -8.33], [52.91, -14.53])],
    [...door, ...path([-13.67, 6.41], [-3.53, 6.41, -1.84], [-3.53, 17.6], [16.7, 17.6, -1.827])],
    path([-13.67, 6.41], [-13.67, 27.65], [-3.52, 27.65, -1.84], [-3.52, 17.6]),
    path([8.63, 17.6], [8.63, 1.26]),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  assert.match(laurierName(...athletic.point(16.7, 17.6)), /Gymnasium/);
  assert.match(laurierName(...athletic.point(12.2, -8.56)), /Pool Gallery/);
});

test("Laurier music lobby, performance areas and covered drive stay connected", () => {
  const { x, z } = arrival(byId.SCM);
  const path = (...points) =>
    points.map(([u, v, y]) => [...music.point(u, v), y]);
  const entry = [[x, z], byId.SCM.walkIn, ...path([-1.76, -33.02, 0.086])];
  const hall = [...entry, ...path([-1.76, -29.21], [1.08, -29.21], [1.08, -22.4, 0.72], [-2.46, -22.4])];
  for (const route of [
    [...entry, ...path([6.53, -33.02, 0.086])],
    [...entry, ...path([11.64, -33.02], [11.64, -26.57, 0.72], [18.81, -26.57])],
    [...hall, ...path([-3.08, -22.4], [-3.08, -27.91], [-20.47, -27.91], [-20.47, -24.88], [-25.02, -24.88, 1.264])],
    [...hall, ...path([-2.46, -16.09], [2.52, -16.09], [5.75, -16.09])],
    path([-20.46, -23.46], [-4.99, -23.46, 2.672]),
    path([-20.46, -15.92], [-4.99, -15.92, 2.672]),
    path([22.99, -37], [22.99, 11.08]),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  assert.match(laurierName(...music.point(-23, -20)), /Maureen Forrester/);
  assert.match(laurierName(...music.point(12.7, -30)), /Lobby/);
});

test("King Street Residence connects both doors, the lounge, laundry and sample rooms", () => {
  const { x, z } = arrival(byId.KSR);
  const path = (...points) => points.map(([u, v]) => ksr.point(u, v));
  const lobby = [[x, z], byId.KSR.walkIn, ksr.point(-1.57, 1.35)];
  const hall = [...lobby, ksr.point(-1.57, -25.01)];
  for (const route of [
    [...lobby, ...path([-1.57, -0.94], [2.81, -0.94], [2.81, -6.49])],
    [...lobby, ...path([-1.57, 7.51], [2.94, 7.51], [10.8, 7.51])],
    [...hall, ...path([3.59, -25.01], [3.59, -20.92])],
    [...hall, ...path([7.67, -25.01], [7.67, -20.92])],
    path([-15.16, -5.91], [-6.43, -5.91], [-6.43, -3.68]),
    path([-15.23, 15.5], [-15.23, 6.53], [-15.23, -5.91]),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  assert.match(laurierName(...ksr.point(8.2, -1.4)), /Lounge/);
  assert.match(laurierName(...ksr.point(7.67, -22.5)), /Sample room/);
  assert.match(laurierName(...ksr.point(6.8, 7.5)), /Laundry/);
});

test("Laurier Library routes cross above and below the bridge and reach level three", () => {
  const { x, z } = arrival(byId.WLL);
  const path = (...points) => points.map(([u, v, y]) => [...wll.point(u, v), y]);
  const lobby = [[x, z], byId.WLL.walkIn, ...path([-1.36, -2.581, 1.6])];
  const stairs = path([-1.36, -11.38], [-7.58, -11.38, 3.635], [-7.58, -13.55], [-0.84, -13.55, 5.67]);
  for (const route of [
    [...lobby, ...stairs, ...path([-0.84, -1.51], [6.87, -1.51, 5.67])],
    path([21.26, -5.985], [5.37, -5.985], [5.37, -10.42], [7.62, -10.42]),
    path([28.42, -2.42], [23.48, -2.42], [23.48, 16.41, 0.802], [21.38, 16.41], [21.38, -2.581, 1.6]),
    path([28.32, 14.92], [23.41, 14.92, 0.78], [23.41, 16.38]),
    path([16.18, -27], [16.18, -12.87, -1.534], [16.18, -2.581, -1.534], [16.18, 16.53, -1.534]),
    path([4.38, -2.581], [4.38, 6.86], [2.61, 8.12], [2.61, 13.46], [10.32, 13.46]),
    path([-1.69, -2.46], [-5.66, -2.46], [-5.66, 13.48], [-7.41, 13.48], [-7.41, 16.47]),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  const bridge = wll.point(16.18, -2.581);
  assert.equal(groundY(...bridge, 1.6), 1.6);
  assert.equal(groundY(...bridge, -1.534), -1.534);
  assert.match(laurierName(...bridge, -1.534), /Garden/);
  assert.match(laurierName(...wll.point(4, -1), 5.67), /Level 3/);
});

test("Fred Nichols Campus Centre connects the quad, Terrace, Concourse and Wilf’s stage", () => {
  const { x, z } = arrival(byId.FNCC);
  const path = (...points) => points.map(([u, v, y]) => [...fncc.point(u, v), y]);
  const lobby = [[x, z], byId.FNCC.walkIn];
  const upstairs = [...lobby, ...path(
    [13.29, -10.825], [13.29, -12.951], [4.436, -12.951, 2.136],
    [4.436, -15.432], [13.48, -15.432, 4.177], [13.48, -5.035],
  )];
  const pub = [...upstairs, ...path([7.282, -5.035], [7.282, 4.31, 4.192])];
  for (const route of [
    path([34.9, -1.088], [16.148, -1.088], [16.148, 10.821, 0.094]),
    path([34.9, 1.192], [21.48, 1.192]),
    path([31.6, -13.105], [16.94, -13.105], [16.94, -1.088], [33, -1.088]),
    [...upstairs, ...path([-19.72, -5.035, 4.177])],
    [...upstairs, ...path([-13.666, -5.035], [-13.666, 0.35])],
    [...pub, ...path([7.282, 12.29])],
    [...pub, ...path([-5.76, 4.31], [-5.76, 7.88], [-7.853, 7.88, 4.458])],
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  const table = fncc.point(5, 4);
  assert.equal(laurierName(...table, 0.094), "Terrace Food Court");
  assert.equal(laurierName(...table, 4.192), "Wilf’s");
  assert.match(laurierName(...fncc.point(-20, -5), 4.177), /Concourse/);
  assert.equal(laurierName(...fncc.point(-28, 16), 4.177), "");
});

test("Phil’s has a continuous basement route below the stepped shop walk", () => {
  const { x, z } = arrival(byId.PHIL);
  const path = (...points) => points.map(([u, v, y]) => [...phils.point(u, v), y]);
  const club = [[x, z], byId.PHIL.walkIn, ...path(
    [-29.01, -5.194, -1.579], [-23.54, -5.194, -3.427], [-23.54, -0.42],
  )];
  for (const route of [
    [...club, ...path([-5.327, -0.42, -3.084])],
    [...club, ...path([-14.571, -0.42], [-14.571, 4.217, -3.084])],
    [...club, ...path([-18.151, -0.42], [-18.151, -2.525])],
    [...club, ...path([-8.05, -0.42], [-8.05, 3.34], [1.922, 3.34], [1.922, 0.42], [8.941, 0.42])],
    path([-35.541, 7.327], [-28.84, 7.327, 0.334], [2.537, 7.327, -0.326],
      [9.214, 7.327, -0.986], [23.135, 7.327, -1.646], [40.101, 7.327, 0]),
    path([23.164, 14.163], [23.164, 7.339, -1.646]),
    path([-24.998, 14.735], [-24.998, 7.339, 0.334]),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  assert.match(laurierName(...phils.point(-12, 0)), /Dance floor/);
  assert.match(laurierName(...phils.point(23, 7)), /King Street/);
});

test("Laurier Quad descends to the lawn and meets the Dining Hall across five tiers", () => {
  const { x, z } = arrival(byId.WQD);
  const path = (...points) => points.map(([u, v, y]) => [...quad.point(u, v), y]);
  const centre = [0.682, 0.481, -0.693];
  const lawn = [x, z, 0.112];
  for (const route of [
    [lawn, ...path([0.682, 12.546, -0.21], centre, [0.682, -10.491, -0.049], [0.682, -16.53, 0.112])],
    path([-14.392, 0.481, 0.112], [-9.468, 0.481, -0.21], centre, [8.371, 0.481, -0.532], [14.392, 0.481, 0.112]),
    path(centre, [6.582, 2.713], [6.582, 11.13, -0.21], [6.582, 14.673, 0.112]),
    path([16.294, -23.146, 0.112], [19.703, -23.146, 0.241], [22.572, -23.146, 0.112]),
    [...path(centre, [0.682, -16.571], [-9.516, -16.571], [-14.803, -20.624]),
      [...dining.point(0.076, 26.432), 0.098], [...byId.WDH.walkIn, 0.154]],
  ]) walkBothWays(world.walls, route, route[0][2], doors);
  assert.equal(groundY(...byId.WQD.walkIn), byId.WQD.walkHeight);
  assert.match(laurierName(x, z), /Laurier Quad/);
});

test("Dining Hall connects the quad, north doors, food line and Solarium above the walk", () => {
  const { x, z } = arrival(byId.WDH);
  const route = (...points) => points.map(([u, v, y]) => [...dining.point(u, v), y]);
  const entry = [[x, z], byId.WDH.walkIn];
  const lobby = [...entry, ...route([0.076, 0.071, 0.154])];
  const west = [...lobby, ...route([-16.891, 0.071])];
  const landing = [...west, ...route([-16.891, 6.307, 2.158], [-16.891, 11.634, 4.162])];
  const study = [...landing, ...route([-20.176, 11.634], [-20.176, 9.57], [-33.124, 9.57, 4.162])];
  for (const path of [
    [...entry, ...route([0.076, 13.51], [13.927, 13.51, 0.154])],
    [...entry, ...route([0.076, 7.099], [-2.183, 7.099, 0.154])],
    [...lobby, ...route([11.428, 0.071], [11.428, -27.33, 0.107])],
    [...west, ...route([-19.523, 0.071], [-19.523, -6.877, 0.114])],
    [...landing, ...route([-14.265, 11.634], [-14.265, 0.071], [11.428, 0.071], [11.428, -17.854, 4.162])],
    [...study, ...route([-33.124, 13.973, 4.162])],
    [...study, ...route([-49.51, 9.57, 4.162])],
    route([-33.124, 3.113], [-33.124, 9.57, 0], [-33.124, 24.446, 0]),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, path, groundY(...path[0]), doors);
  }
  assert.match(laurierName(...dining.point(11.428, -17.854), 4.162), /Senate/);
  const beneath = dining.point(-33.124, 13.973);
  assert.doesNotMatch(laurierName(...beneath), /Solarium/);
  assert.match(laurierName(...beneath, 4.162), /Solarium/);
  assert.match(laurierName(...dining.point(8.636, 13.51), 0.154), /Flags/);
});

test("Schlegel connects Peters, Service Laurier and seven classrooms around the sunken atrium", () => {
  const { x, z } = arrival(byId.WSB);
  const path = (...points) => points.map(([u, v, y]) => [...schlegel.point(u, v), y]);
  const entrance = [[x, z], byId.WSB.walkIn, ...path([5.579, -10.814, 0.163])];
  const main = [...entrance, ...path([5.579, -4.421, 0.163])];
  const along = path([5.579, 9.724], [3.229, 9.724]);
  const centre = (half, y) => path([3.229, 2.873, half], [3.229, -3.763, y]);
  const two = [...main, ...along, ...centre(2.3935, 4.624)];
  const three = [...two, ...path([5.579, -3.763]), ...along, ...centre(6.7075, 8.791)];
  const east = path([6.037, -3.763], [6.037, 0.6875], [9.071, 0.6875], [9.071, 5.159]);
  const west = path([-8.284, -3.763], [-8.284, -5.332], [-11.131, -5.332], [-11.131, -0.619]);
  const south = path([-7.8165, 9.724], [-7.8165, 12.905], [-1.123, 12.905]);
  for (const route of [
    [...entrance, ...path([5.579, -14.937], [4.415, -16.976, 0.163]),
      [...peters.point(22.938, 5.639), 0.163], [...peters.point(17.093, 5.639), 0.163]],
    [...main, ...path([-1.371, -4.421], [-1.371, -9.753, 0.163])],
    [...main, ...path([-2.841, -4.421], [-2.841, 2.997, -0.299], [-2.841, 9.724, 0.163])],
    [...main, ...west, ...path([-19.55, -0.619, 0.59])],
    [...main, ...path([-8.284, -4.421], [-8.284, 7.167], [-11.131, 7.167],
      [-11.131, 9.883], [-19.487, 9.883, 0.507])],
    [...main, ...along, ...south, ...path([-1.123, 21.81, 0.756])],
    [...main, ...east, ...path([17.091, 5.159, 0.673])],
    [...two, ...west, ...path([-19.55, -0.619, 5.051])],
    [...two, ...east, ...path([17.091, 5.159, 5.051])],
    [...three, ...path([5.579, -3.763]), ...along, ...south, ...path([-1.123, 21.81, 8.803])],
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  assert.match(laurierName(...schlegel.point(-1.371, -9.753)), /SB102/);
  assert.match(laurierName(...schlegel.point(-2.841, 2.997)), /Arts Atrium/);
  assert.match(laurierName(...schlegel.point(17.091, 5.159), 5.051), /SB204/);
});

test("Peters links the Welcome Centre, seven classrooms and three exterior entrances", () => {
  const { x, z } = arrival(byId.WPE);
  const path = (...points) => points.map(([u, v, y]) => [...peters.point(u, v), y]);
  const entrance = [[x, z], byId.WPE.walkIn, ...path([-33.982, 8.3625, 0.163])];
  const foyer = [...entrance, ...path([-5.21, 8.3625, 0.163])];
  const crossing = [...foyer, ...path([-5.21, 5.639])];
  const returnStair = (landing, level) => path(
    [-7.037, 1.175], [-7.037, -6.086, landing], [-4.855, -6.086, landing], [-4.855, 1.175, level],
  );
  const top = [...crossing, ...returnStair(2.3935, 4.624), ...returnStair(6.7075, 8.791)];
  for (const route of [
    [...entrance, ...path([-33.982, 4.421], [-31.254, 4.421, 0.163])],
    ...[-24.123, -10.087].map((u) => [
      ...entrance, ...path([u, 8.3625], [u, 3.921], [-17.105, 3.921], [-17.105, -6.653, 1.29]),
    ]),
    ...[[-24.776, -22.031], [-11.132, -13.839]].map(([u, aisle]) => [
      ...entrance, ...path([u, 8.3625], [u, 15.94], [aisle, 15.94], [aisle, 23.985, 0.589]),
    ]),
    [...crossing, ...path([1.912, 5.639], [1.912, 2.323, 0.163])],
    [...crossing, ...path([17.093, 5.639], [17.093, 11.432, 0.14])],
    [...crossing, ...path([24.123, 5.639], [30.532, 5.639, 0.14])],
    [...top, ...path([-20.948, 1.175], [-20.948, 5.066, 8.791])],
    [...top, ...path([-3.821, 1.175], [-3.821, 17.014, 8.791])],
    [...top, ...path([2.918, 1.175], [2.918, 5.117, 8.791])],
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  assert.match(laurierName(...peters.point(-31.254, 4.421)), /Welcome Centre/);
  assert.match(laurierName(...peters.point(-17.105, 3.9)), /P110/);
  assert.match(laurierName(...peters.point(-3.821, 17.014), 8.791), /P331/);
});

test("192 King connects both entrance stairs, the resource lounge and the upper Co-op floor", () => {
  const { x, z } = arrival(byId.K192);
  const path = (...points) => points.map(([u, v, y]) => [...king192.point(u, v), y]);
  const entry = [[x, z], byId.K192.walkIn, ...path([-3.62, -8.061, 0.996])];
  const lobby = [...entry, ...path([-3.62, 8.331, 0.996])];
  const upper = [...entry, ...path(
    [-3.62, -11.752], [2.538, -11.752, 3.296], [2.538, -13.917, 3.296],
    [-3.62, -13.917, 5.596], [-3.62, -8.061, 5.596],
  )];
  for (const route of [
    path([-16.81, -16.88], [-16.54, 20.953]),
    [...lobby, ...path([10.91, 8.331, 0.996], [14.77, 8.331, 0.166], [20.43, 8.331, 0.122])],
    [...lobby, ...path([-3.62, 11.7, 0.996])],
    [...lobby, ...path([4.1, 8.331], [4.1, -2.173], [9.517, -2.173], [9.517, -5.214], [12.437, -5.214, 0.996])],
    [...upper, ...path([-3.62, 11.7, 5.596])],
    [...upper, ...path([-3.62, -4.77], [5.468, -4.77], [5.468, -8.184],
      [8.704, -8.184], [8.704, -13.08, 5.596])],
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  assert.match(laurierName(...king192.point(-3.62, 11.7)), /Resource lounge/);
  assert.match(laurierName(...king192.point(8.704, -13.08), 5.596), /Interview rooms/);
});

test("232 King connects the street entrance and Community Hub without crossing floors", () => {
  const { x, z } = arrival(byId.K232);
  const path = (...points) => points.map(([u, v, y]) => [...king232.point(u, v), y]);
  const entry = [[x, z], byId.K232.walkIn, ...path([-14.159, -0.4695, 0.084])];
  const hall = [...entry, ...path(
    [-14.159, 2.853], [-7.446, 2.853, 1.8], [-7.446, 5.154, 1.8],
    [-13.292, 5.154, 3.524], [-13.292, -0.484],
  )];
  for (const route of [
    [...entry, ...path([-14.159, -5.92])],
    [...hall, ...path([-11.25, -0.484], [-11.25, -6.531, 3.524])],
    [...hall, ...path([-3.643, -0.484], [-3.643, 5.787, 3.524])],
    [...hall, ...path([3.178, -0.484], [3.178, -6.55, 3.524])],
    [...hall, ...path([6.4, -0.484], [6.4, 5.467, 3.524])],
    path([-29, -4.246], [-26.48, -4.246], [-26.48, 7.135]),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  const point = king232.point(-14.159, -0.4695);
  assert.equal(groundY(...point, 0.084), 0.084);
  assert.equal(groundY(...point, 3.524), 3.524);
  assert.match(laurierName(...king232.point(6.4, 4), 3.524), /Media Lab/);
});

test("King and University crossings, median opening and both stops stay walkable", () => {
  const path = (...points) => points.map(([u, v, y]) => [...kingUniversity.point(u, v), y]);
  const king = (s, t) => [s - 0.315 * t, t];
  for (const route of [
    path([-20.32, 5.148], [-18.962, 2.451], [-5.754, -22.661], [-4.252, -25.486]),
    path([-12.348, 12.484], [-7.464, 11.766], [8.736, 9.379], [10.537, 8.796]),
    path([2.122, -25.604], [3.389, -25.743], [19.922, -27.639], [22.481, -27.93]),
    path([17.49, 4.51], [17.811, 1.502], [21.913, -22.43], [22.198, -24.473]),
    path(king(-10.975, 145.052), king(-7.677, 145.66), king(10.826, 149.052), king(14.48, 149.692)),
    path(king(5.261, 52.055), king(14.12, 52.055)),
    path(king(-5.11, 33.482), king(-4.847, 53.068)),
  ]) walkBothWays(world.walls, route, groundY(...route[0]));
  assert.equal(groundY(...kingUniversity.point(...king(1.44, 147.33))), 0.046);
  assert.equal(groundY(...kingUniversity.point(...king(1.44, 164.21))), 0.173);
});

test("247 King links the crossing, shelter, corner doorway and deli counter", () => {
  const { x, z } = arrival(byId.K247);
  const path = (...points) => points.map(([u, v]) => king247.point(u, v));
  const entry = [[x, z], byId.K247.walkIn, ...path([23.44, 3.565])];
  for (const route of [
    [...entry, ...path([23.44, 1.69])],
    [...entry, ...path([20.838, 3.565], [20.838, 7.927])],
    [...entry, ...path([23.44, 2.306], [26.556, 2.306])],
    path([-29.035, 16.729], [-23.264, 16.729], [-23.264, 11.897],
      [25.496, 11.897], [31.384, 14.157], [33.389, 16.257]),
    path([-32.408, -20.531], [-16.856, -15.953], [1.362, -10.298]),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  assert.equal(groundY(...byId.K247.walkIn), 0.177);
  assert.match(laurierName(...byId.K247.walkIn), /Jersey Mike/);
  assert.equal(groundY(x, z), 0.144);
});

test("248 King approaches the lobby from both the steps and the side ramp", () => {
  const { x, z } = arrival(byId.K248);
  const path = (...points) => points.map(([u, v]) => king248.point(u, v));
  const steps = [[x, z], byId.K248.walkIn];
  const ramp = [
    branch(-16.77, 8.95), branch(-16.77, 2.541), branch(-14.026, 2.541),
    branch(-14.026, -4.961), byId.K248.walkIn,
  ];
  const lounge = path([-6.887, -7.421], [-6.887, -1.664], [-10.489, -1.664]);
  const desk = path([-6.181, -6.595], [-4.664, -4.763], [-4.673, 0.984], [-2.718, 0.984]);
  for (const route of [
    [...steps, ...desk], [...ramp, ...lounge],
    [branch(-21.137, 2.148), branch(-21.137, 9.164)],
    [branch(-21.137, 4.17), branch(-19.469, 4.17), branch(-19.469, 7.028)],
    [branch(-16.971, -2.182), branch(-16.971, 9.164)],
    path([16.392, 10.214], [16.429, 8.32], [16.523, 4.651]),
    path([-11.659, -14.821], [-6.119, -13.795], [14.141, -13.569]),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  assert.equal(groundY(...branch(-15.347, -4.961)), 0.285);
  assert.equal(groundY(...byId.K248.walkIn), 0.419);
  assert.match(laurierName(...byId.K248.walkIn), /RBC/);
});

test("Laurier Science links Bricker, the north walk and all three raked theatres", () => {
  const { x, z } = arrival(byId.WSC);
  const path = (...points) => points.map(([u, v, y]) => [...science.point(u, v), y]);
  const south = [[x, z], byId.WSC.walkIn, ...path([25.036, 2.131])];
  const north = path([25.036, -26.224], [25.036, -4.747], [25.036, 2.131]);
  const cross = path([13.543, 2.131], [-14.182, 2.131], [-37.92, 2.131]);
  const arc = (r, angle, y) => {
    const a = angle * Math.PI / 180;
    return [31.056 + r * Math.cos(a), 2.131 + r * Math.sin(a), y];
  };
  const routes = [
    [...south, ...north.slice(0, -1).reverse()],
    [...south, ...cross, ...path(
      [-37.92, 6.312], [-49.252, 6.312], [-49.252, 11.041],
      [-44.625, 11.041, 1.113], [-40.824, 11.041, 1.789],
    )],
  ];
  for (const [name, v, angle, side] of [
    ["N1001", -4.4655, -29.424, -1],
    ["N1002", 8.485, 48.4295, 1],
  ]) {
    const aisle = path(
      [25.036, v], [30.042, v], arc(6.511, side * 72),
      arc(6.511, side * 54), arc(6.511, angle, 0.268),
      arc(12.697, angle, 1.113), arc(17.925, angle, 1.789),
    );
    assert.ok(laurierName(...aisle.at(-1)).includes(name));
    routes.push([...(side === 1 ? south : north), ...aisle]);
  }
  for (const route of routes) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
});

test("Bricker Academic connects its lowered entrances, lecture wing, classrooms and lab", () => {
  const { x, z } = arrival(byId.WBA);
  const path = (...points) => points.map(([u, v, y]) => [...bricker.point(u, v), y]);
  const entry = [[x, z], byId.WBA.walkIn, ...path([2.464, -1.323, -0.493])];
  const routes = [
    [...entry, ...path([2.464, -15.11], [2.464, -22.23, 0.067])],
    path([0.094, 20.638], [0.094, 12.93, -0.493], [2.464, 12.93]),
    path([4.823, 20.638], [4.823, 12.93, -0.493], [2.464, 12.93]),
  ];
  for (const [name, cx, cz, a, side] of [
    ["BA101", -21.324, 4.366, 0.078, -1],
    ["BA102", -20.461, -5.08, 0.242, 1],
  ]) {
    const at = (d, v, y) => [
      cx - d * Math.cos(a) - v * Math.sin(a),
      cz - d * Math.sin(a) + v * Math.cos(a), y,
    ];
    const aisle = path(
      at(1.118, side * 3.109), at(3.327, side * 3.109), at(3.327, 0, -0.493),
      at(9.016, 0, 0.162), at(14.868, 0, 0.948),
    );
    assert.ok(laurierName(...aisle.at(-1)).includes(name));
    routes.push([...entry, ...path([-17.938, -1.323]), ...aisle]);
  }
  for (const [name, u, v, end] of [
    ["BA110", 9.651, -9.1205, 19.614], ["BA111", 9.651, 6.4275, 19.614],
    ["BA112", 21.687, -9.1205, 29.347], ["BA113", 21.687, 6.4275, 31.438],
  ]) {
    const aisle = path(
      [u, -1.323], [u, v > 0 ? 2.64 : -5.266], [u + 1.026, v > 0 ? 2.64 : -5.266],
      [u + 1.026, v], [end, v, -0.493],
    );
    assert.ok(laurierName(...aisle.at(-1)).includes(name));
    routes.push([...entry, ...aisle]);
  }
  for (const route of routes) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
});

test("Ansley Alumni Field has open gates, two climbable stands and clear sideline routes", () => {
  const { x, z } = arrival(byId.AAF);
  const path = (...pts) => pts.map(([u, v, y]) => [...alumni.point(u, v), y]);
  const centre = byId.AAF.walkIn;
  assert.match(laurierName(...centre), /Ansley Alumni/);
  const routes = [
    [[x, z], centre, ...path([-4.381, -31.04], [-4.381, -42.84])],
    [...path([6.653, 44.374], [6.653, 32.434, 0.172]), centre],
    path([-55.838, 43.168], [-55.838, 31.586], [-55.838, -32.526], [-57.442, -38.663]),
    path([55.899, 42.684], [55.899, 31.129], [55.899, -31.892], [57.36, -38.282]),
    path([-45.716, 0], [0, 0, 0.172], [45.667, 0]),
    path([-46.422, 33.728], [46.422, 33.728]),
    path([-34.173, 43.931], [-12.916, 44.184], [26.46, 44.504]),
  ];
  for (const u of [-15.827, 15.692]) {
    const aisle = path([u, 33.913], [u, 38.59, 0.705], [u, 41.06, 1.28], [u + 4.077, 41.06, 1.28]);
    assert.match(laurierName(...aisle.at(-1)), /Bleachers/);
    routes.push(aisle);
  }
  for (const route of routes) walkBothWays(world.walls, route, groundY(...route[0]));
});
test("Morty’s patio gate, dining aisle, raised bar and north doors connect in both directions", () => {
  const { x, z } = arrival(byId.K272);
  const route = (...points) => points.map(([u, v, y]) => [...mortys.point(u, v), y]);
  const entry = [[x, z], ...route([-17.08, -1.789, 0.164]), byId.K272.walkIn];
  for (const path of [
    [...entry, ...route([-12.953, -6.558, 0.164], [-12.953, -8.754, 0.081])],
    [...entry, ...route([-12.953, 1.024, 0.389])],
    [...entry, ...route([-9.904, -1.789], [-9.904, 0.924, 0.389])],
    [...entry, ...route([4.608, -1.789, 0.218])],
    [...entry, ...route([4.116, -1.789], [4.116, 0.377], [8.478, 0.377, 0.218])],
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, path, groundY(...path[0]), doors);
  }
  assert.match(laurierName(...mortys.point(-17, -1.789)), /Patio/);
  assert.match(laurierName(...mortys.point(-12.953, 1.024)), /Bar/);
});

test("Theatre Auditorium connects the music box office, Midcampus steps, rake and stage", () => {
  const { x, z } = arrival(byId.WTA);
  const path = (...points) => points.map(([u, v, y]) => [...theatre.point(u, v), y]);
  const foyer = [[x, z], byId.WTA.walkIn];
  const house = [...foyer, ...path([9.674, -18.923], [9.674, -3.516, 0.72])];
  const centre = [...house, ...path([0.721, -3.516, 0.72])];
  for (const route of [
    [...foyer, ...path([-8.225, -18.923], [-8.225, -3.516, 0.72], [0.721, -3.516, 0.72])],
    [...centre, ...path([0.721, -11.623, 2.232])],
    [...centre, ...path([0.721, 8.039, 0.72], [0.721, 13.473, 0.72])],
    [...house, ...path([9.674, 2.665], [15.611, 2.665, 0.72], [18.254, 2.665, 0.096])],
    [...house, ...path([12.128, -3.516, 0.72], [12.128, 12.442, 0.72])],
    [...foyer, ...path([5.875, -41.82, 0.72]), music.point(5.335, -25.43), music.point(18.372, -25.43)],
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  assert.match(laurierName(...theatre.point(0.721, 8.039)), /Stage/);
  assert.match(laurierName(...music.point(5.335, -25.43)), /Lobby/);
});

test("DAWB links Lot 42 and the Library side to the Concourse and all 11 classrooms", () => {
  const { x, z } = arrival(byId.DAWB);
  const point = (u, v, y) => [...woods.point(u, v), y];
  const levels = [0.155, 4.177, 8.554, 12.931, 17.308];
  const lobby = [[x, z], byId.DAWB.walkIn, point(2.618, 2.05, levels[0])];
  const west = [...lobby, point(-16.749, 2.05), point(-16.749, -4.423), point(-19.821, -4.423)];
  const routes = [[...west, point(-19.821, 0, 0.141)]];
  const halls = [lobby];
  const balcony = [...west];
  for (let i = 1; i < levels.length; i++) {
    const mid = (levels[i] + levels[i - 1]) * 0.5;
    halls.push([...halls[i - 1],
      point(5.786, 2.05), point(5.786, -4.358, mid),
      point(7.945, -4.358, mid), point(7.945, 2.05, levels[i]),
    ]);
    balcony.push(
      point(-21.557, -4.423), point(-21.557, -10.489, mid),
      point(-19.616, -10.489, mid), point(-19.616, -4.423, levels[i]),
    );
  }
  routes.push(balcony, halls[4], [...halls[1], point(26.4, 2.05, levels[1])]);
  const expected = ["1-101A", "2-101", "2-104", "2-105", "2-106", "2-108", "3-103", "3-105", "3-106", "4-101", "4-106"];
  assert.deepEqual(woodsRooms.map(([name]) => name).sort(), expected);
  for (const [room, , , , , y, u, v] of woodsRooms) {
    const dest = point(u, v + Math.sign(v - 2.05) * 1.915, y);
    assert.equal(laurierName(...dest), "DAWB " + room);
    routes.push([...halls[levels.indexOf(y)], point(u, 2.05), dest]);
  }
  for (const route of routes) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
});

test("Student Services links the Quad patio, graduate lounge, Wellness Centre and Solarium", () => {
  const { x, z } = arrival(byId.WSS);
  const path = (...points) => points.map(([u, v, y]) => [...services.point(u, v), y]);
  const entry = [[x, z], byId.WSS.walkIn, ...path([2.401, 0.529, 0.158])];
  const desk = [
    ...entry,
    ...path([2.401, -8.502, 2.16], [2.401, -14.827, 4.162], [-5.392, -14.827], [-5.392, -11.462, 4.162]),
  ];
  const hall = [...desk, ...path([-14.0185, -11.462, 4.162])];
  for (const route of [
    [...entry, ...path([0.094, 0.529], [0.094, 15.204, 0.158])],
    [...entry, ...path([-1.353, 0.529], [-1.353, -8.213, 0.158])],
    [...desk, ...path([-5.392, -7.017], [0.194, -7.017], [0.194, 9.29, 4.162])],
    [...hall, ...path([-22.665, -12.252, 4.162])],
    [...hall, ...path([-14.0185, -26.423, 4.162]), [...dining.point(-33.124, 9.577), 4.162]],
    path([-14.0185, -16.531, 0], [-14.0185, -6.652, 0]),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  const porch = services.point(-14.0185, -13.7);
  assert.doesNotMatch(laurierName(...porch), /Solarium/);
  assert.match(laurierName(...porch, 4.162), /Solarium/);
  assert.match(laurierName(...services.point(-5.392, -11.462), 4.162), /Wellness Centre/);
});

test("Macdonald House connects the Quad to laundry, shared lounges and doubles on both floors", () => {
  const { x, z } = arrival(byId.WMD);
  const path = (...points) => points.map(([u, v, y]) => [...macdonald.point(u, v), y]);
  const hall = [[x, z], byId.WMD.walkIn, ...path([-1.548, 0, 0.174])];
  const first = [...hall, ...path([-1.548, 2.741], [8.463, 2.741, 3.414])];
  const second = [...first, ...path([8.463, 4.918], [-1.548, 4.918, 6.438])];
  const routes = [
    [...hall, ...path([-7.85, 0], [-7.85, -4.535, 0.174])],
    [...hall, ...path([-13.448, 0], [-13.448, -6.167, 0.174])],
    [...hall, ...path([-6.954, 0], [-6.954, 8.741], [-4.445, 8.741], [-4.445, 13.452, 0.174])],
  ];
  for (const [start, u, y] of [[first, 8.463, 3.414], [second, -1.548, 6.438]]) {
    const landing = [...start, ...path([u, 0, y])];
    for (const room of [-5.568, -1.548, 2.472])
      routes.push([...landing, ...path([room, 0, y], [room, -4.39, y])]);
    routes.push([...landing, ...path([-6.954, 0], [-6.954, 8.573, y])]);
  }
  for (const route of routes) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, route, groundY(...route[0]), doors);
  }
  const bed = macdonald.point(-5.568, -3.697);
  assert.match(laurierName(...bed, 6.438), /Double room/);
  assert.match(laurierName(...bed, 0.174), /Study/);
});

test("Bhima’s Warung connects King to the patio and dining room, with separate stairs to the shop", () => {
  const { x, z } = arrival(byId.K262);
  const route = (...points) => points.map(([u, v, y]) => [...bhimas.point(u, v), y]);
  const entry = [[x, z], ...route([-19.77, -1.519, 0.234], [-15.08, -1.519, 0.369]), byId.K262.walkIn];
  for (const path of [
    [...entry, ...route([0.827, -1.519, 0.423])],
    [...entry, ...route([-1.115, -1.519], [-1.115, 1.813, 0.423])],
    route([-10.857, 10.456, 0.109], [-10.857, 6.938, 0.264], [-10.857, 4.893, 0.423],
      [-5.467, 4.893, 2.1655], [-5.467, 2.654, 2.1655], [-10.113, 2.654, 3.908],
      [-10.113, 4.365], [-12.012, 4.365], [-12.012, -2.411], [-1.297, -2.411, 3.908]),
    route([15.971, 2.262, 0.109], [8.834, 2.262, 0.109], [8.834, 10.744, 0.109]),
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, path, groundY(...path[0]), doors);
  }
  assert.match(laurierName(...bhimas.point(-14, -1.519)), /Patio/);
  assert.equal(laurierName(...bhimas.point(-8.981, -1.519), 0.423), "Bhima’s Warung");
  assert.equal(laurierName(...bhimas.point(-8.981, -1.519), 3.908), "VIP Vape");
});

test("Osmow’s connects King Street and the north court through the dining room", () => {
  const { x, z } = arrival(byId.K210);
  const route = (...points) => points.map(([u, v, y]) => [...osmows.point(u, v), y]);
  const counter = route([-2.11, 0], [0.071, 0.32, 0.164]);
  for (const path of [
    [[x, z], ...route([-15.3, 0, 0.135]), byId.K210.walkIn, ...counter],
    [...route([-0.915, -7.51], [-0.915, -5.127, 0.132], [-0.915, -2.15, 0.164],
      [-0.915, 0.32]), ...counter.slice(1)],
    [byId.K210.walkIn, ...route([-4.041, 0], [-4.041, 2.397, 0.164])],
  ]) {
    for (let i = 0; i < 270; i++) doors.step(null, 1 / 90);
    walkBothWays(world.walls, path, groundY(...path[0]), doors);
  }
  assert.equal(laurierName(...byId.K210.walkIn, 0.164), "Osmow’s Shawarma");
  assert.equal(laurierName(...osmows.point(-0.915, -5.12), 0.132), "");
});
