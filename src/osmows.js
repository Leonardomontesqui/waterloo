import { axes, onPlan } from "./plan.js";
import { floor, entry, north, south, rear, apron } from "./osmows-walls.js";

export const osmows = axes(1632, 320.5, -0.0024);
const level = 0.164;
export const osmowsDoors = [
  osmows.door("K210", -9.34, 0, -Math.PI / 2, 2.086, level),
  {
    ...osmows.door("K210", -0.915, -4.342, Math.PI, 1.322, level),
    single: true,
  },
].map((door) => ({ ...door, hardware: 0xc3bfb5 }));

function site(x, z) {
  if (x < 1609 || x > 1645 || z < 309.3 || z > 326.5) return;
  return osmows.local(x, z);
}

export function osmowsLevel(x, z) {
  const p = site(x, z);
  if (!p) return;
  if (onPlan(...p, floor)) return level;
  if (onPlan(...p, entry)) return 0.135;
  if (onPlan(...p, north)) return 0.132;
  if (onPlan(...p, apron)) return 0.042;
  if (onPlan(...p, south)) return 0.086;
  if (onPlan(...p, rear)) return 0.106;
  if (p[0] >= -22.365 && p[0] <= -16.397 && Math.abs(p[1]) <= 1.014)
    return 0.078;
}

export function osmowsName(x, z) {
  const p = site(x, z);
  return p && onPlan(...p, floor) ? "Osmow’s Shawarma" : "";
}
