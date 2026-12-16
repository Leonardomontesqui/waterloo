import { northland, northlandFixtures } from "./northland-floor.js";
import { depotFloor } from "./northfield-floor.js";
import { roomSeats } from "./room-seats.js";

const dining = [];
for (const unit of northland) {
  const { left, right, depth, world } = unit;
  const tables = [], patio = [];
  northlandFixtures(unit, (kind, u, v) => {
    if (kind !== "table" && kind !== "patio") return;
    const outside = kind === "patio";
    const base = outside ? .019 : depotFloor;
    const target = outside ? patio : tables;
    const aisle = u < (left + right) / 2;
    for (const end of [-1, 1]) {
      target.push([u, v + end * .742, base + .466, end < 0 ? 0 : Math.PI, (end < 0) === aisle]);
    }
  });
  if (!tables.length) continue;
  const seats = roomSeats(unit.id, [
    ["Dining", left, -depth, depotFloor, right, 0], ["Patio", -8.1, 0, .019, -1.35, 7.06],
  ], [...tables, ...patio]);
  dining.push({ world, seats });
}

export function northlandSeatNear(x, z, y) {
  if (x < 2220 || z > -2980 || z < -3110 || x > 2320) return;
  for (const { world, seats } of dining) {
    const seat = seats(...world.local(x, z), y);
    if (!seat) continue;
    [seat.x, seat.z] = world.point(seat.x, seat.z);
    seat.angle += world.angle;
    seat.approach = [x, z, y];
    return seat;
  }
}
