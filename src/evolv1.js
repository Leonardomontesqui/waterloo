import { approaches, site } from "./evolv1-walks.js";
import { carports } from "./evolv1-carports.js";
import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";

const images = {
  white: [31, 31, 1, 1],
  baseGlass: [0, 0, 10, 7],
  atrium: [10, 0, 9, 7],
  doors: [19, 0, 7, 7],
  logo: [26, 0, 4, 7],
  service: [30, 0, 2, 7],
  silver: [0, 7, 9, 4],
  solar: [0, 11, 9, 4],
  office: [9, 7, 10, 4],
  shade: [9, 11, 10, 4],
  end: [19, 7, 6, 8],
  wood: [25, 7, 7, 8],
  pv: [0, 15, 12, 7],
  rack: [12, 15, 12, 7],
  cable: [24, 15, 5, 7],
  charger: [29, 15, 3, 7],
  cafe: [0, 22, 11, 6],
  soffit: [11, 22, 7, 6],
  concrete: [18, 22, 7, 6],
  foot: [25, 22, 4, 4],
  louver: [29, 22, 3, 4],
  paver: [25, 26, 7, 4],
  mulch: [0, 28, 6, 4],
  roof: [6, 28, 8, 4],
  steel: [14, 28, 5, 4],
  ev: [19, 28, 6, 4],
  access: [25, 30, 3, 2],
  brick: [28, 30, 3, 2],
};

// Lake Erie 2018 returns put the parapets at 358.3 and 363.2 m.
// The local origin is the upper north-west corner on Wes Graham Way.
const { point: at, local } = site;
const sill = 3.76;
const rim = 13.91;
const silver = 0xc6cdd0;
const graphite = 0x272d32;
const ground = -0.06;
const shades = [0xe8ecef, 0xd2d8db, 0xffffff, 0xf7efea, 0xdce8ee];

function base(mesh, f) {
  function step(l, r, d, start = l, end = r) {
    if (start > l) f.deck(l, start, 0, d, sill, "wood");
    if (end < r) f.deck(end, r, 0, d, sill, "wood");
    const n = Math.ceil((end - start) / 4.5);
    const span = (end - start) / n;
    const edge = Math.max(-0.36, d);
    for (let i = 0; i < n; i++) {
      const x = start + span * i;
      f.deck(x, x + span, 0, edge, sill, "wood");
      if (d < edge) f.deck(x, x + span, edge, d, sill, "soffit");
    }
    f.stop(start, end, d, 0.04, ground, sill);
  }
  function returnWall(u, front, back) {
    const a = f.point(u, front),
      b = f.point(u, back);
    mesh.wall(a, b, ground, sill, "wood", 0xb8b0ab);
    mesh.collision(a, b, 0.04, ground, sill);
  }
  function pier(l, r, d, skin = "wood") {
    f.panel(l, r, ground, 0.16, "foot", d);
    f.panel(l, r, 0.16, 0.41, "brick", d);
    f.bays(l, r, 0.41, sill, Math.ceil((r - l) / 4.7), 1, skin, d);
  }
  function windowBay(l, r, d, skin = "baseGlass", bottom = 0.66, top = 3.22) {
    f.panel(l, r, ground, 0.16, "foot", d);
    f.panel(l, r, 0.16, bottom, "brick", d);
    f.panel(l, r, bottom, top, skin, d, shades[Math.floor(r * 2) % shades.length]);
    f.panel(l, r, top, sill, "wood", d);
  }
  function storefront(l, r, d, n) {
    const span = (r - l) / n;
    for (let i = 0; i < n; i++) {
      const x = l + i * span;
      pier(x, x + 0.72, d);
      windowBay(x + 0.72, x + span, d);
    }
  }
  function service(l, d) {
    f.panel(l, l + 1.13, ground, 2.36, "service", d);
    f.panel(l, l + 1.13, 2.36, sill, "wood", d);
  }
  return { step, returnWall, pier, windowBay, storefront, service };
}

function longBase(mesh, f, south) {
  const { step, returnWall, pier, windowBay, storefront, service } = base(mesh, f);
  const l = south ? 64.8 : 28.4;
  const r = l + 6.8;
  const left = south ? -0.36 : -2.2,
    right = south ? -1.65 : -0.36;
  const inset = -2.42;
  const start = south ? 0.34 : 2.3;
  const end = 99.66;
  step(0, l, left, start);
  step(l, r, inset);
  step(r, 100, right, r, end);
  returnWall(l, left, inset);
  returnWall(r, inset, right);
  pier(l, l + 1.44, inset);
  f.panel(l + 1.44, r - 1.44, ground, sill, "doors", inset);
  pier(r - 1.44, r, inset, "logo");
  if (south) {
    pier(start, 6.58, left);
    service(6.58, left);
    pier(7.71, 9.48, left);
    storefront(9.48, l, left, 7);
    storefront(r, 98.66, right, 3);
    pier(98.66, end, right);
    f.box(62.12, 74.28, 3.85, 4.37, 0, 1.17, "solar", 0x414447);
  } else {
    f.panel(start, 9.54, ground, sill, "cafe", left);
    storefront(9.54, l, left, 2);
    storefront(r, 91.46, right, 7);
    pier(91.46, 92.42, right);
    windowBay(92.42, 98.5, right);
    pier(98.5, end, right);
  }
}

