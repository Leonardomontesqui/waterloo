import { axes } from "./plan.js";

export const wll = axes(1109, 322, 0);
const lobby = 1.6, study = 5.67, garden = -1.534;
const bridgeN = -8.196, bridgeS = -0.424;
const inner = 20.45, divider = 22.438, outer = 24.48;

export const wllDoors = [14.704, 10.641].flatMap((u) =>
  [-5.985, -2.581].map((v) => ({
    ...wll.door("WLL", u, v, Math.PI / 2, 2.28, lobby, u < 12),
    hardware: 0xb1b2ad,
  })),
);

export const wllGardenCut = [
  [15.055, -26.92], [15.055, 20.585], [inner, 20.585], [inner, -26.92],
].map(([u, v]) => wll.point(u, v));

function site(x, z) {
  if (x < 1092 || x > 1139 || z < 295 || z > 347) return;
  return wll.local(x, z);
}

// The two flights run in opposite directions around the same half landing.
function interior(u, v, height) {
  if (u >= -8.84 && u < -2.31 && v > -14.67 && v < -10.26) {
    const steps = Math.min(11, 1 + Math.floor((-2.31 - u) / 0.38));
    const rise = (steps * (study - lobby)) / 22;
    return v > -12.466 ? lobby + rise : study - rise;
  }
  return height > 4.15 ? study : lobby;
}

function ramp(u, v) {
  if (v >= 15.43) return 0.802;
  const f = Math.max(0, (v - bridgeS) / (15.43 - bridgeS));
  const start = u < divider ? lobby : 0.056;
  return start + f * (0.802 - start);
}

export function wllLevel(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (u >= -16.14 && u < 15.055 && v >= -23.68 && v <= 21.91)
    return interior(u, v, height);
  if (u < 15.055) return;
  // Height disambiguates the garden path from the bridge above it.
  if (u < divider && v >= bridgeN && v <= bridgeS && height > -0.5)
    return lobby;
  if (u < inner && v >= -26.92 && v < 20.585)
    return garden + Math.max(0, (-16.58 - v) / 10.34) * (0.04 - garden);
  if (u >= inner && u <= outer && v >= bridgeN && v < 17.58)
    return ramp(u, v);
  if (u > outer && u < outer + 2.03 && v >= 11.85 && v <= 16.367)
    return 0.802 - Math.floor((u - outer) / 0.406) * 0.1492;
  if (u >= inner && u <= 29.75 && v >= -27 && v <= 17.92)
    return v < bridgeN ? 0.047 : 0.056;
}

export function wllName(x, z, height) {
  const p = site(x, z);
  if (!p) return "";
  const y = wllLevel(x, z, height);
  if (y === undefined) return "";
  const [u, v] = p;
  if (u > 15.05 && u < inner && y < 0) return "Laurier Library · Sunken Garden";
  if (y === study) return u < -10.96 && v < -6.56
    ? "Laurier Library · Graduate Commons" : "Laurier Library · Level 3";
  if (y === lobby && u < 14.7) {
    if (u > 0.25 && v > 11.26) return "Robert Langen Art Gallery";
    if (u > -9.17 && u < -4.3 && v > 14.8) return "Library Makerspace";
    if (u > 6.83 && v < -8.18 && v > -16.18) return "Laurier Library · Café";
  }
  return "Laurier Library";
}
