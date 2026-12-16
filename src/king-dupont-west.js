import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { postOffice } from "./king-dupont-west-post.js";
import { westFronts } from "./king-dupont-west-grade.js";

const { point } = westFronts;

function plant(g, x, z, y, w, d, h) {
  const f = g.face(point(x, z + d), point(x, z));
  f.panel(0, d, y, y + h, "mechanical");
  f.deck(0, d, -w, 0, y + h, "roofFan");
  g.wall(point(x - w, z), point(x - w, z + d), y, y + h, "mechanical");
  g.wall(point(x, z), point(x - w, z), y, y + h, "warm");
  g.wall(point(x - w, z + d), point(x, z + d), y, y + h, "warm");
}

function ridge(g, f, width, eave, peak, skin) {
  const d = width * 0.5, l = f.length;
  for (const u of [0, l]) {
    const a = f.point(u, -width), b = f.point(u), x = f.point(u, -d + 0.025), y = f.point(u, -d - 0.025);
    if (u) g.quad(b, a, y, x, eave, peak, skin);
    else g.quad(a, b, x, y, eave, peak, skin);
  }
  for (const [a, b, y, h] of [[0, -d, eave, peak], [-d, -width, peak, eave]]) {
    g.quad(f.point(0, a), f.point(l, a), f.point(l, b), f.point(0, b), y, h, "slate");
  }
  f.box(0, l, eave - 0.16, eave + 0.04, 0, 0.21, "iron");
}

const doorways = {
  snow: [0.397, 0.55, 0.174, 0.52, "cladding"],
  dal: [0.524, 0.666, 0.206, 0.79, "wood"],
  kinton: [0.773, 0.937, 0.232, 0.64, "graphite"],
  lv: [0.079, 0.274, 0.239, 0.28, "iron"],
};

function entrance(g, f, name, h, ceiling) {
  const [start, end, head, recess, reveal] = doorways[name];
  const l = f.length, a = start * l, b = end * l, y = (1 - head) * h;
  f.panel(0, a, 0, h, name + "Left");
  f.panel(b, l, 0, h, name + "Right");
  f.panel(a, b, y, h, name + "Head");
  f.panel(a, b, 0, y, name + "Door", -recess);
  f.deck(a, b, 0, -recess, y, "iron");
  f.deck(a, b, -recess, 0, 0.019, "apron");
  f.stop(0, a, 0, 0.045, -0.25, ceiling);
  f.stop(b, l, 0, 0.045, -0.25, ceiling);
  f.stop(a, b, -recess, 0.045, -0.25, ceiling);
  for (const u of [a, b]) {
    const outside = f.point(u), inside = f.point(u, -recess);
    if (u === a) g.wall(outside, inside, 0, y, reveal);
    else g.wall(inside, outside, 0, y, reveal);
    g.collision(outside, inside, 0.04, -0.25, ceiling);
  }
}

function snowday(g, f, h) {
  const l = f.length;
  entrance(g, f, "snow", 3.17, h);
  f.bays(0, l, 3.17, h, 4, 1, "cottage");
  f.box(0, l, 3.16, 3.33, 0, 0.18, "iron");
  f.box(l - 2.05, l - 1.97, 3.76, 3.85, 0, 1.03, "iron");
  const a = f.point(l - 2.01, 0.21), b = f.point(l - 2.01, 1.01);
  g.wall(a, b, 2.98, 3.76, "cafe");
  g.wall(f.point(l - 2.025, 1.01), f.point(l - 2.025, 0.21), 2.98, 3.76, "cafe");
  f.box(0.045, l * 0.391, 0.755, 0.823, 0, 0.093, "lime");
  f.box(l * 0.558, l - 0.042, 0.755, 0.823, 0, 0.093, "lime");
  ridge(g, f, 8.92, h, 8.19, "cladding");
}

