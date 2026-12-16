import { garage, garageEntry } from "./king-uptown-grade.js";
import { picnic, warehouseRail } from "./king-uptown-tables.js";
import { beam } from "./king-uptown-terrace.js";

const p = garage.point;
const floor = garageEntry.floor;

const steel = 0x343232;

function bench(f, t, d, u, terrace) {
  f.box(d - 1.11, d + 1.11, floor + 0.696, floor + 0.763, u - 0.38, u + 0.38, "table", "table", true);
  f.stop(d - 0.92, d + 0.92, u, 0.347, 0, floor + 0.77);
  for (const v of [u - 0.708, u + 0.708]) {
    f.box(d - 1.08, d + 1.08, floor + 0.389, floor + 0.455, v - 0.17, v + 0.17, "table", "table", true);
    f.stop(d - 0.99, d + 0.99, v, 0.163, 0, floor + 0.46);
  }
  for (const x of [d - 0.714, d + 0.714]) {
    f.box(x - 0.034, x + 0.034, floor - 0.011, floor + 0.72, u - 0.235, u + 0.235, steel, steel, true);
    f.box(x - 0.028, x + 0.028, floor + 0.31, floor + 0.402, u - 0.79, u + 0.79, steel, steel, true);
    for (const z of [u - 0.636, u + 0.636])
      t.box(x - 0.022, x + 0.022, floor - 0.012, floor + 0.367, z - 0.031, z + 0.031, steel, steel, true);
  }
  if (terrace) {
    t.box(d - 0.55, d + 0.55, floor + 0.75, floor + 0.86, u - 0.126, u + 0.126, steel, "granite", true);
    t.box(d - 0.47, d + 0.47, floor + 0.847, floor + 0.87, u - 0.09, u + 0.09, steel, 0x7e594d, true);
  }
}

function planter(g, a, b) {
  const f = g.face(a, b), n = Math.ceil(f.length / 1.22);
  f.bays(0, f.length, 0.011, 0.85, n, 1, "star", 0.27);
  f.bays(f.length, 0, 0.011, 0.85, n, 1, "table", -0.27);
  f.deck(0, f.length, -0.27, 0.27, 0.85, "roof", 0x715f4a);
  g.wall(f.point(0, -0.27), f.point(0, 0.27), 0.011, 0.85, "table");
  g.wall(f.point(f.length, 0.27), f.point(f.length, -0.27), 0.011, 0.85, "table");
  for (const v of [-0.235, 0.235])
    f.box(-0.036, f.length + 0.036, 0.81, 0.895, v - 0.059, v + 0.059, "walnut", "table", true);
  f.stop(0.12, f.length - 0.12, 0, 0.285, 0, 0.91);
}

function awning(g, f, l, r, back, front, color) {
  const top = 3.55, low = 3.19;
  g.quad(p(l, front), p(r, front), p(r, back), p(l, back), low, top, "cloth", color);
  g.quad(p(r, front), p(l, front), p(l, back), p(r, back), low - 0.126, top - 0.126, "cloth", color);
  f.panel(l, r, low - 0.126, low, "cloth", front, color);
  f.panel(r, l, top - 0.126, top, "cloth", back, color);
  g.wall(p(l, back), p(l, front), [top - 0.126, low - 0.126], [low, top], "cloth", color);
  g.wall(p(r, front), p(r, back), [low - 0.126, top - 0.126], [top, low], "cloth", color);
  for (const x of [l + 0.13, r - 0.13]) {
    for (const d of [back + 0.14, front - 0.14]) {
      const end = d < (back + front) / 2 ? top : low;
      f.box(x - 0.05, x + 0.05, 0.008, end - 0.06, d - 0.05, d + 0.05, steel, steel, true);
      f.stop(x, x, d, 0.083, 0, end);
    }
  }
}