function stationBase(mesh, f) {
  const { step, returnWall, pier, windowBay, service } = base(mesh, f);
  const d = -0.34;
  step(1.65, 13.16, d);
  pier(1.65, 2.75, d);
  windowBay(2.75, 10.48, d, "baseGlass", 1.03, 2.87);
  pier(10.48, 10.84, d);
  service(10.84, d);
  pier(11.97, 13.16, d);
  returnWall(13.16, d, -1.42);
  step(13.16, 16.37, -1.42);
  pier(13.16, 14.04, -1.42);
  service(14.04, -1.42);
  pier(15.17, 16.37, -1.42);
  returnWall(16.37, -1.42, d);
  step(16.37, 21.66, d);
  pier(16.37, 21.66, d);
  returnWall(21.66, d, -2.3);
  step(21.66, 32.8, -2.3);
  f.panel(21.66, 25.5, ground, sill, "doors", -2.3);
  f.panel(25.5, 32.8, ground, sill, "cafe", -2.3);
}

function patioBase(mesh, f) {
  const { step, pier, windowBay, service } = base(mesh, f);
  const d = -0.34;
  step(0.36, 34.64, d);
  pier(0.36, 1.46, d);
  windowBay(1.46, 10.31, d);
  f.panel(10.31, 14.2, ground, sill, "doors", d);
  pier(14.2, 15.82, d);
  windowBay(15.82, 21.25, d);
  pier(21.25, 25.83, d);
  service(25.83, d);
  pier(26.96, 32.37, d);
  service(32.37, d);
  pier(33.5, 34.64, d);
}

const cool = [0x2995be, 0xf0ede4, 0x0570a6, 0x369ec1, 0x40b1c4, 0xb9dbe5, 0xf0ede4, 0x1b5784];
const warm = [0xffc432, 0xf4f3ea, 0xf6a221, 0xffc420, 0xeef1ee, 0xf8c82e, 0xe79723, 0xf9ae25];

// Opposite faces of each sunshade change the colour of the end wall
// from gold at the carports to blue on the approach from the road.
function fins(mesh, f, east) {
  const depth = -0.55;
  f.panel(0, 35, sill, 4.0, silver);
  f.panel(0, 35, 13.52, rim, silver);
  f.panel(0, 0.54, 4.0, 13.52, silver);
  f.panel(34.46, 35, 4.0, 13.52, silver);
  f.deck(0.54, 34.46, depth, 0, 4, silver);
  f.deck(0.54, 34.46, 0, depth, 13.52, silver);
  mesh.wall(f.point(0.54), f.point(0.54, depth), 4, 13.52, silver);
  mesh.wall(f.point(34.46, depth), f.point(34.46), 4, 13.52, silver);
  f.bays(0.54, 34.46, 4, 13.52, 7, 1, "end", depth, shades);
  for (let i = 0; i < 27; i++) {
    const x = 0.54 + (33.92 * (i + 1)) / 28;
    const a = f.point(x - 0.047, depth),
      b = f.point(x - 0.047, -0.012);
    const c = f.point(x + 0.047, -0.012),
      d = f.point(x + 0.047, depth);
    mesh.wall(a, b, 4, 13.52, east ? warm[i % 8] : cool[i % 8]);
    mesh.wall(b, c, 4, 13.52, 0xe8e8de);
    mesh.wall(c, d, 4, 13.52, east ? cool[i % 8] : warm[i % 8]);
  }
}

function band(f, l, r, south, skin, runs) {
  const panel = (a, b, y, top) => f.bays(a, b, y, top, Math.ceil((b - a) / 8.4), 1, skin);
  panel(l, r, sill, 5.69);
  panel(l, r, 7.48, 9.84);
  panel(l, r, 11.63, rim);
  for (const y of [5.69, 9.84]) {
    let edge = l;
    for (const [a, b] of runs) {
      panel(edge, a, y, y + 1.79);
      const n = Math.ceil((b - a) / 9);
      f.bays(a, b, y, y + 1.79, n, 1, south && skin === "silver" ? "shade" : "office", 0, shades);
      if (south) f.box(a, b, y + 1.34, y + 1.45, 0, 0.73, graphite);
      edge = b;
    }
    panel(edge, r, y, y + 1.79);
  }
}

