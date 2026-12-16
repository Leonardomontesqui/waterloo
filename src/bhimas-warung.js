import { axes, onPlan } from "./plan.js";
import { dining, upper, hall, patio, entry, sidewalk, parking } from "./bhimas-warung-walls.js";

export const bhimas = axes(1706, 52, -0.315);
const floor = 0.423;
const gallery = 3.908;
export const bhimasDoors = [
  { ...bhimas.door("K262", -11.323, -1.519, -Math.PI / 2, 2.089, floor), restaurant: true },
  { ...bhimas.door("K262", -10.857, 6.518, 0, 2.148, floor), headerDepth: 0.173 },
  bhimas.door("K262", -10.999, -2.411, -Math.PI / 2, 2.175, gallery),
].map((door) => ({ ...door, hardware: 0x514538 }));

function site(x, z) {
  if (x < 1679 || x > 1731 || z < 31 || z > 79) return;
  return bhimas.local(x, z);
}

function stairs(u, v) {
  if (u < -9.243 || u > -4.663 || v < 1.562 || v > 5.931) return;
  const i = Math.floor((u + 9.243) / 0.292);
  const step = i >= 10 ? 10 : v > 3.7465 ? i + 1 : 20 - i;
  return floor + ((gallery - floor) * step) / 20;
}

function upstairs(u, v, height) {
  return height > 2.17 && u > -13.031 && u < 12.019 && v > -5.358 && v < 6.644;
}

export function bhimasLevel(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return;
  const step = stairs(...p);
  if (step !== undefined) return step;
  if (upstairs(...p, height)) return gallery;
  if (onPlan(...p, dining) || onPlan(...p, hall)) return floor;
  if (onPlan(...p, patio)) return 0.369;
  if (onPlan(...p, entry)) return 0.234;
  if (onPlan(...p, sidewalk)) return 0.264;
  if (onPlan(...p, parking)) return 0.109;
}

export function bhimasName(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return "";
  if (stairs(...p) !== undefined) return "262 King · Stairs";
  if (upstairs(...p, height)) return onPlan(...p, upper) ? "VIP Vape" : "262 King · Gallery";
  if (onPlan(...p, dining)) return "Bhima’s Warung";
  if (onPlan(...p, hall)) return "262 King · Stair lobby";
  return onPlan(...p, patio) ? "Bhima’s Warung · Patio" : "";
}
