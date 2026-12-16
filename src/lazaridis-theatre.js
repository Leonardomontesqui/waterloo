export const theatrePoint = (r, t) => [
  -44 + r * Math.cos(t),
  4.48 + r * Math.sin(t),
];
export const theatreRows = [4, 5, 5, 6, 7, 7, 8, 8, 9, 9].map((wings, i) => ({
  radius: 11.706 + i * 1.515,
  y: 0.084 + 0.119 * (i + 1),
  wings,
  middle: i + 7,
}));
export const seatBlocks = [
  [-0.59, -0.32],
  [-0.235, 0.235],
  [0.32, 0.59],
];
export const aisle = 0.2775;
const stageEdge = (dz) => -39.14 + 1.622 * (1 - (dz / 6.21) ** 2);

function ease(d) {
  return Math.max(0, Math.min(1, 0.5 + d / 0.27));
}

export function theatreLevel(u, v) {
  const x = u + 44,
    z = v - 4.48;
  if (u < -36.9 && Math.abs(z) < 6.83) {
    const d = Math.min(
      stageEdge(Math.min(6.21, Math.abs(z))) - u,
      6.21 - Math.abs(z),
    );
    return 0.084 + 0.165 * (ease(d) + ease(d + 0.397));
  }
  const angle = Math.abs(Math.atan2(z, x));
  if (angle >= 0.62) return 0.084;
  const r = Math.hypot(x, z);
  if (r >= 25.9) {
    if (Math.abs(angle - aisle) < 0.035 && r < 28.04)
      return 0.084 + 1.19 * ((28.04 - r) / 2.14);
    return 0.084;
  }
  const riser = Math.round((r - 10.75) / 1.515);
  if (riser < 0) return 0.084;
  if (riser >= 10) return 1.274;
  return 0.084 + 0.119 * (riser + ease(r - 10.75 - 1.515 * riser));
}

export function theatreChairs(chair) {
  for (const { radius: r, y, wings, middle } of theatreRows) {
    for (const k of [-1, 1]) {
      for (const [a, offset] of [
        [0.235 - 0.235 / middle, -0.121],
        [0.32 + 0.135 / wings, 0.121],
      ]) {
        const t = k * a;
        const [x, z] = theatrePoint(r, t);
        chair(
          x,
          z,
          y + 0.548,
          -Math.PI / 2 - t,
          ...theatrePoint(r, k * (aisle + offset / r)),
          y,
        );
      }
    }
  }
}
