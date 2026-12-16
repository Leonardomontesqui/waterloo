// Distances across Northfield are measured from the two-track centreline.
// The spring 2024 orthophoto supplies the lane lines and ramp radii. The
// 2018 CanElevation survey puts the deck at 344.45 m and Highway 85 at 337.55.
export const northfieldZ = (x) => -2660.93 - (x - 1598.1) * (1.62 / 78.85);
export const worldPoint = ([x, d]) => [x, northfieldZ(x) + d];
export const westEnd = 1597.2, eastEnd = 1678, northEdge = -18.1, southEdge = 14.4;

// Cross sections meet the full width of each retained OSM way, including
// its skew at the join. The road and path surface heights are unchanged.
export const joins = {
  westNorth: [[1569.363239, -4.562485], [1569.636761, -13.552708]],
  westSouth: [[1569.485025, 2.357595], [1569.514975, 11.35816]],
  eastNorth: [[1713.405966, -6.075053], [1713.194034, -15.076911]],
  eastSouth: [[1713.170115, 3.283263], [1713.429885, 12.284851]],
  westNorthWalk: [[1569.522056, -16.035247], [1569.477944, -19.035829]],
  westSouthWalk: [[1569.470737, 12.809405], [1569.529263, 15.810036]],
  eastNorthWalk: [[1713.556579, -17.020013], [1713.043421, -19.986341]],
  eastSouthWalk: [[1713.293023, 12.699952], [1713.306977, 15.700206]],
};
export const carriageways = [
  [[1637.872465, -177.626939], [1623.87998, -178.373061]],
  [[1629.946471, 177.864881], [1615.957582, 178.135119]],
  [[1638.373734, 177.878911], [1652.37366, 178.121089]],
  [[1649.105297, -178.29398], [1663.102074, -177.70602]],
];
const rampEnds = [
  [[1505.729446, 63.863846], [1516.670554, 65.225374]],
  [[1772.408658, -42.000345], [1763.591342, -48.758349]],
];

export const roads = [], banks = [], ramps = [];
const terrain = [];
const base = -0.018;
function strip(type, rows, target = terrain) {
  for (let i = 1; i < rows.length; i++) {
    const [a, b] = rows[i - 1], [c, d] = rows[i];
    for (const [p, q] of [[b, d], [d, c]]) {
      const dx = p[0] - a[0], dz = p[1] - a[1];
      const ex = q[0] - a[0], ez = q[1] - a[1];
      const det = dx * ez - ex * dz;
      if (Math.abs(det) < 1e-7) continue;
      target.push({ type, a, p, q, dx, dz, ex, ez, det, min: Math.min(a[1], p[1], q[1]), max: Math.max(a[1], p[1], q[1]) });
    }
  }
}

// Station, pavement level, southbound and northbound lane dividers.
// Both ends ease into the flat city. One extra lane feeds each loop ramp.
const profile = [
  [-178, 0.022, 1630.88, 1656.1], [-158, -0.41, 1631, 1655],
  [-131, -1.91, 1630.11, 1654.12], [-103, -3.73, 1629, 1653.16],
  [-78, -5.26, 1628.23, 1652.29], [-61, -6.09, 1627.44, 1651.76],
  [-45, -6.58, 1626.83, 1651.21], [northEdge, -6.84, 1625.77, 1650.13],
  [0, -6.9, 1625, 1649.46], [southEdge, -6.95, 1624.52, 1648.86],
  [45, -6.68, 1623.48, 1647.83], [61, -6.16, 1622.86, 1647.11],
  [78, -5.31, 1622.3, 1646.59], [103, -3.77, 1621.55, 1645.61],
  [131, -1.94, 1621.48, 1645.12], [158, -0.43, 1621.98, 1645.28],
  [178, 0.022, 1622.95, 1645.37],
];
const height = (pair, y) => pair.map(([x, d]) => [x, d, y]);

