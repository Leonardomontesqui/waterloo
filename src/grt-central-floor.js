import { axes, onPlan } from "./plan.js";

// Along Victoria towards King, measured from the Route 6 layover.
export const central = axes(2398.44, 3482.93, 0.74777405);
export const seat = [-0.24, 10.76];
export const deck = 0.11;
export const drop = 0.034;
export const kerb = (u) =>
  u < -1.27 ? 1.58593 - 0.010031 * u : 1.58642 - 0.009642 * u;

// Station, building-side edge, elevation. The shelter sits in the recess at 1 Victoria.
export const sidewalk = [
  [-32.62, 11.97, drop], [-30.68, 11.32, deck], [-25.3, 9.46, deck],
  [-25.21, 8.67, deck], [-14.9, 9.2, deck], [-14.8, 12.2, deck],
  [-11.29, 12.36, deck], [-11.16, 9.36, deck], [-3.84, 9.78, deck], [-3.73, 14.29, deck],
  [-1.27, 13.94, deck], [2.12, 13.32, deck], [5.54, 13.76, deck],
  [9.41, 17.8, deck], [11.1, 18.4, drop], [14.61, 18.4, drop],
];
export const corner = [
  [14.61, kerb(14.61)], [16.16, kerb(16.16)], [17.67, 1.63],
  [18.99, 2.27], [20.07, 3.46], [20.6, 4.87], [20.84, 6.72],
  [20.66, 13.31], [20.54, 18.4], [14.61, 18.4],
];

// King at Victoria, Region of Waterloo 2024 air photos and GRT Central
// Station plan. u follows each bus, d goes from the bus centre to the curb.
// The northbound island narrows between King's asphalt and the ION strip.
export const north = axes(2436.14, 3483.02, -2.37153864 - Math.PI / 2);
export const south = axes(2441.34, 3498.31, 0.69166619 - Math.PI / 2);
export const island = [
  [-18.48845, 0.25548, drop], [-16, 0.595], [-13.5, 0.901], [-11, 1.149],
  [-9, 1.343], [-7, 1.495], [-5, 1.643], [-3, 1.745], [-0.008484, 1.738319],
  [2, 1.68], [3.825, 1.632], [5.81, 1.624], [7.76, 1.825],
  [8.85, 2.03], [10.43, 2.346, drop], [11.182, 2.481, drop],
].map(([u, curb, y = deck]) => [
  u, curb, Math.max(2.8342 + 0.081889 * u, 2.6369 + 0.133471 * u), y,
]);

// Match the last flare of the Route 6 corner and run to the facade of 1 Victoria.
export const kingWalk = [-18.54834, -17, -14, -11, -8, -5, -2, 1, 4, 7, 10, 13, 16, 19, 20.96]
  .map((u, i, rows) => [
    u, 1.54472 + 0.001681 * u, 7.48947 - 0.009818 * u,
    i === 0 || i === rows.length - 1 ? drop : deck,
  ]);
export const link = [
  ...corner.slice(-2).map(([u, d]) => central.point(u, d)),
  south.point(kingWalk[0][0], kingWalk[0][2]), south.point(kingWalk[0][0], kingWalk[0][1]),
];

function kingLevel(x, z, frame, rows) {
  const [u, d] = frame.local(x, z);
  if (u < rows[0][0] || u > rows.at(-1)[0]) return;
  for (let i = 1; i < rows.length; i++) {
    const [b, l, r, h] = rows[i];
    if (u > b) continue;
    const [a, left, right, y] = rows[i - 1];
    const f = (u - a) / (b - a);
    if (d >= left + f * (l - left) && d <= right + f * (r - right)) return y + f * (h - y);
    return;
  }
}

export function centralLevel(x, z) {
  if (x < 2375 || x > 2455 || z < 3470 || z > 3521) return;
  if (x > 2421) {
    const level = kingLevel(x, z, north, island) ?? kingLevel(x, z, south, kingWalk);
    if (level !== undefined) return level;
    if (onPlan(x, z, link)) return drop;
  }
  const [u, d] = central.local(x, z);
  if (u >= corner[0][0]) return onPlan(u, d, corner) ? drop : undefined;
  if (u < sidewalk[0][0] || d < kerb(u)) return;
  for (let i = 1; i < sidewalk.length; i++) {
    const [b, right, top] = sidewalk[i];
    if (u > b) continue;
    const [a, left, y] = sidewalk[i - 1];
    const t = (u - a) / (b - a);
    if (d <= left + t * (right - left)) return y + t * (top - y);
    return;
  }
}

export function centralSeatNear(x, z, y) {
  if (x < 2403 || x > 2408 || z < 3488 || z > 3493 || Math.abs(y - deck) > 0.1) return;
  const [u, d] = central.local(x, z);
  if (Math.abs(u - seat[0]) > 0.91 || d > seat[1] || d < seat[1] - 1.15) return;
  const side = u < seat[0] ? -1 : 1;
  const [sx, sz] = central.point(seat[0] + side * 0.43, seat[1]);
  return {
    id: "Central/" + side,
    x: sx, z: sz, y: deck + 0.455,
    angle: central.angle + Math.PI, approach: [x, z, y],
  };
}
