import { axes, onPlan } from "./plan.js";
import { hall, patio, terrace } from "./student-services-walls.js";

export const services = axes(1255, 264, 0);
const lounge = 0.158, upper = 4.162;
export const servicesDoors = [
  { ...services.door("WSS", 8.306, 0.529, Math.PI / 2, 2.194, lounge), hardware: 0x85827c },
  {
    ...services.door("WSS", -10.286, -11.462, -Math.PI / 2, 2.105, upper),
    hardware: 0xcec7b7,
    wellness: true,
  },
];

function site(x, z) {
  if (x < 1226 || x > 1271 || z < 239 || z > 285) return;
  return services.local(x, z);
}

function stairs(u, v) {
  if (u < 1.236 || u > 3.566 || v > -4.372 || v < -12.697) return;
  const step = Math.min(12, Math.floor((-v - 4.372) / 0.294) + 1)
    + Math.max(0, Math.min(12, Math.floor((-v - 9.169) / 0.294) + 1));
  return lounge + (upper - lounge) * step / 24;
}

export function servicesLevel(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  // The Solarium approach is a raised walkway, with a ground path beneath.
  if (height > 2.16 && onPlan(u, v, terrace)) return upper;
  if (onPlan(u, v, hall))
    return stairs(u, v) ?? (height > 2.16 ? upper : lounge);
  if (onPlan(u, v, patio))
    return u <= 9.283 && v >= -0.694 && v <= 1.743 ? 0.151 : 0.126;
}

export function servicesName(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return "";
  const [u, v] = p;
  if (height > 2.16 && onPlan(u, v, terrace)) return "Student Services · Solarium walk";
  if (!onPlan(u, v, hall)) return "";
  if (stairs(u, v) !== undefined) return "Student Services · Stairs";
  if (height > 2.16) return "Student Wellness Centre";
  return v > 3.318 ? "Student Services · Graduate lounge" : "Student Services Building";
}
