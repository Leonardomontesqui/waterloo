import { CatmullRomCurve3, Vector3 } from "three";

// The east running rail bends around the end of Silver Lake before
// meeting Caroline. These points continue the campus survey south from
// the last campus tile. West is offset by the same gauge-centre distance.
export const lakeApproach = [
  [701.9, 931.4],
  [708.51, 960.11],
  [712.68, 978.28],
  [717.61, 997.55],
  [723.08, 1014.02],
  [729.26, 1029.85],
  [736.06, 1045.06],
  [743.76, 1059.85],
  [751.24, 1072.79],
  [760.8, 1087.23],
  [770.67, 1101.12],
  [782.31, 1114.15],
  [796.74, 1129.42],
  [810.83, 1143.24],
  [836.76, 1167.18],
  [862.84, 1191.34],
  [892.64, 1218.99],
  [921.98, 1246.29],
  [953.68, 1275.43],
  [980.86, 1300.74],
];

// Horizontal offset from the outer running line and height above its
// datum. The same crown and sloping shoulder are drawn by trackBallast.
export const ballastProfile = [
  [1.89, 0.018],
  [2.17, -0.056],
];
const [[rim, top], [toe, bottom]] = ballastProfile;
export const trackSpacing = 6.5;
export const waterSpan = [1016.43, 1047.03];

// The island and both of its crossings stay on the original datum.
// A shallow vertical curve meets the level decks over Laurel Creek.
export function lakeRailY(z) {
  if (z < 642) return;
  const t = Math.min(1, (z - 642) / 334, Math.max(0, (1300.74 - z) / 212));
  const ramp = Math.min(t, 1 - t, 0.17);
  const d =
    ((ramp * ramp) / 0.34 + Math.max(0, Math.min(t - 0.17, 0.66))) / 0.83;
  return -7.79 * (t > 0.83 ? 1 - (ramp * ramp) / 0.2822 : d);
}

// The shore walls are built before the train meshes. Sample the same
// survey curve as railLine, offsetting along the normal before looking
// up the two running lines at a common Z, as in trackBallast.
const curve = new CatmullRomCurve3(
  lakeApproach.map(([x, z]) => new Vector3(x, 0, z)),
);
const west = [],
  east = [];
const steps = (lakeApproach.length - 1) * 8;
for (let i = 0; i <= steps; i++) {
  const p = curve.getPoint(i / steps);
  const v = curve.getTangent(i / steps);
  east.push(p);
  west.push(new Vector3(p.x - trackSpacing * v.z, 0, p.z + trackSpacing * v.x));
}

function lateral(line, x, z) {
  let lo = 0,
    hi = line.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (line[mid].z < z) lo = mid;
    else hi = mid;
  }
  const a = line[lo],
    b = line[hi];
  const dx = b.x - a.x,
    dz = b.z - a.z;
  return ((x - a.x) * dz - (z - a.z) * dx) / Math.hypot(dx, dz);
}

// The terrain continues beneath the rail bridge and dips below the gravel
// on the approach to Erb. Street outlines are rounded to 5 cm, so overlap
// the final cut by half a grid cell.
export function parkBallast(x, z) {
  if (x < 690 || x > 985 || z < east[0].z || z > east.at(-1).z + 0.025) return;
  const side = Math.max(lateral(east, x, z), -lateral(west, x, z));
  if (side > toe) {
    if (z >= waterSpan[0] && z <= waterSpan[1] && side <= 3.14)
      return -7.824;
    return;
  }
  const t = Math.max(0, (side - rim) / (toe - rim));
  return lakeRailY(z) + top + (bottom - top) * t;
}

// Clear openings on both sides of the two crossings at the lake inlet.
export const lakeCrossings = [
  [709.33, 979.01, 0.262, 4.11, 16.75],
  [743.23, 1065.45, 0.506, 4.41, 16.75],
];
export function parkTable(x, z) {
  for (const [a, b, t, w, l] of lakeCrossings) {
    const dx = x - a,
      dz = z - b,
      c = Math.cos(t),
      s = Math.sin(t);
    const reach = Math.min(
      l / 2 - Math.abs(dx * c - dz * s),
      w / 2 - Math.abs(dx * s + dz * c),
    );
    if (reach > 0) return lakeRailY(b) + 0.132 * Math.min(1, reach / 0.444);
  }
}
