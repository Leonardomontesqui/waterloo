import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";

export function rtCommunityGround(key, areas) {
  if (key !== "-1_-3") return areas;
  const lawn = areas.some(row => wayID(row) === 480635387);
  const ground = [];
  for (const row of areas) {
    const id = wayID(row);
    if (id === 3412527083) continue;
    if (lawn && id === 4058731911) {
      // West edge of the second lawn, intersecting the two meadow runs in tile decimetres.
      ground.push([...row.slice(0, 13), 1004.206727, 2010.783048, 1436.129481, 1147.626413, ...row.slice(23)]);
    } else ground.push(row);
  }
  return ground;
}

export function rtCommunityLot(x, z) {
  return (x > -146 && x < -118 && z > -1077 && z < -1052) ||
    (x > -140 && x < -96 && z > -1046 && z < -1021) ||
    (x > -44 && x < -27 && z > -978 && z < -960);
}

export function rtCommunityPlanting(spots, limit) {
  for (const tree of [
    [-161.61, -1078.47, 0.74, true], [-155.53, -1070.63, 1.07, true],
    [-150.29, -1078.27, 0.81, true], [-150.48, -1055.61, 0.62, true],
    [-30.42, -983.91, 0.58],
  ]) {
    if (spots.length >= limit) break;
    spots.push(tree);
  }
}

// The path runs in the same frame as the landing at Cora's west door.
export const rtPatio = axes(-109.2, -1046.9, Math.atan2(6.4, 20.5));
export const rtTables = [
  [-28.61, 11.07], [-9.06, 15.01], [-5.69, 14.93], [6.76, 10.17], [6.76, 14.24],
].map(([u, v]) => axes(...rtPatio.point(u, v), rtPatio.angle));

export const rtPicnic = [
  axes(-40.28, -972.68, 1.49),
  axes(-35.95, -974.58, 1.503),
  axes(-36.84, -969.83, 1.419),
];

export function rtCommunitySeat(x, z, y) {
  if (x < -136 || x > -33 || z < -1042 || z > -967 || Math.abs(y) > 0.17) return;
  const wood = z > -977;
  const tables = wood ? rtPicnic : rtTables;
  for (let i = 0; i < tables.length; i++) {
    const frame = tables[i];
    const [u, v] = frame.local(x, z);
    const side = v > 0 ? 1 : -1;
    const across = !wood && Math.abs(u) > Math.abs(v);
    const a = across ? Math.sign(u) : 0, b = across ? 0 : side;
    const along = wood ? (u > 0 ? 0.49 : -0.49) : 0;
    if ((u - along - a * 1.31) ** 2 + (v - b * 1.31) ** 2 > 0.36 ** 2) continue;
    const [sx, sz] = frame.point(along + a * 0.71, b * (wood ? 0.687 : 0.71));
    const slot = wood ? 4 * rtTables.length + (u > 0 ? 1 : 0) + (v > 0 ? 2 : 0) : across ? 1 + a : 2 + b;
    return {
      id: "Hagey/" + (4 * i + slot), x: sx, z: sz, y: wood ? 0.464 : 0.474,
      angle: frame.angle + Math.atan2(-a, -b),
      approach: [x, z, y],
    };
  }
}
