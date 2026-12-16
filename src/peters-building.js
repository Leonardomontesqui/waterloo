import { axes, onPlan } from "./plan.js";
import { surfaces } from "./peters-building-walls.js";

export const peters = axes(1102, 227, -Math.PI / 4);
const main = 0.163, second = 4.624, third = 8.791;
export const petersDoors = [
  { ...peters.door("WPE", -38.115, 9.343, -Math.PI / 2, 3.922, main), banks: 2 },
  peters.door("WPE", 26.057, 5.639, Math.PI / 2, 2.14, main),
  peters.door("WPE", 17.093, 8.17, 0, 2.14, main),
].map((door) => ({ ...door, hardware: 0x393432 }));

function site(x, z) {
  if (x < 1045 || x > 1152 || z < 177 || z > 260) return;
  return peters.local(x, z);
}

function contains(u, v, [y, x0, z0, x1, z1, ring, ...holes]) {
  return u >= x0 && u <= x1 && v >= z0 && v <= z1 &&
    onPlan(u, v, ring) && !holes.some((hole) => onPlan(u, v, hole));
}

function classroom(u, v) {
  if (u > -25.523 && u < -8.687 && v > -7.314 && v < 6.683) return "P110";
  if (u > -26.11 && u < -9.727 && v > 13.275 && v < 24.686)
    return u < -17.952 ? "P115" : "P120";
  if (u > 0.44 && u < 11.616 && v > -6.473 && v < 3.154) return "P118";
}

function stairs(u, v, height) {
  // The two flights share a footprint on both storeys. Resolve the current
  // pair at the landings, so reversing midway never switches storeys.
  const outbound = u < -5.949;
  const upper = height > (outbound ? 3.51 : 5.666);
  const low = upper ? second : main, high = upper ? third : second;
  const index = Math.min(13, 1 + Math.floor((-0.68 - v) / 0.334));
  const rise = index * (high - low) / 26;
  return outbound ? low + rise : high - rise;
}

export function petersLevel(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (!contains(u, v, surfaces[0])) {
    for (let i = surfaces.length - 1; i > 0; i--)
      if (contains(u, v, surfaces[i])) return surfaces[i][0];
    return;
  }
  if (u >= -8.126 && u <= -3.772 && v >= -7.124 && v <= -0.68)
    return stairs(u, v, height);
  if (height > 6.707) return third;
  if (height > 2.394) return second;
  const room = classroom(u, v);
  if (room === "P110" && v <= 3.041)
    return main + 0.011 + Math.min(12, 1 + Math.floor((3.041 - v) / 0.854)) * 0.093;
  if ((room === "P115" || room === "P120") && v >= 17.554)
    return main + 0.011 + Math.min(5, 1 + Math.floor((v - 17.554) / 1.125)) * 0.083;
  return main;
}

export function petersName(x, z, height = 0) {
  const p = site(x, z);
  if (!p || !contains(...p, surfaces[0])) return "";
  const [u, v] = p;
  if (height > 6.707) {
    if (v > 3.421 && u < -10.419) return "Peters · P327";
    if (v > 3.421 && u > 1.312) return "Peters · P351";
    if (v > 8.843) return "Peters · P331";
    return "Peters · Third floor";
  }
  if (height > 2.394) return "Peters · Second floor";
  const room = classroom(u, v);
  if (room) return "Peters · " + room;
  if (u < -26 && v < 6.68) return "Peters · Welcome Centre";
  if (v > 13.275 && u > -9.318 && u < 0.917) return "Peters · Study space";
  return "Frank C. Peters Building";
}
