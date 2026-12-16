import { axes } from "./plan.js";
import { research } from "./ion-north-route.js";

export { research };
const { point, location, dx, dz, deck, length } = research;
const toe = 0.142;
const ramp = 6.52;

function rise(s) {
  return toe + (deck - toe) * Math.min(1, s / ramp, (length - s) / ramp);
}

export function researchLevel(x, z) {
  const [s, r] = location(x, z);
  const w = Math.abs(r);
  if (s >= 0 && s <= length && w <= 5.55) return w <= 2.3 ? rise(s) : toe;
  if (w < 2.3 && (s < -3.45 || s > 83.33)) {
    const cap = s < 0 ? s + 3.45 : s - 83.33;
    if ((cap / 1.46) ** 2 + (r / 2.3) ** 2 < 1) return toe;
  }
  // North connects Wes Graham Way to Phillip. The south crossing
  // reaches the Laurel Trail on the west side of the line only.
  if ((s >= -3.45 && s <= 0) || (s >= length && s <= 83.33 && r <= 2.3)) {
    if (w <= 5.55) return toe;
    if (w <= 8.55) return toe - (w - 5.55) * 0.041;
  }
}

export const researchReaders = [
  [7.06, -1],
  [73.81, 1],
  [48.296, -1, true],
  [50.688, 1, true],
].map(([s, sign, machine = false]) => {
  const [x, z] = point(s + (machine ? 0 : 0.007 * sign), machine ? 0.422 * sign : 0);
  return {
    machine, x, z,
    y: rise(s) + (machine ? 1.364 : 1.078),
    nx: sign * (machine ? dz : dx),
    nz: sign * (machine ? -dx : dz),
  };
});

const shelters = [
  axes(408.5342, -1158.0334, research.angle + 0.124 - Math.PI / 2),
  axes(388.5968, -1147.8539, research.angle + 0.124 + Math.PI / 2),
];

export function researchSeatNear(x, z, y) {
  if (x > 386 && x < 411 && z > -1161 && z < -1145 && Math.abs(y) < 0.19) {
    const i = x > 398 ? 0 : 1;
    const shelter = shelters[i];
    const [u, v] = shelter.local(x, z);
    const j = Math.floor(u / 0.654 + 2);
    if (j < 0 || j > 3 || v < 0.26 || v > 1.29) return;
    const [sx, sz] = shelter.point((j - 1.5) * 0.654, 0);
    return {
      id: "Wes Graham/" + i + "/" + j,
      x: sx, y: 0.5, z: sz, angle: shelter.angle, approach: [x, z, y],
    };
  }
  if (x < 428 || x > 458 || z < -1121 || z > -1072 || Math.abs(y - deck) > 0.2) return;
  const [s, r] = location(x, z);
  if (Math.abs(r) < 0.46 || Math.abs(r) > 1.44) return;
  const covered = s > 40;
  const mid = covered ? 56.58 : 24.24;
  const n = covered ? 6 : 3;
  const bench = Math.floor((s - mid) / 0.61 + n / 2);
  if (bench < 0 || bench >= n) return;
  const sign = Math.sign(r);
  const [sx, sz] = point(mid + (bench - (n - 1) / 2) * 0.61, sign * 0.32);
  return {
    id: "ION-RT/" + mid + "/" + sign + "/" + bench,
    x: sx, y: deck + 0.457, z: sz,
    angle: research.angle + sign * Math.PI / 2,
    approach: [x, z, y],
  };
}
