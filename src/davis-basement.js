import * as T from "three";
import { Build, canvas, textures as t, PI } from "./build";
import {
  basement,
  lowerFlights,
  lowerColumns,
  lowerBlocks,
  lowerWells,
  davisCuts,
  basementLamps,
  studyRoomDoor,
} from "./davis-basement-floor.js";
import { pane } from "./door-joinery";
import { periodicals } from "./davis-periodicals";
import { studyAreas } from "./davis-study-areas";

const cream = 0xeee8dc,
  white = 0xeae9e2,
  navy = 0x18304c,
  metal = 0x626c70,
  charcoal = 0x3a4143;
const soffit = -0.431;
const height = soffit - basement;
const plane = new T.PlaneGeometry();

function ceiling() {
  // A suspended grid with fine perforations. Keep the tees and the
  // shadow along each reveal in the tile rather than adding thousands
  // of bars above the books.
  const map = canvas(256, 256, (g, W, H) => {
    g.fillStyle = "#b2b0a9";
    g.fillRect(0, 0, W, H);
    for (const s of [0, 128]) {
      g.fillStyle = "#ebe8df";
      g.fillRect(1, s + 1, 254, 126);
      g.fillStyle = "#b9b7b2";
      g.fillRect(3, s + 4, 250, 120);
      g.fillStyle = "#dededa";
      g.fillRect(4, s + 6, 247, 117);
      g.fillStyle = "#bfbcb6";
      for (let row = 0; row < 19; row++)
        for (let col = 0; col < 39; col++)
          g.fillRect(9 + col * 6.22, 9 + s + row * 6.13, 1, 1.7);
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  const surface = new T.MeshStandardMaterial({ map, roughness: 0.91 });
  surface.userData.scale = 1.219;
  return surface;
}

function shell(b) {
  const edge = [
    [195.12, -118.697],
    [237.348, -118.697],
    [237.348, -77.391],
    [195.12, -77.391],
  ];
  b.floor(edge, 0, t.broadloom);
  b.floor(edge, height, ceiling(), davisCuts, true);
  for (const [x, y, z] of basementLamps) {
    b.shape(
      plane,
      x,
      y - basement + 0.017,
      z,
      1.294,
      0.354,
      1,
      0x716e68,
      0,
      PI / 2,
    );
    b.shape(
      plane,
      x,
      y - basement + 0.008,
      z,
      1.257,
      0.333,
      1,
      white,
      0,
      PI / 2,
    );
    b.shape(
      plane,
      x,
      y - basement,
      z,
      1.221,
      0.267,
      1,
      white,
      0,
      PI / 2,
      0,
      t.sidelight,
    );
  }
  for (const [[l, n], , [r, s]] of davisCuts) {
    const y = height + 0.236;
    for (const z of [n + 0.0125, s - 0.0125])
      b.box((l + r) / 2, y, z, r - l, 0.472, 0.025, 0xc5bdb1);
    for (const x of [l + 0.0125, r - 0.0125])
      b.box(x, y, (n + s) / 2, 0.025, 0.472, s - n - 0.05, 0xc5bdb1);
  }

  function wall(x, z, w, d, m = cream) {
    b.box(x, height * 0.5, z, w, height + 0.016, d, m);
    b.box(x, 0.062, z, w + 0.023, 0.122, d + 0.025, 0x474a49);
  }
  wall(216.235, -77.434, 42.034, 0.16);
  wall(216.235, -118.707, 42.036, 0.175);
  wall(195.181, -98.035, 0.142, 41.303);
  wall(237.289, -98.035, 0.142, 41.306);
  for (const [i, [l, r, n, s]] of lowerBlocks.entries())
    wall((l + r) / 2, (n + s) / 2, r - l, s - n, i < 2 ? 0xdcd6c9 : white);
  for (const [x, z] of lowerColumns) {
    const tall = Math.abs(x - 216.235) > 14 && z === -101.271;
    const h = tall ? 7.107 : height;
    b.box(x, h / 2, z, 0.526, h + 0.013, 0.535, 0xd9d1c4);
    b.box(x, 0.071, z, 0.545, 0.14, 0.551, 0x444649);
  }
  // Along the north and south faces of 0505 the sheet shows solid returns.
  const door = studyRoomDoor,
    y = 2.226;
  b.box(door.x, (y + height) / 2, door.z, 0.125, height - y, door.width, white);
  b.sign(201.883, 1.578, -113.179, 0.233, 0.177, PI / 2, "0505", "#182e45");
  b.sign(
    201.884,
    1.365,
    -113.179,
    0.238,
    0.227,
    PI / 2,
    "O",
    "#e9e5da",
    "#172a38",
  );
}

// The 01 slab stops at the tall reading bays beside 1826A and 1826D.
// Perimeter returns meet the upper light shelf without sealing the B1
// seats underneath.
function studyWells(b) {
  for (const [[l, n], , [r, s]] of lowerWells) {
    const x = (l + r) / 2,
      z = (n + s) / 2,
      w = r - l,
      d = s - n;
    b.box(x, 3.792, z, w + 0.008, 0.156, d + 0.022, cream);
    // In section, these returns meet the *outside* gallery glass.
    // The inboard side borders the stair core and stays enclosed.
    const east = l > 216,
      inner = east ? l : r,
      outer = east ? r : l,
      cap = east ? 237.404 : 195.075,
      end = -101.975;
    b.box(inner, 1.692, z, 0.106, 4.261, d, 0xd5d1c9);
    b.box(outer, 1.692, (s + end) / 2, 0.106, 4.261, s - end, 0xd5d1c9);
    const depth = Math.abs(outer - cap) + 0.081;
    const centre = (outer + cap) / 2;
    for (const [height, rise] of [
      [-0.065, 0.756],
      [3.486, 0.663],
    ])
      b.box(centre, height, (n + end) / 2, depth, rise, end - n, 0xd5d1c9);
    for (const edge of [n, end])
      b.box(centre, 1.73375, edge, depth, 2.8415, 0.109, navy);
    for (const height of [0.293, 3.163])
      b.box(outer, height, (n + end) / 2, 0.092, 0.067, end - n - 0.109, navy);
    b.box(x, 1.687, s, w, 4.255, 0.113, cream);
    b.box(x, 0.058, n, w, 1.033, 0.114, navy);
    b.box(x, 3.533, n, w, 0.663, 0.119, navy);
    pane(b, x, 1.889, n, w, 2.632, t.insideGlass, 0xb9d9e8, PI);
    for (const k of [0, 1, 2, 3, 4, 5])
      b.box(
        l + 0.04 + ((w - 0.08) * k) / 5,
        1.889,
        n,
        0.069,
        2.669,
        0.114,
        navy,
      );
    for (const h of [0.595, 2.531, 3.179])
      b.box(x, h, n, w, 0.056, 0.132, navy);
    for (const dx of [-1.562, 1.562]) {
      b.box(x + dx, 3.277, z, 0.335, 0.119, 3.894, metal);
      b.box(x + dx, 3.207, z, 0.276, 0.028, 3.835, white, 0, 0, 0, t.daylight);
      for (const k of [-1.413, 1.413])
        b.pole(x + dx, 3.551, z + k, 0.017, 0.443, metal);
    }
  }
}

function stair(b, f) {
  const { at, surface, run, steps, width } = f;
  const pitch = run / steps,
    lift = (f.high - f.low) / steps;
  const top = 0.046,
    c = 0x777b7c;
  for (let j = 0; j < steps; j++) {
    const u = pitch * (j + 0.5),
      [x, z] = at(u, 0),
      h = surface(u) + lift / 2;
    b.box(x, h - lift / 2 - 0.027, z, pitch - 0.0005, lift + 0.054, width, c);
    const [edge] = at(pitch * j + 0.022, 0);
    b.box(
      edge,
      h + 0.003,
      z,
      0.044,
      0.011,
      width - 0.009,
      j === 0 || j === steps - 1 ? 0xe3bf49 : 0xbcb8ac,
    );
  }
  const [x, z] = at(run / 2, 0);
  const a = Math.atan2(f.high - f.low, run);
  b.box(
    x,
    (top + basement) / 2 - 0.198,
    z,
    Math.hypot(run, top - basement),
    0.173,
    width - 0.024,
    0xc0c0bc,
    f.angle,
    0,
    a,
  );
  function rail(u, v, d, h, e, k = 0.033, m = navy) {
    const [x1, z1] = at(u, d),
      [x2, z2] = at(v, d);
    b.tube([x1, h, z1], [x2, e, z2], k, m);
  }
  for (const direction of [-1, 1]) {
    const d = direction * 0.681;
    const [sideX, sideZ] = at(run / 2, d);
    b.box(
      sideX,
      (top + basement) / 2 - 0.061,
      sideZ,
      Math.hypot(run, top - basement),
      0.197,
      0.071,
      navy,
      f.angle,
      0,
      a,
    );
    const gold = 0xe5ae25;
    rail(-0.18, 0, d, basement + 1.034, basement + 1.034, 0.05, gold);
    rail(0, run, d, basement + 1.034, top + 1.034, 0.05, gold);
    rail(run, run + 0.141, d, top + 1.034, top + 1.034, 0.05, gold);
    for (const y of [0.187, 0.409, 0.624, 0.843])
      rail(0.055, run, d, surface(0.055) + y, top + y, 0.024);
    for (const u of [0.055, 1.365, 2.713, 4.047, run]) {
      const [px, pz] = at(u, d);
      b.box(px, surface(u) + 0.492, pz, 0.037, 1.069, 0.032, navy);
    }
    // A second, level guard runs along the upper floor opening. Stop
    // short of the rising rail once the two rails merge.
    const outer = direction * 0.753;
    rail(0, run, outer, top + 1.076, top + 1.076, 0.052, gold);
    for (const y of [0.132, 0.358, 0.584, 0.81])
      rail(0, run - 0.17, outer, top + y, top + y, 0.021);
    for (const u of [0, 1.32, 2.639, 3.975, run - 0.13]) {
      const [px, pz] = at(u, outer);
      b.box(px, top + 0.531, pz, 0.038, 1.078, 0.038, navy);
    }
  }
  const [back] = at(0, 0);
  for (const h of [0.132, 0.358, 0.584, 0.81, 1.076])
    b.box(
      back,
      top + h,
      z,
      0.043,
      h > 1 ? 0.049 : 0.022,
      h > 1 ? 1.564 : 1.544,
      h > 1 ? 0xe5ae25 : navy,
    );
  // Low return panel protects feet under the flight, leaving the
  // high aisle beside the enclosed core open.
  const [x1, z1] = at(4.052, 0);
  b.box(x1, basement + 0.971, z1, 0.061, 1.949, 1.321, cream);
  for (const d of [-0.645, 0.645]) {
    const [px, pz] = at(0.464, d),
      [qx, qz] = at(4.111, d);
    const points = [
      [px, basement, pz],
      [qx, basement, qz],
      [qx, surface(4.111) - 0.258, qz],
    ];
    b.face(
      points,
      t.stone,
      [
        [0, 0],
        [3.647, 0],
        [3.647, 2.227],
      ],
      [0, 1, 2],
    );
  }
}

function closedDoor(b, x, z, a, colour, room) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const part = (u, y, v, w, h, d, m) =>
    b.box(x + u * c + v * s, y, z - u * s + v * c, w, h, d, m, a);
  part(0, 1.064, 0.007, 1.018, 2.127, 0.049, navy);
  part(0, 1.033, 0.026, 0.909, 2.065, 0.027, colour);
  part(0, 0.137, 0.047, 0.878, 0.193, 0.018, 0xabaab0);
  part(0.349, 1, 0.06, 0.058, 0.204, 0.053, 0x767983);
  part(0.284, 1.017, 0.11, 0.164, 0.031, 0.084, 0xadaeb0);
  if (room)
    b.sign(
      x - 0.231 * c + 0.045 * s,
      1.578,
      z + 0.231 * s + 0.045 * c,
      0.233,
      0.122,
      a,
      room,
      "#1a324b",
    );
}

// Static fronts mark the two closed cores. Only the open flights
// and the public reading-room lift connect the two playable floors.
function core(b) {
  closedDoor(b, 202.732, -95.886, 0, 0x607582, "0926");
  closedDoor(b, 204.157, -95.886, 0, 0x607582, "0925");
  closedDoor(b, 204.935, -99.242, PI / 2, 0x2b4657);
  closedDoor(b, 227.535, -99.243, -PI / 2, 0x2b4657);
  closedDoor(b, 229.436, -95.824, 0, 0xaaa295);
  closedDoor(b, 232.064, -116.153, 0, 0xc1b29e);
  b.sign(203.431, 2.343, -95.854, 1.449, 0.226, 0, "Washrooms", "#1a324b");
}

export function davisBasement(world) {
  const b = new Build(Infinity);
  b.walls = world.walls.between(basement - 0.413, -1.342);
  const lower = b.raised(basement);
  shell(lower);
  core(lower);
  for (const f of lowerFlights) stair(b, f);
  studyWells(b);
  periodicals(lower);
  studyAreas(lower, world.actions);
  const group = b.finish();
  group.name = "DC B1";
  group.userData.range = 54;
  group.userData.center = group.position.clone().set(216.235, -1.591, -98.066);
  world.group.add(group);
}
