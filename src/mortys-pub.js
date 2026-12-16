import { axes, onPlan } from "./plan.js";
import { pub, terrace, lot, riser } from "./mortys-pub-walls.js";

export const mortys = axes(1717, 26, -0.333);
const floor = 0.218;
export const mortysDoors = [
  mortys.door("K272", -15.032, -1.789, -Math.PI / 2, 2.022, floor),
  mortys.door("K272", -12.953, -5.256, Math.PI, 2.022, floor),
].map((door) => ({ ...door, hardware: 0x643521 }));

function site(x, z) {
  if (x < 1686 || x > 1741 || z < -2 || z > 46) return;
  return mortys.local(x, z);
}

export function mortysLevel(x, z) {
  const p = site(x, z);
  if (!p) return;
  if (onPlan(...p, pub)) return onPlan(...p, riser) ? 0.389 : floor;
  if (onPlan(...p, terrace)) return 0.164;
  if (onPlan(...p, lot)) return 0.081;
}

export function mortysName(x, z) {
  const p = site(x, z);
  if (!p) return "";
  if (onPlan(...p, pub))
    return onPlan(...p, riser) ? "Morty’s Pub · Bar" : "Morty’s Pub";
  return onPlan(...p, terrace) ? "Morty’s Pub · Patio" : "";
}
