import { axes } from "./plan.js";

export const theatre = axes(1324, 269, 0.018);
const floor = 0.72, rear = -21.485, east = 14.217;
const stairs = [-9.816, 2.665, 12.492];

export const theatreDoors = [
  theatre.door("WTA", 5.875, rear, Math.PI, 2.334, floor, true),
  theatre.door("WTA", 14.078, stairs[1], Math.PI / 2, 2.17, floor),
].map((door) => ({ ...door, hardware: 0x4c4948 }));

function site(x, z) {
  if (x < 1307 || x > 1344 || z < 227 || z > 294) return;
  const p = theatre.local(x, z);
  const [u, v] = p;
  // The north corridor slots into the music building at the ticket counter.
  if (v < rear)
    return v >= -41.13 && u >= 3.538 && u <= 8.204 ? p : undefined;
  if (u >= -15.303 && u <= 18.571 && v <= 23.335) return p;
}

export function theatreLevel(x, z) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (u >= east || v >= 19.59) {
    if (u < 17.493 && u >= east && stairs.some((z0) => Math.abs(v - z0) <= 1.604))
      return floor - 0.156 * Math.max(0, Math.floor((u - 15.745) / 0.437));
    if (v >= 19.59)
      for (const x0 of [-8.592, 4.022])
        if (u > x0 - 0.571 && u < x0 + 1.333 && v < 20.825)
          return v < 20.343 ? 0.561 : 0.34;
    return 0.096;
  }
  // Only the rear block rises. Both lateral aisles bypass all nine steps.
  if (Math.abs(u - 0.721) <= 7.717 && v <= -4.153 && v > -12.172)
    return floor + 0.168 * (1 + Math.floor((-4.153 - v) / 0.891));
  return floor;
}

export function theatreName(x, z) {
  const p = site(x, z);
  if (!p || p[0] >= east || p[1] >= 19.59) return "";
  if (p[1] < -14.061) return "Theatre Auditorium · Foyer";
  if (Math.abs(p[0] - 0.721) <= 4.7244 && p[1] >= 6.6654 && p[1] < 16.419)
    return "Theatre Auditorium · Stage";
  return "Theatre Auditorium";
}
