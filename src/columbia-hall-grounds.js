import { hallSite } from "./columbia-hall-city.js";

const { point, local } = hallSite;
const pole = 0xb7b4a9;

function walks(m, path) {
  const pave = (ring) => path.polygon(ring.map(([x, z]) => point(x, z)), 0.019);
  const columbia = (x) => local(x, -486.5 + Math.max(0, 0.015 * (x + 2222)));
  const sw = columbia(-2220.89), se = columbia(-2204.64);
  m.quad(point(...sw), point(...se), point(se[0], 1.05), point(sw[0], 1.05), 0.019, 0.019, "apron");
  pave([
    columbia(-2234.1), [-21.106, -2.42], [-21.29, -2.42], [-21.29, -3.06],
    [-18.09, -3.06], [-18.09, -1.16], [sw[0], -1.16], [sw[0], -2.93],
    [-6.79, -2.93], [-6.79, -0.45], [-5.41, -0.45], [-5.41, 1.05],
    [sw[0], 1.05], [sw[0], 0.39], [-18.236, 0.39], columbia(-2231.2),
  ]);
  pave([[7.09, 1.05], [se[0], 1.05], [8.9, -0.51], [7.09, -0.51]]);
  pave([
    columbia(-2251.9), [-38.73, -24.45], [-34.02, -25.5], [-31.04, -26.11],
    [-21.53, -25.04], [-21.56, -28.54], [-18.06, -28.94], [-18.08, -24.92],
    [-7.97, -24.91], [-5.41, -24.3], [-5.41, -23.06], [-8.06, -23.36],
    [-19.02, -23.43], [-19.02, -21.66], [-20.61, -21.66], [-20.61, -23.49],
    [-31.11, -24.39], [-37.24, -23.24], columbia(-2250.4),
  ]);
  pave([
    columbia(-2189.9), [22.81, -1.26], [23.14, -3.35], [25.33, -3.35],
    [25.33, -9.98], [25.83, -9.98], [25.83, -16.01], [35.28, -16.01],
    [36.19, -7.23], [35.72, -2.17], [25.2, -2.17], [24.58, -1.1], columbia(-2188.18),
  ]);
  for (const [a, b] of [
    [[35.28, -16.01], [36.19, -7.23]], [[36.19, -7.23], [35.72, -2.17]],
    [[35.72, -2.17], [27.5, -2.17]],
  ]) {
    const f = m.face(point(...a), point(...b));
    f.bays(0, f.length, 0, 1.86, Math.ceil(f.length / 4), 1, "timber");
    f.stop(0, f.length, 0, 0.05, -0.2, 1.86);
  }
}

function board(m) {
  const f = m.face(point(-13.08, 6.15), point(-12.67, 3.19));
  f.panel(0.12, f.length - 0.12, 0.32, 1.96, "board", 0.1);
  f.deck(0.12, f.length - 0.12, -0.1, 0.1, 1.96, "back");
  f.deck(0.12, f.length - 0.12, 0.1, -0.1, 0.32, "back");
  f.panel(f.length - 0.12, 0.12, 0.32, 1.96, "board", -0.1);
  for (const x of [0.06, f.length - 0.06]) {
    f.box(x - 0.06, x + 0.06, 0, 2.03, -0.12, 0.12, "boardPost", "trim", true);
  }
  f.stop(0.04, f.length - 0.04, 0, 0.13, -0.1, 2.03);

  const front = m.face(point(0, 0), point(1, 0));
  for (const [x, z, top] of [[-11.79, 3.09, 7.46], [-10.45, 2.64, 6.25], [-9.1, 2.17, 6.25]]) {
    front.box(x - 0.045, x + 0.045, 0, top, z - 0.045, z + 0.045, pole, pole, true);
    front.stop(x, x, z, 0.07, 0, top);
    const fabric = (t, width, h, skin) => {
      const a = point(x + 0.045, z), b = point(x + width, z - 0.52);
      m.quad(a, b, b, a, [t - h, t - h - 0.37], [t - 0.31, t], skin);
    };
    if (top > 7) fabric(top - 0.13, 1.54, 0.92, "flag");
    if (x === -10.45) {
      fabric(top - 0.14, 0.58, 0.82, "banner");
      fabric(top - 1.09, 0.64, 0.59, "red");
    }
  }
}

function parking(m) {
  const start = point(-50.42, -37.29), end = point(21.86, -57.93);
  const f = m.face(start, end);
  for (let i = 0; i <= 26; i++) {
    const x = 0.38 + i * 2.85;
    f.deck(x, x + 0.086, 0.21, 5.62, 0.028, 0xd9d2bf);
  }
  const visitor = m.face(point(-43.87, -23.24), point(-22.58, -28.4));
  for (const x of [0.4, 6.6, 12.8, 18.9]) visitor.deck(x, x + 0.087, -2.6, 0, 0.028, 0xe4dcc1);
  visitor.deck(15.1, 16.56, -2.1, -0.64, 0.028, "accessible");
}

export function hallGrounds(m, path) {
  walks(m, path);
  board(m);
  parking(m);
}
