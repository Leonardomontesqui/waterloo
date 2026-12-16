import { axes } from "./plan.js";
import { planWalls } from "./plan-walk.js";

const frame = axes(832.248, 898.048, 0.12328);
const { point, local } = frame;
const floor = -1.286;

export const schoolDoorway = {
  ...frame.door("SH", 0, 3.649, 0, 1.444, floor),
  name: "Log schoolhouse",
  clear: 1.348,
  single: true,
  hinge: -1,
};

export function schoolLevel(x, z) {
  if (x < 828 || x > 837 || z < 893 || z > 905) return;
  const [u, v] = local(x, z);
  if (Math.abs(u) <= 2.75 && Math.abs(v) <= 3.66) return floor;
  if (Math.abs(u) > 1.46 || v < 3.66 || v >= 6.134) return;
  return v < 5.114
    ? floor
    : floor - 0.206 * (1 + Math.floor((v - 5.114) / 0.34));
}

export function schoolCeiling(x, z) {
  if (x < 828 || x > 837 || z < 893 || z > 903) return;
  const [u, v] = local(x, z);
  if (Math.abs(u) < 2.86 && Math.abs(v) < 3.82)
    return floor + (v > 3.34 ? 1.989 : 2.13);
}

const rows = [-1.42, -0.32, 0.78, 1.88];
const seats = [];
function seat(u, v, angle, reach) {
  const [x, z] = point(u, v);
  seats.push({
    id: "SH/" + seats.length,
    x,
    z,
    y: floor + 0.445,
    angle: frame.angle + angle,
    approach: [
      ...point(u + reach * Math.sin(angle), v + reach * Math.cos(angle)),
      floor,
    ],
  });
}
for (const v of rows)
  for (const u of [-0.82, 0, 0.82]) seat(u, v, Math.PI, 0.55);
for (const side of [-1, 1]) {
  seat(side * 1.59, 3.3, Math.PI, 0.63);
  for (const v of [-2.61, -1.71, -0.86, 0.23, 1.33, 2.21])
    seat(side * 2.43, v, (-side * Math.PI) / 2, 0.63);
}

export function schoolSeatNear(x, z, y) {
  if (x < 829 || x > 836 || z < 894 || z > 902 || Math.abs(y - floor) > 0.26)
    return;
  const [u, v] = local(x, z);
  if (Math.abs(u) < 0.86 && v < -2.21) return;
  let closest,
    range = 0.464 ** 2;
  for (const s of seats) {
    const [a, b] = s.approach;
    const d = (a - x) ** 2 + (b - z) ** 2;
    if (d < range) {
      range = d;
      closest = s;
    }
  }
  return closest;
}

export function schoolhouse(b) {
  // prettier-ignore
  planWalls(b.walls, [
    [-3.04, 2.89, 0.116, 1, [
      [-0.75,3.65, -2.75,3.65, -2.75,-3.65, 2.75,-3.65, 2.75,3.65, 0.75,3.65],
    ]],
    [-2.56, -0.31, 0.061, 0, [
      [-1.455,3.73, -1.455,6.06], [1.455,3.73, 1.455,6.06],
    ]],
    [-1.59, -0.51, 0.14, 0, rows.map(v => [-1.211,v, 1.211,v])],
    [-1.59, -0.4, 0.175, 0, [
      [-2.433,-3.22, -2.433,2.94], [2.433,-3.22, 2.433,2.94],
      [-2.15,3.3, -1.03,3.3], [2.15,3.3, 1.03,3.3],
    ]],
    [-1.59, -0.28, 0.316, 0, [[-0.62,-3.16, 0.62,-3.16]]],
  ], point);
  const [x, z] = point(0, -2.5);
  b.actions.push({
    name: "Study at the log schoolhouse",
    building: "SH",
    x,
    z,
    y: floor,
    reach: 0.89,
  });
}
