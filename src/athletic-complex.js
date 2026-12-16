import { axes } from "./plan.js";

export const athletic = axes(1535, 244, -0.012);
export const athleticDoors = [
  athletic.door("WAC", -19.6, 9.52, 0, 4.48, 0.08),
  athletic.door("WAC", 42.7, -4.22, Math.PI / 2, 4.48, 0.08),
].map((door) => ({ ...door, banks: 2, hardware: 0x959d9a }));

// Only cut the part under the pool and basketball court. The gallery and
// the crossing between the two stand at the height of the entry doors.
export const athleticCut = [
  [-10.56, -33.55],
  [-10.56, 35.46],
  [42.64, 35.46],
  [42.64, -33.55],
].map(([u, v]) => athletic.point(u, v));

function site(x, z) {
  if (x < 1479 || x > 1621 || z < 190 || z > 285) return;
  const [u, v] = athletic.local(x, z);
  if (u < -54.7 || v < -52.14 || v > 40.14) return;
  if (u > 42.7) {
    if (u > 84.66 || v > 6.61 || u > 71.57 - 0.29 * v) return;
  } else if (v < -40 && u < 30) return;
  return [u, v];
}

export function athleticLevel(x, z) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (u > 42.7) {
    // The folded transit canopy ends at the curb. The return walls frame
    // the ramp from that landing to the eastern door bank.
    if (u < 51.82 && v <= 42.9 - u && v > 34 - u) return 0.08;
    if (v < -45.4 && u > v + 130.06) return;
    if (u < 58.45 && v > 1.79 * (u - 58.45) + 6.61) return;
    if (u < 51.84 && v > 0.89 * (u - 51.84) - 27.9) return;
    return 0.054;
  }
  if (u >= -10.6 && v > -33.6 && v < 35.51) {
    if (v < -10) return -1.84;
    if (v > 0.08) {
      if (u >= -5.39) {
        if (u >= -1.3 && u < 34.7 && v >= 7.6 && v < 27.6) return -1.827;
        // Two stair aisles through each bank of seats.
        if ((u > 7.94 && u < 9.32) || (u > 24.08 && u < 25.46)) {
          const depth = Math.min(v - 0.22, 35.26 - v);
          if (depth < 6.49)
            return -1.84 + 0.1565 * Math.min(18, 1 + Math.floor((6.49 - depth) / 0.3295));
        }
        return -1.84;
      }
      if (
        u >= -9.35 &&
        ((v > 4.79 && v < 8.53) || (v > 26.12 && v < 29.76))
      )
        return 0.08 - 0.16 * (1 + Math.floor((u + 9.35) / 0.33));
    }
    return 0.08;
  }
  if (v >= -34.35 && v < 9.52) {
    const west = v < -22.9 ? -46 : v < -15.1 ? -49.04 : -51.1;
    if (u > west) return 0.08;
  }
  if (u > -24.65 && v >= 26.12 && v <= 35.46) return 0.08;
  if (u > -17 && v >= 9.52 && v <= 26.12) return 0.08;
  if (u < -17 && v >= 9.52 && v < 34.92) return 0.057;
  if (u >= 30 && v < 0.9 * (u - 29.31) - 52.14) return 0.054;
}

export function athleticName(x, z) {
  const p = site(x, z);
  if (!p) return "";
  const [u, v] = p;
  if (u > 42.7) return v < -20 ? "Laurier · King & University" : "Laurier Athletic Complex";
  if (v < -36 || v > 35.52 || u < -51.1) return "";
  if (u >= -10.6) {
    if (v < -6.4) return "Laurier · Pool Gallery";
    if (v > 0.08) return "Laurier · Gymnasium";
  }
  if (u < -22.16 && v <= 9.52) return "Laurier · Fitness Centre";
  if (u < -10.6 && u >= -22.16 && v > -2 && v < 9.52)
    return "Laurier · Hawk Desk";
  return "Laurier Athletic Complex";
}
