import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";

export const shoppingSite = axes(-1873, -626, 0.1064);

// The former paths through the shop windows are replaced with one apron
// around the full L. The two perimeter service roads end at the new drives.
const walks = new Set([
  2660092899, 3746798819, 895166151, 1049168851, 3529376675,
  3964932535, 622240495, 695214195, 1896468227, 1932204419,
  2057220639, 3187797967, 1835308291, 3994578879, 3512407619,
  1442237203, 2873560215, 2794028399, 357392827, 3128874899,
  3948300087, 1062130063,
]);

// Aerial edge of the delivery yard and connected parking lots.
const lot = [3];
for (const [u, v] of [
  [-102.6, -36.7], [45.2, -88.2], [51.7, -94.7], [63.333, -96.942], [63.106, -85.582],
  [57.7, -81.9], [55.72, -76.22], [55.72, -7.4], [63.229, -6.321], [62.874, 10.939],
  [58.9, 9.55], [56.61, 9.83], [56.61, 73.9], [55.25, 74.64], [50.66, 74.64],
  [50.66, 76.56], [62.432, 81.551], [62.108, 95.134], [58.92, 89.39], [52.68, 87.83],
  [51.76, 131.4], [48.69, 136.21], [43.39, 136.28], [7.25, 132.49], [6.32, 140.4],
  [-5.84, 138.91], [-5.14, 132.21], [-12.37, 131.69], [-17.18, 126.94], [-53.5, 122.52],
  [-56.75, 123.3], [-59.94, 132.53], [-71.7, 131.12], [-73.07, 125.54], [-102.28, 121.9],
  [-108.12, 115.52], [-111.28, 104.38],
]) {
  const [x, z] = shoppingSite.point(u, v);
  lot.push((x + 2000) * 10, (z + 800) * 10);
}
const oldLots = new Set([3526150867, 3485335415, 4279066115, 3436116587, 2671948523, 4037466559, 23423219]);

export function laurelShoppingTile(key, data) {
  if (key !== "-5_-2") return data;
  const r = [];
  for (const row of data.r) {
    const id = wayID(row);
    if (walks.has(id)) continue;
    if (id === 3963857759) r.push([row[0], ...row.slice(3, -2)]);
    else if (id === 343214395) r.push(row.slice(0, -2));
    else r.push(row);
  }
  const a = data.a.filter((row) => !oldLots.has(wayID(row)));
  a.push(lot);
  return { ...data, r, a };
}

export function laurelShoppingLot(x, z) {
  if (x < -1995 || x > -1793 || z < -733 || z > -480) return false;
  const [u, v] = shoppingSite.local(x, z);
  if (u < -112 || u > 63.8 || v < -99) return false;
  if (v < 0) return u > 49 ? v < -78 || v > -10 : v > -74 - u * 0.35;
  if (u > 57.2) return v < 13 || (v > 78 && v < 97);
  if (v < 122 || (u > -16 && v < 141)) return true;
  return u < -55 ? u > -78 && v < 134 : v < 127 + (u + 17) * 0.12;
}

// Each row gives the divider, first regular stall, count, sides and any accessible pair.
export const shoppingRows = [
  [-53.55, 15.55, 21, 0], [-35.1, 20.9, 19, 0, true], [-16.9, 22.08, 19, 0],
  [1.38, 21.89, 18, 0, true], [19.55, 17.6, 20, 0], [37.85, 14.65, 20, 0],
  [56.1, 10.72, 22, -1], [-72.19, 40.71, 14, 1],
  [-53.16, 90.38, 10, 0], [-34.94, 89.87, 11, 0], [-16.84, 88.8, 12, -1],
];
export const stallWidth = 2.78, stallDepth = 5.42;

export function laurelShoppingParking(colors) {
  const batches = [{ type: 0, poses: [] }, { type: 1, poses: [] }];
  for (const [row, side, i, type, color] of [
    [0, -1, 0, 0, 3], [0, 1, 4, 1, 1], [0, -1, 14, 0, 5], [1, -1, 2, 0, 4],
    [1, 1, 10, 1, 6], [2, 1, 1, 0, 0], [3, -1, 8, 1, 2], [3, 1, 3, 0, 5],
    [4, 1, 6, 0, 4], [5, -1, 1, 1, 0], [6, -1, 9, 0, 1], [7, 1, 3, 0, 2],
    [8, 1, 1, 0, 5], [9, -1, 5, 1, 1],
  ]) {
    const [u, v] = shoppingRows[row];
    const [x, z] = shoppingSite.point(u + side * stallDepth / 2, v + (i + 0.5) * stallWidth);
    const angle = shoppingSite.angle + (i % 3 ? side : -side) * Math.PI / 2;
    batches[type].poses.push([Math.fround(x), Math.fround(z), angle, 1, colors[color % colors.length]]);
  }
  return batches;
}
