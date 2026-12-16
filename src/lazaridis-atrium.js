import { flight } from "./levels.js";

export const galleryLevels = [0.08, 4.45, 9, 13.35];
export const gallerySteps = [-7.04, -4.32, -7.04].map((x, i) => {
  const from = [x, galleryLevels[i], i === 1 ? -8.25 : 4];
  const to = [x, galleryLevels[i + 1], i === 1 ? 4 : -8.25];
  return { from, to, ...flight(from, to, 2.42, 26, 1.98) };
});

export const baySeats = [-2.24, -0.665, 1.05, 2.24];
export const studyBays = [
  [1, 1.1, 1],
  [1, 25.92, 1],
  [2, 1.1, 1],
  [2, 13.56, -1],
  [3, 25.92, 1],
  [3, 13.56, -1],
];
export const baySide = (sign) => (sign > 0 ? -8.25 : 17.18);

export function galleryLevel(u, v, h) {
  if (u < -16.62 || u > 38.71 || v < -12.62 || v > 21.03) return;
  if (u > -8.26 && u < -3.1 && v >= -8.25 && v <= 4) {
    for (const step of gallerySteps) {
      const y = step.tread(u, v);
      if (y !== undefined && Math.abs(h - y) < 0.59) return y;
    }
  }
  if (h < 2.6) return;
  const level = h < 6.725 ? 1 : h < 11.175 ? 2 : 3;
  const y = galleryLevels[level];
  if (u <= -10.05 || u >= 34 || v <= -8.25 || v >= 17.18) return y;
  if (level === 2 && u <= -3.11 && v >= 4 && v <= 6.65) return y;
  for (const [floor, center, side] of studyBays)
    if (
      level === floor &&
      Math.abs(center - u) < 3.62 &&
      (v - baySide(side)) * side < 2.17
    )
      return y - 0.023;
}

export function galleryChairs(chair) {
  for (const u of [-7.72, -7.04, -6.36])
    chair(u, -2.896, 0.537, Math.PI, u, -3.67);
  for (const [level, center, sign] of studyBays) {
    const y = galleryLevels[level] - 0.023;
    const v = baySide(sign);
    for (const dx of baySeats) {
      const u = center + dx;
      chair(
        u,
        v + sign * 1.002,
        y + 0.46,
        sign > 0 ? 0 : Math.PI,
        u,
        v + sign * 0.239,
        y,
      );
    }
  }
}
