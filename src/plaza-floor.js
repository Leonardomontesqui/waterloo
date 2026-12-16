import { bridgeportAt } from "./bridgeport-floor.js";
import { campusCourtAt, campusCourtFront } from "./campus-court-floor.js";
import { eloraFront, eloraAt } from "./elora-floor.js";
import { cornerAt, cornerFront } from "./corner-floor.js";
import { marketAt, marketFront } from "./market-floor.js";
import { northfieldAt } from "./northfield-floor.js";
import { northlandAt, northlandFront } from "./northland-floor.js";
import { societyAt, societyFront } from "./society-floor.js";
import { iconFront, iconAt } from "./icon-floor.js";
import { courtAt, courtFront } from "./court-floor.js";
import { residenceFront, residenceAt } from "./residence-floor.js";
import { westAt, westFront } from "./west-plaza-floor.js";
import { phoAt, phoFront } from "./pho-floor.js";
// University Shops Plaza • north row, units 19–25. Stations follow
// the shopfront from the clipped Rani corner to the Williams patio.
import { axes, floorWalls, onPlan } from "./plan.js";
import { plazaDatum as P } from "./plaza-grade.js";
export const north = axes(421, 61.37, 0.03);
const east = Math.PI / 2;
export const front = -0.64;
export const sides = [0.52, 6.98, 12.954, 18.724, 30.59, 43.386];
export const rowPlan = [
  [3.242, front],
  [0.52, -3.362],
  [0.52, -17.92],
  [2.663, -19.944],
  [43.386, -19.944],
  [43.386, front],
  [3.242, front],
];
export const rowOutline = rowPlan.map((pt) => north.point(...pt));
export const rowIDs = ["RC", "SS", "IP", "LZ", "WF"];
// Each counter has its own waiting point and view direction. The long
// server at iPotato faces west into the narrow aisle.
export const registers = {
  RC: [3.938, -10.243, 0],
  SS: [9.942, -11.83, 0],
  IP: [15.351, -9.741, -east],
  LZ: [21.475, -7.601, 0],
  WF: [33.694, -10.78, 0],
};
const door = (unit, u, v, width, angle = 0) => ({
  ...north.door(unit, u, v, angle, width, P),
  single: width < 1.8,
  kind: "shop",
  u,
  v,
});
export const shopDoors = [
  door("RC", 3.984, front, 1.153),
  door("SS", 9.942, front, 1.224),
  door("IP", 13.842, front, 1.136),
  door("LZ", 21.457, front, 1.192),
  door("WF", 33.615, front, 2.014),
  door("WF", 43.386, -10.339, 2.018, east),
];
export function shopFront(id) {
  const northland = northlandFront(id);
  if (northland) return northland;
  const unit = cornerFront(id) ?? marketFront(id) ?? westFront(id) ?? courtFront(id) ?? iconFront(id) ?? societyFront(id) ?? residenceFront(id) ?? eloraFront(id) ?? campusCourtFront(id);
  if (unit) return unit;
  if (id === "PH" || id === "BM") return phoFront(id);
  const { x, z, angle, u } = shopDoors.find((d) => d.building === id);
  const i = rowIDs.indexOf(id);
  return {
    x,
    z,
    angle,
    width: sides[i + 1] - sides[i],
    walkIn: north.point(u, -2.162),
    walkHeight: P,
  };
}
export function shopAt(x, z) {
  if (x > 1880 && z > 1000) return bridgeportAt(x, z);
  if (z < -2970 && z > -3120 && x > 2210 && x < 2370) return northlandAt(x, z);
  if (z < -2680 && x > 2270) return northfieldAt(x, z);
  if (x > 600) return iconAt(x, z) ?? societyAt(x, z) ?? residenceAt(x, z) ?? eloraAt(x, z) ?? campusCourtAt(x, z);
  if (z >= 118 && x >= 538) return cornerAt(x,z);
  if (z > 72) return x > 479 ? courtAt(x, z) : westAt(x, z);
  if (x > 480) return marketAt(x, z);
  if (x < 420) return phoAt(x, z);
  if (x > 465 || z < 40 || z > 61) return;
  const [u, v] = north.local(x, z);
  if (onPlan(u, v, rowPlan)) return rowIDs[sides.findIndex((r) => u < r) - 1];
}
// Table edges, chairs and fixed cabinets. Positions in the drawing also
// drive the furniture in the Blender scene.
export const redTables = [
  [1.556, -4.309],
  [1.556, -6.582],
  [1.556, -8.921],
  [5.666, -4.431],
  [5.666, -6.776],
  [5.666, -9.061],
];
export const grillTables = [
  [8.31, -2.196],
  [8.31, -4.452],
  [8.31, -6.77],
  [8.31, -9.11],
  [11.596, -2.196],
  [11.596, -4.452],
  [11.596, -6.77],
  [11.596, -9.11],
];
export const stripeTables = [
  [25.378, -3.27],
  [25.378, -5.531],
  [25.378, -7.808],
  [28.968, -3.27],
  [28.968, -5.531],
  [28.968, -7.808],
  [28.968, -10.088],
  [28.968, -12.34],
];
export const boothTables = [
  [39.014, -2.121],
  [39.014, -4.715],
  [39.014, -7.327],
  [41.873, -2.121],
  [41.873, -4.715],
  [41.873, -7.327],
  [41.873, -13.052],
  [41.873, -15.647],
];
export const cafeRounds = [
  [31.724, -2.253],
  [31.85, -4.522],
  [31.85, -6.671],
  [35.927, -2.126],
  [35.983, -4.414],
  [35.913, -6.325],
  [35.954, -8.693],
];
export const terrace = [
  [44.811, -3.672],
  [46.897, -3.652],
  [44.811, -6.258],
  [46.897, -6.23],
  [44.811, -13.709],
  [46.897, -13.642],
  [44.811, -16.128],
  [46.897, -16.173],
];
export function northWalls(walls) {
  const { add, rect } = floorWalls(walls.between(P - 0.62, P + 3.772), north);
  const line = (a, b, r = 0.081, high = true) => add(a, b, r, high);
  for (let i = 1; i <= 4; i++) line(rowPlan[i - 1], rowPlan[i]);
  const patio = shopDoors[5];
  line(rowPlan[4], [43.386, patio.v - patio.width / 2]);
  line([43.386, patio.v + patio.width / 2], rowPlan[5]);
  for (let i = 1; i < 5; i++) line([sides[i], front], [sides[i], -19.944]);
  let left = 3.242;
  for (const d of shopDoors.slice(0, 5)) {
    line([left, front], [d.u - d.width / 2, front], 0.06);
    left = d.u + d.width / 2;
  }
  line([left, front], rowPlan[5], 0.06);
  for (const [x, v] of [
    [3.104, -0.41],
    [6.98, front],
    [12.954, front],
    [18.724, front],
    [24.59, front],
    [30.59, 0.668],
    [43.386, 0.668],
  ])
    line([x, v], [x, v], 0.223);
  // Side passage into the patio. The ironwork stops at the pavement.
  line([48.754, -17.675], [48.754, -2.265], 0.063);
  line([43.386, -17.675], [48.754, -17.675]);
  for (const z of [-8.224, -4.897, -1.621]) line([48.05, z], [48.05, z], 0.079);
  line([48.602, -11.09], [48.602, -0.545], 0.468, false);
  line([43.386, -0.602], [48.185, -0.602], 0.441, false);
  // Rani, Seoul Soul, iPotato, the Lazeez kitchen and the two walls
  // of the cafe counter. Leave the cross-aisle to the patio clear.
  for (const [x0, x1, z] of [
    [0.52, 6.98, -10.372],
    [6.98, 12.954, -11.99],
    [12.954, 18.724, -13.712],
    [18.724, 24.241, -7.776],
    [24.241, 30.59, -14.376],
    [30.59, 37.551, -10.94],
    [37.551, 43.386, -17.557],
  ])
    line([x0, z], [x1, z]);
  line([24.241, -7.776], [24.241, -14.376]);
  line([37.551, -10.94], [37.551, -17.557]);
  line([15.431, -1.046], [15.431, -12.125]);
  line([15.431, -12.125], [18.724, -12.125]);
  line([13.204, -2.516], [13.204, -11.571], 0.138, false);
  line([31.151, -7.996], [31.151, -10.97], 0.473);
  line([19.009, -3.321], [19.009, -5.818], 0.31, false);
  line([24.88, -0.895], [30.32, -0.895], 0.29, false);
  for (const [x, z] of [...redTables, ...grillTables, ...stripeTables])
    rect(x, z, 1.542, 1.733, false);
  for (const [x, z] of boothTables) rect(x, z, 1.917, 2.316, false);
  for (const [x, z] of [...cafeRounds, ...terrace])
    line([x, z - 0.362], [x, z + 0.362], 0.536, false);
}
