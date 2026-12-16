import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { parkGrade } from "./park-grade.js";

const images = {
  limestone: [0, 0, 2, 8], curtain: [2, 0, 4, 8], doors: [6, 0, 3, 8],
  balconies: [9, 0, 4, 8], charcoal: [13, 0, 3, 8], umber: [16, 0, 3, 8],
  oat: [19, 0, 3, 8], staves: [22, 0, 4, 8], sand: [26, 0, 3, 8],
  smoke: [29, 0, 3, 8], entry: [0, 8, 6, 5], work: [6, 8, 3, 5],
  arch: [9, 8, 4, 5], shop: [13, 8, 4, 5], panel: [17, 8, 3, 5],
  garage: [20, 8, 5, 5], stone: [25, 8, 4, 5], pour: [29, 8, 3, 5],
  rail: [0, 13, 6, 2], return: [6, 13, 2, 2], cornice: [8, 13, 4, 2],
  white: [12, 13, 1, 1], sign: [13, 13, 7, 2], slate: [20, 13, 4, 2],
  vent: [24, 13, 4, 2], eave: [28, 13, 4, 2], stavesEnd: [0, 15, 10, 8],
  onyxSide: [10, 15, 11, 8], onyxTop: [21, 15, 11, 8], deck: [0, 23, 5, 9],
  roof: [5, 23, 5, 6], paver: [10, 23, 5, 6], pool: [15, 23, 8, 3],
  fan: [15, 26, 3, 3], transom: [18, 26, 5, 3], crown: [23, 23, 9, 6],
  soffit: [5, 29, 5, 3], joint: [10, 29, 5, 3], roofGlass: [15, 29, 5, 3],
  sill: [20, 29, 5, 3], access: [25, 29, 7, 3],
};

let finish;
function material() {
  if (!finish) {
    const map = texture("art/BarrelYards");
    map.flipY = false;
    finish = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.62 });
  }
  return finish;
}

function grid(x, z, degrees) {
  const angle = degrees * Math.PI / 180;
  const c = Math.cos(angle), s = Math.sin(angle);
  return (u, v) => [x + c * u - s * v, z + s * u + c * v];
}

const onyx = grid(610.7, 1088.1, -2.5);
const cooperage = grid(731.5, 1124.2, 43.5);
const staves = grid(653.4, 1188.8, -3);

function sides(m, p, [l, t, r, b]) {
  const ring = [p(r, t), p(l, t), p(l, b), p(r, b)];
  return ring.map((a, i) => m.face(a, ring[(i + 1) % 4]));
}

function block(m, p, bounds, base, top, skin, roof = "roof") {
  const faces = sides(m, p, bounds);
  faces.forEach((f, i) => f.panel(0, f.length, base, top, Array.isArray(skin) ? skin[i] : skin));
  const [l, t, r, b] = bounds;
  faces[2].deck(0, r - l, t - b, 0, top, roof);
  return faces;
}

function roofUnit(m, p, x, z, y, size) {
  block(m, p, [x, z, x + size, z + size], y, y + size * 0.46, "vent", "fan");
}

function ledge(m, f, l, r, y, depth) {
  const top = y + 1.2;
  f.panel(l, r, y, top, "rail", depth);
  m.wall(f.point(l), f.point(l, depth), y, top, "return");
  m.wall(f.point(r, depth), f.point(r), y, top, "return");
  f.deck(l, r, depth, 0, y, "soffit");
  f.deck(l, r, 0, depth, y + 0.21, "pour");
}

