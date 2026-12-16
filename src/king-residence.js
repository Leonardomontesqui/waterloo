import { axes, onPlan } from "./plan.js";

// +u runs from the street towards the lounge. Only the glass ends of
// the residential wings are parallel with King Street.
export const ksr = axes(1612, 374, 0);
export const ksrDoors = [1.35, -5.909].map((v) => ({
  ...ksr.door("KSR", -10.46, v, -Math.PI / 2, 2.28, 0.117),
  hardware: 0x9d9d98,
}));

const plaza = [
  [-10.464, -7.967], [-10.464, 7.923], [-17.47, 7.923], [-25.74, 10.738],
  [-31.865, 10.738], [-24.261, -13.1], [-21.03, -13.1], [-16.973, -7.967],
];
const lounge = [[1.56, -10.16], [17.29, -10.16], [13.52, 2.2], [1.56, 2.2]];
const laundry = [
  [1.56, 2.2], [13.52, 2.2], [16.37, 3.09], [13.94, 11.1], [1.56, 11.1],
];

const northEnd = [
  [-11.47, -18.48], [-6.92, -18.48], [-6.92, -26.39], [-3.73, -26.39],
  [-3.73, -31.43], [32.54, -31.43], [32.54, -31.65], [-0.88, -31.65],
  [-6.25, -33.37], [-8.93, -25.12], [-11.47, -25.12],
];
const southEnd = [
  [-24.02, 18.18], [-24.02, 22.97], [-27.46, 22.97], [-29.86, 30.42],
  [-20.37, 33.52], [-19.63, 31.36], [8.03, 31.36], [8.03, 30.81],
  [-21.34, 30.81], [-21.34, 23.76], [-19.32, 23.76], [-19.32, 18.18],
];

function site(x, z) {
  if (x < 1570 || x > 1648 || z < 340 || z > 408) return;
  return ksr.local(x, z);
}

function wing(u, v) {
  if (v <= -18.48 && v >= -31.43) {
    if (u < (v < -26.39 ? -3.73 : -6.92)) return false;
    return u <= (v < -25.48 || v > -20.42 ? 32.421 : 34.925);
  }
  if (v >= 18.18 && v <= 30.81)
    return u >= (v > 23.76 ? -21.34 : -19.32) && u <= 7.84;
  return false;
}

export function ksrLevel(x, z) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (
    (u >= -10.465 && u <= 1.56 && v >= -18.48 && v <= 18.18) ||
    wing(u, v) || onPlan(u, v, lounge) || onPlan(u, v, laundry)
  ) return 0.117;
  if (onPlan(u, v, plaza)) return 0.081;
  const d = u + 31.47 + 0.319 * v;
  if (v >= -24 && v <= 29.85 && d >= -0.989 && d <= 4.23) return 0.062;
  // The wing tips stand on columns, leaving a lower path underneath.
  if (onPlan(u, v, northEnd) || onPlan(u, v, southEnd)) return 0.056;
}

export function ksrName(x, z) {
  const p = site(x, z);
  if (!p) return "";
  const [u, v] = p;
  if (onPlan(u, v, lounge)) return "King Street Residence · Lounge";
  if (onPlan(u, v, laundry)) return "King Street Residence · Laundry";
  if (u >= 1.56 && u <= 9.14 && v >= -23.812 && v <= -18.48)
    return "King Street Residence · Sample room";
  if (u >= -10.465 && u <= -3.49 && v >= -8.32 && v < -2.477)
    return "King Street Residence · Front desk";
  return ksrLevel(x, z) === undefined ? "" : "King Street Residence";
}
