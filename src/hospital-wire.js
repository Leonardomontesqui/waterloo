import { unionContacts } from "./allen-wire.js";
import { hospital, hospitalHeight } from "./hospital-platform.js";
import { hospitalRails } from "./ion-hospital-route.js";
import { wireBuilder } from "./king-wire.js";

const { point, angle } = hospital;

// Mast stations and twin lamp heights from the 2018 CanElevation returns.
// The close pairs north of Mount Hope anchor adjacent tension lengths.
const supports = [
  [-206.77, 2.19],
  [-163.67, 2.1],
  [-159.73, 2.05],
  [-110.15, 2.03],
  [-105.7, 2.04],
  [-82.58, 1.59],
  [-48.65, 0.56, 11.7],
  [-44.72, 0.47],
  [-14.56, 0.04],
  [13.38, 0],
  [76.54, 0],
  [85.66, 0, 11.38],
  [113.21, -0.05, 11.36],
  [132.25, 0.06],
  [148.16, 0.21, 11.54],
  [178.56, 0.56, 11.68],
  [187.84, 0.58],
  [202.38, 0.62, 11.64],
  [228.45, 0.76, 11.81],
  [275.64, 0.72, 10.3],
  [319.4, 0.72, 10.26],
  [368.42, 0.72, 10.3],
  [392.36, 0.72, 11.74],
];

// Each row locates a King signal and the cross-street signal on that
// corner, followed by their arm lengths. Only Pine has a fourth approach.
const mountHope = [
  [-10.38, -71.25, 0, 0, 3.08, 0],
  [12.76, -74.48, 12.91, -69.96, 2.88, 5.63],
  [-10.4, -56.24, 0, 0, 3.36, 0],
  [12.88, -54.91, 12.77, -58.44, 6.06, 5.15],
];
const pine = [
  [-11.46, 85.43, -12.21, 89.16, 3.65, 6.8],
  [11.47, 85.33, 12.26, 89.84, 5.08, 6.25],
  [-11.37, 109.12, -12.12, 103.91, 3.84, 7.32],
  [13.46, 112.08, 16.81, 102.34, 6.34, 5.36],
];
const entrance = [
  [-10.65, 148.07, 0, 0, 3.93, 0],
  [12.94, 147.56, 12.97, 152.78, 3.15, 4.84],
  [-10.58, 171.69, 0, 0, 3.79, 0],
  [13.08, 175.43, 13.24, 163.68, 6.23, 6.06],
];
const garage = [
  [-11.39, 233.65, 0, 0, 3.39, 0],
  [13.13, 233.88, 13.14, 237.31, 3.41, 7.81],
  [-11.52, 255.17, 0, 0, 6.82, 0],
  [13.02, 255.65, 13.1, 251.28, 6.65, 5.22],
];

export function hospitalWire(group, edges, map) {
  const kit = wireBuilder(group, edges, map);
  const last = unionContacts();
  let index = 1, diverging;
  for (const [s, r, height] of supports) {
    while (index < hospitalRails.length - 1 && hospitalRails[index][0] < s) index++;
    const a = hospitalRails[index - 1], b = hospitalRails[index];
    const t = (s - a[0]) / (b[0] - a[0]);
    const rail = (i) => a[i] + (b[i] - a[i]) * t - r;
    const p = point(s, r), base = hospitalHeight(...p);
    kit.carry(last, p, angle, rail(1), rail(2), height, base, base ? 0.105 : 0.15);
    if (s === 275.64) diverging = last[1];
    if (s === 319.4) kit.conductor(diverging, last[0]);
  }
  const post = point(258.09, 0.72);
  kit.mast(post, 7.1, 0.12, 0.024);
  function junction(name, s, corners, north, south) {
    const arms = corners.map(([u, a, v, b, w, e]) => [u, a - s, v, b - s, w, e]);
    kit.junction(name, point(s), angle, arms, north, south);
  }
  junction("kingMountHope", -64.32, mountHope, point(-82.58, 1.59), point(-48.65, 0.56));
  junction("kingPine", 96.06, pine, point(85.66), point(113.21, -0.05));
  junction("kingHospital", 157.61, entrance, point(148.16, 0.21), point(178.56, 0.56));
  junction("kingGarage", 245.22, garage, point(228.45, 0.76), post);
  kit.finish("King West overhead and signals");
}

// South of the crossover the masts divide tracks on 4.27 m centres.
const kci = [
  [418.48, 0.83, 11.41],
  [457.56, 0.86, 10.24],
  [489.26, 0.9, 10.31],
  [520.75, 1.01, 10.35],
  [553.74, 1.38, 10.37],
  [585.79, 1.76, 10.28],
  [617.74, 2.16, 10.33],
];
const wellington = [
  [647.04, 2.54, 11.84],
  [669.39, 2.82, 11.63],
  [710.97, 3.42, 10.36],
  [741.46, 4.19, 10.38],
  [775.58, 5.32, 10.37],
  [826.52, 7.02, 11.79],
  [876.87, 8.05, 11.79],
];
const school = [
  [-10.65, 391.83, 0, 0, 3.56, 0],
  [11.09, 391.83, 14.4, 397.64, 4.57, 5.8],
  [-10.69, 418.15, 0, 0, 3.89, 0],
  [10.78, 418.3, 13.51, 412.2, 4.32, 5.16],
];
const agnes = [
  [-6.82, 646.75, -12.12, 653.48, 2.72, 4.93],
  [12.77, 647.34, 0, 0, 4.01, 0],
  [-7.08, 668.32, -11.51, 665.48, 3.54, 5.17],
  [12.42, 667.77, 0, 0, 3.61, 0],
];
const wellingtonArms = [
  [-5.21, 827.72, -7.8, 834.63, 3.76, 5.35],
  [18.46, 829.09, 24.39, 850.38, 4.12, 5.23],
  [-2.97, 859.21, -6.37, 848.57, 3.71, 5.93],
  [19.43, 874.03, 23.52, 868.6, 5.8, 6.26],
];

export function kciWire(key, group, edges, map) {
  const first = key === "4_7";
  const kit = wireBuilder(group, edges, map);
  const [a, b] = first ? supports.at(-1) : kci.at(-1);
  const last = first
    ? [point(a, -1.41), point(a, 2.86)]
    : [point(a, b - 2.135), point(a, b + 2.135)];
  for (const [s, r, height] of first ? kci : wellington)
    kit.carry(last, point(s, r), angle, -2.135, 2.135, height);

  function junction(name, s, r, corners, north, south) {
    const arms = corners.map(([u, v, x, y, w, e]) => [u - r, v - s, x - r, y - s, w, e]);
    kit.junction(name, point(s, r), angle, arms, point(...north), point(...south));
  }
  if (first) {
    junction("kingKci", 405, 0.8, school, supports.at(-1), kci[0]);
  } else {
    junction("kingAgnes", 657.7, 2.7, agnes, wellington[0], wellington[1]);
    junction("kingWellington", 846, 7.6, wellingtonArms, wellington.at(-2), wellington.at(-1));
  }
  kit.finish(first ? "King at KCI" : "King at Agnes and Wellington");
}
