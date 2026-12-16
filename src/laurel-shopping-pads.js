import { shoppingSite } from "./laurel-shopping-city.js";

const { point } = shoppingSite;

function gable(m, f, mid, depth) {
  const l = mid - 2.27, r = mid + 2.27, y = 4.28, peak = 5.75;
  f.box(l, r, 3.24, 4.14, depth - (depth > 0 ? 5.11 : 3.19), depth, "td", "stone");
  for (const p of [l + 0.22, r - 0.22]) {
    f.box(p - 0.24, p + 0.24, 0, 3.24, depth - 0.64, depth - 0.17, "brick", "brick", true);
    f.stop(p - 0.1, p + 0.1, depth - 0.41, 0.25);
  }
  for (const [a, b, h, k] of [[l, mid, y, peak], [mid, r, peak, y]]) {
    const p = f.point(a, depth), q = f.point(b, depth);
    m.wall(p, q, 4.14, [k - 0.13, h - 0.13], "beige");
    m.quad(p, q, f.point(b, depth - 3.8), f.point(a, depth - 3.8), [h, k], [k, h], "shingle");
    m.wall(p, q, [h - 0.13, k - 0.13], [k, h], "stone");
  }
}

function bank(m) {
  const ring = [
    [-93.69, 93.65], [-93.69, 104.1], [-90.03, 107.72], [-75.84, 107.72],
    [-75.84, 89.78], [-89.91, 89.78],
  ];
  for (let i = 0; i < ring.length; i++) {
    if (i === 3) continue;
    const f = m.face(...ring[i], ...ring[(i + 1) % ring.length]);
    f.bays(0, f.length, 0, 4.32, Math.ceil(f.length / 6.1), 1, "brick");
    f.stop(0, f.length);
    f.panel(0, f.length, 4.32, 4.54, "stone");
  }
  const inner = [
    [-91.99, 94.33], [-91.99, 103.46], [-89.33, 106.02], [-77.54, 106.02],
    [-77.54, 91.48], [-89.27, 91.48],
  ];
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    m.quad(point(...ring[i]), point(...ring[j]), point(...inner[j]), point(...inner[i]), 4.54, 5.43, "shingle");
  }
  m.roof(inner, 5.43);
  for (const z of [94.6, 99.8]) m.mechanical(-89.55, z, 2.45, 2.64, 5.43, 1.11);
  const f = m.east;
  f.panel(-107.72, -103.82, 0, 3.32, "brick", -75.84);
  f.panel(-103.82, -100.1, 0, 3.32, "cash", -75.84);
  f.panel(-100.1, -95.04, 0, 3.32, "branch", -75.84);
  f.bays(-95.04, -89.78, 0, 3.32, 2, 1, "brick", -75.84);
  f.stop(-107.72, -89.78, -75.84);
  f.panel(-107.72, -89.78, 3.32, 4.54, "beige", -75.84);
  for (const [a, b] of [[-107.72, -100.13], [-95.59, -89.78]]) {
    f.box(a, b, 3.21, 4.13, -75.84, -73.97, "td", "stone");
    m.quad(f.point(a, -73.97), f.point(b, -73.97), f.point(b, -75.84), f.point(a, -75.84),
      4.13, 4.98, "shingle");
    const u = a < -105 ? a + 0.28 : b - 0.28;
    f.box(u - 0.28, u + 0.28, 0, 3.21, -74.58, -74.02, "brick", "brick", true);
    f.stop(u - 0.11, u + 0.11, -74.3, 0.29);
  }
  gable(m, f, -97.86, -72.65);
  gable(m, m.front, -83.14, 112.83);
  m.front.box(-84, -82.29, 0, 2.62, 107.72, 107.87, "cash", "brick");
  m.front.stop(-84, -82.29, 107.87);
}

function serviceStation(m) {
  const f = m.front, east = m.east;
  const wall = 17.22;
  east.panel(-120.84, -102.53, 0, 4.35, "kiosk", wall);
  east.stop(-120.84, -102.53, wall);
  for (const [l, r] of [[2, 3.19], [7.75, wall]]) {
    f.panel(l, r, 0, 4.35, "brickDark", 120.84);
    f.stop(l, r, 120.84);
    f.panel(r, l, 0, 4.35, "brickDark", 102.53);
    f.stop(r, l, 102.53);
  }
  f.panel(3.19, 7.75, 3.68, 4.35, "siding", 120.84);
  f.panel(7.75, 3.19, 3.68, 4.35, "siding", 102.53);
  f.deck(3.19, 7.75, 120.84, 102.53, 3.68, "soffit");
  m.panel([3.19, 120.84], [3.19, 102.53], 3.68, "block", 4);
  m.panel([7.75, 102.53], [7.75, 120.84], 3.68, "block", 4);
  const west = m.face(2, 102.53, 2, 120.84);
  west.bays(0, west.length, 0, 4.35, 3, 1, "brickDark");
  west.stop(0, west.length);
  f.panel(2, wall, 4.35, 5.08, "beige", 120.84);
  f.panel(wall, 2, 4.35, 5.08, "beige", 102.53);
  west.panel(0, west.length, 4.35, 5.08, "beige");
  east.panel(-120.84, -102.53, 4.35, 5.08, "fuel", wall);
  f.deck(2, wall, 102.53, 120.84, 5.08, "roof");
  m.mechanical(8.89, 105.2, 4.07, 3.29, 5.08, 0.89);
  m.mechanical(8.89, 114.97, 4.07, 2.47, 5.08, 0.89);

  const canopy = [[28.52, 102.93], [28.52, 121.45], [39.75, 121.45], [39.75, 102.93]];
  for (let i = 0; i < 4; i++) {
    const e = m.face(...canopy[i], ...canopy[(i + 1) % 4]);
    e.panel(0, e.length, 4.39, 4.57, 0xc41e20);
    e.panel(0, e.length, 4.57, 5.19, "white");
    e.panel(0, e.length, 5.19, 5.43, 0xcd2526);
    const a = e.length / 2 - 2.34;
    e.panel(a, a + 4.68, 4.58, 5.18, "canada", 0.02);
  }
  f.deck(28.52, 39.75, 121.45, 102.93, 4.39, "soffit");
  m.roof(canopy, 5.43);
  for (const x of [30.74, 37.47]) {
    f.box(x - 0.25, x + 0.25, 0.14, 4.39, 111.92, 112.46, "beige", "beige", true);
    f.box(x - 0.58, x + 0.58, 0, 0.14, 106.74, 117.64, "stone", "stone", true);
    for (const v of [108.1, 116.28]) {
      f.box(x - 0.36, x + 0.36, 0.14, 1.92, v - 0.66, v + 0.66, "beige", "cap", true);
      east.panel(-v - 0.65, -v + 0.65, 0.14, 1.92, "pump", x + 0.38);
      east.panel(-v + 0.65, -v - 0.65, 0.14, 1.92, "pump", x - 0.38);
    }
    east.stop(-117.16, -107.22, x, 0.56, 0, 1.92);
  }
}

export function shoppingPads(m) {
  bank(m);
  serviceStation(m);
}
