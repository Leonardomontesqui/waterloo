import { axes, onPlan } from "./plan.js";
import { paving } from "./king-university-walls.js";
import { trimTile } from "./city-overlap.js";

// The street plan uses the junction as its origin. The GLB is centred
// farther south to keep both end crossings in the same viewing radius.
export const kingUniversity = axes(1628, 185, 0);
export function kingUniversityLevel(x, z) {
  if (x < 1498 || x > 1710 || z < 111 || z > 423) return;
  const u = x - 1628, v = z - 185;
  for (const row of paving) {
    if (u < row[1] || v < row[2] || u > row[3] || v > row[4]) continue;
    if (onPlan(u, v, row[5])) return row[0];
  }
}

// Match only the centre lines replaced by the new road. Side streets,
// pedestrian links, vehicle paths and the map still use the original tile.
const arterial = (row) => row[0] === 2;
const roads = {
  "3_0": [
    [1500, 174.2, arterial], [1565.4, 175.6, arterial], [1583.5, 176.2, arterial],
    [1584.9, 338.8, arterial], [1594.9, 294.6, arterial],
  ],
  "4_0": [
    [1633.6, 176.7, arterial], [1641.5, 157.6, arterial], [1609.6, 250.3, arterial],
    [1620.3, 176.6, arterial], [1707.8, 177.3, arterial],
  ],
  "3_1": [[1555.9, 418.9, arterial], [1555.4, 411.1, arterial]],
};

export function kingUniversityTile(key, data) {
  return roads[key] ? trimTile(key, data, { roads: roads[key] }) : data;
}