function lights(g, detail, d) {
  const f = g.face(p(0, 0), p(1, 0)), t = detail.face(p(0, 0), p(1, 0));
  const h = (i) => 3.41 + (i - 5) ** 2 * 0.033;
  f.box(-15.94, -15.84, floor - 0.02, h(0) + 0.07, d - 0.05, d + 0.05, steel, steel, true);
  f.stop(-15.89, -15.89, d, 0.088);
  for (let i = 0; i < 10; i++) {
    const x = -15.89 + i * 1.589, y = h(i);
    beam(t, x, x + 1.589, y, h(i + 1), 0.021, d + 0.018, steel);
    if (!i) continue;
    t.box(x - 0.023, x + 0.023, y - 0.093, y + 0.013, d - 0.024, d + 0.024, steel, steel, true);
    t.box(x - 0.046, x + 0.046, y - 0.16, y - 0.073, d - 0.045, d + 0.045, 0xf8dea9, 0xe6d8bb, true);
  }
}

function terrace(g, detail) {
  const a = p(warehouseRail, -4.18), b = p(warehouseRail, -18.84);
  const f = g.face(a, b), t = detail.face(a, b);
  f.box(0, f.length, 1.018, 1.079, -0.034, 0.034, steel, steel, true);
  f.stop(0, f.length, 0, 0.05, -0.12, 1.09);
  for (let i = 0; i <= 10; i++) {
    const x = f.length * i / 10;
    f.box(x - 0.03, x + 0.03, 0.012, 1.045, -0.03, 0.03, steel, steel, true);
  }
  for (let i = 1; i < 80; i++) {
    if (i % 8 === 0) continue;
    const x = f.length * i / 80;
    beam(t, x - 0.012, x + 0.012, 0.068, 0.068, 0.99, 0.018, steel);
  }
}

export function warehousePatios(g, detail, f, ring) {
  const a = p(0.9244, 0.48839), b = p(17.09654, 0.72523), c = p(19.62119, 0.76102);
  const end = p(16.46, 0.71591);
  // The original OSM corner clips 1.84 m from the public walk.
  g.cap([ring[3], a, end, ring[2]], 0.019, "sidewalk");
  g.cap([ring[2], end, b], 0.019, "sidewalk");
  const left = p(-16.24, 0.23848), right = p(19.62119, 0);
  g.quad(left, a, p(0.9244, 0), p(-16.24, 0), 0.019, floor, "sidewalk");
  g.quad(a, end, p(16.46, 0), p(0.9244, 0), 0.019, floor, "sidewalk");
  g.quad(end, b, p(17.09654, 0), p(16.46, 0), 0.019, floor, "sidewalk");
  g.quad(b, c, right, p(17.09654, 0), 0.019, floor, "sidewalk");
  f.deck(-16.24, 0, -26.34, 0, floor, "roof");
  const join = p(19.7958, -19.09265), wall = p(16.46, -17.1);
  const pad = p(17.16306, -16.27161), corner = p(16.99818, -16.26669);
  g.cap([p(16.46, 0), p(17.09654, 0), right, p(19.63743, -6.76642), p(19.65129, -6.791),
    join, pad, p(17.1592, -15.10679), p(17.01357, -15.1073), p(17.00854, -16.08253), corner, wall],
    floor, "sidewalk");
  g.cap([wall, corner, pad, join, p(19.46616, -19.08271), p(19.29339, -19.17944),
    p(19.317, -25.33621), p(19.38, -38.78), p(16.46, -38.78)], floor, "sidewalk");
  const tables = g.face(p(0, 0), p(0, 1)), trim = detail.face(p(0, 0), p(0, 1));
  for (const [u, d] of picnic) bench(tables, trim, d, -u, u > 0);
  for (const [l, r] of [[-16.14, -9.26], [-7.92, -2.03]]) planter(g, p(l, -0.39), p(r, -0.39));
  planter(g, p(-15.92, -8.66), p(-15.92, -0.78));
  awning(g, f, -16.11, -13.51, -20.71, -9.14, 0x739db6);
  awning(g, f, -16.11, -10.26, -24.57, -21.48, 0xded9ca);
  awning(g, f, -6.18, -0.25, -24.57, -21.48, 0xe4e2d8);
  for (const d of [-3.29, -10.16, -18.52]) lights(g, detail, d);
  terrace(g, detail);
}