function princess(g, f, h) {
  f.panel(0, f.length, 0, 3.17, "nine");
  f.bays(0, f.length, 3.17, h, 3, 1, "cottage");
  f.box(0.02, f.length - 0.02, 3.16, 3.33, 0, 0.17, "iron");
}

function daldongnae(g, f, h) {
  const l = f.length;
  entrance(g, f, "dal", 3.98, h);
  f.bays(0, l, 3.98, h, 2, 1, "stucco");
  f.box(0.02, l - 0.02, h - 0.14, h + 0.04, 0, 0.08, "graphite");
  g.quad(f.point(0, 0.91), f.point(l, 0.91), f.point(l), f.point(0), 3.94, 4.62, "redAwning");
  g.quad(f.point(l, 0.91), f.point(0, 0.91), f.point(0), f.point(l), 3.83, 4.51, "wood");
  f.panel(0, l, 3.83, 3.94, "iron", 0.91);
  g.wall(f.point(0), f.point(0, 0.91), [4.51, 3.83], [3.94, 4.62], "iron");
  g.wall(f.point(l, 0.91), f.point(l), [3.83, 4.51], [4.62, 3.94], "iron");
}

function pubs(g, f, h) {
  const l = f.length, a = 7.06, b = 9.77;
  f.panel(0, a, 0, 4.27, "rabbit");
  f.panel(b, l, 0, 4.27, "hop");
  f.panel(a, b, 0, 4.27, "room", -0.62);
  g.wall(f.point(a), f.point(a, -0.62), 0, 4.27, "iron");
  g.wall(f.point(b, -0.62), f.point(b), 0, 4.27, "iron");
  f.deck(a, b, 0, -0.62, 4.27, "iron");
  f.deck(a, b, -0.62, 0, 0.019, "apron");
  f.stop(0, a, 0, 0.045, -0.25, h);
  f.stop(b, l, 0, 0.045, -0.25, h);
  f.stop(a, b, -0.62, 0.045, -0.25, h);
  for (const u of [a, b]) g.collision(f.point(u), f.point(u, -0.62), 0.045, -0.25, h);
  f.box(a - 0.21, a, 0.01, 4.36, 0, 0.1, "lime");
  f.box(b, b + 0.21, 0.01, 4.36, 0, 0.1, "lime");
  f.panel(0, l, 4.27, h, "plaster");
  for (const [u, v] of [[0.03, 3.34], [6.28, 10.48], [13.39, l - 0.03]]) {
    f.box(u, v, 4.39, h + 0.36, -0.31, 0.065, "plaster", 0xb59b78, true);
    f.box(u - 0.02, v + 0.02, h + 0.36, h + 0.47, -0.34, 0.09, "graphite", "iron", true);
  }
  for (const x of [3.34, 10.48]) f.panel(x + 0.02, x + 2.89, 4.77, 6.21, "storey", 0.027);
}

function kraft(g, f, h) {
  const l = f.length;
  f.panel(0, l, 0, 3.5, "stray");
  f.bays(0, l, 3.5, h - 0.34, 2, 2, "kraft");
  f.panel(0, l, h - 0.34, h, "lime");
  for (const y of [3.47, 6.75]) {
    f.box(0.22, l - 0.22, y - 0.14, y, 0, 0.89, "iron");
    f.bays(0.22, l - 0.22, y, y + 1.02, 2, 1, "guard", 0.855);
    for (const u of [0.24, l - 0.24]) {
      g.wall(f.point(u), f.point(u, 0.855), y, y + 1.02, "guard");
      f.box(u - 0.025, u + 0.025, y, y + 1.02, 0.84, 0.88, "iron");
    }
    f.box(0.21, l - 0.21, y + 1.02, y + 1.076, 0.82, 0.89, "iron");
  }
  f.box(0, l, h - 0.11, h + 0.05, 0, 0.18, "lime");
  f.box(l / 2 - 1.63, l / 2 + 1.63, h - 0.59, h - 0.12, 0, 0.16, "inscription", "lime");
}

