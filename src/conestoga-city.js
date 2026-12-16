import { trimTile } from "./city-overlap.js";
import { asset } from "./asset.js";
import { onPlan } from "./plan.js";
import { tileSize } from "./city-plan.js";

const lot = [
  [2398, -2297],
  [2476, -2297],
  [2528, -2326],
  [2559, -2343],
  [2580, -2341],
  [2605, -2332],
  [2636, -2292],
  [2640, -2295],
  [2642, -2321],
  [2727, -2291],
  [2744, -2195],
  [2727, -2186],
  [2721, -2167],
  [2746, -2136],
  [2754, -2102],
  [2770, -2016],
  [2799, -1852],
  [2621, -1721],
  [2567, -1683],
  [2510, -1668],
  [2408, -1722],
  [2346, -1797],
  [2330, -1866],
  [2342, -1950],
  [2374, -2046],
  [2385, -2116],
  [2391, -2214],
];

export const conestogaLot = (x, z) =>
  x >= 2330 && x <= 2806 && z >= -2343 && z <= -1668 && onPlan(x, z, lot);

export function conestogaTile(key, data) {
  if (!/^[567]_-[56]$/.test(key)) return data;
  if (key === "6_-6")
    data = trimTile(key, data, { buildings: [[2471.2, -2074.1]] });
  if (key === "6_-5")
    data = trimTile(key, data, { buildings: [[2563.7, -1897.7]] });
  const [ox, oz] = key.split("_").map((n) => Number(n) * tileSize);
  const inside = (u, v) => conestogaLot(ox + u / 10, oz + v / 10);
  function inLot(row) {
    let x = 0,
      z = 0;
    for (let i = 1; i < row.length; i += 2) {
      x += row[i];
      z += row[i + 1];
    }
    const n = (row.length - 1) / 2;
    return inside(x / n, z / n);
  }
  function keepRoad(r) {
    if (r[0] !== 5 && r[0] !== 7) return true;
    const atGate = inside(r[1], r[2]) || inside(r.at(-2), r.at(-1));
    return r[0] === 5 ? !inLot(r) && !atGate : !inLot(r) || !atGate;
  }
  return {
    ...data,
    a: data.a.filter((r) => r[0] !== 3 || !inLot(r)),
    r: data.r.filter(keepRoad),
  };
}

export async function conestogaPaving(key, street) {
  if (!/^[56]_-[56]$/.test(key) && key !== "7_-5") return street;
  const [roads, lot] = await Promise.all([
    street,
    fetch(asset("/city/conestoga/" + key + ".json"))
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
  ]);
  return mergeMallPaving(roads, lot);
}

export function mergeMallPaving(roads, lot) {
  if (!lot) return roads;
  if (!roads) return { ...lot, ways: [] };
  const surfaces = roads.surfaces.slice();
  lot.surfaces.forEach((layer, i) => {
    if (layer.length) surfaces[i] = (surfaces[i] ?? []).concat(layer);
  });
  return { ...roads, surfaces, mallTrees: lot.mallTrees };
}
