import { axes } from "./plan.js";

export const king = axes(1823.5, -400, -Math.asin(0.3101578));
export const commons = {
  west: -34.5, east: -13.04,
  north: 426.3, rise: 436.4, fall: 514.8, south: 522.9,
  stair: 476.4, end: 480.2, tread: 0.35, steps: 6, walk: -12.5,
  base: 0.036, top: 1.036,
};

const arcade = axes(1686.8, 68.8, Math.atan2(-44.1, -14.3));
const restaurants = axes(1635.9, 122.2, Math.atan2(21.6, 7));
export const gallery = {
  width: Math.hypot(44.1, 14.3), floor: 3.516, base: 0.036,
  start: 0.56, landing: 6.56, end: 8.42, steps: 20,
  inside: -1.63, rail: 0.46, outside: 2.08,
};

function landing(x, z, u, v, width, depth, steps) {
  const midX = (x + u) / 2, midZ = (z + v) / 2;
  const { local } = axes(midX, midZ, Math.atan2(z - v, u - x));
  return { x: midX, z: midZ, local, width, depth, steps, tread: 0.34, rise: 0.161 };
}

export const entry315 = landing(1716.7, -135.5, 1723.8, -156.6, 3.82, 2.25, 4);
export const entry333 = landing(1738.3, -203.2, 1742.5, -215.6, 4.24, 1.26, 3);
export const entry345 = landing(1775, -309.8, 1789.8, -354.4, 4.54, 1.84, 3);
const entries = [entry315, entry333, entry345];

export function kingStudentLevel(x, z, height = 0) {
  if (x > 1715 && x < 1790 && z > -340 && z < -140) {
    for (const e of entries) {
      if (Math.abs(x - e.x) > 5 || Math.abs(z - e.z) > 5) continue;
      const [l, d] = e.local(x, z);
      if (Math.abs(l) > e.width / 2 || d < 0 || d > e.depth + e.steps * e.tread) continue;
      return 0.036 + e.rise * (e.steps - Math.max(0, Math.floor((d - e.depth) / e.tread)));
    }
    return;
  }
  if (x < 1628 || x > 1690 || z < -6 || z > 124) return;
  if (x > 1668 && z > 66) {
    const [u, d] = arcade.local(x, z), g = gallery;
    if (u < 0 || u > g.width || d < g.inside || d > g.outside) return;
    if (d <= g.rail) return height > 2 ? g.floor : g.base;
    const run = Math.min(u, g.width - u);
    if (run < g.start) return g.base;
    if (run > g.end) return;
    const step = Math.ceil((run - g.start) * g.steps / (g.landing - g.start));
    return g.base + (g.floor - g.base) * Math.min(step, g.steps) / g.steps;
  }
  if (z > 96) {
    const [u, d] = restaurants.local(x, z);
    if (u < 0 || u > Math.hypot(21.6, 7) || d < 0 || d > 2.16) return;
    return 0.036 + 0.157 * Math.min(3, Math.ceil((2.16 - d) / 0.37));
  }
  if (z > 94 || x > 1680) return;
  const [u, s] = king.local(x, z);
  const c = commons;
  if (u < c.west || u > c.walk || s < c.north || s > c.south) return;
  if (s >= c.stair && s <= c.end) {
    if (u > c.east) return 0.019 + (c.base - 0.019) * (c.walk - u) / (c.walk - c.east);
    const step = Math.min(c.steps, Math.ceil((c.east - u) / c.tread));
    return c.base + (c.top - c.base) * step / c.steps;
  }
  if (u > c.east) return;
  const ramp = Math.min(1, (s - c.north) / (c.rise - c.north), (c.south - s) / (c.south - c.fall));
  return c.base + (c.top - c.base) * ramp;
}