function exit(sign, split) {
  const west = sign === 1;
  const points = west ? [
    [1611.1, 61, -6.14], [1607.5, 78, -5.34], [1601, 91, -4.54],
    [1591.4, 101.9, -3.8], [1578.8, 108.6, -3.04], [1565, 111.1, -2.31],
    [1551, 110.2, -1.62], [1537.6, 105.7, -0.95], [1526.6, 98.2, -0.48],
    [1519.1, 88, -0.16], [1514.1, 76.7, -0.02],
  ] : [
    [1662.8, 61, -6.03], [1665.1, 78, -5.23], [1672, 92.4, -4.38],
    [1682.7, 103.9, -3.51], [1695.7, 111.6, -2.7], [1710.3, 115, -1.94],
    [1723.6, 114.05, -1.21], [1736.3, 108.26, -0.64], [1747.8, 101.8, -0.29],
    [1757.8, 93.7, -0.13], [1765.1, 84, -0.06], [1769.3, 74.7, -0.04], [1771.4, 63, -0.01], [1770.5, 53, 0.009],
  ];
  const end = height(rampEnds[west ? 0 : 1], 0.022);
  const centre = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const spine = [centre(split), ...points.map(([x, d]) => [x, d * sign]), centre(end)];
  const run = [split], outside = [], inside = [];
  for (let i = 0; i < points.length; i++) {
    const [x, d, y] = points[i];
    const dx = spine[i + 2][0] - spine[i][0], dz = spine[i + 2][1] - spine[i][1];
    const len = Math.hypot(dx, dz);
    const at = (offset, h) => [x - offset * dz / len, sign * d + offset * dx / len, h];
    const width = i > 8 && west ? 4.44 : 3.81;
    run.push([at(-width, y), at(width, y)]);
    outside.push(at(width + 0.6 - y * 1.68, base));
    inside.push(at(-width - 0.6 + y * 1.56, base));
  }
  run.push(end);
  ramps.push(run);
  strip("road", run);
  return { run, outside, inside };
}

function highway(sign) {
  const west = sign === 1;
  const rows = west ? profile : [...profile].reverse();
  const main = rows.map(([d, y, a, b], i) => {
    const mid = west ? a : b, u = sign * d;
    const at = (n) => [mid - sign * n, d, y];
    const outer = u <= -103 ? 6.8 : u <= -78 ? 8.6 : u <= -45 ? 9.2 :
      u <= 15 ? 10.3 : u <= 45 ? 12.25 : 6.4;
    const pair = !i || i === rows.length - 1
      ? height(carriageways[(west ? 0 : 2) + (i ? 1 : 0)], y)
      : [at(-5.2), at(outer)];
    return { mid, u, pair };
  });
  const i = main.findIndex((row) => row.u === 45);
  const start = main[i], join = [start.mid - sign * 5, ...start.pair[0].slice(1)];
  const through = main.slice(0, i + 1).map((r) => r.pair);
  const tail = [[start.pair[0], join], ...main.slice(i + 1).map((r) => r.pair)];
  strip("road", through);
  strip("road", tail);
  roads.push({ main, sign });
  const { run, outside, inside } = exit(sign, [join, start.pair[1]]);
  const toe = ([x, d, y]) => [x - sign * (1.2 - 1.9 * y), d, base];
  const before = through.map(([, p]) => [p, toe(p)]);
  const abutment = west ? westEnd : eastEnd;
  const span = before.slice(7, 10).map(([p]) => [p, [abutment, p[1], -1.36]]);
  banks.push(span);
  strip("slope", span);
  for (const j of [7, 9]) before[j][1] = [abutment, before[j][0][1], base];
  strip("grass", before.slice(0, 8));
  strip("grass", before.slice(9));
  const outsideBank = [[run[0][1], before.at(-1)[1]],
    ...outside.map((p, j) => [run[j + 1][1], p]), [run.at(-1)[1], [...run.at(-1)[1].slice(0, 2), base]]];
  strip("grass", outsideBank);

  // The grass in the gore meets both carriageways before the ramp curves
  // away and the two banks reach the surrounding grade separately.
  const fork = [west ? 1607.5 : 1667.1, sign * 109, base];
  const gore = tail.slice(0, 4).map(([, p], j) => [p, run[j][0]]);
  strip("grass", gore);
  strip("grass", [gore[3], [fork, fork]]);
  const insideBank = [[run[3][0], fork], ...inside.slice(3).map((p, j) => [run[j + 4][0], p]),
    [run.at(-1)[0], [...run.at(-1)[0].slice(0, 2), base]]];
  const after = [[tail[3][1], fork], ...tail.slice(4).map(([, p]) => [p, toe(p)])];
  strip("grass", insideBank);
  strip("grass", after);
  const boundary = [...before.slice(0, 8), ...before.slice(9), ...outsideBank.slice(1),
    ...insideBank.reverse(), ...after.slice(1)].map(([, q]) => q);
  return { main, boundary };
}
const west = highway(1), east = highway(-1);
strip("grass", west.main.map(({ pair }, i) => [pair[0], east.main.at(-1 - i).pair[0]]));
export const northfieldCut = [
  ...west.boundary, ...west.main.at(-1).pair.slice().reverse(), ...east.main[0].pair,
  ...east.boundary, ...east.main.at(-1).pair.slice().reverse(), ...west.main[0].pair,
].map(worldPoint);
export const highwayFaces = terrain;

