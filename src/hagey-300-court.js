import { innoTech, visitorBay } from "./hagey-300-city.js";

const { point } = innoTech;
const white = 0xe4e0d4;

function paving(road, path) {
  const east = [127.01955, -844.95483];
  const lip = point(-31.87, -25.18);
  path.polygon([
    [40, -845.06], [46, -845.11], lip, point(39.6, -25.18), east, [126.98045, -842.75517],
    point(37.35, -22.82), point(37.35, -18.25), point(-37.35, -18.25), [44.72, -843.44], [40, -843.44],
  ], 0.019);
  path.polygon([
    [38, -840.94], [38, -842], [39.32, -842], [40.56, -841.12], [42.21, -843.44], [44.72, -843.44],
    [41.87, -839.54], [44.13, -835.18], [44.53, -832.31], [44.63, -827.47],
    point(-37.35, -7.15), point(-37.35, -3.28), [43.19, -823.73], [42.8, -831.88],
    [42.09, -834.67], [40.19, -838.98],
  ], 0.019);
  path.polygon([
    point(37.35, 3.54), [125.811, -816.42], [125.751, -814.366],
    [125.75, -814.3], [126.01, -813.67], point(37.35, 6.34),
  ], 0.019);
  road.polygon([
    [53, -851.74], [57.88, -851.76], [57.87995, -851.76508], [127.02, -852.18855],
    east, point(39.6, -25.18), lip,
  ], 0.022);
}

function markings(f) {
  for (const side of [-1, 1]) {
    const row = side < 0 ? 6 : 9;
    for (let i = 0; i <= row; i++) {
      const x = visitorBay(i) * side;
      f.deck(x - 0.043, x + 0.043, -31.05, -25.28, 0.032, white);
    }
    for (const u of [9.87, 11.33]) f.deck(side * u - 0.045, side * u + 0.045, -31.05, -25.28, 0.032, white);
    const mid = 13.22 * side;
    f.deck(mid - 0.92, mid + 0.92, -30.41, -28.57, 0.032, "accessible");
    for (let j = 0; j < 6; j++)
      f.deck(side * 10.6 - 0.66, side * 10.6 + 0.66, -30.57 + 0.93 * j, -30.47 + 0.93 * j, 0.032, white);
  }
  for (let i = 0; i < 12; i++) {
    const x = 0.75 - i * 0.05;
    f.deck(x - 1.1, x + 1.1, -36.18 + i * 0.925, -35.76 + i * 0.925, 0.033, white);
  }
}

function foundationSign(f) {
  const graphite = 0x4d575c;
  f.box(-31.65, -15.15, -0.02, 0.52, 24.36, 24.77, "concrete", "concrete", true);
  f.box(-31.66, -22.49, 0.5, 1.62, 24.3, 24.84, graphite, graphite, true);
  f.box(-22.47, -15.14, 0.5, 1.41, 24.31, 24.83, "address", graphite, true);
  for (const [x, skin] of [[-29.7, "tenant"], [-27.42, 0xa3aaad], [-25.14, "huawei"]])
    f.box(x - 0.88, x + 0.88, 1.02, 3.61, 24.76, 24.97, skin, 0x818889, true);
  f.stop(-31.52, -22.6, 24.6, 0.36, 0, 3.61);
  f.stop(-22.56, -15.29, 24.57, 0.26, 0, 1.62);
}

function shrubs(m, x, z, a, b, height, angle) {
  const dx = Math.cos(angle), dz = Math.sin(angle);
  const leaves = (i, s) => {
    const u = Math.cos(i * Math.PI / 5) * a * s, v = -Math.sin(i * Math.PI / 5) * b * s;
    return point(x + u * dx - v * dz, z + v * dx + u * dz);
  };
  const cap = [];
  for (let i = 0; i < 10; i++) {
    const l = leaves(i, 1), r = leaves(i + 1, 1);
    m.quad(l, r, leaves(i + 1, 0.82), leaves(i, 0.82), -0.01, height, "juniper", 0xb3b79d);
    cap.push(leaves(i, 0.82));
  }
  m.cap(cap, height, "juniper", 0xcfd4a7);
  if (height > 0.46) m.collision(point(x - dx * (a - b), z - dz * (a - b)),
    point(x + dx * (a - b), z + dz * (a - b)), b * 0.84, 0, height);
}

function beds(m, f) {
  const gravel = (ring, skin = "scree") => m.cap(ring.map(([x, z]) => point(x, z)), 0.013, skin);
  gravel([[-51.13, -18.27], [-49.54, -20.26], [-46.81, -18.44], [-43.7, -12.37],
    [-43.61, -2.67], [-37.35, -2.46], [-37.35, 18.31], [-41.17, 18.92], [-48.69, 16.32],
    [-50.46, 12.31]], "mulch");
  gravel([[-48.69, 16.32], [-41.17, 18.92], [-37.35, 18.31], [-29.6, 18.31], [-29.6, 19.72],
    [-13.47, 19.72], [-13.96, 25.58], [-22.77, 26.23], [-26.46, 28.73], [-31.58, 29.89],
    [-36.32, 28.72], [-39.4, 25.24], [-43.82, 23.93], [-47.66, 20.98]]);
  for (const row of [
    [-47.61, -10.1, 3.67, 1.56, 1.05, 0.92], [-46.47, -2.36, 4.17, 1.78, 1.23, 0.73],
    [-45.81, 5.87, 4.16, 1.79, 1.17, 0.62], [-42.79, 14.73, 3.06, 1.42, 0.68, 0.64],
    [-38.63, 22.1, 1.21, 0.87, 0.49, 0.18], [-34.32, 26.84, 1.12, 0.76, 0.57, 0.68],
    [-27.21, 26.49, 2.61, 0.68, 0.41, -0.13],
  ]) shrubs(m, ...row);
  const wall = [[-47.66, 20.98], [-43.82, 23.93], [-39.4, 25.24], [-36.32, 28.72],
    [-31.58, 29.89], [-26.46, 28.73], [-22.77, 26.23], [-13.96, 25.58]];
  for (let i = 1; i < wall.length; i++) {
    const edge = m.face(point(...wall[i - 1]), point(...wall[i]));
    const n = Math.round(edge.length / 1.39);
    for (let j = 0; j < n; j++)
      edge.box(edge.length * j / n + (j ? 0.025 : 0.13), edge.length * (j + 1) / n - (j + 1 < n ? 0.025 : 0.13), -0.03,
        0.35 + ((i * 7 + j) % 4) * 0.037, -0.23, 0.23, "limestone", "limestone", true);
    edge.stop(0, edge.length, 0, 0.19, 0, 0.46);
  }
  foundationSign(f);
}

export function visitorCourt(m, road, path) {
  const f = m.face(point(0, 0), point(1, 0));
  paving(road, path);
  markings(f);
  beds(m, f);
}