function facade(f, south) {
  const l = south ? 62.12 : 25.72,
    r = l + 12.16;
  if (south) {
    band(f, 0, 51.36, true, "silver", [
      [1.82, 15.81],
      [16.9, 33.34],
      [34.3, 49.85],
    ]);
    band(f, 51.36, l, true, "solar", [
      [51.94, 53.08],
      [54.3, 55.41],
      [56.74, 59.57],
      [60.36, 61.49],
    ]);
    band(f, r, 92.12, true, "solar", [
      [75.38, 78.15],
      [79.45, 80.51],
      [81.86, 85.14],
      [86.56, 87.7],
      [89.16, 90.55],
    ]);
    band(f, 92.12, 100, true, "silver", [[92.75, 98.82]]);
  } else {
    band(f, 0, l, false, "silver", [
      [1.72, 12.22],
      [12.67, 23.61],
    ]);
    band(f, r, 100, false, "silver", [
      [39.82, 51.98],
      [53.43, 65.55],
      [66.23, 79.35],
      [80.21, 98.47],
    ]);
  }
  if (south) f.panel(l, r, sill, 3.85, graphite);
  f.panel(l, r, south ? 4.37 : sill, 4.52, south ? "solar" : "silver");
  f.panel(l, r, 4.52, 13.51, "atrium");
  f.panel(l, r, 13.51, rim, silver);
  if (south) for (const y of [7.94, 12.12]) f.box(l, r, y, y + 0.13, 0, 0.94, 0xe4e6e4, silver);
}

function roof(mesh) {
  function well(l, t, r, b, y, h) {
    const rim = [
      [l, t],
      [l, b],
      [r, b],
      [r, t],
    ].map((p) => at(...p));
    const inner = [
      [l + 0.2, t + 0.2],
      [l + 0.2, b - 0.2],
      [r - 0.2, b - 0.2],
      [r - 0.2, t + 0.2],
    ].map((p) => at(...p));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      mesh.quad(rim[i], rim[j], inner[j], inner[i], h, h, 0xe0e3e0);
      mesh.wall(inner[j], inner[i], y, h, 0x878b8f);
    }
    return rim;
  }
  const y = 13.35;
  well(0, 0, 100, 35, y, rim);
  const plant = well(62, 7, 80, 20.8, 18.66, 18.92);
  for (let i = 0; i < 4; i++) {
    const f = mesh.face(plant[i], plant[(i + 1) % 4]);
    f.bays(0, f.length, y, 18.92, Math.round(f.length / 5), 1, "louver");
  }
  function grid(x, v, h, skin) {
    for (let i = 1; i < x.length; i++)
      for (let j = 1; j < v.length; j++) {
        const l = x[i - 1],
          r = x[i],
          t = v[j - 1],
          b = v[j];
        const texture = skin(l, t);
        if (texture) mesh.quad(at(l, b), at(r, b), at(r, t), at(l, t), h, h, texture);
      }
  }
  grid(
    [0.2, 4.69, 16.1, 27.5, 38.9, 50.3, 62, 71, 80, 84.47, 96.6, 99.8],
    [0.2, 2.21, 7, 13.9, 20.8, 22.56, 32.95, 34.8],
    y,
    (x, z) => {
      if (x >= 62 && x < 80 && z >= 7 && z < 20.8) return;
      if (x < 4.69 || x >= 96.6 || z < 2.21 || z >= 32.95) return "roof";
      if (x >= 62 && x < 84.47 && z < 22.56) return "roof";
      return "pv";
    },
  );
  grid([62.2, 64.57, 76.94, 79.8], [7.2, 8.95, 18.83, 20.6], 18.66, (x, z) =>
    x === 64.57 && z === 8.95 ? "pv" : "roof",
  );
}

let material;
export function evolv1(key, data, group, edges, details, road) {
  if (key !== "0_-3") return data;
  if (!material) {
    const map = texture("art/Evolv1");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.64, vertexColors: true });
  }
  const mesh = frontageMesh(group, edges, { images, material });
  const south = mesh.face(at(0, 35), at(100, 35));
  const north = mesh.face(at(100, 0), at(0, 0));
  const east = mesh.face(at(100, 35), at(100, 0));
  const west = mesh.face(at(0, 0), at(0, 35));
  longBase(mesh, south, true);
  longBase(mesh, north, false);
  stationBase(mesh, east);
  patioBase(mesh, west);
  facade(south, true);
  facade(north, false);
  fins(mesh, east, true);
  fins(mesh, west, false);
  roof(mesh);
  carports(mesh, at);
  approaches(mesh, at, road);
  mesh.finish("evolv1");
  return { ...data, b: data.b.filter((row) => wayID(row) !== 977456623) };
}

export function evolv1Planting(spots, limit) {
  for (let i = spots.length - 1; i >= 0; i--) {
    const [x, z] = local(spots[i][0], spots[i][1]);
    if (x > -21 && x < 122 && z > 2 && z < 92) spots.splice(i, 1);
  }
  for (const [x, z, size] of [
    [104.1, 6.7, 0.69],
    [104.6, 15.8, 0.62],
    [104.1, 24.42, 0.68],
    [104.2, 31.2, 0.61],
    [65.28, 52.56, 0.54],
    [71.33, 52.73, 0.56],
    [65.28, 59.98, 0.56],
    [71.33, 60.19, 0.51],
    [65.12, 69.53, 0.48],
    [71.55, 69.7, 0.52],
    [65.19, 76.72, 0.55],
    [71.41, 77.1, 0.52],
    [-9.02, 4.5, 0.6],
    [-8.93, 13.84, 0.58],
  ]) {
    if (spots.length >= limit) return;
    spots.push([...at(x, z), size]);
  }
}
