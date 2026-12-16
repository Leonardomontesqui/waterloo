import { axes, onPlan } from "./plan.js";
import { floor, paving, service, garden, landing } from "./king-248-walls.js";

export const king248 = axes(1659, 203, 0);
const lobby = 0.419, sidewalk = 0.152;
const bearing = Math.atan(0.32);
const c = Math.cos(bearing), s = Math.sin(bearing);

// The entrance, stairs and ramp follow King. The long window wall turns
// to follow University, so the rest of the floor uses the survey polygons.
export function king248Approach(n, t) {
  return king248.point(c * n - s * t, s * n + c * t);
}

export const king248Doors = [{
  ...king248.door("K248", -10.51236, -8.57277, -Math.PI / 2 - bearing, 2.012, lobby),
  hardware: 0x7a7b76,
}];

function site(x, z) {
  if (x < 1633 || x > 1685 || z < 187 || z > 218) return;
  return king248.local(x, z);
}

export function king248Level(x, z) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (onPlan(u, v, floor)) return lobby;
  const n = u * c + v * s, t = v * c - u * s;
  if (n >= -20.616 && n <= -12.781 && t >= -9.21 && t <= 11.62) {
    if (t >= -8.947 && t <= -1.938 && n >= -15.11) return lobby;
    if (t >= -7.678 && t <= -2.244 && n >= -15.584) return 0.285;
    if (n >= -15.077 && n <= -13.008 && t > -1.938 && t < 1.711)
      return sidewalk + (lobby - sidewalk) * (1.711 - t) / 3.649;
    return sidewalk;
  }
  if (onPlan(u, v, paving)) return sidewalk;
  if (onPlan(u, v, garden)) return 0.197;
  if (u > 15.6 && u < 17.4)
    for (const [i, pad] of landing.entries())
      if (onPlan(u, v, pad)) return i === 3 ? lobby : 0.184 + 0.079 * i;
  if (onPlan(u, v, service)) return 0.076;
}

export function king248Name(x, z) {
  const p = site(x, z);
  return p && onPlan(...p, floor) ? "RBC Royal Bank · King and University" : "";
}
