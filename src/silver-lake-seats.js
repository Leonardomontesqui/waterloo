import { axes } from "./plan.js";
import { boardwalkY, parkGrade, shoreLookouts, shoreY } from "./park-grade.js";

const benches = [];
function bench(x, z, angle, base, back = true) {
  const { point, local } = axes(x, z, angle);
  benches.push({ x, z, point, local, angle, base, back });
}

for (const [x, z, slope, side] of [
  [865.85, 1087.02, 0.302, 1],
  [915.53, 1098.86, 0.349, -1],
  [978.16, 1154.65, 0.88, 1],
]) {
  const { point } = axes(x, z, -slope);
  bench(...point(-0.869 * side, -0.08), Math.PI - slope, boardwalkY, false);
  bench(...point(1.734 * side, -0.08), Math.PI - slope, boardwalkY);
}

const fountain = axes(889.77, 970.1, Math.atan2(4.75, 36.8));
for (const side of [-1, 1]) {
  const angle = fountain.angle - (side * Math.PI) / 2;
  for (const v of [31.4, 34.5, 37.5])
    bench(...fountain.point(side * 5.83, v), angle, shoreY);
}
for (const { radius, point, angle } of shoreLookouts) {
  for (const side of [-1, 1])
    bench(
      ...point(side * (radius - 0.56), -0.69),
      angle - (side * Math.PI) / 2,
      shoreY,
    );
  if (radius > 3) bench(...point(0, 1.06), angle, shoreY);
}
for (const [x, z, angle] of [
  [801.7, 965, -0.149],
  [825.71, 974.77, -0.381],
  [833.48, 979.13, -0.438],
  [850.42, 986.99, -0.352],
  [865.43, 969.31, -0.168],
  [912, 964.99, 0.154],
  [936.81, 981.61, 0.021],
  [944.58, 982.28, -0.102],
  [954.29, 985.04, -0.23],
  [830.99, 948.1, 0.1],
])
  bench(x, z, angle);

export function lakeSeatNear(x, z, y) {
  if (x < 785 || x > 982 || z < 946 || z > 1160 || (z > 1010 && z < 1084))
    return;
  for (let i = 0; i < benches.length; i++) {
    const seat = benches[i];
    if (Math.abs(x - seat.x) > 1.5 || Math.abs(z - seat.z) > 1.5) continue;
    const { local, point, angle, back } = seat;
    const [u, v] = local(x, z);
    if (Math.abs(u) > 0.91 || Math.abs(v) > 1.12 || (back && v < 0)) continue;
    const base = seat.base ?? parkGrade(seat.x, seat.z);
    if (Math.abs(y - base) > 0.24) continue;
    const side = u < 0 ? -1 : 1;
    const [sx, sz] = point(0.439 * side, v < 0 ? -0.042 : 0.042);
    return {
      id: "SilverLake/" + i + "/" + side,
      x: sx,
      y: base + 0.455,
      z: sz,
      angle: v < 0 ? angle + Math.PI : angle,
      approach: [x, z, y],
    };
  }
}
