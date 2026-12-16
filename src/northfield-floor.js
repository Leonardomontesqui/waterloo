import { axes, onPlan } from "./plan.js";
import lot from "./northfield-lot.json" with { type: "json" };

export const depot = axes(...lot.frame);
export const depotFloor = 0.083;
export const depotPlan = [
  [0.04, -0.12], [10.08, -0.12], [10.08, -18.1], [30, -18.1],
  [30, -0.12], [112.35, -0.12], [112.35, 92.15], [0.04, 92.15],
];
export const depotEntries = [
  { u: 94.14, v: -0.12, edge: 4 },
  { u: 20.12, v: -18.1, edge: 2 },
];
export const depotDoors = depotEntries.map(({ u, v }) => ({
  ...depot.door("HDP", u, v, Math.PI, 2.68, depotFloor),
  kind: "slide",
  vestibule: 2.84,
}));
export const depotPlace = {
  id: "HDP",
  name: "The Home Depot",
  x: depotDoors[0].x,
  z: depotDoors[0].z,
  angle: depotDoors[0].angle,
  aliases: "Home Depot 600 King Street North Northfield Drive hardware lumber garden centre",
  interior: "The Home Depot",
  walkIn: depot.point(depotEntries[0].u, 4.66),
  walkHeight: depotFloor,
};

function nearby(x, z) {
  return x > 2274 && x < 2438 && z > -2846 && z < -2682;
}

export function northfieldAt(x, z) {
  if (nearby(x, z) && onPlan(...depot.local(x, z), depotPlan)) return "HDP";
}

export function northfieldGrade(x, z) {
  if (!nearby(x, z)) return;
  const [u, v] = depot.local(x, z);
  if (onPlan(u, v, depotPlan)) return depotFloor;
  if (u > 42.4 && u < 101.8 && v > -8.2 && v < -0.12) return 0.019;
  if (u > 6.6 && u < 30.4 && v > -19.65 && v < -18.1) return 0.019;
  if (u > 9 && u < 27 && v > -24 && v < -19.65) return 0.022;
  if (u > 42.4 && u < 101.8 && v > -18.8 && v <= -8.2) return 0.022;
}

export const garden = [
  [112.35, -0.12], [126.9, 0], [140.1, 14.6], [156.8, 25.7],
  [156.8, 46.6], [153.6, 51.2], [112.35, 51.2],
];

export function depotFixtures(add) {
  for (let i = 0; i < 8; i++) add("checkout", i, 43.6 + 4.8 * i, 8.4, 1.24, 4.17);
  add("service", 0, 103.8, 9, 8.3, 1.12);
  add("service", 1, 13.18, -7.42, 5.3, 1.12);
  for (let i = 0; i < 3; i++) add("lumber", i, 4.2 + i * 6.96, 43.8, 1.94, 47.2);
  for (let i = 0; i < 3; i++) add("lumber", i, 4.2 + i * 6.96, 79.5, 1.94, 14.2);
  for (let j = 0; j < 3; j++) {
    const start = 28 + j * 24.25;
    for (let i = 0; i < 7; i++) add("racking", i + 7 * j, 27.5 + i * 4.08, start, 1.6, 18.2);
    for (let i = 0; i < 6; i++) add(j ? "racking" : "tools", 21 + i + j * 6, 61.35 + i * 4.1, start, 1.49, 18.2);
    for (let i = 0; i < 4; i++) add("lighting", 39 + i + j * 4, 91 + i * 5.2, start, 1.69, 18.2);
  }
  for (let i = 0; i < 6; i++) add("display", i, 29.3 + i * 9.91, 14.3, 3.8, 1.98);
  for (let i = 0; i < 3; i++) add("soil", i, 77.2 + i * 3.3, -3.35, 3.1, 2);
  for (let i = 0; i < 4; i++) add("nursery", i, 130.6 + i * 6.44, 35.5, 2.56, 18.3);
  for (let i = 0; i < 3; i++) add("nursery", i + 4, 115.5 + i * 4.87, 28.2, 1.83, 27.8);
  for (let i = 0; i < 4; i++) add("pallets", i, 103.6, -160.1 + i * 7.17, 3.1, 6.9);
  for (let i = 0; i < 3; i++) add("pallets", i + 4, 103.1, -100.2 + i * 11.66, 3.2, 10.8);
  for (let i = 0; i < 3; i++) add("pallets", i + 7, 70 + i * 9.57, -173.7, 9.18, 4.41);
}