export const deckFaces = [], walks = [];
for (const side of [-1, 1]) {
  const north = side < 0;
  const outer = north ? -15.7 : 12.1, rail = north ? northEdge : southEdge;
  const lane = (x) => [[x, side * 4.64], [x, outer]];
  const walk = (x) => [[x, outer], [x, rail]];
  const road = [north ? joins.westNorth : joins.westSouth, lane(1580), lane(1695),
    north ? joins.eastNorth : joins.eastSouth];
  const path = [north ? joins.westNorthWalk : joins.westSouthWalk, walk(1580), walk(1695),
    north ? joins.eastNorthWalk : joins.eastSouthWalk];
  const raised = path.map((row, i) => height(row, i === 0 || i === 3 ? 0.019 : 0.147));
  strip("road", road.map((row) => height(row, 0.022)), deckFaces);
  strip("walk", raised, deckFaces);
  walks.push(raised);
}
strip("walk", [[[1580, -4.64, 0], [1580, 4.64, 0]], [[1695, -4.64, 0], [1695, 4.64, 0]]], deckFaces);

const bands = Array.from({ length: 24 }, (_, i) => {
  const start = (i - 12) * 16;
  return terrain.filter((f) => f.max >= start && f.min < start + 16);
});

function level(faces, x, d) {
  for (const f of faces) {
    if (d < f.min || d > f.max) continue;
    const dx = x - f.a[0], dz = d - f.a[1];
    const a = (dx * f.ez - dz * f.ex) / f.det;
    if (a < -1e-6 || a > 1.000001) continue;
    const b = (dz * f.dx - dx * f.dz) / f.det;
    if (b < -1e-6 || a + b > 1.000001) continue;
    return f.a[2] + a * (f.p[2] - f.a[2]) + b * (f.q[2] - f.a[2]);
  }
}

export function northfieldLevel(x, z, height = 0) {
  if (x < 1500 || x > 1780 || z < -2844 || z > -2479) return;
  const d = z - northfieldZ(x);
  if (height > -2.6 && x > 1569 && x < 1714 && Math.abs(d) < 21) {
    if (x >= 1580 && x <= 1695 && Math.abs(d) >= 4.4 && Math.abs(d) <= 4.64) return 0.173;
    const y = level(deckFaces, x, d);
    if (y !== undefined) return y;
  }
  return level(bands[12 + Math.floor(d / 16)], x, d);
}
