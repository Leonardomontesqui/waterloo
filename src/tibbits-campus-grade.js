import { tibbits, threshold } from "./tibbits-campus-plan.js";

export const walk = 0.019;
export const porch = -8.7;
export const toe = -2.25;
export const half = (threshold + walk) / 2;
export const flights = [[93.5, 102.25], [105.6, 109.1]];
export const risers = [-3.05, -3.46, -3.87, -5.68, -6.09, -6.5, -6.91];
export const rise = (threshold - walk) / risers.length;
export const beds = [[59.9, 62.2], [76.5, 93.5], [102.25, 105.6], [109.1, 116.1]];
export const ramp = { turn: 62.2, west: 64.65, east: 74, end: 76.5, inner: -6.6, outer: -4.35 };
export const soilEdge = 0.18;
export function curb(u, v, island) {
  return island
    ? 0.89 + 0.59 * (u - ramp.west) / (ramp.end - ramp.west)
    : 0.54 + 0.96 * (v - toe) / (porch - toe);
}

// The player and the rasterized nose of each step must cross the same line.
const cuts = flights.map(([l, r]) => risers.map((v) => {
  const [x, z] = tibbits.point(l, v).map(Math.fround);
  const [a, b] = tibbits.point(r, v).map(Math.fround);
  return [x, z, (b - z) / (a - x)];
}));

export function tibbitsLevel(x, z) {
  if (x < 2233 || x > 2291 || z < 145 || z > 164) return;
  const [u, v] = tibbits.local(x, z);
  if (u < 59.9 || u > 116.1 || v > 0.65 || v < -15.35) return;
  if (v < -12.45 && u > 96.7 && u < 102.15) return;
  if (v <= porch) return threshold;
  if (v >= toe) return walk;
  for (let i = 0; i < flights.length; i++) {
    if (u < flights[i][0] || u > flights[i][1]) continue;
    let n = 0;
    for (const [a, b, tangent] of cuts[i]) {
      if (z > b + (x - a) * tangent) break;
      n++;
    }
    return walk + rise * n;
  }
  const { turn, west, east, end, inner, outer } = ramp;
  const inRamp = u >= turn && u <= end;
  if (inRamp) {
    if (u <= west) return half;
    const delta = (half - walk) * Math.min(1, (u - west) / (east - west));
    if (v <= inner) return half + delta;
    if (v >= outer) return half - delta;
  }
  const [l, r] = inRamp ? [west, end] : beds.find(([a, b]) => u >= a && u <= b);
  const lip = Math.min(u - l, r - u, v - (inRamp ? inner : porch), (inRamp ? outer : toe) - v);
  return curb(u, v, inRamp) - (lip < soilEdge ? 0 : 0.072);
}
