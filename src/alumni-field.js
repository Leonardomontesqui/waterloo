import { axes, onPlan } from "./plan.js";
import { paths, standApron } from "./alumni-field-walls.js";

export const alumni = axes(1489, 355, -0.2805);
const turf = 0.172;
const apron = 0.13;
const stands = [-15.827, 15.692];

function site(x, z) {
  if (x < 1407 || x > 1568 || z < 298 || z > 420) return;
  return alumni.local(x, z);
}

function standLevel(u, v) {
  if (v < 36.938 || v > 41.574) return;
  for (const centre of stands) {
    const width = Math.abs(u - centre);
    if (width > 6.715) continue;
    // The aisle has two steps for every bench and a flat rear landing.
    const pitch = width < 0.711 ? 0.3615 : 0.723;
    return apron + Math.min(1.15, (1 + Math.floor((v - 36.938) / pitch)) * (pitch < 0.4 ? 0.115 : 0.23));
  }
}

export function alumniLevel(x, z) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (Math.abs(u) <= 61.2 && Math.abs(v) <= 36.689) return turf;
  const step = standLevel(u, v);
  if (step !== undefined) return step;
  if (v >= 36.68 && onPlan(u, v, standApron)) return apron;
  if (v >= -39.968 && v <= -36.579 &&
      (Math.abs(u + 42.581) <= 6.548 || Math.abs(u - 42.957) <= 6.548)) return apron;
  for (const [x0, z0, x1, z1, outline] of paths) {
    if (u >= x0 && u <= x1 && v >= z0 && v <= z1 && onPlan(u, v, outline))
      return 0.091;
  }
}

export function alumniName(x, z) {
  const p = site(x, z);
  if (!p) return "";
  const [u, v] = p;
  if (standLevel(u, v) !== undefined) return "Ansley Alumni Field · Bleachers";
  return Math.abs(u) <= 61.2 && Math.abs(v) <= 36.689 ? "Ansley Alumni Field" : "";
}