const tints = [0xfffdf8, 0xf6f8fa, 0xf8f3ee, 0xffffff, 0xf1f1ef];
function stack(m, f, base, top, floors, strips) {
  const unit = f.length / strips.reduce((n, part) => n + part[0], 0);
  const pitch = (top - base) / floors;
  let l = 0;
  for (const [width, skin, copies = 1, projection] of strips) {
    const n = skin === "onyxSide" || skin === "stavesEnd" ? 5 : skin === "crown" ? 2 : 4;
    const bay = width * unit / copies;
    for (let col = 0; col < copies; col++) {
      const r = l + bay;
      for (let j = 0; j < floors; j += n) {
        const rows = Math.min(n, floors - j);
        const tone = tints[(Math.floor(l * 2) + col + j * 3) % tints.length];
        const print = skin === "limestone" && (Math.round(l) + col + j / n) % 2 ? "sand" : skin;
        f.panel(l, r, base + j * pitch, base + (j + rows) * pitch, print, 0, tone, rows / n);
      }
      if (projection) {
        for (let j = 0; j < floors; j++)
          ledge(m, f, l + 0.04, r - 0.04, base + j * pitch, projection);
      }
      l = r;
    }
  }
}

function mirror(half, middle) {
  return [...half, middle, ...half.slice().reverse()];
}

const ground = (point) => parkGrade(...point) ?? 0;

// Edges of the three walks abutting the lobbies, in metres along and out from each door.
const northWalk = [[-2.75, 1.645], [-1.8306, 1.653], [-0.8043, 0.817], [0.2695, 1.9485], [2.75, 1.9485]];
const southWalk = [[-2.75, 2.0625], [2.3564, 2.0565], [2.75, 2.0785]];
const stavesWalk = [[-2.75, 2.1697], [2.75, 2.1582]];

function threshold(m, f, l, r, depth, end = depth) {
  const n = Math.ceil((r - l) / 0.68), count = Math.ceil(Math.max(depth, end) / 0.68);
  function row(i, j) {
    return f.point(l + (r - l) * i / n, (depth + (end - depth) * i / n) * j / count);
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < count; j++) {
      const a = row(i, j), b = row(i, j + 1), c = row(i + 1, j + 1), d = row(i + 1, j);
      m.quad(a, b, c, d, [ground(a) + 0.023, ground(b) + 0.023],
        [ground(c) + 0.023, ground(d) + 0.023], "paver");
    }
  }
}

function baseWall(m, f, top, mode, entryDepth = 0) {
  const half = f.length / 2;
  const sections = Math.max(1, Math.round((half - 2.75) / 3.65));
  const bay = (half - 2.75) / sections;
  const lintel = top - (mode === "onyx" ? 4.4 : 6.5);
  const doorHead = ground(f.point(half)) + 3.66;
  f.stop(0, f.length, 0, 0.055, -10);
  function pane(a, b, lobby = false) {
    const left = ground(f.point(a)), right = ground(f.point(b));
    const foot = Math.min(left, right, ground(f.point((a + b) / 2)));
    const header = lobby ? doorHead : Math.max(lintel, foot + 2.65);
    f.panel(a, b, -10, lobby ? foot : [right, left], "pour");
    f.panel(a, b, lobby ? foot : [left, right], header, lobby ? "entry" : "shop");
    if (lobby && top - header > 4.5) {
      f.panel(a, b, header, header + 2.23, "transom");
      f.panel(a, b, header + 2.23, top - 0.32, "arch");
    } else {
      f.panel(a, b, header, top - 0.32, mode === "onyx" ? "arch" : "panel");
    }
  }
  for (let i = 0; i < sections; i++) {
    const l = i * bay, r = l + bay;
    pane(l, r);
    pane(f.length - r, f.length - l);
  }
  pane(half - 2.75, half + 2.75, entryDepth > 0);
  f.panel(0, f.length, top - 0.32, top, "cornice");
  if (entryDepth) {
    const run = typeof entryDepth === "number" ? [[-2.75, entryDepth], [2.75, entryDepth]] : entryDepth;
    for (let j = 1; j < run.length; j++) {
      const [l, a] = run[j - 1], [r, b] = run[j];
      threshold(m, f, half + l, half + r, a, b);
    }
    const canopy = Math.min(2.6, run.at(-1)[1] + 0.32);
    f.box(half - 3.18, half + 3.18, doorHead - 0.05, doorHead + 0.4, 0, canopy,
      "cornice", "soffit");
  }
}

