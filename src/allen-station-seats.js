import { allen } from "./ion-allen-route.js";
import { islandReaders, islandSeat } from "./ion-island-seats.js";

export const deck = allen.deck;

// Fittings are surveyed south from King and Allen. The boarding frame
// starts on the north ramp and its midpoint is 77 m from the intersection.
const origin = 77 - allen.length / 2;
export const at = (s, r = 0) => allen.point(s - origin, r);
export const validators = [
  [46.93, -0.12, -1],
  [106.79, 0, 1],
];
export const machines = [
  [68.45, -1],
  [70.842, 1],
];
export const benches = [
  [54, 0.35, 1],
  [61.46, -0.15, -1],
  [93.45, 0.03, 1],
];

export const allenReaders = islandReaders(allen, at, validators, machines);

export function allenSeatNear(x, z, y) {
  if (x < 1288 || x > 1310 || z < 2012 || z > 2054 || Math.abs(y - deck) > 0.2) return;
  return islandSeat(allen, at, benches, x, z, y, origin);
}
