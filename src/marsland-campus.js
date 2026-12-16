import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { marslandSite } from "./marsland-campus-city.js";
import { marslandCourt } from "./marsland-campus-court.js";

const images = {
  stucco: [0, 0, 12, 7], ashlar: [12, 0, 12, 7], landing: [24, 0, 8, 7],
  base: [0, 7, 12, 7], lower: [12, 7, 12, 7], dormer: [24, 7, 4, 7], exit: [28, 7, 4, 7],
  west: [0, 14, 10, 6], south: [10, 14, 10, 6], east: [20, 14, 12, 6],
  slate: [0, 20, 16, 5], stone: [16, 20, 5, 5], eye: [21, 20, 5, 5],
  directory: [26, 20, 4, 5], white: [30, 20, 1, 1], accessible: [30, 21, 2, 4],
  office: [0, 25, 10, 6], porch: [10, 25, 7, 6], hedge: [17, 25, 4, 4],
  blank: [21, 25, 5, 5], gravel: [26, 25, 3, 4], deck: [29, 25, 3, 4],
  mulch: [17, 29, 4, 3], steel: [21, 30, 5, 2], louvre: [26, 29, 6, 3],
  cream: [0, 31, 5, 1], coping: [5, 31, 5, 1], dark: [10, 31, 4, 1], number: [14, 31, 3, 1],
};

const { point } = marslandSite;
const trim = 0xe3d5ba, fascia = 0xb69c72, shingle = 0x494342;
const floor = 3.52, soffit = 10.51, eaves = 10.84, ridge = 15.02;
const wing = 6.27, span = 6.4, width = 2 * wing + span;
let material;

function portico(m, f, side, depth) {
  const l = wing, r = l + span, a = l + 0.57, b = r - 0.57;
  const rear = depth > 1 ? depth - 0.58 : 0;
  f.panel(l, r, 0, floor, ["west", "south", "east"][side]);
  f.stop(l, r);
  for (const x of [l, b]) {
    f.box(x, x + 0.57, 0, floor, rear, depth, "stone", "stone", rear > 0);
    f.box(x - 0.044, x + 0.614, 0.31, 0.411, rear - 0.022, depth + 0.044, "coping", trim, true);
    f.stop(x + 0.285, x + 0.285, (depth + rear) / 2, 0.344, 0, floor);
  }
  const lintel = (t) => 2.73 + 1.26 * t * (1 - t);
  for (let i = 0; i < 10; i++) {
    const x = a + i * (b - a) / 10, y = a + (i + 1) * (b - a) / 10;
    const h = lintel(i / 10), k = lintel((i + 1) / 10);
    f.panel(x, y, [h, k], [k + 0.154, h + 0.154], trim, depth);
    f.panel(x, y, [h + 0.154, k + 0.154], floor, "stone", depth);
    m.quad(f.point(x), f.point(y), f.point(y, depth), f.point(x, depth), [h, k], [k, h], trim);
  }
  if (rear) {
    for (const [x, s] of [[l, 1], [r, -1]]) {
      const edge = m.face(f.point(x, s > 0 ? 0 : rear), f.point(x, s > 0 ? rear : 0));
      edge.panel(0, rear, 2.73, floor, "stone");
      f.deck(x, x + s * 0.57, s > 0 ? rear : 0, s > 0 ? 0 : rear, 2.73, trim);
    }
  }
  m.wall(f.point(l), f.point(l, depth), floor, soffit, "stone");
  m.wall(f.point(r, depth), f.point(r), floor, soffit, "stone");
  f.panel(l, r, floor, 7.04, "ashlar", depth);
  f.panel(l, r, 7.04, soffit, "ashlar", depth);
}

function dormer(m, f, x) {
  const l = x - 0.649, r = x + 0.649, d = 1.114;
  f.panel(l, r, 11.27, 13.61, "dormer", d);
  m.wall(f.point(l, 0.38), f.point(l, d), 11.27, 13.61, trim);
  m.wall(f.point(r, d), f.point(r, 0.38), 11.27, 13.61, trim);
  f.deck(l, r, d, 0.78, 11.27, trim);
  for (const s of [-1, 1]) {
    const a = s < 0 ? l : x, b = s < 0 ? x : r;
    const h = s < 0 ? 13.63 : 14.035, k = s < 0 ? 14.035 : 13.63;
    f.panel(a, b, 13.61, [k, h], 0xe9e3d7, d);
    f.panel(a, b, [h, k], [k + 0.091, h + 0.091], trim, d);
    m.quad(f.point(a, d), f.point(b, d), f.point(b, 0.23), f.point(a, 0.23),
      [h + 0.091, k + 0.091], [k + 0.091, h + 0.091], shingle);
  }
}

