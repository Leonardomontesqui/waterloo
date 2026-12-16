import { axes, onPlan } from "./plan.js";

export const cigi = axes(940, 1400, (4.3 * Math.PI) / 180);

// The public way meets Erb and Caroline at the back of the city sidewalk.
// prettier-ignore
const campus = [
  [-56.99,-45.9661],[-55.901,-45.619],[-52.888,-45.866],[-52.701,-43.689],
  [-55.92,-43.382],[-55.93,-42.302],[-56.99,-42.3078],[-56.99,45.54],
  [86.7529,45.54],[86.8274,39.5716],[86.9268,1.5721],[86.8744,-24.405],
  [86.9141,-30.2685],[86.0309,-33.1929],[84.5993,-36.1586],[82.6765,-39.2615],
  [78.3099,-45.2057],[75.8398,-47.6979],[75.7881,-47.7186],[-56.99,-47.7186],
];

export const cigiDoors = [
  [24.65, -26.57, Math.PI],
  [41.81, 22.097, Math.PI / 2],
  [11.81, 39.78, 0],
  [3.1, -19.41, 0],
  [8.85, 20.1, Math.PI],
  [14.03, 13.28, -Math.PI / 2],
  [14.03, -13.57, -Math.PI / 2],
].map(([u, v, a]) => ({
  ...cigi.door("CIGI", u, v, a, 2.03, 0.49),
  kind: "shop",
  head: 2.3,
  finish: 0x454445,
}));

function inside(x, z) {
  if (x < 879 || z < 1345 || x > 1031 || z > 1450) return;
  const local = cigi.local(x, z);
  if (onPlan(local[0], local[1], campus)) return local;
}

function courtyard(u, v) {
  return u > -21.95 && u < 14.03 && v > -19.41 && v < 20.1;
}

function auditorium(u, v) {
  return u >= 22.64 && u <= 39.58 && v >= -16.83 && v <= 1.72;
}

function landing(d) {
  return d > 0.46 ? 0.49 : d > 0 ? 0.334 : 0.178;
}

export function cigiLevel(x, z) {
  const local = inside(x, z);
  if (!local) return;
  const [u, v] = local;
  if (courtyard(u, v)) {
    if (u >= 0.31 && u <= 6.29 && v <= -14.47) return landing(-14.47 - v);
    if (u >= -18.74 && u <= 13.78 && v >= 18.43) return landing(v - 18.43);
    if ((v >= -15.67 && v <= -11.28) || (v >= 10.42 && v <= 15.91))
      return landing(u - 10.83);
    return 0.178;
  }
  if (auditorium(u, v)) {
    if (v < -12.12)
      return 0.49 + 0.156 * Math.min(3, Math.ceil((-12.12 - v) / 0.46));
    if (v > -5.42)
      return 0.49 + 0.156 * Math.min(7, Math.ceil((v + 5.42) / 1.02));
  }
  return Math.max(
    0.021,
    Math.min(
      0.49,
      0.16 + 0.04125 * (47.7186 + v),
      0.16 + 0.055 * (86.75 - u),
      0.024 + 0.061 * (56.99 + u),
      0.02 + 0.111 * (45.54 - v),
    ),
  );
}

export function cigiName(x, z) {
  const local = inside(x, z);
  if (!local) return;
  const [u, v] = local;
  if (auditorium(u, v)) return "CIGI Auditorium";
  if (courtyard(u, v)) return "CIGI courtyard";
  if (u > 46) return "57 Erb Street West";
  if (u < 14.03 && v > -33.64 && v < 39.78 && u > -37.22)
    return "Balsillie School of International Affairs";
  return "CIGI Campus";
}
