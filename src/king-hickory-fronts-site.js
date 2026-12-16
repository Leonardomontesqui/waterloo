import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { king } from "./king-student-grade.js";
import { frontageMesh } from "./king-student-mesh.js";

const images = {
  mesh: [0, 0, 16, 10], notice: [16, 0, 16, 10],
  fill: [0, 10, 12, 12], slab: [12, 10, 10, 10], block: [22, 10, 10, 10],
  girder: [12, 20, 10, 4], ply: [22, 20, 10, 4],
  tarp: [0, 22, 6, 6], wrap: [6, 22, 6, 6], hoarding: [0, 28, 12, 4],
  liner: [12, 24, 9, 8], crates: [21, 24, 9, 8], white: [31, 31, 1, 1],
};

const steel = 0x343537;
const galvanized = 0x95978d;
const ground = 0.032;
const point = king.point;

function fence(g, a, b, panels, roadside) {
  const f = g.face(point(...a), point(...b));
  const width = f.length / panels;
  f.stop(0, f.length, 0, 0.072, -0.1, 2.09);
  f.box(0.027, f.length - 0.027, 1.983, 2.04, -0.025, 0.025, galvanized, galvanized, true);
  for (let i = 0; i < panels; i++) {
    const x = width * i;
    f.panel(x, x + width, 0.106, 1.983, roadside && i === 6 ? "notice" : "mesh");
    f.box(x - 0.029, x + 0.029, 0.097, 2.055, -0.034, 0.034, galvanized, galvanized, true);
    if (roadside) f.box(x - 0.26, x + 0.26, 0.026, 0.109, -0.17, 0.17, "slab", 0x565652, true);
  }
  if (roadside) {
    f.bays(0.15, 5.72, 0.13, 1.02, 2, 1, "hoarding", 0.048);
    f.bays(22.38, 26.2, 0.13, 1.02, 2, 1, "hoarding", 0.048);
  }
}

function slab(g, u, v, w, d, h, skin, top) {
  const a = point(u, v), b = point(u, v + w), c = point(u + d, v + w), z = point(u + d, v);
  const walls = [a, b, c, z];
  for (let i = 0; i < 4; i++) {
    const side = g.face(walls[i], walls[(i + 1) % 4]);
    side.bays(0, side.length, ground - 0.01, h, Math.ceil(side.length / 2.2),
      Math.ceil(h / 1.38), skin);
  }
  const n = Math.ceil(w / 5), m = Math.ceil(d / 5);
  const f = g.face(a, b);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++)
      f.deck(w * i / n, w * (i + 1) / n, -d * (j + 1) / m, -d * j / m, h, top);
}

function frame(g) {
  const rows = [56.86, 59.44, 74.54, 76.67, 78.03, 80.51];
  const columns = [17.23, 22.03, 26.9, 29.14, 33.67, 35.58, 38.44, 41.35];
  const base = 3.28, top = 3.67;
  for (const v of rows) {
    const start = v <= rows[2] ? 17.23 : 22.03;
    const span = g.face(point(start - 0.115, v), point(41.465, v));
    span.box(0, span.length, base, top, -0.115, 0.115, "girder", steel, true);
  }
  for (let i = 0; i < columns.length; i++) {
    const u = columns[i], f = g.face(point(u, 0), point(u, 1));
    const beam = (a, b) => f.box(a + 0.115, b - 0.115, base + 0.05, top, -0.1, 0.1, "girder", steel, true);
    const north = i <= 4 || i === 7;
    if (north) beam(rows[0], rows[1]);
    if (i === 0 || i === 4 || i === 7) beam(rows[1], rows[2]);
    if (i !== 0) {
      for (let j = 2; j < rows.length - 1; j++) beam(rows[j], rows[j + 1]);
    }
    const supports = i === 0 ? [0, 2] : north ? [0, 1, 3, 5] : [3, 5];
    for (const j of supports) {
      const v = rows[j];
      f.box(v - 0.092, v + 0.092, ground + 0.076, base + 0.008, -0.092, 0.092, steel, steel, true);
      f.box(v - 0.22, v + 0.22, ground, ground + 0.083, -0.22, 0.22, "slab", 0x85817d, true);
    }
  }
}

// Both old houses were cleared. The city outline and the 2024 aerial capture
// the unfinished core at 346, with the first steel bays exposed around it.
let material;
export function kingConstruction(group, edges) {
  if (!material) {
    const map = texture("art/KingHickorySite");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.83, alphaTest: 0.46 });
  }
  const g = frontageMesh(group, edges, { images, material });
  const boundary = [[10.17, 55.35], [8.62, 89.11], [45.46, 89.31], [45.59, 55.46]];
  const front = g.face(point(9.76, 55.19), point(8.153, 87.99));
  const rows = Array.from({ length: 10 }, (_, i) => {
    const street = i < 9 ? front.point(front.length * i / 8) : point(8.14, 89.46);
    const f = g.face(street, point(45.79, i < 9 ? 55.12 + i * 4.11 : 89.67));
    return Array.from({ length: 9 }, (_, j) => f.point(f.length * j / 8));
  });
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i];
    for (let j = 1; j < a.length; j++)
      g.quad(a[j - 1], b[j - 1], b[j], a[j], ground, ground, "fill", 0xd2c4b4);
  }
  boundary.forEach((p, i) => fence(g, p, boundary[(i + 1) % 4], i % 2 ? 12 : 11, i === 0));
  slab(g, 16.88, 56.61, 25.33, 24.73, 0.083, "slab", "slab");
  const pit = [[17.21, 59.53], [17.05, 81.74], [22.02, 81.77], [22.08, 74.46],
    [33.67, 74.54], [33.72, 67.35], [26.85, 67.3], [26.9, 59.6]];
  g.cap(pit.map((p) => point(...p)), 0.106, "liner", 0x889d90);
  for (const [i, p] of pit.entries()) {
    const f = g.face(point(...p), point(...pit[(i + 1) % pit.length]));
    f.box(0.078, f.length - 0.078, 0.062, 0.44, -0.076, 0.076, "slab", 0xaaa495, true);
  }
  slab(g, 25.22, 67.31, 2.93, 8.37, 3.86, "block", "liner");
  slab(g, 26.98, 71.05, 2.98, 2.96, 4.24, "block", "liner");
  slab(g, 30.01, 71.87, 1.92, 3.58, 2.96, "block", "liner");
  frame(g);
  for (const [u, v, n, h, skin] of [
    [12.4, 59.72, 3, 1.13, "tarp"], [13.25, 66.8, 1, 1.41, "crates"],
    [10.34, 75.23, 2, 0.97, "tarp"], [13.4, 76.52, 1, 1.19, "wrap"],
    [22.91, 75.54, 1, 1.09, "tarp"], [30.52, 61.42, 3, 0.98, "crates"],
    [34.62, 61.24, 2, 0.71, "wrap"], [39.9, 83.24, 2, 1.14, "wrap"],
    [41.82, 84.67, 2, 1.52, "tarp"],
  ]) {
    for (let i = 0; i < n; i++) slab(g, u, v + i * 1.34, 1.19, 1.13, h, skin, skin);
  }
  slab(g, 24.88, 87.07, 0.94, 7.91, 0.47, "ply", "ply");
  g.finish("346 King construction");
}
