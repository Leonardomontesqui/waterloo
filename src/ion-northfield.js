import { northfield as island, northfieldGrade } from "./ion-north-route.js";

const { deck, dx, dz, length, point } = island;
const toe = 0.13;

export function northfieldRise(s) {
  return (
    toe + (deck - toe) * Math.max(0, Math.min(1, s / 6.26, (length - s) / 6.58))
  );
}

// Outer edge of the curved east track slab, before the connecting footway.
const curve = [
  [-29, 9.65],
  [-24, 7.59],
  [-19, 6.26],
  [-14, 5.61],
  [-9, 5.55],
];

function eastEdge(s) {
  for (let j = 1; j < curve.length; j++) {
    const [b, r] = curve[j];
    if (s > b) continue;
    const [a, l] = curve[j - 1];
    return l + ((r - l) * (s - a)) / (b - a);
  }
  return 5.55;
}

export function northfieldLevel(x, z) {
  if (x < 1326 || x > 1384 || z < -2653.9 || z > -2530) return;
  const [s, r] = island.location(x, z);
  if (s > 83.24) return;
  if (s <= -29) {
    if (r < -30 || r > 18.68) return;
    const west = Math.max(0, Math.min(1, -10.22 - r));
    if (s < -32.54) return 0.019 + 0.016 * west;
    return 0.019 + 0.075 * west + 0.075 * Math.max(0, Math.min(1, r - 12.29));
  }
  if (s < -3.4) {
    if (r < -9.72 || r > eastEdge(s) + 2.35) return;
    return toe + northfieldGrade(s) * (0.106 / 0.118);
  }
  if (Math.abs(r) <= 2.3) {
    if (s <= 81.8) return northfieldRise(s);
    if (Math.hypot(s - 81.8, r) <= 1.44) return toe;
  }
  if (s <= 81.8 && r >= -5.55 && r <= 7.9) return toe;
}

export const northfieldReaders = [
  [5.47, -1, false],
  [68.64, 1, false],
  [28.032, -1, true],
  [30.424, 1, true],
].map(([s, side, machine]) => {
  const [x, z] = point(
    s + (machine ? 0 : side * 0.007),
    machine ? side * 0.422 : 0,
  );
  return {
    x,
    z,
    machine,
    y: northfieldRise(s) + (machine ? 1.236 : 1.078),
    nx: side * (machine ? dz : dx),
    nz: side * (machine ? -dx : dz),
  };
});

const benches = [
  [14.243, -0.601, 2.14],
  [20.869, -0.366, 1.404],
  [20.869, 0.366, 1.404],
  [22.895, -0.366, 1.834],
  [22.895, 0.366, 1.834],
  [54.697, -0.258, 1.936],
  [54.697, 0.258, 1.936],
];

export function northfieldSeatNear(x, z, y) {
  if (
    x < 1356 ||
    x > 1363 ||
    z < -2604 ||
    z > -2559 ||
    Math.abs(y - deck) > 0.2
  )
    return;
  const [s, r] = island.location(x, z);
  for (const [index, [centre, offset, width]] of benches.entries()) {
    if (Math.abs(s - centre) > width / 2) continue;
    const side = Math.sign(offset);
    const distance = side * (r - offset);
    if (distance < 0 || distance > 1.1) continue;
    const half = s < centre ? -1 : 1;
    const [sx, sz] = point(centre + half * Math.min(0.431, width / 4), offset);
    return {
      id: "Northfield/" + index + "/" + half,
      x: sx,
      y: deck + 0.462,
      z: sz,
      angle: island.angle + (side * Math.PI) / 2,
      approach: [x, z, y],
    };
  }
}
