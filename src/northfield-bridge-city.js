import { tileSize, wayID } from "./city-plan.js";
import { worldPoint, joins, carriageways } from "./northfield-bridge.js";

// Retain the original far ends of every through road and walk. Filtering
// only the rendered ribbons leaves map navigation and track data intact.
const tails = new Map([
  [2361886803, [2, joins.westSouth]],
  [1961582455, [14, joins.westNorthWalk]],
  [3844400435, [6, joins.westSouthWalk]],
  [2326923735, [-4]],
  [1272314971, [-4, joins.eastSouth]],
  [1601580543, [2, joins.eastNorth]],
  [1431161035, [-6]],
  [4017564295, [-8, joins.eastSouthWalk]],
  [291543087, [-12]],
  [92214251, [2, carriageways[0]]],
  [310263455, [-4, carriageways[1]]],
  [3746189451, [4, carriageways[2]]],
  [667695719, [-2, carriageways[3]]],
]);
const replaced = new Set([
  3344225431, 1593590007, 2720002139, 3421249631, 2047231935, 998339375, 1740243927,
]);

export function northfieldApproaches(key, rows) {
  if (key !== "3_-7" && key !== "4_-7" && key !== "4_-8") return rows;
  const origin = key.split("_").map((n) => tileSize * Number(n));
  return rows.map((row) => {
    const id = wayID(row);
    if (replaced.has(id)) return null;
    const part = tails.get(id);
    if (!part) return row;
    const [count, pair] = part;
    const end = pair ? worldPoint(pair[0].map((v, i) => (v + pair[1][i]) / 2))
      .map((v, i) => (v - origin[i]) * 10) : [];
    return count > 0
      ? [...row.slice(0, count + 1), ...end]
      : [row[0], ...end, ...row.slice(count)];
  });
}
