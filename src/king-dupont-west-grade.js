import { axes } from "./plan.js";

export const westFronts = axes(1555.9, 418.9, -Math.asin(0.285001746));
export const towerSteps = {
  king: { count: 4, tread: 0.297, landing: 0.472 },
  dupont: { count: 2, tread: 0.248, landing: 0.39 },
  width: 2.68, rise: 0.15, base: 0.019,
};

function steps(run, d) {
  if (d < 0 || d > run.landing + (run.count - 1) * run.tread) return;
  const i = Math.max(0, Math.ceil((d - run.landing) / run.tread));
  return towerSteps.base + (run.count - i) * towerSteps.rise;
}

export function kingDupontWestLevel(x, z) {
  if (x < 1286 || x > 1293 || z < 1256 || z > 1261) return;
  const [r, s] = westFronts.local(x, z);
  if (Math.abs(s - 879.755) < towerSteps.width / 2) return steps(towerSteps.king, r + 14.91);
  if (Math.abs(r + 17.23) < towerSteps.width / 2) return steps(towerSteps.dupont, s - 882.17);
}

export const bistro = {
  tables: [[-15.61, 860.1], [-15.56, 852.71]],
  chair: 0.714, height: 0.479,
};

export function kingDupontWestSeatNear(x, z, y) {
  if (x < 1295 || x > 1300 || z < 1230 || z > 1241 || Math.abs(y) > 0.14) return;
  const [r, s] = westFronts.local(x, z);
  for (const [i, [a, b]] of bistro.tables.entries()) {
    const side = s < b ? -1 : 1, row = b + side * bistro.chair;
    if ((r - a - 0.953) ** 2 + (s - row) ** 2 > 0.326 ** 2) continue;
    const [sx, sz] = westFronts.point(a, row);
    return {
      id: "PostOffice/" + i + "/" + side,
      x: sx, z: sz, y: bistro.height, approach: [x, z, y],
      angle: westFronts.angle + (side === 1 ? Math.PI : 0),
    };
  }
}
