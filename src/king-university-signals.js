const regina = "universityRegina";
const weber = "universityWeber";
const marsland = "universityMarsland";

// Served stop lines, inward normals and the distance for an arriving bus to clear.
export const universityEastBars = [
  [regina, 0, 1727.87, 184.08, 0.981, 0.194, 42],
  [regina, 0, 1755.13, 171.08, -0.987, -0.163, 46],
  [weber, 0, 2085.2, 187.6, 0.9998, -0.02, 60],
  [weber, 0, 2113.91, 171.92, -0.936, 0.351, 58],
  [weber, 1, 2103.97, 198.86, -0.038, -0.9993, 56],
  [marsland, 0, 2428.9, 180.24, 0.9921, -0.1252, 55],
  [marsland, 0, 2461.04, 161.81, -0.9985, 0.055, 51],
];

// The game runs these junctions on the same cycle as the ION.
// Phase origin, cycle, avenue green, amber, all-red, two pedestrian clearances.
const timing = {
  [regina]: [76, 106, 60, 4, 3, 14, 18],
  [weber]: [29, 106, 51, 4, 4, 20, 22],
  [marsland]: [76, 106, 60, 4, 3, 14, 18],
  kingColumbia: [21, 106, 46, 4, 4, 20, 22],
  kingHickory: [70, 106, 26, 4, 3, 17, 12],
  kingUniversity: [66, 106, 48, 4, 4, 23, 23],
  kingWLU: [34, 106, 23, 4, 3, 17, 10],
  kingMarshall: [25, 106, 28, 4, 3, 18, 12],
  kingCentral: [36, 106, 24, 4, 3, 18, 12],
  kingBridgeport: [49, 106, 35, 4, 4, 18, 19],
};

const go = [2, 0, 1, 0], through = [2, 0, 0, 0], amber = [1, 0, 0, 0];
const cross = [0, 2, 0, 1], finish = [0, 2, 0, 0], wait = [0, 1, 0, 0];
const stop = [0, 0, 0, 0];
let now = 0;

export function setJunctionTime(clock) {
  now = clock;
}

export function junctionAspect(key, clock = now) {
  const row = timing[key];
  if (!row) return;
  const [offset, period, main, yellow, red, along, across] = row;
  const time = clock - offset;
  const t = time - period * Math.floor(time / period);
  if (t < main - along) return go;
  if (t < main) return through;
  if (t < main + yellow) return amber;
  if (t < main + yellow + red) return stop;
  if (t < period - yellow - red - across) return cross;
  if (t < period - yellow - red) return finish;
  if (t < period - red) return wait;
  return stop;
}