function podium(m, p, bounds, y, kind, landings) {
  const faces = sides(m, p, bounds);
  faces.forEach((f, i) => baseWall(m, f, y, kind, landings[i]));
  const [l, t, r, b] = bounds;
  faces[2].deck(0, r - l, t - b, 0, y, "roof");
}

function cooperageTower(m, south) {
  const start = south ? 70.17 : 0;
  const p = (u, v) => cooperage(start + u, v);
  const y = -6.55;
  const lower = y + 10.5, setback = y + 51.1, attic = y + 60.7;
  podium(m, p, [1.86, 0.44, 31.62, 49.04], lower, "cooperage",
    south ? [0, 2.15, 0, southWalk] : [0, northWalk, 0, 1.85]);

  const faces = sides(m, p, [1.95, 0.52, 31.53, 48.96]);
  const end = mirror([[3.7, "limestone", 1, 1.95], [6.5, "limestone", 2]], [9.4, "doors", 1, 1.55]);
  const long = mirror([[4.6, "doors", 1, 1.85], [5.2, "curtain"], [3.1, "limestone"],
    [4.1, "balconies"], [3.25, "limestone"]], [7.9, "doors", 1, 1.72]);
  faces.forEach((f, i) => {
    stack(m, f, lower, setback, 13, i % 2 ? long : end);
    f.box(0.04, f.length - 0.04, setback, setback + 0.45, 0, 0.46, "cornice", "joint");
    f.panel(0, f.length, setback, setback + 0.41, "sill");
  });
  faces[2].deck(0, faces[2].length, -faces[1].length, 0, setback + 0.41, "paver");
  const high = sides(m, p, [2.08, 1.25, 31.4, 48.15]);
  high.forEach((f, i) => {
    const band = i % 2
      ? mirror([[6, "curtain"], [5.5, "charcoal"], [4.4, "balconies"], [3.1, "limestone"]], [8, "doors", 1, 1.5])
      : mirror([[9.65, "doors", 1, 1.53]], [10.02, "curtain"]);
    stack(m, f, setback + 0.41, attic, 3, band);
    if (!(i % 2)) {
      for (const s of [0.16, 4.8, 9.28, 19.68, 24.32, 28.96])
        f.box(s, s + 0.25, setback + 0.42, attic - 3.4, 1.57, 1.88, "joint", "stone", true);
      for (const a of [0, 19.57])
        f.box(a, a + 9.73, attic - 3.4, attic - 3.15, 0, 1.93, "cornice", "stone");
    }
  });
  high[2].deck(0, high[2].length, -high[1].length, 0, attic, "roof");
  const terrace = block(m, p, [1.87, 10.37, 31.61, 39.64], attic, y + 65.27, "crown", "paver");
  for (const i of [1, 3]) ledge(m, terrace[i], 9.9, 19.5, attic + 0.11, 1.55);
  for (const z of [3.18, 39.68]) {
    const extension = block(m, p, [11.8, z, 21.68, z + 7.16], attic, y + 68.72, "crown");
    const f = extension[z < 10 ? 0 : 2];
    ledge(m, f, 0.3, 9.58, attic + 0.08, 1.33);
    ledge(m, f, 0.3, 9.58, attic + 3.39, 1.33);
  }
  const hip = block(m, p, [6.21, 10.55, 27.27, 39.45], y + 65.27, y + 70.92,
    "crown");
  for (const i of [1, 3]) ledge(m, hip[i], 10.2, 18.7, y + 65.39, 1.3);
  const inset = sides(m, p, [8.24, 12.58, 25.24, 37.42]);
  hip.forEach((f, i) => m.quad(f.point(0), f.point(f.length), inset[i].point(inset[i].length),
    inset[i].point(0), y + 70.92, y + 73, "eave"));
  inset[2].deck(0, inset[2].length, -inset[1].length, 0, y + 73, "roof");
  block(m, p, [14.33, 24.12, 19.44, 36.72], y + 73, y + 75.22, "sill");
  roofUnit(m, p, south ? 28.1 : 2.56, 14.3, y + 65.27, 2.6);
}