function kraftSouth(g, f, h) {
  f.bays(0, f.length, 0, 3.32, 4, 1, "buff");
  f.bays(0, f.length, 3.32, h, 7, 2, "loft");
  f.panel(0.76, 1.85, 0, 2.31, "private", 0.028);
  f.box(f.length - 0.49, f.length - 0.02, 0.019, h, 0, 0.092, "lime");
}

function kinton(g, f, h) {
  const l = f.length;
  entrance(g, f, "kinton", 3.8, h);
  f.bays(0, l, 3.8, h - 0.94, 3, 1, "galt");
  f.panel(0, l, h - 0.94, h, "red");
  f.box(0, l, 3.75, 3.93, 0, 0.13, "graphite");
  f.box(0.092, l * 0.757, 0.691, 0.79, 0, 0.089, "graphite");
  f.box(0.05, l - 0.05, h - 1.18, h - 0.62, 0, 0.24, "band", "graphite");
  f.box(0.01, l - 0.01, h - 0.61, h - 0.45, 0, 0.33, "graphite");
  f.box(0, l, h - 0.12, h + 0.05, 0, 0.125, "iron");
}

function dupont(g, f, h) {
  const l = f.length;
  f.bays(0, l, 0, 3.8, 3, 1, "red");
  f.bays(0, l, 3.8, h - 0.84, 5, 1, "galt");
  f.bays(0, l, h - 0.84, h, 3, 1, "red");
  f.box(0.02, l, 3.75, 3.93, 0, 0.115, "graphite");
  f.box(0.04, l, h - 0.17, h + 0.032, 0, 0.135, "graphite");
  f.panel(l - 2.96, l - 1.38, 0, 2.61, "private", 0.05);
}

function cibc(g, f, h) {
  const l = f.length, x = l * 0.5;
  f.panel(0, x - 1.59, 0, 4.5, "bankWing");
  f.panel(x - 1.59, x + 1.59, 0, 4.5, "bankMain");
  f.panel(x + 1.59, l, 0, 4.5, "bankWing");
  f.bays(0, l, 4.5, h - 0.4, 3, 1, "bankPane");
  f.panel(0, l, h - 0.4, h, "red");
  for (const c of [x - 1.62, x + 1.62]) {
    f.box(c - 0.32, c + 0.32, 0, 0.94, 0, 0.59, "cream");
    f.box(c - 0.196, c + 0.196, 0.94, 4.13, 0, 0.47, "flute", "cream");
    f.box(c - 0.262, c + 0.262, 4.13, 4.35, 0, 0.59, "cream");
  }
  f.box(x - 1.99, x + 1.99, 4.35, 4.56, 0, 0.68, "cream");
  const p = f.point;
  g.quad(p(x - 2, 0.6), p(x + 2, 0.6), p(x + 0.05, 0.6), p(x - 0.05, 0.6), 4.56, 5.43, "cream");
  for (const d of [-1, 1]) {
    const u = x + 2 * d;
    if (d < 0) g.quad(p(u), p(u, 0.69), p(x, 0.69), p(x), 4.56, 5.46, "cream");
    else g.quad(p(u, 0.69), p(u), p(x), p(x, 0.69), 4.56, 5.46, "cream");
  }
  f.box(0.04, l - 0.04, h - 1.46, h - 1.02, 0, 0.22, "cream");
  f.box(0.02, l - 0.02, h - 1.01, h - 0.84, 0, 0.29, "lime");
  f.box(0, l, h - 0.18, h, 0, 0.1, "cream");
  f.box(x - 2.5, x + 2.5, h, h + 0.29, -0.32, 0.01, "red", "red", true);
  f.box(x - 2.55, x + 2.55, h + 0.29, h + 0.4, -0.34, 0.12, "cream", "cream", true);
}

