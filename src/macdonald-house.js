import { axes, onPlan } from "./plan.js";
import { house, planting, paths } from "./macdonald-house-walls.js";

export const macdonald = axes(1300, 309, 0);
const lobby = 0.174, first = 3.414, second = 6.438;
const rooms = [-5.568, -1.548, 2.472];

export const macdonaldDoors = [
  { ...macdonald.door("WMD", -1.548, -6.521, Math.PI, 2.131, lobby), hardware: 0xd5d2c8 },
  { ...macdonald.door("WMD", -1.548, -1.737, Math.PI, 2.11, lobby, true), hardware: 0x36342e },
  ...[first, second].flatMap((y) =>
    rooms.map((u) => ({
      ...macdonald.door("WMD", u, -1.296, 0, 1.222, y, true),
      hardware: 0x784832,
      single: true,
    })),
  ),
];

function site(x, z) {
  if (x < 1263 || x > 1338 || z < 291 || z > 327) return;
  return macdonald.local(x, z);
}

function level(u, v, height) {
  // Stairs turn on the east landing. The low flight has a room above it
  // and the return flight has the ground floor underneath.
  if (u >= 0.782 && u <= 7.52) {
    const n = Math.min(9, Math.floor((u - 0.782) / 0.312) + 1)
      + Math.max(0, Math.min(9, Math.floor((u - 4.712) / 0.312) + 1));
    if (v >= 1.739 && v <= 3.667 && height < 4.926)
      return lobby + n * 0.18;
    if (v >= 4.078 && v <= 5.918 && height > 1.794)
      return second - (n - 1) * 0.168;
  }
  return height < 1.794 ? lobby : height < 4.926 ? first : second;
}

export function macdonaldLevel(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (onPlan(u, v, house)) return level(u, v, height);
  if (v >= -9.389 && v < -6.643 && u >= -5.766 && u <= 3.201) return lobby;
  if (onPlan(u, v, paths)) return 0.123;
  if (onPlan(u, v, planting)) return 0.084;
}

export function macdonaldName(x, z, height = 0) {
  const p = site(x, z);
  if (!p || !onPlan(...p, house)) return "";
  const [u, v] = p;
  const y = level(u, v, height);
  if (u >= 0.782 && u < 7.52 &&
      ((v > 1.739 && v < 3.667 && height < 4.926) ||
       (v > 4.078 && v < 5.918 && height > 1.794)))
    return "Macdonald House · Stairs";
  if (v > 7) return "Macdonald House · Lounge";
  if (y === lobby && v < -1.737) {
    if (u < -10.94) return "Macdonald House · Laundry";
    if (u < -4.789) return "Macdonald House · Study";
    return "Macdonald House · Lobby";
  }
  if (y > lobby && v < -1.296 && rooms.some((x0) => Math.abs(u - x0) < 2.01))
    return "Macdonald House · Double room";
  if (v > 1.132 && u > -10.861 && u < -3.206) return "Macdonald House · Kitchenette";
  return y === lobby ? "Macdonald House" : "Macdonald House · Floor " + (y === first ? 1 : 2);
}
