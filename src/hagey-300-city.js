import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";

export const innoTech = axes(84.69, -820.2, -0.0064);

export function hagey300Tile(key, data) {
  if (key !== "0_-3") return data;
  const r = data.r.slice();
  const i = r.findIndex((row) => wayID(row) === 3324878495);
  if (i < 0) return data;
  r[i] = [7, 1695, 3569, 1270, 3561.45];
  r.push([7, 856.716, 3435.646, 853, 2829]);
  return { ...data, r };
}

export function hagey300Lot(x, z) {
  return x > 32.8 && x < 127.6 && z > -852.4 && z < -789.8;
}

export const visitorBay = (i) => 15.1 + i * 2.72;

export function hagey300Parking(colors) {
  const groups = [0, 1].map((type) => ({ type, poses: [] }));
  for (const [i, bay] of [-4, -1, 2, 7].entries()) {
    const u = visitorBay(Math.abs(bay) + 0.5) * Math.sign(bay);
    const [x, z] = innoTech.point(u, -28.26);
    const angle = innoTech.angle + (i === 0 || i === 3 ? Math.PI : 0);
    groups[i % 2].poses.push([Math.fround(x), Math.fround(z), angle, 1, colors[(5 * i + 2) % colors.length]]);
  }
  return groups;
}
