import { hospital } from "./hospital-platform.js";
import { axes } from "./plan.js";

export const pavement = 0.019;
export const seatHeight = pavement + 0.455;

// The local positive depth axis faces the curb. Mt Hope runs across King.
function stop(id, s, r, side, width, depth, height, rise, bays, seat, bin) {
  const [x, z] = hospital.point(s, r);
  const axis = axes(x, z, hospital.angle + (side * Math.PI) / 2);
  const bench = seat == null ? null : [seat, 0.555 - depth / 2];
  return { ...axis, id, x, z, width, depth, height, rise, bays, bench, bin };
}

export const kingWestStops = {
  "3_6": [stop(1272, -71.1, -35, 0, 6.1, 2.22, 2.605, 0.075, 5, -1.08)],
  "4_6": [
    stop(2540, 71.35, -12.28, 1, 6.15, 2.24, 2.584, 0.084, 5, -1.08, [-3.65, 0.06]),
    stop(1900, 125.28, 15.78, -1, 6.15, 2.24, 2.556, 0.084, 5, 1.08, [-3.68, 0.66]),
    stop(2542, 392.45, -13.67, 1, 5.77, 2.12, 2.574, 0, 5, 1.07),
  ],
  "4_7": [stop(1898, 425.34, 13.19, -1, 3.72, 1.8, 2.506, 0.228, 3, 0, [-2.43, 0.065])],
  "5_7": [
    stop(2543, 639.83, -9.06, 1, 2.78, 1.63, 2.482, 0.24, 3, 0, [1.98, 0.082]),
    // The barrel roof by the Agnes crossing is separate from the current loading point.
    stop(1897, 666.15, 17.535, -1, 4.42, 2.5, 2.608, 0.47, 4),
  ],
};

const seats = Object.values(kingWestStops)
  .flat()
  .filter((s) => s.bench);

export function kingWestSeatNear(x, z, y) {
  if (x < 1523 || x > 2054 || z < 2445 || z > 3010 || Math.abs(y - pavement) > 0.2) return;
  for (const stop of seats) {
    if (Math.abs(x - stop.x) > 4 || Math.abs(z - stop.z) > 4) continue;
    const [u, v] = stop.local(x, z);
    const [a, b] = stop.bench;
    if (Math.abs(u - a) > 0.91 || v - b < 0.24 || v - b > 1.15) continue;
    const j = Math.round((u - a) / 0.61);
    const [sx, sz] = stop.point(a + j * 0.61, b);
    return {
      id: "GRT/" + stop.id + "/" + (j + 1),
      x: sx,
      y: seatHeight,
      z: sz,
      angle: stop.angle,
      approach: [x, z, y],
    };
  }
}