function victoria(shop, arch, edge, bays, rows = 1) {
  return (g, f, h) => {
    const l = f.length, b = rows === 1 ? 3.92 : 4.04, top = h - 0.57;
    f.panel(0, 0.03, 0, b, edge);
    f.panel(l - 0.03, l, 0, b, edge);
    f.bays(0, l, b, top, bays, rows, arch);
    f.panel(0, l, top, h, edge);
    f.box(0.03, l - 0.03, 0, b, 0, 0.11, shop, edge);
    f.box(0.014, l - 0.014, b + 0.01, b + 0.142, 0, 0.161, edge);
    const m = Math.min(0.25, l * 0.036);
    for (const x of [0.006, l - m - 0.006]) {
      f.box(x, x + m, b + 0.145, top - 0.05, 0, 0.063, arch === "oxblood" ? "buff" : "cream");
      f.box(x - 0.002, x + m + 0.002, top - 0.04, h + 0.102, 0, 0.37, edge);
    }
    f.box(m + 0.026, l - m - 0.026, top, h - 0.11, 0, 0.17, "band", edge);
    f.box(m + 0.017, l - m - 0.017, h - 0.105, h + 0.052, 0, 0.32, edge);
    for (let j = 0; j < rows; j++) for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) * l / bays;
      const y = b + (top - b) * (j + 0.105) / rows;
      f.box(x - l / bays * 0.322, x + l / bays * 0.322, y, y + 0.107, 0, 0.13, edge);
    }
  };
}

function vinyl(g, f, h) {
  entrance(g, f, "lv", 3.89, h);
  f.bays(0, f.length, 3.89, h, 2, 1, "vintage");
  f.box(0.04, f.length - 0.04, 3.86, 4.01, 0, 0.14, "iron");
  ridge(g, f, 7.21, h, 8.04, "cladding");
}

function nine(g, f, h) {
  const l = f.length;
  f.panel(0, l, 0, 3.61, "nine");
  f.bays(0, l, 3.61, h - 1.64, 5, 1, "vision");
  f.panel(0, l, h - 1.64, h, "orange");
  for (const x of [0.02, l - 0.5]) f.box(x, x + 0.48, 0, h - 1.64, 0, 0.104, "orange");
  f.box(0.02, l - 0.02, h - 1.64, h - 0.08, 0, 0.104, "orange");
  f.box(0.46, l - 2.27, 3.46, 4.01, 0.115, 0.29, "iron", "graphite", true);
  f.box(0, l, h - 0.071, h + 0.019, 0, 0.137, "iron");
}

function stag(g, f, h) {
  const l = f.length;
  f.panel(0, l, 0, 3.63, "stag");
  f.panel(0, l, 3.63, h, "graphite");
  f.panel(0.65, l - 0.65, 3.64, h - 1.19, "steel", 0.029);
  f.box(0.49, l - 0.49, 3.6, 3.68, 0, 0.1, "iron");
  f.box(0.03, l - 0.03, h - 0.14, h + 0.026, 0, 0.118, "iron");
}

function salon(g, f, h) {
  const l = f.length, side = l > 10;
  const u = side ? 2.7 : 0, r = l - 0.66, n = side ? 4 : 2;
  f.bays(u, r, 0, 4.27, n, 1, "salon");
  f.panel(u, r, 4.27, 4.96, "name");
  f.bays(u, r, 4.96, h - 0.77, n, 2, "salonRoom");
  f.panel(r, l, 0, h - 0.77, "cream");
  if (side) {
    f.panel(0, u, 0, 4.96, "cream");
    f.panel(0.74, 1.88, 0, 2.54, "private", 0.043);
    f.bays(0, u, 4.96, h - 0.77, 1, 2, "salonRoom");
    f.box(u - 0.25, u - 0.08, 0, h - 0.78, 0, 0.092, "cream");
  }
  f.panel(0, l, h - 0.77, h, "cream");
  f.box(0.03, l - 0.03, 4.9, 5.07, 0, 0.167, "cream");
  f.box(0.012, l - 0.012, h - 0.76, h - 0.67, 0, 0.101, "cream");
  f.box(0.02, l - 0.02, h - 0.15, h + 0.026, 0, 0.142, "cream");
}

