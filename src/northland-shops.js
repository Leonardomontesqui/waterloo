import { floorWalls } from "./plan.js";
import { storefronts } from "./directory.js";
import { depot, depotFloor } from "./northfield-floor.js";
import { northland, northlandFixtures, northlandLot as lot } from "./northland-floor.js";

export function northlandShops(walls, actions) {
  const parcel = floorWalls(walls, depot);
  for (const [plan, openings] of [
    [lot.staples, [5]], [lot.king624, []], [lot.king622, [2]], [lot.king628, [7, 9]],
  ]) {
    plan.forEach((a, i) => {
      if (!openings.includes(i)) parcel.add(a, plan[(i + 1) % plan.length], .049, true);
    });
  }
  parcel.add([56.86, -280.34], [56.86, -269.37], .049, true);
  for (const [x, z] of lot.poles) parcel.rect(x, z, .51, .51);
  for (const z of [-317.04, -307.34]) parcel.rect(.19, z, .31, .31);
  parcel.rect(.27, -266.36, .83, 3.78);
  parcel.rect(61.93, -328.91, 3.78, .83);
  parcel.rect(89.97, -306.56, .34, 2.74);
  parcel.rect(27.26, -216.93, 13.29, .19, false);
  for (const z of [-236.9, -234.64, -212.05, -209.82]) parcel.rect(54.78, z, .18, .18, false);
  for (const x of [60.68, 63.81]) parcel.rect(x, -301.41, .14, .14, false);
  for (const z of [-286.51, -281.57, -228.18, -224.44]) parcel.rect(54, z, .05, .05, false);
  for (const z of [-232.63, -228.43]) parcel.rect(17.44, z, .05, .05, false);
  parcel.add([49.01, -302], [49.01, -295.16], .046, true);
  parcel.add([49.01, -295.16], [54.23, -295.16], .046, true);
  parcel.add([49.01, -302], [56.09, -302], .046, true);
  for (const unit of northland) {
    const { id, door, world, left, right, depth } = unit;
    const { add, rect } = floorWalls(walls, world);
    const store = storefronts.find((p) => p.id === id).store;
    for (const side of [-1, 1]) {
      const edge = side < 0 ? left : right;
      const jamb = side * door.width / 2;
      add([edge, 0], [jamb, 0], .044, true);
      add([edge, 0], [edge, -depth], .032, true);
      if (door.vestibule) {
        add([side * 2.95, 0], [side * 2.95, -door.vestibule], .042, true);
        add([side * 2.95, -door.vestibule], [jamb, -door.vestibule], .042, true);
      }
    }
    add([left, -depth], [right, -depth], .04, true);
    northlandFixtures(unit, (kind, u, v, w, d) => {
      rect(u, v, w, d, kind === "cooler" || kind === "stock");
      if (kind === "table" || kind === "patio") add([u, v], [u, v], .164, false);
      if (kind !== "order" && kind !== "till" && kind !== "print") return;
      const [x, z] = world.point(u, v + d / 2);
      actions.push({
        building: id, x, z, y: depotFloor, face: world.angle, shop: true, store,
        name: (kind === "order" ? "Order at " : "Shop at ") + store.name,
        reach: 1.92,
      });
    });
  }
}
