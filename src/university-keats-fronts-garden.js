import { axes } from "./plan.js";
import { p, metal, trim, westBays } from "./university-keats-fronts-frame.js";

function plant(g, point, i, tall) {
  const k = i * 2.41,
    height = tall ? 2.59 + 0.49 * Math.sin(k) : 0.77 + 0.19 * Math.cos(3 * k);
  const w = tall ? 0.64 : 0.83;
  const q = axes(point[0], point[1], k).point;
  const color = [0xbac8a5, 0xd3cdb0, 0xa8b599, 0xcfe0be][i % 4];
  g.wall(q(-w, 0), q(w, 0), -0.047, height, tall ? "hedge" : "leaf0", color);
  g.wall(q(0, -w), q(0, w), -0.052, height * 0.96, tall ? "hedge" : "leaf1", color);
  if (tall) g.wall(q(-0.72 * w, 0.72 * w), q(0.72 * w, -0.72 * w), -0.045, height * 0.97, "hedge", color);
  else g.quad(q(-w, -w), q(-w, w), q(w, w), q(w, -w), height * 0.48, height * 0.62, "leaf1", color);
}

export function garden(g, leaves) {
  let k = 0;
  for (const [start, end] of westBays) {
    const mid = (start + end) / 2;
    const bed = [
      p(-1.17, start - 0.25),
      p(-2.54, start - 0.22),
      p(-2.96, start + 0.15),
      p(-3.37, mid - 1),
      p(-3.81, mid + 0.44),
      p(-3.5, end - 0.48),
      p(-3.05, end - 0.14),
      p(-1.17, end - 0.11),
    ];
    g.cap(bed, 0.009, "mulch");
    for (const s of [start + 0.21, start + 1.21, end - 0.84]) {
      plant(leaves, p(-1.945, s), ++k, true);
    }
    for (let j = 0; j < 4; j++)
      plant(leaves, p(-2.74 + 0.24 * Math.cos(k), mid - 1.52 + j * 0.94), ++k, false);
    for (let i = 0; i < 4; i++) {
      const a = bed[i + 2],
        b = bed[i + 3];
      const f = g.face(a, b);
      f.box(
        0.038,
        f.length - 0.042,
        -0.06,
        0.136 + 0.038 * Math.sin(k + i),
        -0.07,
        0.186,
        "stone",
        "stone",
        true,
      );
    }
  }
}

export function outbuilding(g, t, leaves) {
  const point = axes(-296.458, 992.988, 0.098779).point;
  const corners = [point(0, 0), point(0, 8.16), point(9.106, 8.16), point(9.106, 0)];
  const eaves = [point(-0.22, -0.24), point(-0.22, 8.4), point(9.32, 8.4), point(9.32, -0.24)];
  const ridge = [point(-0.22, 4.23), point(-0.22, 4.56), point(5.775, 4.56), point(5.775, 4.23)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const f = g.face(corners[i], corners[j]);
    f.bays(0, f.length, -0.05, 2.46, 2, 1, "ply");
    f.panel(0, f.length, -0.043, 0.26, "concrete", 0.012);
    f.stop(0, f.length, 0, 0.034, -0.14, 3.66);
    if (i === 3) f.panel(2.46, 6.52, 0.019, 2.31, "door", 0.026);
    if (i === 2) f.panel(1.22, 2.67, 1.62, 2.18, "grille", 0.027);
    g.quad(corners[i], corners[j], eaves[j], eaves[i], 2.46, 2.46, trim);
    g.wall(eaves[i], eaves[j], 2.46, 2.595, 0x504c47);
    if (i === 0) g.wall(eaves[i], ridge[i], 2.595, [3.63, 2.61], "timber");
    else g.quad(eaves[i], eaves[j], ridge[j], ridge[i], 2.595, 3.63, "shingle");
  }
  g.wall(ridge[0], ridge[1], 2.595, 3.63, "timber");
  g.wall(ridge[1], eaves[1], 2.595, [2.61, 3.63], "timber");
  g.cap(ridge, 3.63, "shingle");
  for (let j = 0; j < 5; j++) plant(leaves, point(-0.55, 1.04 + j * 1.52), j + 72, false);
}
