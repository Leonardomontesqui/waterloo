import { king } from "./king-south-kit.js";

export const yncuBench = { u: 16.87, v: -145.53, height: 0.474 };
const [cx, cz] = king.point(yncuBench.u, yncuBench.v);

export function kingWilliamSeatNear(x, z, y) {
  if (Math.abs(x - cx) > 1.6 || Math.abs(z - cz) > 1.6 || Math.abs(y - 0.019) > 0.1) return;
  const [u, v] = king.local(x, z);
  const front = yncuBench.u - u, along = v - yncuBench.v;
  if (front < 0.49 || front > 1.16 || Math.abs(along) > 0.91) return;
  const index = Math.round(along / 0.61);
  const [sx, sz] = king.point(yncuBench.u, yncuBench.v + 0.61 * index);
  return {
    id: "YNCU/" + (index + 1),
    x: sx, y: yncuBench.height, z: sz,
    angle: king.angle - Math.PI / 2,
    approach: [x, z, y],
  };
}
