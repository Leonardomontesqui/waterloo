import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { innoTech } from "./hagey-300-city.js";
import { visitorCourt } from "./hagey-300-court.js";

const images = {
  north: [0, 0, 16, 10], south: [16, 0, 16, 10], fins: [0, 10, 12, 10],
  lobby: [12, 10, 16, 6], stair: [28, 10, 4, 10], concrete: [12, 16, 5, 4],
  casing: [17, 16, 6, 4], soffit: [23, 16, 5, 4], entry: [0, 20, 5, 7],
  service: [5, 20, 3, 7], stantec: [8, 20, 9, 3], canopy: [8, 23, 9, 2],
  address: [8, 25, 9, 2], roof: [17, 20, 6, 5], grille: [23, 20, 4, 5],
  fan: [27, 20, 5, 5], timber: [17, 25, 3, 6], mulch: [20, 25, 6, 5],
  scree: [26, 25, 6, 5], juniper: [0, 27, 5, 5], tenant: [5, 27, 2, 5],
  huawei: [7, 27, 2, 5], limestone: [9, 27, 5, 5], accessible: [14, 27, 3, 4],
  white: [14, 31, 1, 1], screen: [20, 30, 6, 2], steel: [26, 30, 6, 2],
};

const { point } = innoTech;
const base = 4.16, parapet = 15.03, roof = 13.86;
const silver = 0xc1c7c7, shade = 0x656e72, iron = 0x343b40;
const end = 39.49, width = 38.39, depth = 21.05, cheek = 19.53;
let material;

function storefront(f, l, r, sill, skin = "lobby", d = 0) {
  const n = skin === "lobby" ? Math.ceil((r - l) / 13) : 1;
  if (sill) {
    f.bays(l, r, 0, sill, n * 2, 1, "concrete", d);
    f.panel(l, r, sill, sill + 0.105, silver, d);
  }
  f.bays(l, r, sill ? sill + 0.105 : 0, base, n, 1, skin, d);
  f.stop(l, r, d);
}

function glazing(m) {
  const front = m.face(point(0, -18.25), point(-1, -18.25));
  for (const side of [-1, 1]) {
    const x = side * 37.35;
    storefront(front, Math.min(side * 9.1, x), Math.max(side * 9.1, x), 0.16);
    storefront(front, Math.min(side * 9.1, side * 3.68), Math.max(side * 9.1, side * 3.68), 0.11, "timber");
    storefront(front, Math.min(side * 3.68, side * 1.61), Math.max(side * 3.68, side * 1.61), 0);
    const f = m.face(point(x, 0), point(x, -side));
    const l = side < 0 ? -18.25 : -18.31, r = side < 0 ? 18.31 : 18.25;
    const sill = side < 0 ? 0.23 : 1.12;
    storefront(f, l, -6.15, sill);
    storefront(f, -6.15, -3.84, 0, "service");
    storefront(f, -3.84, r, sill);
    const step = m.face(point(side * 29.6, 0), point(side * 29.6, -side));
    storefront(step, side > 0 ? -19.72 : 18.31, side > 0 ? -18.31 : 19.72, 0.72);
    const rear = m.face(point(0, 18.31), point(1, 18.31));
    storefront(rear, Math.min(x, side * 29.6), Math.max(x, side * 29.6), side < 0 ? 0.45 : 1.12);
  }
  storefront(front, -1.61, 1.61, 0, "entry");
  const rear = m.face(point(0, 19.72), point(1, 19.72));
  storefront(rear, -29.6, 29.6, 0.91);

  front.box(-8.87, 8.87, 3.52, 3.97, 0, 8.03, "canopy", "steel");
  for (const x of [-8.14, 8.14]) {
    front.box(x - 0.24, x + 0.24, 0, 3.54, 7.13, 7.61, iron, iron, true);
    front.stop(x, x, 7.37, 0.3, 0, 3.54);
  }
}

function endWall(m, side) {
  const f = m.face(point(side * end, 0), point(side * end, -side));
  const sill = base + 0.32, head = parapet - 0.32;
  for (const [l, r, n] of [[-19.03, -6.44, 16], [-3.64, 19.03, 30]]) {
    f.bays(l, r, sill, head, n === 16 ? 1 : 2, 1, "fins");
    for (let i = 0; i <= n; i++) {
      const x = l + (r - l) * i / n;
      const a = x - 0.04, b = x + 0.04;
      f.panel(a, b, sill, head, silver, 0.54);
      m.wall(f.point(a), f.point(a, 0.54), sill, head, shade);
      m.wall(f.point(b, 0.54), f.point(b), sill, head, shade);
    }
  }
  for (const [l, r] of [[-cheek, -19.07], [-6.4, -6.16], [-3.92, -3.68], [19.07, cheek]])
    f.bays(l, r, sill, head, 1, 9, "casing", 0.54);
  f.panel(-6.16, -3.92, sill, head, "stair", -0.72);
  m.wall(f.point(-6.16, 0.54), f.point(-6.16, -0.72), sill, head, "casing");
  m.wall(f.point(-3.92, -0.72), f.point(-3.92, 0.54), sill, head, "casing");
  f.panel(-cheek, cheek, base, sill, "steel", 0.54);
  f.deck(-cheek, cheek, -0.74, 0.54, sill, silver);
  f.panel(-cheek, cheek, head, parapet, "steel", 0.54);
  f.deck(-cheek, cheek, 0.54, -0.74, head, silver);
  if (side < 0) f.box(-18.98, -13.92, 12.97, head - 0.04, 0.54, 0.67, "stantec", "steel");
}

