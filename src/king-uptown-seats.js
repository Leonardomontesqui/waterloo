import { garage, garageEntry, hotel, patio } from "./king-uptown-grade.js";
import { picnic, umbrellas, warehouseRail } from "./king-uptown-tables.js";

function tableSeat(frame, tables, chair, x, z, y) {
  const [u, d] = frame.local(x, z);
  if (!chair && (d > 0 || (u > 0 && u < 16.46) || u > warehouseRail)) return;
  let best = 1.05 ** 2, seat;
  for (const [i, [a, b]] of tables.entries()) {
    const du = u - a, dd = d - b, side = du < 0 ? -1 : 1;
    if (Math.abs(du) < 0.45 || Math.abs(du) > 1.73 || Math.abs(dd) > 1.71) continue;
    if (chair && Math.abs(dd) < 0.32) continue;
    const offset = side * (chair ? 0.86 : 0.708);
    const along = chair ? 0 : dd < 0 ? -0.59 : 0.59;
    const dist = (du - offset) ** 2 + (dd - along) ** 2;
    if (dist >= best) continue;
    best = dist;
    const [sx, sz] = frame.point(a + offset, b + along);
    seat = {
      id: (chair ? "Huether/" : "Warehouse/") + i + "/" + side + "/" + Math.sign(along),
      x: sx, z: sz,
      y: chair ? patio.floor + 0.46 : garageEntry.floor + 0.455,
      angle: frame.angle - side * Math.PI / 2,
      approach: [x, z, y],
    };
  }
  return seat;
}

export function kingUptownSeatNear(x, z, y) {
  if (x < 1307 || x > 1372 || z < 1138 || z > 1186) return;
  if (x < 1321 && Math.abs(y - patio.floor) < 0.1)
    return tableSeat(hotel, umbrellas, true, x, z, y);
  if (x > 1338 && Math.abs(y - garageEntry.floor) < 0.1)
    return tableSeat(garage, picnic, false, x, z, y);
}