function salonCorner(g, f, h) {
  f.panel(0, f.length, 0, 3.74, "salonDoor");
  f.panel(0, f.length, 3.74, 4.96, "salonB");
  f.bays(0, f.length, 4.96, h - 0.77, 1, 2, "salonRoom");
  f.panel(0, f.length, h - 0.77, h, "cream");
  f.box(0.01, f.length - 0.01, 3.71, 3.81, 0, 0.159, "lime");
  for (const x of [0.02, f.length - 0.24]) f.box(x, x + 0.22, 0, 3.7, 0, 0.119, "flute", "cream");
}

const recesses = new Set([pubs, snowday, daldongnae, kinton, vinyl]);
const parcels = [];
function add(way, front, back, north, south, height, skin, faces = {}, roof, bevel = 0) {
  parcels.push({ way, front, back, north, south, height, skin, faces, roof, bevel });
}

add(4243172539, -14.56, -23.48, 801.72, 811.05, 6.25, "cladding", { front: snowday, north: princess }, false);
add(2303222283, -23.48, -37.26, 801.72, 813.35, 4.24, "cream");
add(2303222283, -15.58, -38.34, 813.35, 822.2, 8.34, "cream", { front: daldongnae });
add(2303222283, -15.58, -38.34, 822.2, 841.02, 8.15, "buff", { front: pubs });
add(3620352221, -15.45, -36.1, 841.02, 848.45, 10.47, "buff", { front: kraft, south: kraftSouth });
postOffice(add, plant);

add(1272427663, -12.82, -39.12, 895.84, 903.65, 9.78, "red", { front: kinton, north: dupont });
add(420054923, -12.72, -23.34, 903.65, 915.94, 8.57, "red", { front: cibc });
add(420054923, -23.34, -32.54, 903.65, 915.94, 4.21, "buff");
add(420054923, -32.54, -39.31, 912.46, 915.94, 4.14, "buff");
add(3204886227, -12.68, -28.17, 915.94, 922.09, 8.98, "cream", { front: victoria("katsuya", "onyx", "iron", 3) });
add(3204886227, -28.17, -38.11, 915.94, 922.09, 6.37, "buff");
add(825413979, -12.53, -28.17, 922.09, 928.12, 8.92, "buff", { front: victoria("champa", "oxblood", 0x803428, 3) });
add(825413979, -28.17, -39.62, 922.09, 928.12, 3.45, "buff");
add(1995586079, -12.41, -27.68, 928.12, 935.71, 8.9, "cream", { front: victoria("east", "pearl", "cream", 4) });
add(1995586079, -27.68, -39.62, 928.12, 935.71, 3.74, "red");
add(1417172073, -12.26, -27.01, 935.71, 943.86, 12.79, "cream", { front: victoria("ajisen", "ash", "iron", 4, 2) });
add(1417172073, -27.01, -39.51, 935.71, 943.86, 7.2, "red");
add(3490011311, -12.23, -19.44, 943.86, 948.5, 6.42, "graphite", { front: vinyl }, false);
add(3490011311, -19.44, -39.46, 943.86, 948.5, 4.57, "graphite");
add(1241671079, -12.08, -31.18, 948.5, 956.91, 7.52, "orange", { front: nine });
add(1241671079, -31.18, -39.45, 948.5, 973, 6.81, "orange");
add(4124421727, -11.93, -31.18, 956.91, 964.48, 7.63, "graphite", { front: stag });
add(2561916377, -11.92, -31.18, 964.48, 973.35, 11.77, "cream", { front: salon, south: salon }, undefined, 2.4);