function liveWork(m) {
  const y = -6.55;
  const front = m.face(cooperage(72.03, 1.08), cooperage(31.62, 1.08));
  const back = m.face(cooperage(31.62, 15.3), cooperage(72.03, 15.3));
  for (const f of [front, back]) {
    f.stop(0, f.length, 0, 0.04, -10);
    for (let i = 0; i < 6; i++) {
      const a = f.length * i / 6, b = f.length * (i + 1) / 6;
      const c = (a + b) / 2;
      const bottom = [ground(f.point(a)), ground(f.point(c)), ground(f.point(b))];
      f.panel(a, c, -10, [bottom[1], bottom[0]], "stone");
      f.panel(c, b, -10, [bottom[2], bottom[1]], "stone");
      f.panel(a, c, bottom.slice(0, 2), y + 3.67, f === front ? "work" : "shop");
      f.panel(c, b, bottom.slice(1), y + 3.67, "arch");
      f.panel(a, c, y + 3.67, y + 10.4, "panel");
      f.panel(c, b, y + 3.67, y + 10.4, "balconies", 0, undefined, 0.5);
      if (f === front) {
        f.box(a, c, y + 3.67, y + 10.49, 0, 0.37, "panel", "joint");
        threshold(m, f, a + 0.32, c - 0.32, 0.69);
      }
    }
    f.panel(0, f.length, y + 10.4, y + 10.82, "cornice");
  }
  back.deck(0, back.length, -14.22, 0, y + 10.82, "roof");
  for (const x of [39.8, 62.53]) roofUnit(m, cooperage, x, 7.3, y + 10.82, 2.1);
}

function onyxTower(m, south) {
  const p = south ? (u, v) => onyx(48.5 - u, 82 - v) : onyx;
  const y = south ? -3.25 : -5.95;
  const base = y + 8.55, setback = y + 60.78, crown = y + 76.94;
  podium(m, p, [2.8, 1.46, 31.52, 31.15], base, "onyx",
    south ? [0, 2.08, 0, 0] : [0, 0, 0, 2.4]);

  const faces = sides(m, p, [2.91, 1.57, 31.41, 31.04]);
  const broad = [[4.6, "charcoal"], [4.6, "doors", 1, 1.73], [10.9, "charcoal", 2],
    [4.6, "doors", 1, 1.73], [4.6, "charcoal"]];
  const west = [[4.1, "umber"], [3.6, "doors", 1, 1.76], [4.65, "oat"], [6.3, "doors", 1, 1.9],
    [3.74, "umber"], [3.55, "balconies"], [3.5, "smoke"]];
  const end = [[3.6, "doors", 1, 1.59], [24.9, "onyxSide"]];
  const elevations = [end, west, end.slice().reverse(), broad];
  faces.forEach((f, i) => stack(m, f, base, setback, 17, elevations[i]));
  const front = faces[3];
  for (const [x, h] of [[3.64, 58.8], [9.36, 48.6], [19.22, 48.6], [24.91, 58.8]]) {
    front.box(x, x + 0.84, base, y + h, 0, 0.48, "joint", "sill");
  }
  front.box(9.36, 20.06, y + 48.6, y + 49.53, 0, 0.48, "joint", "sill");
  for (const f of [faces[0], faces[2]]) {
    const a = f === faces[0] ? 14.6 : 9.24;
    f.box(a, a + 4.66, base, setback - 0.3, 0, 0.61, "slate", "slate");
    stack(m, m.face(f.point(a + 0.03, 0.64), f.point(a + 4.63, 0.64)),
      base + 0.1, setback - 0.64, 17, [[1, "curtain"]]);
  }
  faces[2].deck(0, faces[2].length, -faces[1].length, 0, setback, "paver");
  const attic = sides(m, p, [4.01, 1.65, 30.09, 30.85]);
  const topBay = mirror([[5.92, "curtain"], [3.58, "balconies"]], [9.93, "doors", 1, 1.55]);
  attic.forEach((f, i) => {
    const strips = i % 2 ? topBay : [[1, "onyxTop"]];
    stack(m, f, setback, crown, 5, strips);
    f.box(0.04, f.length - 0.04, crown - 0.42, crown + 0.05, 0, 0.21, "slate");
  });
  attic[2].deck(0, attic[2].length, -attic[1].length, 0, crown, "roof");
  block(m, p, [4.16, 1.91, 26.15, 30.05], crown, y + 80.8,
    ["slate", "vent", "sill", "roofGlass"]);
  const room = block(m, p, [4.22, 8.42, 25.42, 23.91], y + 80.8, y + 85.67,
    ["vent", "sill", "slate", "sill"]);
  if (!south) room[3].panel(0.5, 15.04, y + 81.55, y + 85.38, "sign", 0.055);
  roofUnit(m, p, 18.1, 12.1, y + 85.67, 2.03);
  roofUnit(m, p, 20.35, 12.1, y + 85.67, 2.03);
  roofUnit(m, p, 21.15, 25.08, y + 80.8, 3.42);
}

