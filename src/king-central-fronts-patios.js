import { point, pads } from "./king-central-fronts-grade.js";
import { deck, iron, rail } from "./king-central-fronts-kit.js";

const wheat = 0xf2c44f,
  berry = 0xbc3433;

function picnic(g, t, x, z, radius, color, angle) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const f = g.face(point(x - 0.71 * c, z - 0.71 * s), point(x + 0.71 * c, z + 0.71 * s));
  f.box(0, 1.42, 0.704, 0.79, -0.347, 0.347, "bench", "cedar", true);
  for (const d of [-0.626, 0.626]) {
    f.box(0, 1.42, 0.4, 0.47, d - 0.158, d + 0.158, "cedar", "bench", true);
  }
  for (const l of [0.21, 1.124]) {
    f.box(l, l + 0.063, 0.018, 0.704, -0.264, 0.264, iron, iron, true);
    f.box(l - 0.006, l + 0.069, 0.318, 0.4, -0.719, 0.719, iron, iron, true);
  }
  f.stop(0.09, 1.33, 0, 0.54, -0.14, 0.79);
  if (!color) return;
  f.box(0.684, 0.736, 0.77, 2.815, -0.026, 0.026, iron, iron, true);
  const p = f.point;
  const rim = (d) => [p(0.71 - d, -d), p(0.71 - d, d), p(0.71 + d, d), p(0.71 + d, -d)];
  const a = rim(radius),
    b = rim(0.085);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    g.wall(a[i], a[j], 2.176, 2.313, "shade", color);
    g.quad(a[i], a[j], b[j], b[i], 2.313, 2.796, "canopy", color);
    t.quad(b[i], b[j], a[j], a[i], 2.762, 2.279, "canopy", color);
  }
  g.cap(b, 2.796, iron);
  f.stop(0.71, 0.71, 0, 0.035, 0.75, 2.83);
}

function fence(g, t, r, s, u, v) {
  const a = point(r, s),
    b = point(u, v),
    f = g.face(a, b),
    trim = t.face(a, b);
  rail(f, 0, f.length, 0.019);
  for (const y of [0.16, 0.78]) {
    trim.box(0.041, f.length - 0.041, y, y + 0.026, -0.018, 0.018, 0x4c4942, iron, true);
  }
}

export function roadhousePatio(g, t) {
  deck(g, pads.roadhousePatio);
  for (const [r, s, u, v] of [
    [-39.82, 555.91, -18.89, 555.91],
    [-39.82, 560.96, -39.82, 556.03],
    [-18.79, 556, -18.79, 563.14],
    [-18.89, 563.24, -24.31, 563.24],
    [-24.41, 563.34, -24.41, 567.65],
    [-24.41, 569.62, -24.41, 575.15],
  ])
    fence(g, t, r, s, u, v);
  const rows = [
    [557.31, [-38.21, -35.88, -33.73, -31.02, -28.68, -25.93, -23.11]],
    [560.87, [-37.19, -33.66, -30.03, -27.69, -24.76, -22.19, -19.97]],
    [563.93, [-37.24, -34.25, -30.93]],
    [566.97, [-34.21, -30.88]],
    [569.93, [-30.94, -28.45, -25.93]],
    [572.83, [-30.9, -28.43, -25.93]],
  ];
  let n = 0;
  for (const [s, spots] of rows) {
    for (const r of spots) {
      const yaw = [0.16, -0.23, 0.11, 0.29, -0.071][n % 5];
      picnic(g, t, r, s, n % 3 === 1 ? 0.834 : 0.926, n % 4 === 2 || n % 4 === 3 ? berry : wheat, yaw);
      n++;
    }
  }
  picnic(g, t, -36.99, 570.75, 0, 0, Math.PI / 2);
  picnic(g, t, -34.19, 570.75, 0, 0, Math.PI / 2);
}

export function loungePatio(g, t) {
  deck(g, pads.loungePatio);
  for (const [a, b, c, d] of [
    [17.2, 539.15, 17.2, 542.036],
    [17.246, 542.166, 18.604, 545.452],
    [18.66, 545.593, 18.66, 549.79],
    [18.66, 551.59, 18.66, 553.126],
    [18.771, 553.24, 24.69, 553.24],
    [24.81, 553.126, 24.81, 539.07],
  ])
    fence(g, t, a, b, c, d);
  for (const x of [20, 23.26]) {
    for (const z of [541.04, 544.32, 547.65, 551.65]) {
      const i = Math.round(x + z);
      picnic(g, t, x, z, 1.046, [berry, wheat, 0x704438, 0][i % 4], 0.045);
    }
  }
}
