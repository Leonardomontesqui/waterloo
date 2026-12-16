import { axes } from "./plan.js";
import { atBoardwalk, boardwalkAngle } from "./boardwalk-plan.js";

const short = { bays: 3, half: 1.676 };
const long = { bays: 4, half: 2.527 };
const wide = { bays: 5, half: 2.025, wide: true };
const east = boardwalkAngle + Math.PI / 2;
const west = boardwalkAngle - Math.PI / 2;

function stop(id, x, z, angle, roof, seat = roof ? [0, -0.292] : [0, 0], bin) {
  const frame = axes(x, z, angle);
  const bench = seat && axes(...frame.point(...seat), angle);
  return { id, x, z, ...frame, roof, bench, bin };
}

// Local positive depth points out of the shelter. The bench at 3905
// stands beyond the south end of the canopy, on the same pad as the bin.
export const shelterGroups = {
  "-8_5": [
    ["Thorndale bus shelters", [
      stop(3904, ...atBoardwalk(121.8, -732.9), east, short, undefined, [-4.14, 0.31]),
      stop(3903, ...atBoardwalk(150.03, -730.51), west, { bays: 4, half: 2.327 }, undefined, [5.66, -0.58]),
    ]],
    ["Medical Centre bench", [stop(1034, ...atBoardwalk(-8.64, -551.94), east)]],
  ],
  "-8_6": [
    ["330 The Boardwalk bus shelter", [
      stop(3901, ...atBoardwalk(-8.304, -191.64), east, wide, [0, -0.356]),
    ]],
  ],
  "-8_3": [
    ["Ira Needles at Erb", [
      stop(3906, ...atBoardwalk(37.019, -1248.199), east - 0.026, long),
      stop(3905, ...atBoardwalk(63.559, -1250.835), west - 0.026, long, [4.429, -0.301], [3.09, -0.153]),
    ]],
    ["Westside Marketplace east bench", [stop(3689, -3197.68, 1346.075, -1.47)]],
  ],
  "-8_2": [
    ["Brandenburg and Royal Beech shelters", [
      stop(4237, -3064.304, 978.808, 2.3395, { bays: 3, half: 1.53, wide: true }, null),
      stop(3690, -2996.452, 947.295, -2.3089, short),
    ]],
  ],
  "-7_3": [
    ["Erb at Erbsville Court", [
      stop(1983, -2748.5, 1492.55, Math.PI - 0.02, long, undefined, [7.62, 0.918]),
      stop(3687, -2662.97, 1469.293, -0.04, long, undefined, [9.073, -0.827]),
    ]],
  ],
  "-9_-5": [
    ["Laurelwood at Erbsville", [
      stop(1107, -3488.149, -1791.981, Math.PI + 0.206,
        { bays: 3, half: 1.553, dark: true }, null, [2.02, 0.23]),
    ]],
  ],
  "-7_6": [["Baker bench", [stop(3662, ...atBoardwalk(277.1, 23.88), boardwalkAngle + 0.289)]]],
  "-7_7": [["Countrystone bench", [stop(3663, ...atBoardwalk(275.85, 43.35), boardwalkAngle + 0.235 + Math.PI)]]],
  "-9_3": [["Westside Marketplace west bench", [stop(3685, -3225.062, 1261.821, 1.464)]]],
  "-8_1": [["Erbsville Court path bench", [stop(3691, -2896.554, 757.402, -1.809)]]],
};

