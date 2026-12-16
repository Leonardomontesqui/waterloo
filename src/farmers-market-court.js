import { marketSails, marketTables } from "./farmers-market-seats.js";
import { post } from "./farmers-market-finish.js";

const iron = 0x302e2d;

function table(mesh, u, v, turn) {
  const f = mesh.at(u, v, turn);
  const top = v < -65 ? "counter" : "plank";
  f.box(-1.04, 1.04, 0.736, 0.794, -0.36, 0.36, top, top, true);
  for (const side of [-1, 1]) {
    const d = side * 0.66;
    f.box(-1.04, 1.04, 0.446, 0.495, d - 0.139, d + 0.139, "timber", "timber", true);
    f.stop(-0.91, 0.91, side * 0.593, 0.202, -0.05, 0.797);
  }
  f.stop(-0.88, 0.88, 0, 0.31, -0.05, 0.797);
  for (const x of [-0.729, 0.729]) {
    const finish = v < -65 ? "brown" : 0x68716c;
    const edge = mesh.face(f.point(x, 0), f.point(x, 1));
    edge.box(-0.747, 0.747, 0.39, 0.458, -0.043, 0.043, finish, finish, true);
    for (const side of [-1, 1]) {
      const a = side * 0.534, b = side * 0.22;
      const w = 0.032, p = edge.point;
      mesh.quad(p(a - w, w), p(a + w, w), p(b + w, w), p(b - w, w), 0.027, 0.736, finish);
      mesh.quad(p(a + w, -w), p(a - w, -w), p(b - w, -w), p(b + w, -w), 0.027, 0.736, finish);
      for (const sign of [-1, 1])
        mesh.quad(p(a + sign * w, -w), p(a + sign * w, w),
          p(b + sign * w, w), p(b + sign * w, -w), 0.027, 0.736, finish);
    }
  }
}

function pergola(mesh, u, v) {
  const f = mesh.at(u, v);
  for (let i = 0; i <= 4; i++) {
    const x = i * 3.86;
    for (let j = 0; j <= 2; j++) {
      const d = j * 3.88;
      post(mesh, f, x, d, 0.078, 0.026, 0.238, iron);
      post(mesh, f, x, d, 0.068, 0.238, 2.528, "wood");
      f.box(x - 0.089, x + 0.089, 2.528, 2.823, d - 0.089, d + 0.089, iron, iron, true);
      f.stop(x - 0.029, x + 0.029, d, 0.067, -0.08, 2.826);
      if (i < 4)
        f.box(x + 0.079, x + 3.781, 2.626, 2.814, d - 0.066, d + 0.066, "timber", "timber", true);
      if (j < 2) {
        const beam = mesh.face(f.point(x, d), f.point(x, d + 1));
        beam.box(0.079, 3.801, 2.626, 2.814, -0.066, 0.066, "timber", "timber", true);
      }
      if (i === 4 || j === 2) continue;
      const sag = 0.28 + 0.032 * ((i + j) % 3);
      const heights = [2.732, 2.636, 2.732];
      for (let k = 0; k < 3; k++) {
        const a = x + 0.058 + k * 1.248, b = a + 1.246;
        const y = k === 1 ? 0.048 : 0;
        for (let q = 0; q < 2; q++) {
          const z = d + 0.059 + q * 1.88;
          const low = heights[q] - (q === 1 ? sag : 0) - y;
          const high = heights[q + 1] - (q === 0 ? sag : 0) - y;
          mesh.quad(f.point(a, z), f.point(a, z + 1.88), f.point(b, z + 1.88), f.point(b, z),
            [low, high], [high, low], "sail", (i + j + k) % 2 ? 0xfffdf9 : 0xf8efe0);
        }
      }
    }
  }
}

function stringLights(mesh, u) {
  const f = mesh.at(u, -67.2, 1);
  const h = 5.14;
  for (const x of [0, 26.5]) {
    post(mesh, f, x, 0, 0.057, 0.019, h, iron);
    f.stop(x - 0.03, x + 0.03, 0, 0.057, -0.08, h);
    f.deck(x - 0.057, x + 0.057, -0.057, 0.057, h, iron);
  }
  const y = i => h - 0.055 - 0.69 * (1 - ((i - 10) / 10) ** 2);
  for (let i = 1; i <= 20; i++) {
    const t = i * 1.325, here = y(i), last = y(i - 1);
    f.panel(t - 1.325, t, [last, here], [here + 0.014, last + 0.014], iron);
    if (i === 20) continue;
    f.panel(t - 0.018, t + 0.018, here - 0.094, here - 0.002, iron);
    f.panel(t - 0.028, t + 0.028, here - 0.155, here - 0.094, 0xf6edd8);
    mesh.wall(f.point(t, -0.032), f.point(t, 0.032), here - 0.155, here - 0.094, 0xf6edd8);
  }
}

function barrels(mesh, u, v) {
  const f = mesh.at(u, v);
  for (const j of [0, 1]) {
    const x = 0.748 * j, color = j ? 0x373636 : 0x397baf;
    const rim = [];
    for (let k = 0; k < 10; k++) {
      const a = Math.PI * k / 5;
      rim.push(f.point(x + Math.cos(a) * 0.308, Math.sin(a) * 0.308));
    }
    for (let k = 0; k < rim.length; k++)
      mesh.wall(rim[k], rim[(k + 1) % rim.length], 0.023, 0.951, "bin", color);
    mesh.cap(rim, 0.951, 0x252420);
  }
  f.stop(0, 0.748, 0, 0.311, -0.05, 0.954);
}

export function picnicCourts(mesh) {
  for (const row of marketSails) pergola(mesh, ...row);
  for (const row of marketTables) table(mesh, ...row);
  for (const u of [-13.61, -3.58, 6.75]) stringLights(mesh, u);
  for (const [u, v] of [[-19.6, 46.28], [-17.34, -47.32], [-11.42, -63.11], [-32.78, -82.31]])
    barrels(mesh, u, v);
}
