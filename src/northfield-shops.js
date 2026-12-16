import { floorWalls } from "./plan.js";
import { outlets } from "./directory.js";
import { depot, depotDoors, depotEntries, depotFixtures, depotFloor, depotPlan, garden } from "./northfield-floor.js";
import lot from "./northfield-lot.json" with { type: "json" };
import { northlandShops } from "./northland-shops.js";

export function northfieldShops(walls, actions) {
  northlandShops(walls, actions);
  const { add, rect } = floorWalls(walls, depot);
  depotPlan.forEach((a, i) => {
    const b = depotPlan[(i + 1) % depotPlan.length];
    const index = depotEntries.findIndex((d) => d.edge === i);
    if (index < 0) return add(a, b, 0.043, true);
    const { u, v } = depotEntries[index];
    const { width, vestibule } = depotDoors[index];
    for (const s of [-1, 1]) {
      const jamb = u + (s * width) / 2;
      const side = u + s * 2.95;
      add(s < 0 ? a : b, [jamb, v], 0.047, true);
      add([side, v], [side, v + vestibule], 0.034, true);
      add([side, v + vestibule], [jamb, v + vestibule], 0.047, true);
    }
  });
  for (let i = 1; i + 1 < garden.length; i++) add(garden[i], garden[i + 1], 0.056, true);
  add(garden[0], [116.7, 0], 0.057, true);
  add([120.9, 0], garden[1], 0.057, true);
  for (const u of [120.02, 127.62]) {
    for (const v of [6.5, 16.5, 26.5, 37.5]) rect(u, v, 0.19, 0.19);
  }
  for (const v of [-144.7, -132.9]) rect(90.975, v, 0.18, 0.18);
  for (const v of [54.3, 60.82, 67.7]) {
    for (const side of [-1, 1]) {
      rect(112.595, v + 1.97 * side, 0.566, 0.244);
      rect(113.67, v + 2.236 * side, 0.17, 0.17, false);
    }
  }
  rect(13.7, -111.125, 14.6, 9.55);
  for (const x of [86.7, 95.25]) add([x, -144.7], [x, -132.9], 0.061, true);
  for (const [u, v, depth] of lot.shelters) rect(u, v, 7.93, depth);
  for (const [u, v] of lot.lights) rect(u, v, 0.54, 0.54);
  for (const u of [44, 65, 86, 100.2]) {
    rect(u, -5.52, 1.6, 0.713);
    rect(u, -8.4, 0.213, 0.213, false);
  }
  depotFixtures((kind, i, u, v, w, d) => {
    rect(u, v, w, d, ["lumber", "lighting", "racking"].includes(kind));
    if (kind !== "checkout" && kind !== "service") return;
    const desk = kind === "service";
    const [x, z] = depot.point(u + (desk ? 0 : w / 2), v + (desk ? -d / 2 : 0.69));
    const store = outlets.HDP[0];
    actions.push({
      building: "HDP", name: "Shop at " + store.name, store, x, z, y: depotFloor,
      face: depot.angle + (desk ? Math.PI : Math.PI / 2), reach: 1.9, shop: true,
    });
  });
}