function service(g, f, y, h, skin, side) {
  const w = f.length;
  f.bays(0, w, y, h, Math.ceil(w / 5.8), Math.ceil((h - y) / 4.9), skin);
  if (side !== "back" || y || w < 2.64) return;
  f.panel(0.64, 1.81, 0.011, 2.29, "private", 0.025);
  if (w > 5.8) f.panel(w - 2.2, w - 0.82, 1.32, 2.42, "mechanical", 0.026);
  if (h > 6.4) f.bays(0.83, w - 0.83, 3.41, 6.27, Math.max(1, Math.round(w / 2.75)), 1, "loft", 0.028, 0xc7c0b3);
}

// The party walls change depth and height independently of the lot lines.
function elevation(g, p, side, opposite, low, high, reverse) {
  const vertical = side === "front" || side === "back";
  const pos = (s) => vertical ? point(p[side], s) : point(s, p[side]);
  const face = (a, b) => reverse ? g.face(pos(b), pos(a)) : g.face(pos(a), pos(b));
  const span = (a, b, y) => {
    if (b <= a || y >= p.height) return;
    const f = face(a, b);
    if (!y && !(side === "front" && recesses.has(p.faces.front)))
      f.stop(0, f.length, 0, 0.045, -0.25, p.height);
    if (p.faces[side] && !y) p.faces[side](g, f, p.height);
    else service(g, f, y, p.height, p.skin, side);
  };
  let start = low;
  const neighbors = [];
  for (const q of parcels) {
    if (q[opposite] !== p[side]) continue;
    const a = Math.max(low, vertical ? q.north : q.back), b = Math.min(high, vertical ? q.south : q.front);
    if (a < b) neighbors.push([a, b, q.height]);
  }
  for (const [a, b, y] of neighbors.sort((a, b) => a[0] - b[0])) {
    span(start, a, 0);
    span(a, b, y);
    start = b;
  }
  span(start, high, 0);
}

function build(g, p) {
  const { front, back, north, south, height, bevel } = p;
  elevation(g, p, "front", "back", north, south - bevel, true);
  elevation(g, p, "back", "front", north, south, false);
  elevation(g, p, "north", "south", back, front, true);
  elevation(g, p, "south", "north", back, front - bevel, false);
  const f = g.face(point(front, south), point(front, north));
  if (bevel) {
    const a = point(front - bevel, south), b = point(front, south - bevel), corner = g.face(a, b);
    salonCorner(g, corner, height);
    corner.stop(0, corner.length, 0, 0.045, -0.25, height);
    g.cap([point(back, south), a, b, point(front, north), point(back, north)], height, "roof");
  } else if (p.roof) p.roof(g, f, height, front - back);
  else if (p.roof !== false) {
    f.deck(0, f.length, back - front, 0, height, "roof");
    if (front - back > 7 && south - north > 4) {
      plant(g, back + 4.18, north + 1.92, height, 1.34, 1.51, 0.77);
      if (south - north > 10) plant(g, back + 5.67, south - 3.86, height, 1.82, 1.39, 0.93);
    }
  }
}

