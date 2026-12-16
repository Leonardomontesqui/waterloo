import { axes } from "./plan.js";
import { depot, depotFloor } from "./northfield-floor.js";
import lot from "./northland-lot.json" with { type: "json" };

// A shop's own horizontal axis runs left to right when facing the door.
// Parking, footprint cuts and both facades share the Home Depot survey frame.
function unit(id, number, u, from, to, entrance, depth) {
  const side = Math.sign(to - from);
  const angle = -side * Math.PI / 2;
  const frame = axes(u, entrance, angle);
  const world = axes(...depot.point(u, entrance), depot.angle + angle);
  const wide = id === "STP";
  const door = depot.door(id, u, entrance, angle, wide ? 2.68 : 1.27, depotFloor);
  if (wide) Object.assign(door, { kind: "slide", vestibule: 2.84 });
  else Object.assign(door, {
    kind: "shop", single: true, head: 2.32, finish: number === 628 && id !== "DQK" ? 0xbabcaf : 0x272828,
  });
  const left = (from - entrance) * side;
  const right = (to - entrance) * side;
  return { id, number, door, frame, world, left, right, depth };
}

export const northland = [
  unit("STP", 620, 56.05, -258.34, -200.92, -223.46, 45.88),
  unit("DQK", 628, 56.08, -300.87, -292.19, -293.81, 17.97),
  unit("OSN", 628, 56.86, -292.19, -286.21, -290.84, 14.34),
  unit("CPZ", 628, 56.86, -286.21, -280.34, -281.65, 14.34),
  unit("MBK", 622, 15.65, -218.82, -229.03, -220.15, 10.56),
  unit("FFK", 622, 15.65, -229.03, -239.32, -230.43, 13.8),
  unit("CBK", 622, 15.65, -239.32, -249.15, -240.73, 12.21),
];

export function northlandFront(id) {
  const unit = northland.find((q) => q.id === id);
  if (!unit) return;
  const { x, z, angle } = unit.door;
  return {
    x, z, angle, width: unit.right - unit.left,
    walkIn: unit.world.point(0, id === "STP" ? -4.67 : -2.18),
    walkHeight: depotFloor,
    aliases: unit.number + " King Street North Northland",
  };
}

export function northlandAt(x, z) {
  if (x < 2220 || x > 2360 || z < -3110 || z > -2990) return;
  for (const unit of northland) {
    const [u, v] = unit.world.local(x, z);
    if (u > unit.left && u < unit.right && v <= 0 && v >= -unit.depth) return unit.id;
  }
}

export function northlandGrade(x, z) {
  if (northlandAt(x, z)) return depotFloor;
  const [u, v] = depot.local(x, z);
  if (u > 48.85 && u < 56.08 && v > -302.01 && v < -289.06) return 0.019;
  if (v > -301 && v < -200 && u > 47.8 && u < 57.01) return u < 53.67 ? .022 : .019;
  if (v > -249.24 && v < -218.75 && u > 15.6 && u < 23.77) return u > 17.77 ? .022 : .019;
}

export function northlandFixtures(unit, add) {
  const { id, left, right, depth } = unit;
  if (id === "STP") {
    for (let i = 0; i < 4; i++) add("till", 5.87 + i * 2.78, -7.04, 1.04, 2.85);
    add("print", -25.74, -6.79, 10.83, 1.13);
    for (let i = 0; i < 4; i++) add("copier", -29.47 + i * 2.06, -9.35, 1.23, 1.02);
    for (let i = 0; i < 6; i++) add("tech", -16.63 + i * 2.92, -7.72, 1.29, 4.08);
    for (const z of [-18.9, -31.41]) {
      for (let i = 0; i < 15; i++) add("stock", -30.85 + i * 3.42, z, 1.08, 9.34);
    }
    for (let i = 0; i < 7; i++) add("paper", -28.92 + i * 7.62, -40.86, 4.95, 1.78);
    return;
  }
  const centre = (left + right) / 2;
  const compact = right - left < 7;
  const aisle = centre > 0 ? 1 : -1;
  const counter = id === "MBK" ? -7.13 : -depth + (id === "DQK" ? 6.05 : 4.86);
  add("order", centre - aisle * .39, counter, right - left - 2.16, 1.02);
  add("kitchen", centre, -depth + .66, right - left - .72, 1.18);
  add("cooler", centre + aisle * ((right-left)/2 - .56), counter - 1.61, .94, 1.19);
  for (let v = -1.69; v > counter + 2.76; v -= 2.61) {
    add("table", centre + aisle * ((right-left)/2 - 1.1), v, .813, 2.09);
    if (!compact && v < -3) add("table", centre - aisle * ((right-left)/2 - 2.62), v, .813, 2.09);
  }
  if (id === "DQK") {
    for (const u of [-5.93, -3.21]) {
      for (const v of [2.17, 5.29]) add("patio", u, v, .813, 2.09);
    }
  }
}

export { lot as northlandLot };