function gable(m, f, depth) {
  const x = width / 2, d = Math.max(1.198, depth), front = depth + 1.09;
  const peak = 14.08, pitch = 0.829, lip = 4.16;
  const y = peak - pitch * 0.84;
  f.deck(x - 3.29, x + 3.29, d, 0, soffit, trim);
  f.panel(x - 0.84, x + 0.84, soffit, y, "eye", d);
  for (const side of [-1, 1]) {
    const u = x + side * 3.29, v = x + side * 0.84;
    const l = side < 0 ? u : v, r = side < 0 ? v : u;
    const h = peak - pitch * Math.abs(l - x), k = peak - pitch * Math.abs(r - x);
    f.panel(l, r, soffit, [k, h], "stone", d);
    m.wall(f.point(u, side < 0 ? 0 : d), f.point(u, side < 0 ? d : 0),
      soffit, Math.min(h, k), "stone");
    const a = side < 0 ? x - lip : x, b = side < 0 ? x : x + lip;
    const p = peak - pitch * Math.abs(a - x), q = peak - pitch * Math.abs(b - x);
    m.quad(f.point(a, front), f.point(b, front), f.point(b), f.point(a),
      [p + 0.142, q + 0.142], [q + 0.142, p + 0.142], "slate");
    m.quad(f.point(b, front), f.point(a, front), f.point(a), f.point(b), [q, p], [p, q], trim);
    f.panel(a, b, [p, q], [q + 0.142, p + 0.142], trim, front);
  }
  m.quad(f.point(x - 0.84, d), f.point(x + 0.84, d), f.point(x + 0.012, d), f.point(x - 0.012, d),
    y, peak, "stone");
}

function mansard(m, f, side) {
  const over = 1.171, inset = 0.124;
  const a = f.point(-over, over), b = f.point(width + over, over);
  const c = f.point(width + inset, inset), d = f.point(-inset, inset);
  if (side === 3) {
    m.quad(b, a, f.point(0), f.point(width), soffit, soffit, "cream");
  } else {
    const l = width / 2 - 3.29, r = width / 2 + 3.29;
    m.quad(f.point(l, over), a, f.point(0), f.point(l), soffit, soffit, "cream");
    m.quad(b, f.point(r, over), f.point(r), f.point(width), soffit, soffit, "cream");
  }
  m.wall(a, b, soffit, eaves, "coping");
  m.quad(a, b, c, d, eaves, ridge, "slate");
  m.wall(c, d, 14.61, ridge, shingle);
  for (const sign of [-1, 1]) {
    for (const x of [4.37, 6.33, 8.31]) dormer(m, f, width / 2 + x * sign);
  }
  if (side === 3) for (const x of [-1.98, 0, 1.98]) dormer(m, f, width / 2 + x);
  else gable(m, f, side === 1 ? 2.18 : 0.62);
}

function balcony(f) {
  const a = 12.59, b = 17.63;
  f.box(a, b, 2.92, 3.148, 0, 7.52, "dark", "deck");
  const post = (u, v) => {
    f.box(u - 0.077, u + 0.077, 0, 2.969, v - 0.077, v + 0.077, "dark", "dark", true);
    f.stop(u, u, v, 0.09, 0, 2.97);
  };
  for (const x of [a + 0.15, b - 0.15]) {
    for (const d of [2.92, 7.28]) post(x, d);
    f.box(x - 0.028, x + 0.028, 4.119, 4.18, 0, 7.52, "dark");
    for (let j = 0; j < 12; j++)
      f.box(x - 0.019, x + 0.019, 3.134, 4.124, 0.19 + j * 0.63, 0.228 + j * 0.63, "dark", "dark", true);
  }
  f.box(a, b, 4.113, 4.191, 7.512, 7.58, "dark", "dark", true);
  for (let j = 0; j < 10; j++) {
    const x = a + 0.15 + (b - a - 0.3) * j / 9;
    f.box(x - 0.023, x + 0.023, 3.122, 4.146, 7.483, 7.53, "dark", "dark", true);
  }
}

