import { offsetLine } from "./ring-paving.js";

// Consecutive OSM ways on King West and the southern bus loops. The tangent beyond
// each cut keeps both asphalt edges identical even across streamed tiles.
const runs = [
  [2, [2166.703, 3172.13], [2189.7, 3199.1], [2197.6, 3209.4], [2236.3, 3256.1], [2250.1, 3269.3], [2270.8, 3292.8]],
  [2, [2177.273, 3163.507], [2203.6, 3196.6], [2257.2, 3262.8], [2410, 3446.9]],
  [7, [2213.9, 3237.8], [2234.3, 3263.5], [2250.5, 3281.7]],
  [7, [2257.9, 3251.5], [2259.2, 3253.1], [2268.3, 3263.8]],
  [4, [600.5, 6945.4], [668, 6947.3], [871.3, 6952.1], [882.1, 6953.3]],
  [4, [897, 6804.3], [886.2, 6680.6], [887.4, 6664.7]],
  [2, [701.9, 6595.3], [724, 6600.7], [892.5, 6643.2]],
  [3, [1872.1, 7659.3], [1889.2, 7734.6], [1904.2, 7798.6]],
  [3, [1904.2, 7798.6], [1952.6, 7787.2], [1980.5, 7782.8], [2000.4, 7780.9]],
  [3, [2000.4, 7780.9], [2023.8, 7781.2], [2053, 7784.5]],
  [3, [2269.9, 7817.6], [2273.8, 7818.1], [2386, 7834.3], [2431.2, 7840.8]],
  [3, [2486.4, 7847.5], [2532, 7854.8], [2581.1, 7862.5]],
];

const tiles = new Set(["1_16", "1_17", "2_16", "2_17", "4_19", "5_19", "6_19", "5_7", "5_8", "6_8"]);
const joins = new Map();
const id = (kind, p, q) =>
  kind + "/" + [...p, ...q].map((v) => Math.round(v * 10)).join("/");
for (const [kind, ...road] of runs) {
  for (let i = 1; i < road.length - 1; i++) {
    const a = road[i - 1],
      b = road[i],
      c = road[i + 1];
    joins.set(id(kind, b, a), c);
    joins.set(id(kind, b, c), a);
  }
}

export function westRoadOutline(key, kind, line, half) {
  if ((kind < 2 || kind > 4) && !(kind === 7 && key === "5_8")) return;
  if (!tiles.has(key) || line.length < 2) return;
  const head = joins.get(id(kind, line[0], line[1]));
  const tail = joins.get(id(kind, line.at(-1), line.at(-2)));
  if (!head && !tail) return;
  const path = [head, ...line, tail].filter(Boolean);
  const i = head ? 1 : 0;
  const edge = (d) => offsetLine(path, d).slice(i, i + line.length);
  return [...edge(half), ...edge(-half).reverse()];
}
