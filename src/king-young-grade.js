import { axes } from "./plan.js";

export const young = axes(1555.9, 418.9, -Math.asin(0.285001746));
export const porch = { r: 15.42, start: 684.08, end: 687.52, y: 0.415, tread: 0.34 };
export const caesar = { north: 643.58, south: 648.06, west: 6.74, east: 19.08, y: 0.135 };

export function kingYoungLevel(x, z) {
  if (x < 1365 || x > 1406 || z < 1032 || z > 1093) return;
  const [r, s] = young.local(x, z);
  const p = porch, c = caesar;
  if (s >= p.start && s <= p.end && r >= p.r - p.tread * 2 && r <= 17.82) {
    if (r < p.r - p.tread) return 0.155;
    if (r < p.r) return 0.285;
    return p.y;
  }
  if (s >= c.north && s <= c.south && r >= c.west && r <= c.east &&
      r - c.west + c.south - s >= 0.99) return c.y;
}
