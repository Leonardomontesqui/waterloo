import { commons } from "./environment-three-commons";
import { teaching } from "./environment-three-teaching";
import { DoubleSide, MeshStandardMaterial, Vector3 } from "three";
import { Build, PI, textures as t } from "./build";
import { roomPlates } from "./room-plates";
import { insetRun } from "./plan.js";
import { roomFront } from "./interior-jambs";
import {
  ceiling,
  ev3Doors,
  ev3Floors,
  openings,
  partitions,
  plates,
  rect,
  seals,
} from "./environment-three-plan.js";
import { ev3Walls, posts } from "./environment-three-floor.js";
import { atrium } from "./environment-three-atrium";
import { outlets } from "./directory";

const [g, m, third, fourth] = ev3Floors;
const linen = 0xe8e4db,
  steel = 0x484e51,
  aluminium = 0xa3a7a3;
const wallColour = {
  linen,
  ashlar: 0x9c9486,
  oak: 0xdbcdb7,
  tile: 0xe1d9c9,
  citron: 0xc3ba32,
  slats: 0xc79970,
};
function plate(b, plaster, slate, n) {
  const y = ev3Floors[n],
    ring = plates[n],
    cap = ceiling[n];
  const cuts = openings[n].slice();
  if (n === 0 || n === 1) {
    const inset =
      n === 0
        ? [
            [-108.292, 284.33],
            [-95.601, 284.33],
            [-95.601, 295.086],
            [-96.426, 295.086],
            [-96.426, 297.828],
            [-102.443, 297.828],
            [-102.443, 293.885],
            [-108.292, 293.885],
          ]
        : [
            [-108.141, 284.541],
            [-69.728, 284.541],
            [-69.728, 297.144],
            [-76.76, 297.144],
            [-78.623, 297.757],
            [-83.196, 297.757],
            [-83.196, 294.928],
            [-95.596, 294.928],
            [-95.596, 297.757],
            [-102.441, 297.757],
            [-102.441, 293.843],
            [-105.854, 293.843],
            [-105.854, 291.912],
          ];
    const finish = t.terrazzo.clone();
    if (n === 0) finish.color.setRGB(2.617, 2.102, 1.493);
    else finish.color.setRGB(1.918, 2.087, 2.249);
    finish.roughness = 0.503;
    finish.userData.scale = 2.553;
    cuts.push(inset);
    b.floor(inset, y, finish);
  }
  b.floor(ring, y, slate, cuts);
  if (n > 0) {
    b.floor(ring, y - 0.372, plaster, openings[n], true);
    for (const polygon of [ring, ...openings[n]]) {
      let last = polygon.at(-1);
      for (const p of polygon) {
        b.line(last, p, y - 0.19, 0.015, 0.364, linen);
        last = p;
      }
    }
  }
  // The first ceiling wraps the void at the end sills, not the centre
  // of the atrium. A separate ceiling sheet seals the overhang at 1402.
  const cut = rect(-99.676, 300.588, -78.267, 307.397);
  b.floor(ring, cap, plaster, n === 0 ? [cut] : openings[n], true);
  if (n === 0) {
    for (const [x, z] of [
      [-102.078, 298.868],
      [-100.697, 299.692],
      [-100.07, 302.409],
      [-98.132, 304.331],
      [-96.092, 303.663],
      [-93.907, 305.074],
      [-92.677, 303.782],
      [-90.771, 303.052],
      [-87.759, 303.781],
      [-86.507, 302.564],
      [-84.677, 304.301],
      [-83.457, 301.823],
      [-82.856, 305.073],
      [-79.741, 303.713],
    ])
      b.box(
        x,
        y + 0.004,
        z,
        0.521,
        0.009,
        0.521,
        0xcac1ae,
        0,
        0,
        0,
        t.terrazzo,
      );
  }
}
function glazing(b, s) {
  const { a, d, b: q, y, head, n } = s;
  const [x, z] = a,
    [u, v] = q,
    top = ceiling[n];
  if (head) {
    b.line(
      a,
      q,
      y + head + (top - y - head) * 0.5,
      0.116,
      top - y - head,
      linen,
    );
    return;
  }
  const along = x !== u,
    h = top - y - 0.158;
  b.line(a, q, y + 0.065, 0.114, 0.121, steel, t.zinc);
  b.line(a, q, top - 0.051, 0.117, 0.097, steel, t.zinc);
  const about = Math.hypot(u - x, v - z);
  b.face(
    [
      [x, y + 0.097, z],
      [u, y + 0.097, v],
      [u, top - 0.07, v],
      [x, top - 0.07, z],
    ],
    t.insideGlass,
    [
      [0, 0],
      [about, 0],
      [about, h],
      [0, h],
    ],
  );
  const count = Math.ceil(about / 1.37);
  for (let i = 0; i <= count; i++) {
    const k = i / count;
    b.box(
      x + (u - x) * k,
      (top + y) / 2,
      z + (v - z) * k,
      along ? 0.055 : 0.116,
      top - y,
      along ? 0.116 : 0.055,
      aluminium,
      0,
      0,
      0,
      t.zinc,
    );
  }
  if (n === 0) b.line(a, q, y + 1.047, 0.123, 0.041, aluminium, t.zinc);
}
function divisions(b, n) {
  const y = ev3Floors[n],
    top = ceiling[n];
  for (const p of partitions) {
    if (p.n !== n || p.finish === "atrium") continue;
    if (p.finish === "glass") {
      glazing(b, p);
      continue;
    }
    const { a, b: r, d, finish, head } = p;
    const low = y + head;
    b.line(a, r, (top + low) / 2, d, top - low, wallColour[finish]);
    if (!head && Math.hypot(r[0] - a[0], r[1] - a[1]) > 0.19)
      b.line(...insetRun(a, r, 0.003), y + 0.061, d + 0.015, 0.117, 0x676668);
  }
}
function fixedDoors(world, n) {
  const b = new Build(Infinity);
  const y = ev3Floors[n];
  for (const d of seals) {
    if (d.y !== y) continue;
    const { x, z, width, angle, name } = d;
    const lift = name.endsWith("841") || name.endsWith("842");
    const front = (u) => [x + Math.sin(angle) * u, z + Math.cos(angle) * u];
    if (lift) {
      const [u, v] = front(0.024);
      b.box(x, 1.084, z, width, 2.167, 0.108, steel, angle, 0, 0, t.zinc);
      for (const s of [-1, 1]) {
        b.box(
          u + s * 0.237,
          1.042,
          v + 0.046,
          0.467,
          2.088,
          0.024,
          aluminium,
          angle,
          0,
          0,
          t.zinc,
        );
      }
      b.box(x, 2.203, z, width, 0.089, 0.151, 0x424546);
      b.box(x, 2.347, z + 0.071, 0.157, 0.087, 0.058, 0x303a37);
      b.box(x, 2.348, z + 0.109, 0.043, 0.022, 0.015, 0xd5a042);
      if (name.endsWith("841")) {
        b.box(
          x - 1.002,
          1.096,
          z + 0.094,
          0.103,
          0.331,
          0.046,
          aluminium,
          0,
          0,
          0,
          t.zinc,
        );
        b.pole(
          x - 1.002,
          1.105,
          z + 0.123,
          0.048,
          0.027,
          steel,
          0,
          PI / 2,
          0,
          t.zinc,
        );
      }
      continue;
    }
    const stair = name.endsWith("843") || name.endsWith("833");
    roomFront(b, ...front(0.064), angle, {
      width,
      height: 2.241,
      inset: 0.077,
      paint: stair ? 0xa89a82 : 0x9a7859,
      frame: 0x515355,
      kick: stair,
      exit: stair,
    });
    if (stair) {
      const [a, c] = front(0.052);
      b.sign(
        a,
        1.524,
        c,
        0.365,
        0.345,
        angle,
        String(n + 1),
        "#a39784",
        "#343330",
      );
    }
  }
  const numbers = [...seals, ...ev3Doors]
    .filter(
      (d) =>
        d.y === y &&
        d.internal &&
        !d.name.endsWith("841") &&
        !d.name.endsWith("842") &&
        d.kind !== "vestibule",
    )
    .map((d) => ({
      ...d,
      room: d.name.split(" ")[0],
      y: 0,
      plateOffset: 0.078,
      plateHeight: 2.396,
    }));
  if (numbers.length)
    roomPlates(b, -91, 1.323, n < 2 ? 297 : 317, numbers, 0.348, 0.119);
  const group = b.finish();
  group.name = "EV3 " + (n + 1) + " door hardware";
  group.position.y = y;
  group.userData.center = new Vector3(-91, y + 1.36, n < 2 ? 297 : 317);
  group.userData.range = n < 2 ? 35 : 47;
  group.userData.eyeMin = y - 0.46;
  group.userData.eyeMax = ceiling[n] + 0.37;
  world.group.add(group);
}
function fixtures(b) {
  // Recessed strips along each occupied gallery. Lamp centres also
  // anchor the indirect illumination in scripts/lighting/envthree.py.
  for (const [n, xs, zs] of [
    [
      0,
      [-104.213, -100.478, -95.722, -91.536, -87.371, -83.184, -79.04, -76.553],
      [299.116],
    ],
    [0, [-104.306, -100.667, -76.858], [301.897, 304.849]],
    [
      1,
      [-104.193, -100.662, -96.387, -91.798, -87.346, -82.913, -78.778],
      [299.088],
    ],
    [1, [-103.995, -101.19, -76.859], [301.891, 304.85]],
    [
      2,
      [-104.391, -100.522, -96.223, -91.931, -87.611, -83.3, -78.943],
      [299.212],
    ],
    [
      3,
      [-104.391, -100.522, -96.223, -91.931, -87.611, -83.3, -78.943],
      [299.212],
    ],
    [2, [-104.153, -101.154, -76.824], [302.366, 305.041]],
    [3, [-104.153, -101.154, -76.824], [302.366, 305.041]],
    [2, [-101.176, -96.171, -91.242, -86.313, -81.423, -76.627], [313.383]],
    [
      2,
      [-101.004],
      [308.791, 318.156, 322.955, 327.634, 332.31, 336.783, 341.279, 345.423],
    ],
    [2, [-99.021, -94.424, -89.662, -84.961, -80.431, -75.688], [348.917]],
    [
      3,
      [-100.659, -96.208, -91.567, -86.882, -82.174, -77.518],
      [307.706, 327.925],
    ],
    [
      3,
      [-100.704, -80.035],
      [312.078, 316.816, 321.482, 326.12, 331.364, 336.092, 340.747, 345.417],
    ],
    [3, [-99.297, -94.655, -90.109, -85.458], [340.097, 348.915]],
  ])
    for (const x of xs)
      for (const z of zs) {
        b.box(x, ceiling[n] - 0.013, z, 1.237, 0.022, 0.329, 0x5e605f);
        b.box(
          x,
          ceiling[n] - 0.025,
          z,
          1.146,
          0.014,
          0.252,
          0xfff3e0,
          0,
          0,
          0,
          t.lit,
        );
      }
}
export function environmentThree(b) {
  ev3Walls(b.walls);
  const plaster = new MeshStandardMaterial({
    color: 0xe8e6de,
    roughness: 0.854,
    side: DoubleSide,
  });
  const slate = t.slateTile.clone();
  slate.color.setRGB(0.924, 0.957, 1.003);
  slate.userData.scale = 2.313;
  for (let n = 0; n < 4; n++) {
    plate(b, plaster, slate, n);
    divisions(b, n);
    fixedDoors(b, n);
  }
  for (const [x, z] of posts) {
    const h = z > 305 ? 5.691 : z > 299 ? ceiling[1] : 15.193;
    b.box(x, (h + g) / 2, z, 0.391, h - g, 0.391, linen);
    for (const y of ev3Floors) {
      if (y < h - 0.12) b.box(x, y + 0.064, z, 0.411, 0.121, 0.413, steel);
    }
  }
  atrium(b);
  fixtures(b);
  teaching(b);
  commons(b);
  const store = outlets.EV3[0];
  b.actions.push({
    building: "EV3",
    store,
    name: "Order at " + store.name,
    x: -99.973,
    y: g,
    z: 292.791,
    face: PI / 2,
  });
}
