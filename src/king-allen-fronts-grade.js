import { king, union } from "./king-south-kit.js";

// The landing runs from front to wall. The opening in the front parapet
// and the steps below it share the same two station coordinates.
function porch(front, wall, t, b, left, right, steps, rise) {
  return { front, wall, t, b, left, right, steps, rise, y: 0.019 + steps * rise };
}

export const porches = {
  afya: porch(21.9, 23.13, 67.71, 69.84, 67.71, 69.84, 5, 0.163),
  carve: porch(23.1, 24.6, 80.7, 82.85, 80.7, 82.85, 2, 0.149),
  green: porch(19.72, 22.93, 113.65, 131.34, 119.1, 121.16, 6, 0.166),
  dental: porch(19.87, 21.61, 139.5, 141.3, 139.5, 141.3, 2, 0.148),
  cream: porch(17.55, 20.97, 192.49, 210.21, 199.05, 201.29, 6, 0.166),
  john: porch(18.2, 21.62, 212.04, 218.7, 213.35, 215.13, 5, 0.17),
  rosedene: porch(-29.38, -31.73, 194.5, 206.7, 196.13, 198.18, 6, 0.168),
  cortesNorth: porch(12.74, 15.57, 226.63, 235.92, 231.65, 233.15, 5, 0.166),
  cortes: porch(12.74, 15.57, 235.92, 244.91, 239.93, 242.6, 5, 0.166),
  salon: porch(13.84, 15.34, -78.14, -75.05, -78.14, -75.05, 3, 0.152),
  villa: porch(15.93, 17.9, -63.81, -56.31, -61.25, -59.43, 5, 0.162),
};

export const tread = 0.306;
export const rampEnd = 255.47;
const row = Object.values(porches);

export function kingAllenLevel(x, z) {
  if (z < 2001 || z > 2238 || x < 1300 || x > 1434) return;
  const [u, v] = (z > 2200 ? union : king).local(x, z);
  const { cortes } = porches;
  if (v > cortes.b && v <= rampEnd && u >= cortes.front && u <= cortes.wall)
    return 0.019 + (cortes.y - 0.019) * (rampEnd - v) / (rampEnd - cortes.b);
  for (const a of row) {
    if (v < a.t || v > a.b) continue;
    const distance = (a.wall > a.front ? 1 : -1) * (a.front - u);
    if (distance < -Math.abs(a.wall - a.front)) continue;
    if (distance <= 0) return a.y;
    if (distance < a.steps * tread && v >= a.left && v <= a.right)
      return a.y - Math.floor(distance / tread) * a.rise;
  }
}

export function kingAllenLot(x, z) {
  if (x < 1280 || x > 1520 || z < 1994 || z > 2333) return false;
  if (z > 2200) {
    const [u, v] = union.local(x, z);
    return u > 10 && u < 32 && ((v > -86 && v < -55) || (v > 61 && v < 73));
  }
  const [u, v] = king.local(x, z);
  if (u < 0) return (v > 119 && v < 154 && u > -43) ||
    (v > 194 && v < 200 && u > -34);
  return u < 29 && ((v > 64 && v < 151) || (v > 191 && v < 263));
}
