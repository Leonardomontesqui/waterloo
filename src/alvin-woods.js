import { axes, onPlan } from "./plan.js";
import { classrooms, outline, paving } from "./alvin-woods-walls.js";

export const woods = axes(1170, 296, 0);
const floors = [0.155, 4.177, 8.554, 12.931, 17.308];
export const woodsDoors = [
  { ...woods.door("DAWB", 3.74, 17.882, 0, 4.488, floors[0]), banks: 2, hardware: 0xb2b3ad },
  { ...woods.door("DAWB", -19.821, -3.168, 0, 2.174, floors[0]), hardware: 0xb2b3ad },
];

function site(x, z) {
  if (x < 1138 || x > 1190 || z < 276 || z > 320) return;
  return woods.local(x, z);
}

// Both stair towers stack four pairs of flights at the same coordinates.
// Use the nearest tread on this side of the central wall, including the
// half landing that joins the two directions.
function stairs(u, v, height) {
  let middle, top;
  if (u >= -22.548 && u <= -18.648 && v >= -11.679 && v <= -5.822) {
    middle = -20.598;
    top = -5.822;
  } else if (u >= 4.736 && u <= 8.936 && v >= -5.476 && v <= 0.324) {
    middle = 6.836;
    top = 0.324;
  } else return;
  const step = Math.floor((top - v) / 0.299);
  const t = step >= 12 ? 0.5 : (u < middle ? step + 1 : 24 - step) / 24;
  let closest;
  for (let i = 1; i < floors.length; i++) {
    const y = floors[i - 1] + t * (floors[i] - floors[i - 1]);
    if (closest === undefined || Math.abs(y - height) < Math.abs(closest - height))
      closest = y;
  }
  return closest;
}

function floorAt(height) {
  return floors.reduce((a, b) => Math.abs(b - height) < Math.abs(a - height) ? b : a);
}

export function woodsLevel(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  const entrance = height < 2 && v > 17.882 && u > -2.682 && u < 10.124;
  if (!entrance && onPlan(u, v, outline))
    return stairs(u, v, height) ?? floorAt(height);
  if (!onPlan(u, v, paving)) return;
  if (u >= 1.137 && u <= 6.443 && v >= 17.806 && v <= 20.703) return 0.143;
  if (u >= -21.131 && u <= -18.511 && v >= -3.306 && v <= -1.048) return 0.141;
  return 0.113;
}

export function woodsName(x, z, height = 0) {
  const p = site(x, z);
  if (!p || !onPlan(...p, outline)) return "";
  const [u, v] = p;
  if (height < 2 && v > 17.882 && u > -2.682 && u < 10.124) return "";
  if (stairs(u, v, height) !== undefined) return "DAWB · Stairs";
  const floor = floorAt(height);
  for (const [code, x1, z1, x2, z2, y] of classrooms)
    if (floor === y && u > x1 && u < x2 && v > z1 && v < z2) return "DAWB " + code;
  return floor === floors[0] ? "Dr. Alvin Woods Building" : "DAWB · Floor " + (floors.indexOf(floor) + 1);
}
