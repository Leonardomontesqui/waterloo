// Joint along the back of the east sidewalk. z increases toward University.
// Heights relative to Davis, from the NRCan ground returns for the sidewalk,
// not the older parking surface behind it.
export const phillipX = (z) => 615 + 0.019 * z;

// [z, back of walk, road near crown]. Keep the actual cross sections through
// the driveways, where the sidewalk falls towards the curb.
// prettier-ignore
export const phillipStations = [
  [-430, 3.96, 3.63], [-397.53, 4.13, 3.77], [-365, 4.32, 4.01],
  [-328.14, 4.34, 4.13], [-288.51, 4.34, 4.10], [-251.67, 4.06, 3.92],
  [-211.84, 4.08, 3.73], [-201.37, 4.30, 3.69], [-191.81, 4.29, 3.69],
  [-178.14, 4.33, 3.68], [-161.08, 4.17, 3.70], [-153.76, 4.17, 3.74],
  [-140.32, 4.01, 3.82], [-122.61, 4.51, 3.89], [-109.47, 4.38, 3.96],
  [-99.27, 4.34, 4.00], [-80.03, 4.51, 4.13], [-73.44, 4.64, 4.17],
  [-57.75, 4.42, 4.25], [-42.18, 4.48, 4.36], [-38.062, 4.54, 4.42],
  [-27.781, 4.64, 4.52], [-21.02, 4.70, 4.56], [-13.61, 4.74, 4.65],
  [-10.231, 4.79, 4.70], [1.09, 4.94, 4.83], [17.621, 5.09, 5.09],
  [26.02, 5.20, 5.13], [33.14, 5.26, 5.17], [39.64, 5.32, 5.25],
  [45.38, 5.40, 5.31], [52.36, 5.47, 5.39], [64.76, 5.59, 5.51],
  [68.837, 5.61, 5.54], [73.84, 5.68, 5.58], [82.316, 5.78, 5.66],
  [93.311, 5.92, 5.80], [104.46, 5.98, 5.84], [113.815, 6.05, 5.88],
  [119.37, 6.04, 5.90], [130.11, 6.03, 5.92], [147.624, 6.07, 5.92],
  [154.092, 6.00, 5.89], [160.38, 5.94, 5.86],
];

export function phillipGrade(z, column = 1) {
  let a = phillipStations[0];
  if (z <= a[0]) return a[column];
  for (let i = 1; i < phillipStations.length; i++) {
    const b = phillipStations[i];
    if (z <= b[0])
      return a[column] + ((b[column] - a[column]) * (z - a[0])) / (b[0] - a[0]);
    a = b;
  }
  return a[column];
}

export const eloraFloor = 5.56;

// Replace the long, extrapolated ends of the plaza sections. The last
// measured parking bay lies at x584.921. Keep the same number of vertices
// on every row so that the pavement cutter, bank and walk mesh share edges.
export function phillipSection(points, z) {
  const edge = points.pop();
  // Columbia owns the northern extension. Keep the unused street
  // stations east of the last aisle, even on the flat boundary.
  const x = phillipX(Math.max(-490, z));
  const cut = points.findIndex(([u]) => u > 589.32);
  if (cut !== -1) {
    const [lx, ly] = points[cut - 1];
    const [rx, ry] = points[cut];
    for (let i = cut; i < points.length; i++) {
      const u = lx + ((589.46 - lx) * (i + 1 - cut)) / (points.length - cut);
      points[i] = [u, ly + ((ry - ly) * (u - lx)) / (rx - lx)];
    }
  }
  // At Columbia and University the surveyed strip joins the flat extent.
  const blend = Math.max(0, Math.min(1, (z + 490) / 60, (205.66 - z) / 45.28));
  const walk = phillipGrade(z),
    bed = phillipGrade(z, 2);
  const apron = z >= 26.02 && z <= 64.76;
  const terrace = apron
    ? eloraFloor
    : z >= 73.84 && z < 154.092
      ? 6.64
      : z >= -35.766 && z <= 1.09
        ? 4.97
        : walk + 0.055;
  const street = (offset, y) => [x + offset, y * blend];
  points.push(
    street(-16.1, bed + 0.04),
    street(-10, bed),
    street(-5, bed - 0.055),
    street(-2.9, walk - 0.046),
    street(0, walk),
    street(3.95, terrace),
    street(7.4, terrace),
    street(11, terrace),
    street(36, terrace),
    street(46, terrace),
    edge,
  );
  return { z, points };
}
