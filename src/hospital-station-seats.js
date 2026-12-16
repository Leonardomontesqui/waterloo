import { hospital } from "./hospital-platform.js";
import { islandReaders, islandSeat } from "./ion-island-seats.js";

export const { point: at, deck } = hospital;
export const validators = [
  [12.17, 0, -1],
  [77.64, 0, 1, hospital.rise(77.64) - deck],
];
export const machines = [
  [52.61, -1],
  [55.002, 1],
];
export const benches = [
  [69.085, 0.164, 1],
  [61.835, -0.15, -1],
  [28.35, 0, 1],
];

export const hospitalReaders = islandReaders(hospital, at, validators, machines);

export function hospitalSeatNear(x, z, y) {
  if (x < 1618 || x > 1649 || z < 2504 || z > 2541 || Math.abs(y - deck) > 0.2) return;
  return islandSeat(hospital, at, benches, x, z, y);
}