function mainBlock(m) {
  const low = -7.82, high = low + width;
  const ring = [[low, low], [low, high], [high, high], [high, low]];
  for (let i = 0; i < ring.length; i++) {
    const f = m.face(point(...ring[i]), point(...ring[(i + 1) % ring.length]));
    const bays = i === 3 ? [0, wing, width - wing] : [0, width - wing];
    for (const l of bays) {
      const r = l + (l === wing ? span : wing);
      const stone = i === 0 && !l;
      f.panel(l, r, 0, floor, stone ? "lower" : "base");
      f.panel(l, r, floor, 7.04, i === 2 && l ? "landing" : "stucco");
      f.panel(l, r, 7.04, soffit, "stucco");
      f.stop(l, r);
    }
    if (i !== 3) portico(m, f, i, i === 1 ? 2.18 : 0.62);
    if (i === 2) {
      f.panel(13.43, 14.62, 3.148, 5.758, "exit", 0.031);
      balcony(f);
    }
    mansard(m, f, i);
  }
  const rim = [point(low - 0.124, low - 0.124), point(low - 0.124, high + 0.124),
    point(high + 0.124, high + 0.124), point(high + 0.124, low - 0.124)];
  m.cap(rim, 14.61, "gravel");
  const f = m.face(point(0, 0), point(1, 0));
  for (const [x, z, w, d, h] of [[2.4, -0.57, 4.23, 1.44, 16.22], [-0.94, 1.62, 4.68, 1.39, 16.07],
    [-0.52, 4.45, 4.24, 1.41, 16.16], [3.94, 3.58, 0.85, 0.91, 15.67], [9.05, 1.55, 2.9, 3.74, 15.38]]) {
    f.box(x - w / 2, x + w / 2, 14.58, h, z - d / 2, z + d / 2, "louvre", "steel", true);
  }
}

function annex(m) {
  const ring = [[-1.42, 23.38], [-1.42, 33.86], [5.81, 34.33], [12.7, 27.74],
    [12.91, 22.98], [1.24, 22.57], [0.74, 23.38]].map(([u, v]) => point(u, v));
  const curb = ring.map(([x, z], i) => {
    const normal = ([u, v]) => {
      const d = Math.hypot(u - x, v - z);
      return [(z - v) / d, (u - x) / d];
    };
    const [a, b] = normal(ring[(i + ring.length - 1) % ring.length]);
    const [c, d] = normal(ring[(i + 1) % ring.length]);
    const scale = 0.162 / (1 - a * c - b * d);
    return [x + (a - c) * scale, z + (b - d) * scale];
  });
  m.cap(curb, 3.71, "gravel");
  for (let i = 0; i < ring.length; i++) {
    const f = m.face(ring[i], ring[(i + 1) % ring.length]);
    const w = f.length;
    if (!i) {
      f.panel(0, 3.12, 0, 3.71, "office");
      f.panel(3.12, 7.31, 0, 3.71, "porch");
      f.panel(7.31, w, 0, 3.71, "office");
      f.box(3.12, 7.31, 3.18, 4.77, 0, 1.52, "dark", "dark");
      for (const x of [3.21, 7.22]) {
        f.box(x - 0.069, x + 0.069, 0, 3.26, 1.13, 1.27, "dark", "dark", true);
        f.stop(x, x, 1.2, 0.094);
      }
    } else {
      const window = i === 1 || i === 2 || i === 4;
      f.bays(0, w, 0, 3.71, Math.ceil(w / 6.4), 1, window ? "office" : "blank");
    }
    f.panel(0, w, 3.71, 3.867, "coping");
    const j = (i + 1) % ring.length;
    m.quad(curb[i], ring[i], ring[j], curb[j], 3.867, 3.867, trim);
    m.wall(curb[j], curb[i], 3.71, 3.867, "cream");
    f.stop(0, w);
  }
  const roof = m.face(point(5.31, 28), point(6.31, 29));
  roof.box(-0.624, 0.624, 3.7, 4.05, -0.624, 0.624, "steel", 0x60727a, true);
}

export function marslandCampus(key, data, group, edges, details, road, path) {
  if (key !== "6_-1") return data;
  if (!material) {
    const map = texture("art/MarslandCampus");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.64 });
  }
  const m = frontageMesh(group, edges, { images, material });
  mainBlock(m);
  annex(m);
  marslandCourt(m, road, path);
  m.finish("Marsland Campus");
  return { ...data, b: data.b.filter((row) => wayID(row) !== 1121598959 && wayID(row) !== 4271150005) };
}
