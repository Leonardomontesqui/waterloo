import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";

export const hallSite = axes(-2214, -495, 0.143);

const yard = [3];
for (const [u, v] of [
  [-62.674, -34.282], [-59.1, -32.53], [-54.62, -31.44], [-49.07, -31.62],
  [-50.42, -37.29], [21.86, -57.93], [24.31, -53.92], [25.81, -45.12],
  [23.38, -39.01], [20.29, -35.66], [14.31, -35.42], [9.73, -34.28],
  [7.87, -29.48], [7.87, -23.17], [-5.63, -23.17], [-10.6, -27.86],
  [-15.64, -28.95], [-21.32, -28.61], [-46.19, -22.37], [-51.24, -23.89],
  [-57.81, -24.66], [-61.23, -23.14], [-64.527, -21.414],
]) {
  const [x, z] = hallSite.point(u, v);
  yard.push((x + 2400) * 10, (z + 800) * 10);
}

export function columbiaHallTile(key, data) {
  if (key !== "-6_-2") return data;
  const r = data.r.filter((row) => wayID(row) !== 117066639);
  const a = data.a.map((row) => wayID(row) === 1929621603 ? yard : row);
  return { ...data, r, a };
}

export function columbiaHallLot(x, z) {
  if (x < -2281 || x > -2171 || z < -558 || z > -485) return false;
  const [u, v] = hallSite.local(x, z);
  if (v < -20) return v > -44.2 - u * 0.29 && u < 27;
  if (u < -36) return u > -39.1;
  if (v <= 2.6) return u < 37;
  return (u > -22.4 && u < 8.6) || (u > 21.9 && u < 25.1);
}

export function columbiaHallPlanting(spots, limit) {
  for (const [u, v, size] of [
    [-49.6, -12.51, 1.06], [-43.02, -17.65, 0.89], [-45.84, -6.31, 1.13],
    [-54.24, -16.42, 0.92], [-51.39, -4.81, 0.78], [17.63, 4.39, 0.84],
    [27.19, 4.73, 0.74], [33.81, 4.04, 0.63],
  ]) {
    if (spots.length >= limit) break;
    spots.push([...hallSite.point(u, v), size, true]);
  }
}