function onyxDeck(m) {
  const y = 2.59;
  const outline = [[2.85, 31.15], [2.85, 43.7], [16.98, 43.7], [16.98, 50.85],
    [41.95, 50.85], [41.95, 31.15], [31.52, 31.15]].map(([u, v]) => onyx(u, v));
  for (const i of [0, 1, 2, 4, 5]) {
    const f = m.face(outline[i], outline[i + 1]);
    const n = Math.round(f.length / 3.7);
    f.stop(0, f.length, 0, 0.055, -10);
    for (let j = 0; j < n; j++) {
      const l = j * f.length / n, r = (j + 1) * f.length / n;
      const a = ground(f.point(l)), b = ground(f.point(r));
      f.panel(l, r, -10, [b, a], "pour");
      f.panel(l, r, [a, b], y - 0.33, j % 3 === 2 ? "stone" : "panel");
      f.panel(l, r, y, y + 1.13, "rail");
    }
    f.panel(0, f.length, y - 0.33, y, "cornice");
  }
  m.cap(outline, y, "paver");
  block(m, onyx, [24.3, 34.31, 39.41, 38.91], y, y + 0.15, "joint", "pool");
  block(m, onyx, [19.73, 35.05, 22.41, 37.88], y, y + 0.17, "joint", "pool");
  block(m, onyx, [5.12, 32.1, 13.93, 37.33], y, y + 1.84, "slate");
  block(m, onyx, [17.47, 45.9, 31.73, 50.32], y, y + 2.63, "stone");
}

