import { king } from "./king-floor.js";

export const cityHallFlags = [
  [...king.point(161.104, 3.047), 10.286],
  [...king.point(164.712, 1.641), 10.594],
  [...king.point(166.36, 5.241), 10.339],
];

const seats = [
  [150.53277, 39.36267, 4.34021],
  [143.07777, 34.12296, 1.19862],
  [153.53435, 31.07691, 4.34021],
  [146.56862, 25.54084, 1.19862],
].flatMap(([u, v, a], i) => {
  const angle = king.angle + a;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const [x, z] = king.point(u, v);
  return [-0.452, 0.452].map((offset, j) => {
    const px = x + offset * c,
      pz = z - offset * s;
    return {
      id: "CityHall/" + i + "/" + j,
      x: px,
      z: pz,
      y: 0.6385,
      angle,
      approach: [px + 0.794 * s, pz + 0.794 * c, 0.16],
    };
  });
});

export function cityHallSeatNear(x, z, y) {
  if (x < 1355 || x > 1375 || z < 1590 || z > 1611 || Math.abs(y - 0.16) > 0.27)
    return;
  let closest;
  let distance = 0.61 ** 2;
  for (const seat of seats) {
    const [u, v] = seat.approach;
    const d = (u - x) ** 2 + (v - z) ** 2;
    if (d < distance) {
      distance = d;
      closest = seat;
    }
  }
  return closest;
}
