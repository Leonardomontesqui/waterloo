import { axes, onPlan } from "./plan.js";

const site = axes(1154.93, 1309.89, 0.071);
const deck = 2.918;
const rise = deck - 0.16;

// The garage roof continues under all three wings to the Erb terrace.
// prettier-ignore
const outline = [
  [-34.58,-59.35],[33.01,-62.01],[33.01,-46.132],[47.241,-46.132],
  [47.241,-29.21],[49.098,-29.21],[49.098,-26],[47.241,-26],
  [47.241,2.385],[33.41,2.385],[33.41,4.79],[-10.848,4.79],
  [-10.848,-24.64],[-30.967,-25.649],[-31.14,-30.53],[-36.65,-30.35],
  [-37.18,-54.36],[-34.19,-54.48],
];

export function marslandLevel(x, z) {
  if (x < 1113 || x > 1205 || z < 1244 || z > 1321) return;
  const [u, v] = site.local(x, z);
  if (u >= 33.01 && u <= 42.21 && v >= -62.01 && v <= -46.132)
    return deck + (rise * (v + 46.132)) / 15.878;
  if (u >= 47.241 && u <= 49.098 && v >= -26 && v <= 1.355)
    return deck - (rise * (v + 26)) / 27.355;
  if (v >= 4.79 && v <= 9.53) {
    const run = (v - 4.79) / 4.74;
    if (Math.abs(u + 7.582 + 2.731 * run) < 1.134)
      return deck - rise * run;
  }
  if (onPlan(u, v, outline)) return deck;
}

export function marslandName(x, z) {
  if (x < 1110 || x > 1205 || z < 1244 || z > 1322) return;
  const [u, v] = site.local(x, z);
  if (u > -41 && u < -11.1 && v > -20 && v < 8.3)
    return "Waterloo Memorial Park";
  if (onPlan(u, v, outline)) return "Marsland Centre";
}

export const memorialFlags = [
  [...site.point(-24.196, -7.497), 8.722],
  [...site.point(-27.152, -7.453), 8.837],
];

const benches = [
  [-30.005, -4.799, 0.16, Math.PI / 2 + 0.172],
  [-29.828, -2.914, 0.16, Math.PI / 2 - 0.193],
  [-22.974, -5.338, 0.16, -Math.PI / 2 - 0.156],
  [-22.807, -3.466, 0.16, -Math.PI / 2 + 0.145],
  [4.218, -24.165, deck, Math.PI],
  [28.391, -24.165, deck, Math.PI],
  [7.639, 0.594, deck, 0],
  [23.272, 0.594, deck, 0],
].map(([u, v, level, a], index) => {
  const [x, z] = site.point(u, v);
  const angle = site.angle + a;
  return {
    id: "BMO/" + index,
    x,
    z,
    y: level + 0.4785,
    angle,
    approach: [x + 0.79 * Math.sin(angle), z + 0.79 * Math.cos(angle), level],
  };
});

export function marslandSeatNear(x, z, y) {
  if (x < 1122 || x > 1186 || z < 1279 || z > 1313) return;
  let closest;
  let distance = 0.61 ** 2;
  for (const seat of benches) {
    const [u, v, level] = seat.approach;
    if (Math.abs(y - level) > 0.27) continue;
    const d = (u - x) ** 2 + (v - z) ** 2;
    if (d < distance) {
      distance = d;
      closest = seat;
    }
  }
  return closest;
}

export const marslandShrubs = [
  [2.644, 0.856, 0.39, deck + 0.5],
  [12.113, 0.898, 0.41, deck + 0.5],
  [20.454, 0.912, 0.4, deck + 0.5],
  [29.776, 0.835, 0.38, deck + 0.5],
  [-25.232, -12.737, 0.73],
  [-24.566, -14.25, 0.71],
  [-20.906, 1.447, 0.56],
  [-20.19, 2.008, 0.49],
  [-21.734, 2.936, 0.55],
  [-22.166, 2.198, 0.5],
  [-14.739, -14.799, 0.76],
  [-13.582, -15.208, 0.7],
  [-12.892, -14.522, 0.62],
  [44.491, -59.838, 0.61],
  [46.016, -59.211, 0.7],
  [47.639, -59.384, 0.57],
].map(([u, v, scale, y = 0.12], i) => [
  ...site.point(u, v),
  1.71 * i,
  scale,
  null,
  y,
]);
