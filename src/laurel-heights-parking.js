import { axes } from "./plan.js";

export const laurelSchool = axes(-3657, -1843, 0.213);
export const stripe = i => -63.84 + 2.81 * i;

export function laurelHeightsLot(x, z) {
  if (x < -3746 || x > -3558 || z < -1860 || z > -1759) return false;
  const [u, v] = laurelSchool.local(x, z);
  return v < 63.5 + 0.01 * u && ((u > -98 && u < 79 && v > 38) || (u > 53 && u < 73 && v > 7));
}

export function laurelHeightsParking(colors) {
  const batches = [{ type: 0, poses: [] }, { type: 1, poses: [] }];
  for (const i of [0, 2, 4, 6, 9]) {
    const [x, z] = laurelSchool.point(stripe(i + 0.5), 57.31);
    const angle = laurelSchool.angle + (i % 3 === 1 ? Math.PI : 0);
    batches[i % 3 === 0 ? 0 : 1].poses.push([
      Math.fround(x), Math.fround(z), angle, 1, colors[(i * 5 + 3) % colors.length],
    ]);
  }
  return batches;
}
