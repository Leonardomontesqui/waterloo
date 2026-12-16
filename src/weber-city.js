import { tileSize, wayID } from "./city-plan.js";
import { weberEnds, weberPoint } from "./weber-bridge.js";

const [west, east] = weberEnds;
const cuts = new Map([
  [2144754135, [west[0], 7]],
  [3194785763, [west[1], 3]],
  [1641538575, [west[2], 9]],
  [3019541499, [east[0], 0]],
  [836911839, [east[1], 0]],
  [3739755911, [east[2], 11]],
]);
const span = new Set([3485938763, 3434339079, 2393199887]);

export function weberTile(key, data) {
  if (key !== "2_-6" && key !== "3_-6" && key !== "3_-5") return data;
  const [ox, oz] = key.split("_").map((n) => +n * tileSize);
  const r = [];
  for (const row of data.r) {
    const id = wayID(row);
    if (span.has(id)) continue;
    const cut = cuts.get(id);
    if (!cut) {
      r.push(row);
      continue;
    }
    const [end, keep] = cut;
    const [x, z] = weberPoint(end);
    const join = [(x - ox) * 10, (z - oz) * 10];
    r.push(
      keep
        ? [...row.slice(0, keep), ...join]
        : [row[0], ...join, ...row.slice(3)],
    );
  }
  return { ...data, r };
}
