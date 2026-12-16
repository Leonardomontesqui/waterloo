import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";

export const wesSite = axes(-62.35, -1181.1, -2.287);

export function wesGrahamTile(key, data) {
  if (key !== "-1_-3") return data;
  return { ...data, r: data.r.filter((row) => wayID(row) !== 125390187) };
}

export function wesGrahamLot(x, z) {
  if (x < -103 || x > 8 || z < -1223 || z > -1114) return false;
  const [u, v] = wesSite.local(x, z);
  if (v < -47) return (u > -32 && u < -28 && v > -61.5) || (u > -16 && u < 21 && v > -51.8);
  if (u > 50) return u < 65 && Math.abs(v + (u - 35) * 0.88) < 1.9;
  return v < 7.3 && u > -54;
}

export function wesGrahamPlanting(spots, limit) {
  for (const [u, v, size] of [
    [-31.9, 1.79, 0.81], [-23.75, 1.77, 1.03], [-15.9, 2.25, 0.72],
    [17.56, 2.48, 0.55], [27.87, 1.24, 0.94], [41.18, -7.42, 0.52],
    [-5.21, -46.23, 0.64], [10.76, -46.25, 0.62],
  ]) {
    if (spots.length >= limit) return;
    spots.push([...wesSite.point(u, v), size]);
  }
}