const streetStops = [
  ["University at Regina", [
    stop(2786, 1778.5, 190.39, -0.018, null, null, [0, 0]),
    stop(2671, 1791.44, 167.33, -0.015, null, null, [0, 0]),
  ]],
  ["University at Weber", [
    stop(2787, 2030.58, 190.57, Math.PI - 0.011, long, null, [2.918, 0.678]),
    stop(2787, 2026.1, 190.54, Math.PI + 0.37),
    stop(2670, 2031, 164.51, 0.34),
    stop(2670, 2025.85, 164.47, -0.01, long, null, [-8.518, 2.215]),
  ]],
  ["University at Conestoga College", [
    stop(2832, 2331.44, 166.7, -0.01,
      { bays: 10, half: 3.78, wide: true }, [0, -0.356], [-6.373, 3.724]),
  ]],
  ["University at Conestoga College eastbound", [
    stop(2788, 2426.52, 184.33, 0.114, null, null, [0, 0]),
  ]],
  ["Hagey at Wes Graham", [
    stop(3629, 1.06, -1018.5, Math.PI / 2 - 0.032,
      { bays: 6, half: 3.16, wide: true, tint: 0xc0ffed }, [0, -0.356], [-1.106, 3.907]),
    stop(3630, 30.5, -982.1, 0.026 - Math.PI / 2,
      { bays: 5, half: 2.41, wide: true, tint: 0xfff3de }, [0, -0.356], [-2.991, 0.763]),
  ]],
  ["Columbia at Fischer-Hallman", [
    stop(4026, -1731.38, -484.17, -0.026, { bays: 3, half: 1.8 }, null),
    stop(4026, -1725.686, -483.112, 0.34),
    stop(3890, -1745.88, -415.64, -1.4583, { bays: 5, half: 2.57, wide: true }, null),
    stop(3890, -1745.012, -408.311, -1.35),
    stop(3445, -1783.62, -419.52, 1.7197, { bays: 6, half: 2.89, wide: true }, null),
  ]],
  ["Columbia westbound shelter", [
    stop(1100, -1947.8, -485.38, -0.0125, short, null),
    stop(1100, -1941.682, -485.184, 0.45),
  ]],
  ["Fischer-Hallman southbound bench", [stop(1115, -1809.705, -663.12, 2.155)]],
  ["Gatestone bench", [stop(4076, -1807.836, -871.849, -0.699)]],
  ["Laurel Gate shelter", [stop(4077, -1856.7, -1111.54, -1.3908, short)]],
  ["Fischer-Hallman at Laurelwood", [stop(4254, -1873.134, -1371.298, 1.2808, short)]],
  ["Beaver Creek bench", [stop(1111, -2462.45, -1405.864, 3.432)]],
  ["Birchmount bench", [stop(4082, -3257.34, -1846.12, 0.335)]],
  ["White Elm shelters", [
    stop(3392, -3271.311, -1123.329, -1.1135, { bays: 3, half: 1.67, wide: true }, null),
    stop(3392, -3268.682, -1118.099, -0.7626),
    stop(4086, -3270.94, -1066.769, 1.9414, { bays: 5, half: 2.56, wide: true }, null),
    stop(4086, -3272.382, -1070.834, 2.4149),
  ]],
  ["Columbia Forest bench", [stop(3454, -3216.859, -861.986, 2.0439)]],
  ["Willow Wood shelter", [
    stop(1106, -3194.917, -871.605, -1.3576, short, null),
    stop(1106, -3195.336, -868.107, -1.0226),
  ]],
  ["Erbsville at Columbia", [
    stop(3453, -3121.777, -511.847, -1.3698, { bays: 2, half: 1.344, dark: true }, null),
    stop(3453, -3121.781, -508.662, -1.005),
  ]],
  ["Cornridge bench", [stop(4087, -3061.914, -125.879, 2.153)]],
  ["Leighland bench", [stop(3456, -3014.787, 103.59, 2.157)]],
  ["Keats Way shelter", [stop(3692, -2872.804, 456.885, Math.PI - 0.015, wide, [0, -0.356])]],
  ["Chancery bench", [stop(1102, -2433.3, -488.25, 0.59)]],
  ["Columbia west of Cavendish", [stop("Cavendish", -2767.47, -496.17, 0.36)]],
  ["Salzburg bench", [stop(4017, -3335.516, -358.613, 1.254)]],
  ["Sundew shelter", [
    stop(4023, -4435.764, 487.113, -1.0608, { bays: 2, half: 1.727, narrow: true }, null),
  ]],
];

function tile(x, z) {
  return Math.floor(x / 400) + "_" + Math.floor(z / 400);
}

for (const group of streetStops) {
  const { x, z } = group[1][0];
  (shelterGroups[tile(x, z)] ??= []).push(group);
}

const seatTiles = {};
for (const [key, groups] of Object.entries(shelterGroups)) {
  const [x, z] = key.split("_");
  (seatTiles[x] ??= {})[z] = groups;
}

export function boardwalkShelterSeatNear(x, z, y) {
  if (Math.abs(y - 0.019) > 0.13) return;
  const groups = seatTiles[Math.floor(x / 400)]?.[Math.floor(z / 400)];
  if (!groups) return;
  for (const [, stops] of groups) {
    for (const stop of stops) {
      if (!stop.bench || Math.abs(x - stop.x) > 6 || Math.abs(z - stop.z) > 6) continue;
      const [u, d] = stop.bench.local(x, z);
      if (Math.abs(u) > 0.913 || d < 0.495 || d > 1.153) continue;
      const j = Math.round(u / 0.61);
      const [sx, sz] = stop.bench.point(j * 0.61, 0);
      return {
        id: "GRT/" + stop.id + "/" + (j + 1),
        x: sx, y: 0.474, z: sz, angle: stop.angle, approach: [x, z, y],
      };
    }
  }
}
