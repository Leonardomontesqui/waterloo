import { joinAlbert } from "./columbia-albert-grade.js";
import { albertEast, albertSouth } from "./columbia-ties.js";
import {
  lesterNorth,
  lesterHousing,
  lesterLot,
  sunviewBank,
} from "./lester-grade.js";
import {
  residenceStations,
  residenceCourtStations,
} from "./residence-grade.js";
import { societyStations } from "./society-grade.js";
import { phillipX, phillipGrade } from "./phillip-grade.js";
import { wcriStations } from "./wcri-grade.js";
import { iconStations, iconEast } from "./icon-grade.js";

export const housingJoin = albertSouth;
export const housingEnd = 82.316;

// Join the two surveys on the long retaining wall behind ICON. North
// of the towers the last level at Columbia tapers to the city edge.
function approach(z, far) {
  const l = phillipX(z),
    r = iconEast(z);
  const first = iconStations[0].points;
  const t = Math.max(0, Math.min(1, (z + 490) / 60));
  const low = phillipGrade(z) * t,
    high = far[1];
  return first.map(([x, y]) => {
    const u = (x - first[0][0]) / (first.at(-1)[0] - first[0][0]);
    return [l + u * (r - l), low + u * (high - low)];
  });
}
function tie(z, points) {
  const west =
    iconStations.find((row) => row.z === z)?.points ?? approach(z, points[0]);
  return { z, points: west.slice(0, -1).concat(points) };
}
const original = [
  tie(
    -490,
    societyStations[0].points.map(([x], i) => [i ? x : iconEast(-490), 0]),
  ),
  ...societyStations.map(({ z, points }) => tie(z, points)),
];
// The main street has a station between the two columns of the cafe.
// Split its frontage there to keep the sidewalk seam closed.
const south = original.findIndex((row) => row.z > -430);
const left = original[south - 1],
  right = original[south];
const s = (-430 - left.z) / (right.z - left.z);
const cross = left.points.map(([x, y], i) => {
  const [u, h] = right.points[i];
  return [x + s * (u - x), y + s * (h - y)];
});
cross[0] = [phillipX(-430), phillipGrade(-430)];
original.splice(south, 0, { z: -430, points: cross });
// Keep Society's registration controls. Columbia owns the complete
// northern surface up to the shared Lester and Phillip section.
const towerRows = original.map((row) => lesterHousing(row, true));
export const columbiaTowers = towerRows.filter((r) => r.z < lesterNorth);
export const towerGround = towerRows
  .filter((r) => r.z >= lesterNorth)
  .map(joinAlbert);

// Elora faces Phillip at grade. The lobby on the other side opens onto
// the raised courtyard, over the backs of the commercial suites. Hold
// the first two rows under the landings so the stair ends stay seated.
// [z, four intermediate (x,y) stations, height at x=650.02].
// prettier-ignore
const podium = [
  [19.1, 623.1488,5.094,628.84,5.094,633.27,7.472,647.48,7.472,8.66],
  [26.02,619.21,5.56,635.88,5.56,643.876,8.61,646.197,8.63,8.63],
  [33.14,619.28,5.56,636.06,5.56,644.073,8.61,646.35,8.63,8.63],
  [39.64,619.37,5.56,636.24,5.56,644.295,8.61,646.51,8.63,8.63],
  [45.38,619.44,5.56,636.40,5.56,644.442,8.64,646.69,8.64,8.61],
  [52.36,619.53,5.56,636.58,5.56,644.614,8.61,646.94,8.60,8.57],
  [60.52,619.65,5.56,636.81,5.56,644.856,8.57,647.16,8.55,8.51],
  [64.76,619.73,5.56,636.96,5.56,644.951,8.54,647.31,8.52,8.49],
  [68.837,620.21,5.65,627.56,6.26,637.99,7.37,646.42,8.12,8.33],
  [73.84,620.42,5.74,628.23,6.37,638.37,7.39,646.62,8.09,8.29],
  [76.25,620.48,5.89,628.52,6.42,638.62,7.43,646.72,8.02,8.24],
];
const terrace = podium.map(([z, a, ya, b, yb, c, yc, d, yd, e]) => {
  const east =
    residenceCourtStations.find((row) => row.z === z) ??
    residenceCourtStations[0];
  const points = [
    [phillipX(z), phillipGrade(z)],
    [a, ya],
    [b, yb],
    [c, yc],
    [d, yd],
    [650.02, e],
    ...east.points,
  ];
  return { z, points };
});
// Stitch the south driveway into the existing 150 University survey at
// its exact breakpoints, including the end of the raised parking apron.
const x = phillipX(housingEnd);
const tieOff = x + 46;
const lot = [
  [x, phillipGrade(housingEnd)],
  [x + 3.95, 6.64],
  [x + 7.4, 6.64],
  [x + 11, 6.64],
  [x + 36, 6.64],
  [tieOff, 6.64],
  ...lesterLot(
    housingEnd,
    [tieOff, 6.64],
    [
      664, 665, 666, 667, 669, 672, 676, 682, 686, 690, 697, 704, 711, 718, 725,
      732, 736, 740, 744, 748, 752, 762, 787, 832,
    ],
  ),
];
export const cooperative = sunviewBank(
  [
    ...wcriStations.slice(0, -1),
    ...residenceStations,
    ...terrace,
    { z: housingEnd, points: lot },
  ].map((row) => lesterHousing(row, false)),
);

export function housingGrade(x, z) {
  if (
    z > housingEnd ||
    z < lesterNorth ||
    x < phillipX(z) ||
    x > (z < housingJoin ? albertEast : 975)
  )
    return;
  const rows = z < housingJoin ? towerGround : cooperative;
  let lo = 0,
    hi = rows.length - 1;
  while (hi - lo > 1) {
    const k = (hi + lo) >> 1;
    if (rows[k].z > z) hi = k;
    else lo = k;
  }
  const { z: n, points: a } = rows[lo],
    { z: s, points: b } = rows[hi],
    t = (z - n) / (s - n);
  const at = (i) => a[i][0] + t * (b[i][0] - a[i][0]);
  let j = 0;
  while (j < a.length - 2 && x > at(j + 1)) j++;
  // Split every panel NW to SE, the same as the rendered grass and walks.
  const diag = a[j][0] + t * (b[j + 1][0] - a[j][0]);
  const side = x > diag ? a : b;
  const slope = (side[j + 1][1] - side[j][1]) / (side[j + 1][0] - side[j][0]);
  return a[j][1] * (1 - t) + b[j + 1][1] * t + (x - diag) * slope;
}
