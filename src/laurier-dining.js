import { axes, onPlan } from "./plan.js";
import { bridge, gallery, hall, northWalk, quadWalk } from "./laurier-dining-walls.js";

export const dining = axes(1266, 228, 0);
const main = 0.154, upper = 4.162;
export const diningDoors = [
  dining.door("WDH", 0.076, 17.116, 0, 2.304, main),
  dining.door("WDH", 11.428, -22.401, Math.PI, 2.316, main),
  dining.door("WDH", -19.523, -1.414, Math.PI, 2.313, main),
  dining.door("WDH", -25.0185, 11.855, 0, 2.241, upper),
  dining.door("WDH", 11.428, -1.414, 0, 2.304, upper, true),
].map((door) => ({ ...door, hardware: 0x47342b }));

function site(x, z) {
  if (x < 1214 || x > 1287 || z < 186 || z > 267) return;
  return dining.local(x, z);
}

function stairs(u, v) {
  if (u < -18.126 || u > -15.649 || v < 2.21 || v > 10.464) return;
  const step = Math.min(12, Math.floor((v - 2.21) / 0.293) + 1)
    + Math.max(0, Math.min(12, Math.floor((v - 6.948) / 0.293) + 1));
  return main + step * 0.167;
}

export function diningLevel(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  // Keep the path beneath the Solarium and the bridge on separate levels.
  if (height > 2.158 && onPlan(u, v, bridge)) return upper;
  if (onPlan(u, v, hall)) {
    const step = stairs(u, v);
    if (step !== undefined) return step;
    return height > 2.158 && onPlan(u, v, gallery) ? upper : main;
  }
  if (onPlan(u, v, quadWalk))
    return u >= -1.76 && u <= 1.949 && v <= 21.329 ? 0.136 : 0.098;
  if (onPlan(u, v, northWalk))
    return u >= 8.231 && u <= 14.627 && v >= -24.09 ? 0.141 : 0.107;
  if (u >= -23.291 && u <= -15.768 && v >= -9.573 && v <= -1.414)
    return u >= -22.098 && u <= -16.966 && v >= -3.817 ? 0.143 : 0.114;
}

export function diningName(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return "";
  const [u, v] = p;
  if (height > 2.158 && onPlan(u, v, bridge))
    return v > 11.855 ? "Laurier · Solarium" : "Solarium corridor";
  if (!onPlan(u, v, hall)) return "";
  if (stairs(u, v) !== undefined) return "Dining Hall · Solarium stairs";
  if (height > 2.158)
    return u >= 4.076 && v < -1.414 ? "Senate and Board Chamber" : "Dining Hall · Gallery";
  if (u >= 2.431 && v > 9.842) return "Dining Hall · Flags";
  return "Dining Hall · Fresh Food Company";
}
