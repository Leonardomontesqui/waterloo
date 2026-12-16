import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import {
  p,
  base,
  roof,
  westBays,
  eastBays,
  terracotta,
  trim,
  metal,
  box,
} from "./university-keats-fronts-frame.js";
import { parking } from "./university-keats-fronts-garage.js";
import { garden, outbuilding } from "./university-keats-fronts-garden.js";

// prettier-ignore
const images = {
  hedge: [0,0,4,8], entry: [4,0,9,7], bay: [13,0,6,6],
  bayB: [19,0,6,6], double: [25,0,6,6], entryBack: [13,6,6,6],
  door: [19,6,6,6], leaf0: [25,6,5,6], leaf1: [4,7,5,6],
  single: [9,7,4,6], singleB: [0,8,4,6], utility: [13,12,4,6],
  stucco: [17,12,6,5], recess: [23,12,6,5], back: [4,13,5,5],
  management: [9,13,4,5], roof: [17,17,5,4], short: [22,17,5,4],
  concrete: [0,14,4,4], ceiling: [27,17,4,4], mulch: [0,18,4,4],
  ply: [4,18,4,4], shingle: [8,18,4,4], timber: [29,12,3,4],
  plinth: [12,18,4,3], grille: [12,21,4,3], fan: [16,21,4,3],
  vents: [20,21,3,3], lock: [30,6,2,3], stone: [23,21,4,2],
  address: [27,21,3,2], light: [0,22,3,2], flash: [3,22,5,1],
  white: [31,0,1,1],
};

const sites = {
  "-1_2": [
    [-243.4, 892, westcourt],
    [-287.6, 992.3, outbuilding],
  ],
};

const tint = [0xfffaf5, 0xf3f3ec, 0xe5ddd3, 0xc2d0d9, 0xeeeae1];

function facade(g, detail, a, b, style, offset, A, B) {
  const f = g.face(a, b),
    t = detail.face(a, b);
  const w = f.length;
  const bay = style === "bay",
    blank = style === "return";
  const cap = bay || blank ? 19.41 : 18.23;
  const count = bay || blank ? 1 : Math.max(1, Math.round(w / 3.05));
  const unit = w / count;
  const end = style === "end";
  const side = style === "street";
  for (let i = 0; i < 5; i++) {
    const y = base + (i * (roof - base)) / 5,
      top = base + ((i + 1) * (roof - base)) / 5;
    const accent = !bay && !blank && !end && i < 2;
    const split = accent && i === 1 ? y + 0.46 : top;
    const wall = bay || blank ? "stucco" : "recess";
    f.bays(0, w, y, split, count, 1, wall, 0, accent ? terracotta : undefined);
    if (split < top) f.bays(0, w, split, top, count, 1, wall);
    if (blank) continue;
    for (let j = 0; j < count; j++) {
      const center = (j + 0.5) * unit;
      const hash = (offset + 19 * i + 7 * j) % 43;
      const short = side && count === 3 && j === 1;
      const width = Math.min(unit - 0.46, bay ? 2.55 : end ? 1.78 : short ? 1.24 : 1.26);
      const skin = bay
        ? hash % 5 < 2
          ? "bay"
          : "bayB"
        : short
          ? "short"
          : end
            ? "double"
            : style === "rear"
              ? "back"
              : hash % 2
                ? "single"
                : "singleB";
      const sill = y + (short ? 1.21 : 0.757);
      f.panel(center - width / 2, center + width / 2, sill, y + 2.43, skin, 0.024, tint[hash % 5]);
      if (i < 3 && (bay || side)) {
        t.box(
          center - width / 2 - 0.062,
          center + width / 2 + 0.062,
          sill - 0.087,
          sill,
          0.001,
          0.098,
          "stone",
          trim,
        );
        t.box(
          center - width / 2 - 0.036,
          center + width / 2 + 0.036,
          y + 2.43,
          y + 2.514,
          0,
          0.105,
          accent ? terracotta : 0xcabeb0,
          metal,
        );
      }
    }
  }
  f.bays(0, w, roof, cap, count, 1, bay ? "stucco" : "recess");
  f.panel(0, w, cap - 0.277, cap, "flash", 0.026);
  g.quad(a, b, B, A, cap, cap, metal);
  g.wall(B, A, roof, cap, "concrete");
  f.stop(0, w, 0, 0.047, base, cap);
}

