import { king } from "./king-student-grade.js";

export const stepRun = 0.305;
export const stepRise = 0.162;

function stoop(u, v, steps, width, depth) {
  const side = Math.sign(u);
  // Use the same Float32 riser edges that the street mesh stores.
  const treads = Array.from({ length: steps }, (_, j) => {
    const edge = u - side * (depth + j * stepRun);
    const [x, z] = king.point(edge, v - side * width / 2).map(Math.fround);
    const [a, b] = king.point(edge, v + side * width / 2).map(Math.fround);
    return [x, z, a - x, b - z];
  });
  return { u, v, steps, width, depth, side, treads };
}

export const doors = {
  342: stoop(20.04, 95.86, 3, 1.95, 1.2),
  338: stoop(15.53, 113.77, 4, 2.06, 1.06),
  336: stoop(19.7, 126.2, 3, 2.18, 1.24),
  334: stoop(15.4, 140.74, 2, 2.1, 1.06),
  332: stoop(20.73, 157.94, 4, 2.45, 1.33),
  330: stoop(19.54, 175.58, 5, 2.45, 1.34),
  328: stoop(18.54, 188.75, 5, 1.94, 1.11),
  326: stoop(18.38, 207.52, 4, 1.94, 1.1),
  324: stoop(18.82, 221.36, 5, 2.17, 1.32),
  311: stoop(-18.32, 314.03, 4, 2.04, 1.35),
  310: stoop(21.98, 304.25, 4, 2.08, 1.33),
  309: stoop(-15.82, 328.6, 2, 2.36, 1.36),
  303: stoop(-19.59, 354.16, 1, 3.04, 1.48),
};

const landings = Object.values(doors);

export function kingHickoryLevel(x, z) {
  if (x < 1688 || x > 1818 || z < -310 || z > -64) return;
  const [u, v] = king.local(x, z);
  if (Math.abs(u) < 12 || Math.abs(u) > 22) return;
  for (const e of landings) {
    if (Math.abs(v - e.v) > e.width / 2) continue;
    if ((e.u - u) * e.side < 0) continue;
    for (let j = 0; j < e.steps; j++) {
      const [a, b, dx, dz] = e.treads[j];
      if ((x - a) * dz > (z - b) * dx) return 0.025 + (e.steps - j) * stepRise;
    }
  }
}

export function kingHickoryLot(x, z) {
  if (x < 1790 || x > 1804 || z < -283 || z > -264) return false;
  const [u, v] = king.local(x, z);
  return u > 7.7 && u < 19.8 && v > 124 && v < 133.5;
}
