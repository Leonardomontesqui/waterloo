import { axes } from "./plan.js";

export const site = axes(251.3, -1091.42, -0.0075);
const walks = [
  [-0.34, -3.52, 64.8, 0.36, "concrete", 0.031, 12],
  [64.8, -3.77, 71.6, 2.42, "paver", 0.035, 2, 2],
  [71.6, -3.82, 97.7, 2.2, "concrete", 0.032, 5],
  [97.7, -3.9, 102.04, 13.34, "concrete", 0.034, 1, 4],
  [99.66, 13.34, 102.04, 33.35, "concrete", 0.034, 1, 5],
  [98.58, 18.63, 99.66, 21.84, "concrete", 0.032],
  [-0.34, 34.64, 64.8, 37.78, "concrete", 0.031, 12],
  [64.8, 32.58, 71.6, 43.13, "paver", 0.033, 2, 3],
  [71.6, 33.35, 106.6, 37.78, "concrete", 0.031, 7],
  [-7.83, 1.7, -0.34, 15.85, "paver", 0.034, 2, 3],
  [-2.61, -3.52, -0.34, 0.36, "concrete", 0.031],
  [-2.61, 0.36, -0.34, 1.7, "concrete", 0.031],
  [-2.61, 15.85, -0.34, 37.78, "concrete", 0.032, 1, 5],
  [-19.94, 35.68, -2.61, 37.78, "concrete", 0.031, 4],
];
const beds = [];
for (const [t, b] of [
  [51.23, 62.32],
  [68.36, 79.38],
]) {
  walks.push([66.68, t, 69.98, b, "paver", 0.032, 1, 3]);
  beds.push([63.88, t, 66.64, b]);
  beds.push([70.02, t, 72.69, b]);
}
beds.push([-10.05, 1.86, -7.86, 15.65]);
beds.push([102.94, 4.9, 105.3, 33.42]);
for (const [l, r] of [
  [0.16, 61.51],
  [75.42, 99.45],
])
  beds.push([l, 34.81, r, 35.72]);

export function evolv1Level(x, z) {
  const [u, v] = site.local(x, z);
  for (const [l, t, r, b] of beds) {
    if (u >= l && u <= r && v >= t && v <= b)
      return Math.min(u - l, r - u, v - t, b - v) < 0.13 ? 0.12 : 0.082;
  }
  for (const [l, t, r, b, , height] of walks)
    if (u >= l && u <= r && v >= t && v <= b) return height;
}

const concrete = 0xccc9be;
const stripe = 0xf0eeea;

export function approaches(mesh, at, road) {
  function surface(l, t, r, b, skin = "concrete", height = 0.031, cols = 1, rows = 1) {
    const dx = (r - l) / cols,
      dz = (b - t) / rows;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const x = l + i * dx,
          z = t + j * dz;
        mesh.quad(at(x, z + dz), at(x + dx, z + dz), at(x + dx, z), at(x, z), height, height, skin);
      }
  }
  function plot(l, t, r, b) {
    const border = (d) => [at(l + d, t + d), at(l + d, b - d), at(r - d, b - d), at(r - d, t + d)];
    const outer = border(0),
      inner = border(0.13);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      mesh.wall(outer[i], outer[j], -0.02, 0.12, concrete);
      mesh.quad(outer[i], outer[j], inner[j], inner[i], 0.12, 0.12, concrete);
      mesh.wall(inner[j], inner[i], 0.082, 0.12, concrete);
    }
    mesh.quad(...inner, 0.082, 0.082, "mulch");
  }
  function stalls(l, r, n) {
    for (let i = 0; i <= n; i++) {
      const x = l + (i * (r - l)) / n;
      surface(x - 0.043, 37.86, x + 0.043, 43.09, stripe, 0.026);
    }
  }
  function access(l, r, lanes) {
    for (const [x, z] of lanes) surface(x - 0.66, z, x + 0.66, z + 1.24, "access", 0.025);
    for (const x of [l, r]) {
      surface(x - 0.04, 37.86, x + 0.04, 43.09, stripe, 0.026);
      for (let i = 0; i < 7; i++) {
        const z = 37.9 + 0.68 * i;
        mesh.quad(
          at(x + 0.045, z + 0.1),
          at(x + 1.48, z + 0.94),
          at(x + 1.48, z + 0.84),
          at(x + 0.045, z),
          0.026,
          0.026,
          stripe,
        );
      }
      surface(x + 1.49, 37.86, x + 1.57, 43.09, stripe, 0.026);
    }
  }

  for (const walk of walks) surface(...walk);
  for (const bed of beds) plot(...bed);

  // The mapped lot begins on a slight diagonal south of the sidewalk.
  for (const [x, u] of [
    [-15.7, 64.8],
    [71.6, 104],
  ]) {
    const back = (a) => at(a, 39.06 - a * 0.01145);
    road?.polygon([at(x, 37.78), back(x), back(u), at(u, 37.78)], 0.014);
  }
  stalls(-15.2, 49.78, 23);
  stalls(86.43, 103.69, 6);
  access(50.58, 58.59, [
    [53.64, 41.71],
    [56.79, 41.71],
    [61.76, 41.71],
  ]);
  access(76.83, 84.66, [
    [75.25, 41.71],
    [79.91, 41.71],
    [83.07, 41.71],
  ]);
  for (const x of [55.25, 63.41, 73.68, 81.48])
    surface(x - 0.04, 37.86, x + 0.04, 43.09, stripe, 0.026);
}