function westcourt(g, t, leaves, road, path) {
  const ring = [],
    styles = [];
  function corner(x, z, style) {
    ring.push(p(x, z));
    styles.push(style);
  }
  corner(0, 0, "street");
  for (const [lo, hi] of westBays) {
    corner(0, lo, "return");
    corner(-1.16, lo, "bay");
    corner(-1.16, hi, "return");
    corner(0, hi, "street");
  }
  corner(0, 70.34, "end");
  corner(10.81, 70.34, "end");
  corner(14.04, 67.24, "end");
  corner(14.04, 64.08, "end");
  corner(19.13, 64.08, "rear");
  for (let i = eastBays.length - 1; i >= 0; i--) {
    const [lo, hi] = eastBays[i];
    corner(19.13, hi, "return");
    corner(20.56, hi, "bay");
    corner(20.56, lo, "return");
    corner(19.13, lo, "rear");
  }
  corner(19.13, 0, "end");
  const inset = ring.map(([x, z], i) => {
    const [a, b] = ring[(i + ring.length - 1) % ring.length],
      [c, d] = ring[(i + 1) % ring.length];
    const l = Math.hypot(x - a, z - b),
      r = Math.hypot(c - x, d - z);
    const u = (z - b) / l + (d - z) / r,
      v = (a - x) / l + (x - c) / r;
    const scale = 0.36 / (u * u + v * v);
    return [x + u * scale, z + v * scale];
  });
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    facade(g, t, ring[i], ring[j], styles[i], i, inset[i], inset[j]);
  }
  const sheet = (x, z, r, s, end = r, y = roof) =>
    g.quad(p(x, z), p(x, s), p(end, s), p(r, z), y, y, "roof");
  g.cap(
    [p(0, 0), p(0, 70.34), p(10.81, 70.34), p(14.04, 67.24), p(14.04, 64.08), p(19.13, 64.08), p(19.13, 0)],
    roof,
    "roof",
  );
  for (const [a, b] of westBays) sheet(-1.16, a, 0, b, 0, roof + 0.016);
  for (const [a, b] of eastBays) sheet(19.13, a, 20.56, b, 20.56, roof + 0.016);
  box(g, 13.42, 36.29, 2.85, 5.38, roof - 0.035, 20.16, "concrete", "roof");
  for (const z of [31.18, 33.52, 35.86]) box(g, 10.18, z, 1.49, 1.94, roof - 0.015, 18.6, "vents", "fan");
  box(g, 11.04, 52.5, 1.65, 1.77, roof - 0.022, 18.52, "grille", metal);
  parking(g, t, road, path);
  garden(g, leaves);
}

let facadeMaterial, shrubMaterial;
export function universityKeatsFronts(key, data, group, edges, details, road, path) {
  if (!sites[key]) return data;
  if (!facadeMaterial) {
    const map = texture("art/Westcourt");
    map.flipY = false;
    facadeMaterial = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.79 });
    shrubMaterial = new MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.86,
      side: DoubleSide,
      alphaTest: 0.4,
    });
  }
  const mesh = (material) => frontageMesh(group, edges, { images, material });
  const main = mesh(facadeMaterial),
    close = mesh(facadeMaterial),
    leaves = mesh(shrubMaterial);
  const result = kingLots(key, data, sites, (draw) => {
    const first = edges.length;
    draw(main, close, leaves, road, path);
    main.boundLot(first);
  });
  main.finish("Westcourt Place at Keats Way");
  const trim = close.finish("Westcourt sills and rails");
  const plants = leaves.finish("Westcourt foundation planting");
  if (trim) {
    trim.geometry.computeBoundingSphere();
    const { center, radius } = trim.geometry.boundingSphere;
    details.push((pos, phone) => {
      const d = center.distanceToSquared(pos);
      trim.visible = d < (radius + (phone ? 38 : 78)) ** 2;
      if (plants) plants.visible = d < (radius + (phone ? 63 : 102)) ** 2;
    });
  }
  return result;
}
