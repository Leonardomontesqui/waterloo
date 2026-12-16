import { axes, onPlan } from "./plan.js";

export const king192 = axes(1581, 430, -0.317);
const lobby = 0.166, career = 0.996, coop = 5.596;
export const king192Doors = [
  king192.door("K192", -9.344, -8.061, -Math.PI / 2, 2.16, lobby),
  king192.door("K192", 16.121, 8.331, Math.PI / 2, 2.19, lobby),
].map((door) => ({ ...door, hardware: 0xb1b4b1 }));

const approach = [
  [-22.914, -11.786], [-18.28, -10.799], [-9.344, -10.799],
  [-9.344, -5.237], [-18.28, -5.237], [-22.853, -4.433],
];
const parking = [
  [16, -16.88], [25.171, -16.88], [29.3, 17.51],
  [21.96, 20.39], [18.914, 16.596], [16, 12.834],
];

function site(x, z) {
  if (x < 1556 || x > 1615 || z < 411 || z > 458) return;
  return king192.local(x, z);
}

function inside(u, v) {
  if (v > 13.013) return (u + 2.962) ** 2 + (v - 13.013) ** 2 <= 6.275 ** 2;
  const west = v >= -5.2 && v <= -0.911 ? -11.124 : -9.6;
  return u >= west && u <= 16.121 && v >= -16.88;
}

function steps(distance) {
  if (distance < 0) return lobby;
  return lobby + Math.min(5, 1 + Math.floor(distance / 0.347)) * 0.166;
}

export function king192Level(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (inside(u, v)) {
    // Each run meets the same half landing, independent of travel direction.
    if (u >= -2.77 && u <= 3.604 && v >= -14.994 && v <= -10.674) {
      const index = Math.min(13, 1 + Math.floor((u + 2.77) / 0.333));
      const rise = index * (coop - career) / 26;
      return v < -12.834 ? coop - rise : career + rise;
    }
    if (height > 3.296) return coop;
    if (v > -10.102 && v < -6.02 && u < -4.969) return steps(u + 6.704);
    if (v > 5.952 && v < 10.71 && u > 11.536) return steps(13.271 - u);
    return career;
  }
  if (onPlan(u, v, approach)) return 0.124;
  if (u > 16.121 && u < 21.315 && v > 5.952 && v < 10.71) return 0.122;
  if (onPlan(u, v, parking)) return 0.041;
}

export function king192Name(x, z, height = 0) {
  const p = site(x, z);
  if (!p || !inside(...p)) return "";
  const [u, v] = p;
  if (height > 3.296) return u > 3.604 && v < -10.674
    ? "Co-operative Education · Interview rooms" : "Co-operative Education";
  if (v > 10.71 && u < 3.313) return "Career Centre · Resource lounge";
  if (u > 10.574 && v > -6.221 && v < 5.695) return "Career Centre · Consulting";
  return "Co-op and Career Centre";
}
