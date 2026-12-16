import { axes, onPlan } from "./plan.js";
import { surfaces } from "./laurier-science-walls.js";

export const science = axes(1479, 445, 0);
const floor = 0.268;
export const wscDoors = [
  science.door("WSC", 25.036, 10.282, 0, 2.11, floor),
  science.door("WSC", 25.036, -6.912, Math.PI, 2.11, floor),
];

function site(x, z) {
  if (x < 1424 || x > 1536 || z < 388 || z > 490) return;
  return science.local(x, z);
}

function surface(u, v) {
  scan: for (const row of surfaces) {
    if (u < row[1] || v < row[2] || u > row[3] || v > row[4]) continue;
    if (!onPlan(u, v, row[5])) continue;
    for (let i = 6; i < row.length; i++) {
      if (onPlan(u, v, row[i])) continue scan;
    }
    return row[0];
  }
}

function tiers(distance, pitch) {
  if (distance >= pitch * 9) return floor + 9 * 0.169;
  return floor + (distance >= 0
    ? 0.169 * (1 + Math.floor(distance / pitch)) : 0);
}

// N1001 and N1002 share the arc and the nine risers. The flat ring at
// the top is level with the rear aisle, and the front is flat to the stage.
function auditorium(u, v) {
  return Math.atan2(v - 2.131, u - 31.056) * 180 / Math.PI;
}

export function scienceLevel(x, z) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  const base = surface(u, v);
  if (base !== floor) return base;
  if (u > 31.056) {
    const a = auditorium(u, v);
    if (a > -77.716 && a < 77.991)
      return tiers(Math.hypot(u - 31.056, v - 2.131) - 8.217, 0.962);
  }
  if (u < -38.941 && v > 6.84 && v < 16.923)
    return tiers(u + 48.932, 0.953);
  return floor;
}

export function scienceName(x, z) {
  const p = site(x, z);
  if (!p) return "";
  const [u, v] = p;
  if (surface(u, v) !== floor) return "";
  if (u > 31.056)
    return auditorium(u, v) < 18.868 ? "Science Building · N1001" : "Science Building · N1002";
  if (u < -38.941 && v > 4.97 && v < 17.127) return "Science Building · N1044";
  return "Science Building · Atrium";
}
