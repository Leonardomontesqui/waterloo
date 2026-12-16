import { axes } from "./plan.js";

export const fncc = axes(1220, 304, 0);
const terrace = 0.094, hall = 4.177;

export const fnccDoors = [[22.947, -11.965], [30.926, 0.052]].map(([u, v]) => ({
  ...fncc.door("FNCC", u, v, Math.PI / 2, 4.56, terrace),
  banks: 2,
  hardware: 0xb9bab6,
}));

function site(x, z) {
  if (x < 1189 || x > 1262 || z < 284 || z > 332) return;
  return fncc.local(x, z);
}

function stage(u, v) {
  if (v < 3.374 || v > 12.436 || u < -9.982) return hall + 0.015;
  if (u <= -7.016) return hall + 0.281;
  if (u < -6.543 && v > 5.72 && v < 9.931) return hall + 0.142;
  return hall + 0.015;
}

export function fnccLevel(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (u >= 3.357 && u < 10.519 && v >= -16.671 && v <= -11.72) {
    const step = Math.min(12, 1 + Math.floor((10.519 - u) / 0.4));
    const rise = (step * (hall - terrace)) / 24;
    return v > -14.195 ? terrace + rise : hall - rise;
  }
  const upper = height > 2.98;
  if (u > 29.127 && u <= 30.927 && v >= -4.138 && v <= 4.194)
    return terrace;
  if (
    (u >= -15.977 && u <= 22.948 && v >= -17.886 && v <= 18.167) ||
    (u >= -30.04 && u < -15.977 && v >= -17.256 && v <= 11.187) ||
    (u > 22.947 && u <= 29.127 && v >= -4.149 && v <= 18.167)
  ) {
    if (!upper) return terrace;
    if (v > -3.318 && u > -10.137 && u < 16.82) return stage(u, v);
    return hall;
  }
  if (u > 22.947 && u <= 41.432 && v <= 4.601) {
    const edge = Math.min(-16.463, -19.19 + Math.max(0, u - 30.556) * 0.5012);
    if (v >= edge) return 0.067;
  }
  if (u > 29.127 && u <= 33.629 && v > 4.601 && v <= 17.769) return 0.056;
}

export function fnccName(x, z, height = 0) {
  const p = site(x, z);
  if (!p || fnccLevel(x, z, height) === undefined) return "";
  const [u, v] = p;
  if (height > 2.98) {
    if (v > -3.318 && v <= 18.167 && u > -10.137 && u < 16.82) return "Wilf’s";
    if (v > -3.318 && v < 6 && u >= -15.977 && u <= -10.137)
      return "International News";
    if (u < -15.977) return "Laurier · Concourse";
  } else if (v > -4.14 && (u <= 29.127 || (u < 30.926 && v <= 4.194)) && u > -15.977) {
    return "Terrace Food Court";
  }
  return "Fred Nichols Campus Centre";
}