function sidewalks(key, path, road) {
  const walk = (ring) => path.polygon(ring.map(([r, s]) => point(r, s)), 0.019);
  const drive = (ring) => road.polygon(ring.map(([r, s]) => point(r, s)), 0.022);
  if (key === "3_2") {
    walk([
      [-37.2296, 801.45], [-35.9878, 801.4146], [-35.9872, 801.2057], [-32.3644, 801.1093],
      [-32.2968, 800.9843], [-32.3134, 800.7186], [-14.1904, 800.4833], [-13.7495, 816.0004],
      [-13.7396, 818.9812], [-13.6474, 841.02], [-15.58, 841.02], [-15.58, 813.35], [-23.48, 813.35],
      [-23.48, 811.05], [-14.56, 811.05], [-14.56, 801.72], [-37.2296, 801.72],
    ]);
    drive([
      [-42.29, 801.706], [-37.26, 801.66], [-37.26, 813.35], [-38.34, 813.35],
      [-38.34, 841.02], [-42.29, 841.02],
    ]);
    return;
  }
  walk([
    [-13.6474, 841.02], [-13.5051, 874.9976], [-12.9017, 882.8504], [-14.1118, 882.9184],
    [-15.137, 882.9602], [-15.1418, 882.809], [-25.835, 882.539], [-36.96, 882.505],
    [-42.2, 882.497], [-42.2, 881.91], [-28.26, 881.91], [-28.26, 880.57],
    [-19.55, 880.57], [-19.55, 882.17], [-14.91, 882.17], [-14.91, 877.34],
    [-16.22, 877.34], [-16.22, 863.72], [-18.5, 863.72], [-18.5, 861.25],
    [-16.72, 861.25], [-16.72, 850.83], [-36.1, 850.83], [-36.1, 848.45],
    [-15.45, 848.45], [-15.45, 841.02],
  ]);
  drive([
    [-42.29, 841.02], [-38.34, 841.02], [-36.1, 841.02], [-36.1, 850.83],
    [-50.43, 850.83], [-50.43, 848.23], [-42.29, 848.23],
  ]);
  walk([
    [-51.13, 868.37], [-44.28, 868.37], [-44.28, 863.72], [-42.2, 863.72],
    [-42.2, 882.497], [-45.96, 882.491], [-45.96, 870.81], [-51.13, 870.81],
  ]);
  walk([
    [-39.12, 894.56], [-32.0149, 894.643], [-32.0113, 895.7743], [-27.2578, 895.7591],
    [-15.613, 895.0221], [-14.8789, 895.043], [-14.8796, 894.9756],
    [-13.8844, 894.9126], [-11.9905, 894.8291], [-11.7588, 897.9936],
    [-10.124, 947], [-10.0397, 973.5992], [-10.038, 973.616],
    [-31.18, 973.514], [-31.18, 973.35], [-14.32, 973.35], [-11.92, 970.95],
    [-11.92, 964.48], [-11.93, 964.48], [-11.93, 956.91], [-12.08, 956.91],
    [-12.08, 948.5], [-12.23, 948.5], [-12.23, 943.86], [-12.26, 943.86],
    [-12.26, 935.71], [-12.41, 935.71], [-12.41, 928.12], [-12.53, 928.12],
    [-12.53, 922.09], [-12.68, 922.09], [-12.68, 915.94], [-12.72, 915.94],
    [-12.72, 903.65], [-12.82, 903.65], [-12.82, 895.84], [-39.12, 895.84],
  ]);
  drive([
    [-41.1275, 894.537], [-39.12, 894.56], [-39.12, 903.65], [-32.54, 903.65],
    [-32.54, 912.46], [-39.31, 912.46], [-39.31, 915.94], [-38.11, 915.94],
    [-38.11, 922.09], [-39.62, 922.09], [-39.62, 935.71], [-39.51, 935.71],
    [-39.51, 943.86], [-39.46, 943.86], [-39.46, 948.5], [-39.45, 948.5],
    [-39.45, 973], [-31.18, 973], [-31.18, 973.514], [-32.867, 973.505],
    [-40.523, 973.056], [-40.5239, 972.9014],
  ]);
}

const claims = new Set(parcels.map((p) => p.way));
let material;

export function kingDupontWest(key, data, group, edges, details, road, path) {
  if (key !== "3_2" && key !== "3_3") return data;
  const claimed = new Set();
  const b = data.b.filter((row) => {
    const id = wayID(row);
    if (!claims.has(id)) return true;
    claimed.add(id);
    return false;
  });
  if (!claimed.size) return data;
  if (!material) {
    const map = texture("art/KingDupontWest");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.74, alphaTest: 0.29 });
  }
  const g = frontageMesh(group, edges, { material, images });
  g.path = path;
  for (const p of parcels) if (claimed.has(p.way)) build(g, p);
  if (path && road) sidewalks(key, path, road);
  g.finish("King west at Dupont " + key);
  return { ...data, b };
}

