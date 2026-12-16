import { parkPoint } from "./ion-park.js";
import { lakeCrossings, lakeRailY, waterSpan } from "./park-rail.js";
import { parkGrade } from "./park-grade.js";

// From the last posts at Laurier–Waterloo Park to the two inlet paths.
// The splayed flanks over the water are part of ParkSpans.
export { waterSpan };

export function parkFences(b, lines, mesh) {
  const steel = 0x272c2e;
  for (const [side, first, line] of [
    [-1, parkPoint(121.44, -6.683), lines[0]],
    [1, parkPoint(118.14, 7.037), lines[1]],
  ]) {
    function point(z) {
      if (z === first[1]) return first;
      let lo = line.park,
        hi = line.length;
      for (let i = 0; i < 18; i++) {
        const d = (lo + hi) / 2;
        if (line.sample(d).z < z) lo = d;
        else hi = d;
      }
      const a = line.sample(lo - 1),
        c = line.sample(lo + 1);
      return [
        line.sample(lo).x +
          side * 3.16 * Math.hypot(1, (c.x - a.x) / (c.z - a.z)),
        z,
      ];
    }
    const [[, a, t], [, c, u]] = lakeCrossings;
    const north = a - side * 6.41 * Math.sin(t),
      south = c - side * 6.41 * Math.sin(u);
    for (const [start, end] of [
      [first[1], north - 2.62],
      [north + 2.62, waterSpan[0]],
      [waterSpan[1], south - 2.81],
      [south + 2.81, 1275.5],
    ]) {
      const n = Math.ceil((end - start) / 7.7);
      let prev;
      for (let i = 0; i <= n; i++) {
        const [x, z] = point(start + ((end - start) * i) / n);
        const bed = lakeRailY(z) ?? 0;
        const y = Math.max(
          bed - 0.27,
          Math.min(bed + 0.23, parkGrade(x, z) ?? bed),
        );
        if (prev) {
          const [a, h, d] = prev;
          const len = Math.hypot(x - a, z - d),
            posts = Math.ceil(len / 3.06);
          b.face(
            [
              [a, h + 0.06, d],
              [x, y + 0.06, z],
              [x, y + 1.35, z],
              [a, h + 1.35, d],
            ],
            mesh,
            [
              [0, 0],
              [len, 0],
              [len, 1.29],
              [0, 1.29],
            ],
          );
          b.box(
            (a + x) / 2,
            (h + y) / 2 + 1.353,
            (d + z) / 2,
            Math.hypot(len, y - h),
            0.041,
            0.039,
            steel,
            -Math.atan2(z - d, x - a),
            0,
            Math.atan2(y - h, len),
          );
          for (let j = 1; j <= posts; j++) {
            const m = j / posts;
            b.box(
              a + (x - a) * m,
              h + (y - h) * m + 0.65,
              d + (z - d) * m,
              0.064,
              1.49,
              0.064,
              steel,
            );
          }
          b.walls.add([a, d], [x, z], 0.053, false).top = 1.382;
        } else b.box(x, y + 0.65, z, 0.064, 1.49, 0.064, steel);
        prev = [x, y, z];
      }
    }
  }
}