function sunshades(m, f) {
  for (const h of [8.62, 13.03]) {
    for (let i = 0; i < 8; i++) {
      const v = 0.13 + i * 0.184;
      f.deck(-width, width, v, v + 0.12, h, silver);
      f.deck(-width, width, v + 0.12, v, h - 0.04, shade);
      f.panel(-width, width, h - 0.04, h, silver, v + 0.12);
    }
    for (let i = 0; i <= 24; i++) {
      const x = (width - 0.08) * (i / 12 - 1);
      f.box(x - 0.048, x + 0.048, h - 0.134, h - 0.034, 0, 1.65, silver, silver);
      if (i % 2 || (h > 12 && i < 2)) continue;
      const a = f.point(x, 1.58), b = f.point(x, 0);
      m.wall(a, b, [h, h + 1.62], [h + 1.658, h + 0.038], silver);
      m.wall(f.point(x + 0.028), f.point(x + 0.028, 1.58), [h + 1.62, h], [h + 0.038, h + 1.658], silver);
    }
  }
}

function exterior(m) {
  const edge = [], inside = [];
  for (const side of [1, -1]) {
    const f = m.face(point(0, side * depth), point(side, side * depth));
    f.bays(-width, width, base, parapet, 6, 1, side > 0 ? "south" : "north");
    if (side > 0) {
      f.box(-38.07, -32.91, 13.25, 14.79, 0, 0.09, "stantec", "steel");
      sunshades(m, f);
    }
    endWall(m, side);
    for (const dir of [-1, 1]) {
      const corner = [[end + 0.54, cheek], [width, cheek], [width, depth]];
      if (dir > 0) corner.reverse();
      for (const [x, z] of corner) {
        edge.push(f.point(dir * x, z - depth));
        inside.push(f.point(dir * (x - 0.86), z - depth - 0.86));
      }
    }
  }
  for (let i = 0; i < edge.length; i++) {
    const j = (i + 1) % edge.length;
    if (i % 3 !== 2) m.wall(edge[i], edge[j], base, parapet, "casing");
    m.wall(inside[j], inside[i], roof, parapet, "casing");
    m.quad(inside[i], edge[i], edge[j], inside[j], parapet, parapet, silver);
  }
  m.cap(inside, roof, "roof");
  const f = m.face(point(0, 0), point(1, 0));
  for (const side of [-1, 1]) {
    const a = side > 0 ? 37.35 : -end - 0.54, b = side > 0 ? end + 0.54 : -37.35;
    f.deck(a, b, 18.31, -18.25, base, "soffit");
    f.deck(-end - 0.54, end + 0.54, side > 0 ? cheek : -18.25, side > 0 ? 18.31 : -cheek, base, "soffit");
    f.deck(-width, width, side > 0 ? depth : -cheek, side > 0 ? cheek : -depth, base, "soffit");
  }
}

function fan(m, f, l, r, a, b, y) {
  const side = m.face(point(0, 0), point(0, -1));
  f.deck(l, r, a, b, y + 0.05, "fan");
  f.panel(l, r, y, y + 0.05, shade, b);
  f.panel(r, l, y, y + 0.05, shade, a);
  side.panel(-b, -a, y, y + 0.05, shade, r);
  side.panel(-a, -b, y, y + 0.05, shade, l);
}

function rooftop(m) {
  const f = m.face(point(0, 0), point(1, 0));
  for (const x of [-22.78, 0, 22.78]) {
    const top = 16.53, n = 24;
    const rim = (i, r) => point(x + r * Math.cos(i * Math.PI * 2 / n), -r * Math.sin(i * Math.PI * 2 / n));
    for (let i = 0; i < n; i++) {
      const a = rim(i, 8.83), b = rim(i + 1, 8.83), c = rim(i + 1, 8.66), d = rim(i, 8.66);
      m.wall(a, b, roof, top, "screen");
      m.wall(c, d, roof, top, "screen", 0x9e9e9e);
      m.quad(a, b, c, d, top, top, silver);
    }
    if (x) {
      f.box(x - 5.3, x + 5.47, roof - 0.02, 15.88, 0.69, 3.13, "grille", "steel", true);
      f.box(x - 5.3, x + 4.06, roof - 0.02, 15.95, -2.92, -0.92, "grille", "steel", true);
      f.box(x - 5.29, x - 3.06, roof - 0.04, 15.23, -0.93, 0.7, "steel", "steel", true);
      fan(m, f, x + 2.41, x + 5.43, 0.72, 3.09, 15.88);
    } else {
      f.box(-1.62, 1.31, roof - 0.02, 16.62, -6.61, 6.81, "grille", "steel", true);
      fan(m, f, -1.58, 1.27, -6.57, -3.61, 16.62);
      for (const u of [-7.48, 3.44]) {
        f.box(u, u + 2.81, roof - 0.02, 16, -2.92, -0.26, "grille", "steel", true);
        fan(m, f, u + 0.04, u + 2.77, -2.88, -0.3, 16);
      }
    }
  }
}

export function hagey300(key, data, group, edges, details, road, path) {
  if (key !== "0_-3") return data;
  if (!material) {
    const map = texture("art/Hagey300");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.46 });
  }
  const m = frontageMesh(group, edges, { images, material });
  glazing(m);
  exterior(m);
  rooftop(m);
  visitorCourt(m, road, path);
  m.finish("300 Hagey Boulevard");
  return { ...data, b: data.b.filter((row) => wayID(row) !== 2850212949) };
}