function theStaves(m) {
  const base = 9.48, setback = 59.82;
  podium(m, staves, [0, 0.45, 23.97, 49.36], base, "staves", [0, 0, 0, stavesWalk]);
  const main = sides(m, staves, [0.11, 0.58, 23.86, 49.25]);
  const long = mirror([[4.61, "doors", 1, 1.48], [8, "staves"], [3.66, "balconies"],
    [3.14, "limestone"]], [8.37, "doors", 1, 1.75]);
  const upper = mirror([[4.61, "doors", 1, 1.46], [8, "curtain"], [3.66, "balconies"],
    [3.14, "limestone"]], [8.37, "doors", 1, 1.75]);
  main.forEach((f, i) => {
    if (i % 2) {
      stack(m, f, base, base + 32.58, 11, long);
      stack(m, f, base + 32.58, setback, 6, upper);
    } else stack(m, f, base, setback, 17, [[1, "stavesEnd"]]);
    f.box(0.03, f.length - 0.03, setback - 0.22, setback + 0.04, 0, 0.34, "cornice", "joint");
  });
  main[2].deck(0, main[2].length, -main[1].length, 0, setback, "paver");
  const penthouse = sides(m, staves, [0.4, 4.24, 23.45, 47.69]);
  penthouse.forEach((f, i) => {
    const row = i % 2
      ? mirror([[8.5, "curtain"], [5.4, "balconies"], [3.2, "limestone"]], [9, "doors", 1, 1.32])
      : [[1, "doors", 1, 1.44], [1, "crown"], [1, "doors", 1, 1.44]];
    stack(m, f, setback, 66.47, 2, row);
  });
  penthouse[2].deck(0, penthouse[2].length, -penthouse[1].length, 0, 66.47, "paver");
  block(m, staves, [0.59, 12.72, 23.2, 38.43], 66.47, 70.21, ["crown", "joint", "crown", "joint"]);
  for (const [a, b, front] of [[9.34, 12.72, 0], [38.43, 42.12, 2]]) {
    const riser = sides(m, staves, [6.43, a, 17.37, b]);
    for (const f of [riser[front], riser[1], riser[3]]) f.panel(0, f.length, 66.47, 70.21, "roofGlass");
  }
  block(m, staves, [6.24, 9.2, 17.56, 42.27], 70.21, 70.77, "sill");
  block(m, staves, [6.79, 11.11, 12.04, 23.11], 70.77, 72.01, "slate");
  for (const z of [25.18, 27.68, 30.18, 32.68]) roofUnit(m, staves, 8.61, z, 70.77, 2.17);
}

function garage(m) {
  const top = 9.41;
  const ring = [[0, -11.04], [-30.13, -11.04], [-29.83, 33.5], [-28.36, 33.5],
    [-28.36, 38.84], [-24.05, 38.84], [-24.05, 44.15], [0, 44.15], [0, 0.45]]
    .map(([u, v]) => staves(u, v));
  const corner = staves(-23.85, -11.04);
  m.cap([corner, ...ring.slice(1, 7)], top, "roof");
  m.quad(ring[6], ring[7], ring[0], corner, top, top, "deck");
  block(m, staves, [-29.28, -10.31, -24.37, -7.23], top, top + 1.22, "sill");
  block(m, staves, [-28.17, 31.15, -24.73, 36.04], top, top + 1.1, "sill");
  for (let i = 0; i < ring.length; i++) {
    if (i === 7) continue;
    const f = m.face(ring[i], ring[(i + 1) % ring.length]);
    const n = Math.max(1, Math.round(f.length / 8.25));
    f.stop(0, f.length, 0, 0.04, -10);
    f.panel(0, f.length, -10, -1.34, "pour");
    for (let j = 0; j < n; j++) {
      const l = j * f.length / n, r = (j + 1) * f.length / n;
      f.panel(l, r, -1.34, 3.65, i === 1 && j === 3 ? "access" : "garage");
      f.panel(l, r, 3.65, top, "garage");
      f.panel(l, r, top, top + 0.67, "pour");
    }
  }
}

const buildings = {
  "1_2": {
    3836777605: (m) => onyxTower(m, false),
    3145814025: (m) => onyxTower(m, true),
    1508892511: onyxDeck,
    2142510739: (m) => cooperageTower(m, false),
    3095240033: liveWork,
  },
  "1_3": {
    1958690087: (m) => cooperageTower(m, true),
    2786188313: theStaves,
    99796691: garage,
  },
};

export function barrelYards(key, data, group, edges) {
  const plots = buildings[key];
  if (!plots) return data;
  const m = frontageMesh(group, edges, { images, material: material() });
  const b = data.b.filter((row) => {
    const build = plots[wayID(row)];
    if (!build) return true;
    build(m);
    return false;
  });
  m.finish("Barrel Yards " + key);
  return { ...data, b };
}
