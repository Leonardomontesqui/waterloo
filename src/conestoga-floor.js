import { axes, onPlan } from "./plan.js";
import {
  cinemaOutline,
  courtOutline,
  gatePlan,
  mallOutline,
  museumOutline,
  shopPlan,
} from "./conestoga-plan.js";

export const conestoga = axes(2610.450946, -2042.085604, -2.050406887);
export const conestogaSlab = 0.056;

export const conestogaDoors = gatePlan.map(([u, v, a, banks, w, name]) => ({
  ...conestoga.door("CM", u, v, a, banks * w, conestogaSlab),
  name,
  kind: "aluminium",
  banks,
  clear: banks * w - 0.132,
  head: 2.625,
  hardware: 0x878b8b,
}));

export function nearConestoga(x, z) {
  return x > 2384 && x < 2721 && z > -2295 && z < -1810;
}

export function conestogaLevel(x, z) {
  const [u, v] = conestoga.local(x, z);
  if (onPlan(u, v, mallOutline) || onPlan(u, v, cinemaOutline))
    return conestogaSlab;
}

export function conestogaName(x, z) {
  if (!nearConestoga(x, z)) return "";
  const [u, v] = conestoga.local(x, z);
  if (onPlan(u, v, cinemaOutline)) return "Galaxy Cinemas";
  if (!onPlan(u, v, mallOutline)) return "";
  if (onPlan(u, v, museumOutline)) return "City of Waterloo Museum";
  if (onPlan(u, v, courtOutline)) return "Conestoga Mall food court";
  for (const [name, a, b, angle, width, depth] of shopPlan) {
    const dx = u - a,
      dz = v - b;
    if (Math.abs(dx) + Math.abs(dz) > width + depth) continue;
    const c = Math.cos(angle),
      s = Math.sin(angle);
    if (
      Math.abs(c * dx - s * dz) < width / 2 &&
      Math.abs(s * dx + c * dz) < depth / 2
    )
      return name;
  }
  return "Conestoga Mall";
}
