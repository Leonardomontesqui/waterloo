import { axes, onPlan } from "./plan.js";
import { gradeCut, surfaces } from "./bricker-academic-walls.js";

export const bricker = axes(1351, 466, 0);
const floor = -0.493, paving = 0.067;
export const brickerDoors = [
  bricker.door("WBA", 2.464, 10.821, 0, 2.242, floor),
  bricker.door("WBA", 2.464, -12.526, Math.PI, 2.242, floor),
];
export const brickerCut = gradeCut.map(([u, v]) => bricker.point(u, v));

const halls = [
  ["BA101", -21.324, 4.366, 0.078],
  ["BA102", -20.461, -5.08, 0.242],
].map(([name, u, v, a]) => ({ name, c: Math.cos(a), s: Math.sin(a), u, v }));

function site(x, z) {
  if (x < 1308 || x > 1392 || z < 443 || z > 488) return;
  return bricker.local(x, z);
}

function inside(u, v, row) {
  return u >= row[1] && v >= row[2] && u <= row[3] && v <= row[4] && onPlan(u, v, row[5]);
}

// Each lecture hall widens towards its own rear wall. The main corridor
// between the front doors stays at the same level as both teaching consoles.
function theatre(u, v) {
  if (u > -19) return;
  for (const hall of halls) {
    const x = u - hall.u, z = v - hall.v;
    const depth = -x * hall.c - z * hall.s;
    if (depth >= 0 && depth <= 15.378 && Math.abs(z * hall.c - x * hall.s) <= 4.256 + 0.095 * depth)
      return { name: hall.name, depth };
  }
}

export function brickerLevel(x, z) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (v >= 14.264 && v <= 18.613 && u >= -5.874 && u <= 10.802) {
    if (Math.abs(u - 2.464) <= 1.824)
      return floor + (paving - floor) * (v - 14.264) / 4.349;
    return floor + 0.14 * Math.min(4, 1 + Math.floor((v - 14.264) / 0.357));
  }
  if (v <= -14.833 && v >= -21.771 && u >= -0.457 && u <= 5.385)
    return floor + (paving - floor) * (-14.833 - v) / 6.938;
  for (const row of surfaces) {
    if (!inside(u, v, row)) continue;
    const hall = theatre(u, v);
    if (hall && hall.depth >= 5.123)
      return floor + 0.131 * Math.min(11, 1 + Math.floor((hall.depth - 5.123) / 0.851));
    return row[0];
  }
}

export function brickerName(x, z) {
  const p = site(x, z);
  if (!p || !inside(...p, surfaces[0])) return "";
  const [u, v] = p;
  const hall = theatre(u, v);
  let room = hall?.name;
  if (u > 8.551 && u < 32.617) {
    if (v < -4.305 && u < 30.331) room = u < 20.58 ? "BA110" : "BA112";
    if (v > 1.682) room = u < 20.58 ? "BA111" : "BA113";
  }
  return room ? "Bricker Academic · " + room : "Bricker Academic Building";
}
