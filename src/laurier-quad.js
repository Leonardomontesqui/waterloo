import { axes, onPlan } from "./plan.js";
import { lawnCut, paving, tiers } from "./laurier-quad-walls.js";

export const quad = axes(1285, 275, 0);
export const quadCut = lawnCut.map(([u, v]) => quad.point(u, v));

function site(x, z) {
  if (x < 1260 || x > 1310 || z < 247 || z > 292) return;
  const p = quad.local(x, z);
  if (onPlan(...p, paving)) return p;
}

export function quadLevel(x, z) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  const arch = (u - 19.703) ** 2 + (v + 23.146) ** 2;
  if (arch < 2.685 ** 2) return arch < 2.471 ** 2 ? 0.241 : 0.219;
  // The southern end of each tier has its own squared return. Follow
  // the actual stone edge on both the semicircle and the straight stair.
  if (u > -11.2 && u < 12.56 && v > -11.5 && v < 14.12) {
    for (let i = 0; i < tiers.length; i++) {
      if (onPlan(u, v, tiers[i])) return -0.693 + i * 0.161;
    }
  }
  return 0.112;
}

export function quadName(x, z) {
  return site(x, z) ? "Laurier Quad" : "";
}
