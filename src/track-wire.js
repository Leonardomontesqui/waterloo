import { point, sin, cos } from "./island.js";
import { eastGrade, stationDatum } from "./east-grade.js";
import { lakeRailY } from "./park-rail.js";
import { parkPoint, parkSin, parkCos, parkDeck } from "./ion-park.js";

// Centre posts and spans from the 2018 point cloud. The two island posts
// rise through the deck. Adjacent ones stand between the running lines,
// leaving the view from either platform edge unobstructed.
const posts = [
  [301.54, -312.66, 7.82],
  [299.99, -277.5, 7.93],
  [300.38, -242.14, 7.88],
  [304.51, -201.99, 7.92],
  [...point(7.2), 7.96, true],
  [...point(69.9), 7.32, true],
  [328.45, -40.68, 7.68],
  [336.08, -4.21, 7.31],
  [346.64, 32.49, 7.33],
  [359.78, 67.08, 7.63],
  [377.8, 106.2, 7.55],
  [398.57, 153.73, 7.49],
  [422.48, 202.27, 7.13],
  [...parkPoint(-28.96), 7.48],
  [...parkPoint(6.64), 7.91, "park"],
  [...parkPoint(69.63), 7.32, "park"],
];

function distanceAt(line, z) {
  let lo = 0,
    hi = line.length;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (line.sample(mid).z < z) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
function slim(b, a, c, w, color) {
  const dx = c[0] - a[0],
    dy = c[1] - a[1],
    dz = c[2] - a[2];
  b.box(
    (a[0] + c[0]) / 2,
    (a[1] + c[1]) / 2,
    (a[2] + c[2]) / 2,
    Math.hypot(dx, dy, dz),
    w,
    w,
    color,
    -Math.atan2(dz, dx),
    0,
    Math.atan2(dy, Math.hypot(dx, dz)),
  );
}

export function overhead(b, lines) {
  const zinc = 0x656961,
    strap = 0x3e403f;
  const masts = [];
  function add(x, z, h, platform) {
    // Measured poles are in the centre strip. Reconcile the small
    // eastward displacement of the map's southern bend with this strip.
    const centre =
      (lines[0].sample(distanceAt(lines[0], z)).x +
        lines[1].sample(distanceAt(lines[1], z)).x) /
      2;
    x = Math.min(centre + 0.55, Math.max(centre - 0.55, x));
    const ground = lakeRailY(z) ?? eastGrade(x, z) ?? 0;
    const foot =
      platform === "park"
        ? parkDeck
        : platform
          ? stationDatum + 0.48
          : ground;
    const top = h + ground;
    // The beam is normal to the track even on the curve. The opposing
    // heads terminate over different points on the two running lines.
    const at = distanceAt(lines[1], z);
    const axis = lines[1].sample(at + 1).sub(lines[1].sample(at - 1));
    const scale = Math.hypot(axis.x, axis.z);
    const ux = platform === "park" ? parkCos : platform ? cos : axis.z / scale,
      uz = platform === "park" ? -parkSin : platform ? -sin : -axis.x / scale;
    const anchor = (r, y) => [x + ux * r, y, z + uz * r];
    const anchors = lines.map((line, i) => {
      const d = distanceAt(line, z + uz * (i === 0 ? -3.4 : 3.4));
      const p = line.sample(d);
      const r = (p.x - x) * ux + (p.z - z) * uz;
      return { r, p: anchor(r, p.y + 6.53) };
    });
    b.pole(x, (foot + top) / 2, z, 0.209, top - foot, zinc);
    b.pole(x, foot + 0.209, z, 0.496, 0.463, platform ? 0x777c7c : 0xa49f92);
    b.pole(x, foot + 0.466, z, 0.33, 0.054, strap);
    b.walls.between(foot - 0.39, top).add([x, z], [x, z], 0.164);
    const [left, right] = anchors;
    slim(
      b,
      anchor(left.r - 0.414, left.p[1]),
      anchor(right.r + 0.414, right.p[1]),
      0.072,
      zinc,
    );
    for (const { r, p } of anchors) {
      slim(b, [x, top - 0.097, z], p, 0.037, strap);
      slim(b, p, anchor(r, p[1] - 0.82), 0.04, strap);
      b.box(p[0], p[1] - 0.16, p[2], 0.079, 0.209, 0.075, 0x49392f);
    }
    masts.push(anchors);
  }
  // Continue the span rhythm out of the surveyed campus corridor.
  const west = lines[0],
    east = lines[1];
  for (let d = 0; d < east.length; d += 39) {
    const p = east.sample(d);
    if ((p.z > -338 && p.z < 226) || (p.z > 490 && p.z < 600)) continue;
    const q = west.sample(distanceAt(west, p.z));
    add((p.x + q.x) / 2, p.z, 7.31);
  }
  for (const p of posts) add(...p);
  masts.sort((a, c) => a[0].p[2] - c[0].p[2]);

  for (const side of [0, 1]) {
    for (let j = 1; j < masts.length; j++) {
      const a = masts[j - 1][side].p,
        c = masts[j][side].p;
      const n = Math.max(
        2,
        Math.round(Math.hypot(a[0] - c[0], a[2] - c[2]) / 9.5),
      );
      const contact = ([x, y, z]) => [x, y - 0.82, z];
      slim(b, contact(a), contact(c), 0.022, 0x2d2925);
      let prev = a;
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        const on = a.map((q, k) => q + (c[k] - q) * t);
        const high = [on[0], on[1] - 0.16 - 1.07 * t * (1 - t), on[2]];
        slim(
          b,
          i === 1 ? [prev[0], prev[1] - 0.16, prev[2]] : prev,
          high,
          0.017,
          0x443932,
        );
        if (i < n) slim(b, contact(on), high, 0.016, 0x473c35);
        prev = high;
      }
    }
  }
  return masts[0].map(({ p }) => p);
}