const images = {
  snow: [0, 0, 5, 3], dal: [5, 0, 5, 3], rabbit: [10, 0, 5, 3],
  room: [15, 0, 5, 3], hop: [20, 0, 5, 3], stray: [25, 0, 5, 3],
  fire: [0, 3, 5, 3], poppy: [5, 3, 5, 3], kinton: [10, 3, 5, 3],
  katsuya: [20, 3, 5, 3], champa: [25, 3, 5, 3], east: [0, 6, 5, 3],
  ajisen: [5, 6, 5, 3], lv: [10, 6, 5, 3], nine: [15, 6, 5, 3],
  stag: [20, 6, 5, 3], onyx: [0, 9, 3, 4], oxblood: [3, 9, 3, 4],
  pearl: [6, 9, 3, 4], ash: [9, 9, 3, 4], galt: [12, 9, 3, 4],
  stucco: [18, 9, 3, 4], loft: [21, 9, 3, 4], kraft: [24, 9, 3, 4],
  postGate: [0, 13, 3, 4], postArch: [3, 13, 3, 4], postPair: [6, 13, 3, 4],
  postSash: [9, 13, 3, 4], postAttic: [12, 13, 3, 4], slats: [15, 13, 3, 4],
  clock: [18, 13, 3, 4], salon: [21, 13, 3, 4], salonRoom: [24, 13, 3, 4],
  steel: [27, 13, 3, 4], zinc: [0, 17, 3, 4], vision: [3, 17, 3, 4],
  spandrel: [6, 17, 3, 4], cottage: [9, 17, 3, 4], vintage: [12, 17, 3, 4],
  bankPane: [15, 17, 3, 4], bankWing: [18, 17, 3, 4], bankMain: [21, 17, 3, 4],
  private: [24, 17, 3, 4], mechanical: [27, 17, 3, 4], red: [0, 21, 4, 4],
  buff: [4, 21, 4, 4], cream: [8, 21, 4, 4], brown: [12, 21, 4, 4],
  orange: [16, 21, 4, 4], white: [20, 21, 4, 4], roof: [24, 21, 4, 4],
  slate: [28, 21, 4, 4], wood: [0, 25, 4, 4], graphite: [4, 25, 4, 4],
  iron: [8, 25, 4, 4], lime: [12, 25, 4, 4], cladding: [20, 25, 4, 4],
  warm: [24, 25, 4, 4], name: [0, 29, 9, 1], inscription: [9, 29, 6, 1],
  band: [15, 29, 7, 1], guard: [22, 29, 5, 1.5], cafe: [27, 29, 2.5, 2.5],
  seal: [29.5, 29, 2.5, 2.5], salonDoor: [0, 30, 4, 2], salonB: [4, 30, 2, 2],
  apron: [6, 30, 5, 2], roofFan: [11, 30, 2, 2], lead: [13, 30, 5, 2],
  redAwning: [18, 30, 4, 2], plaque: [22, 30.5, 5, 1.5], plaster: [30, 0, 2, 3],
  storey: [30, 3, 2, 3], flute: [30, 6, 2, 3], postLight: [30, 9, 2, 3],
  juniper: [30, 12, 2, 3], flower: [30, 15, 2, 3], leaf: [30, 18, 2, 3],
};

for (const [name, [a, b, head]] of Object.entries(doorways)) {
  const [x, y, w, h] = images[name];
  const u = w - 0.125, v = h - 0.125;
  images[name + "Left"] = [x, y, a * u + 0.125, h];
  images[name + "Right"] = [x + b * u, y, (1 - b) * u + 0.125, h];
  images[name + "Head"] = [x + a * u, y, (b - a) * u + 0.125, head * v + 0.125];
  images[name + "Door"] = [x + a * u, y + head * v, (b - a) * u + 0.125, (1 - head) * v + 0.125];
}
