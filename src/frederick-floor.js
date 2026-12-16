import { axes } from "./plan.js";

// Along the ION track from King towards Duke. The 6113 platform lies
// between the rail and the northbound carriageway.
export const frederick = axes(2993.1, 4205, 0.6606315615);
export const bays = [
  { id: 1088, start: 10.5, end: 43, back: -14.98, curb: -9.03, slope: -0.0078, pole: 19.52, dir: 1 },
  { id: 1000, start: 10.5, end: 81, back: 15.14, curb: 13.31, slope: -0.0019, pole: 63.78, dir: -1 },
];
export const benches = [
  [24, -12.15, 1], [59.8, 14.7, -1],
  [32, 3.37, -1], [45.5, 3.37, -1], [59, 3.37, -1],
];

export function deckHeight(u) {
  return 0.03 + Math.min(1, (u - 13) / 6, (93 - u) / 6) * 0.315;
}

export function frederickLevel(x, z) {
  if (x < 2991 || z < 4130 || x > 3078 || z > 4213) return;
  const [u, d] = frederick.local(x, z);
  if (u >= 13 && u <= 93 && d >= 1.48 && d <= 4.02) return deckHeight(u);
  for (const b of bays) {
    if (u < b.start || u > b.end) continue;
    if ((d - b.back) * b.dir >= 0 && (b.curb + b.slope * u - d) * b.dir >= 0)
      return 0.102;
  }
}

export function frederickSeatNear(x, z, y) {
  if (x < 2991 || z < 4130 || x > 3078 || z > 4213) return;
  const [u, d] = frederick.local(x, z);
  for (const [a, b, dir] of benches) {
    if (Math.abs(u - a) > 0.91 || (d - b) * dir < 0 || Math.abs(d - b) > 1.13) continue;
    const height = b > 1.48 && b < 4.02 ? deckHeight(a) : 0.102;
    if (Math.abs(y - height) > 0.1) continue;
    const side = u < a ? -1 : 1;
    const [sx, sz] = frederick.point(a + side * 0.434, b);
    return {
      id: "Frederick/" + a + "/" + side,
      x: sx, z: sz, y: height + 0.455,
      angle: frederick.angle + (dir < 0 ? Math.PI : 0),
      approach: [x, z, y],
    };
  }
}
