import { atBoardwalk, boardwalkAngle, onBoardwalk, platformY } from "./boardwalk-plan.js";

export const stationBenches = [
  [11.69, 95.71, -1],
  [11.69, 144.82, -1],
  [-32.35, 104.66, -1],
  [-32.35, 144.59, -1],
  [-29.41, 126.64, -1],
  [-16.39, 119.32, 1],
  [-16.39, 126.64, 1],
];

export function boardwalkSeatNear(x, z, y) {
  if (x > -2942 || x < -3015 || z < 2890 || z > 3001 || Math.abs(y - platformY) > 0.16) return;
  const [u, v] = onBoardwalk(x, z);
  for (const [i, [a, b, s]] of stationBenches.entries()) {
    const front = (u - a) * s;
    if (front < 0.466 || front > 1.121 || Math.abs(v - b) > 1.136) continue;
    const j = Math.round((v - b) / 0.764);
    const [sx, sz] = atBoardwalk(a - 0.071 * s, b + j * 0.764);
    return {
      id: "GRT/BW/" + i + "/" + j,
      x: sx,
      z: sz,
      y: platformY + 0.458,
      angle: boardwalkAngle + (s * Math.PI) / 2,
      approach: [x, z, y],
    };
  }
}
