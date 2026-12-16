// Local d runs along Highway 85 towards Kitchener. The two decks share
// a 6.94 m rise above King and a 0.75% grade (CanElevation, Lake Erie 2018).
const c = 0.81649617,
  s = 0.57735085;
export function highwayPoint([d, t]) {
  return [2217.95 + d * c - t * s, -1647.15 + d * s + t * c];
}

// In each direction of travel, left edge, lane divider, right edge and
// the inside stripe of the merging ramp. Measured on Waterloo's 2024 ortho.
// End sections meet the normal of the clipped OSM ribbon at both corners.
const stations = [
  -185, -155, -120, -96, -76, -55, -44, 0, 44, 55, 76, 96, 120, 155, 185,
];
const grades = [
  0.022, 0.76, 2.74, 4.11, 5.24, 6.32, 6.61, 6.94, 7.27, 7.13, 6.02, 4.75, 3.21,
  0.94, 0.022,
];
const south = [
  [4.010254, 11.01, 18.009719, 0, -184.938256, -185.060723],
  [4.03, 11.1, 17.8],
  [4.1, 11.2, 17.7],
  [4.2, 11.25, 17.8],
  [4.12, 11.29, 30.7, 21.9],
  [4, 11.32, 27.8, 19.9],
  [3.76, 11.37, 26.5, 19.2],
  [3.5, 11.44, 24.9, 16.98],
  [3.72, 11.5, 23.32, 15.39],
  [4.18, 11.53, 23.09, 15.35],
  [4.25, 11.6, 22.6],
  [4.36, 11.7, 22.25],
  [4.6, 11.91, 22.1],
  [5.25, 12.73, 21.88],
  [6.570556, 13.57, 20.569999, 0, 185.062504, 184.937543],
];
const north = [
  [9.261278, 16.26, 23.260389, 0, -184.921103, -185.078902],
  [7.71, 14.72, 21.8],
  [5.79, 13.05, 20.5],
  [5.1, 12.3, 20.2],
  [5, 12.05, 32.7, 25.1],
  [4.98, 12.03, 29.16, 21.95],
  [4.92, 12.02, 28.42, 20.68],
  [4.94, 12, 26.84, 17.53],
  [4.99, 11.97, 24.95, 16.05],
  [5.17, 11.96, 24.5, 15.78],
  [5.25, 11.96, 24.01],
  [5.5, 12.04, 23.7],
  [5.95, 12.78, 23.32],
  [7.12, 14.23, 22.91],
  [8.037456, 15.04, 22.037456, 0, 185.00069, 184.999546],
];

export const roads = [],
  banks = [],
  abutments = [];
function direction(sign, rows, curve) {
  const main = rows.map(([l, mid, r, merge, left, right], i) => {
    const u = stations[i],
      y = grades[sign > 0 ? i : rows.length - 1 - i];
    return {
      u,
      mid,
      merge,
      a: [sign * (left ?? u), sign * l, y],
      b: [sign * (right ?? u), sign * r, y],
    };
  });
  const split = { ...main[4], b: [-76 * sign, 19.5 * sign, main[4].a[2]] };
  const ramp = curve.map(([d, t, p, q, y]) => ({
    a: [d * sign, t * sign, y],
    b: [p * sign, q * sign, y],
  }));
  ramp.push({ a: split.b, b: main[4].b });
  const entry = [...main.slice(0, 4), split];
  const span = main.slice(4);
  roads.push(entry, span, ramp);
  return { main, ramp, entry, span };
}
const east = direction(1, south, [
  [-135.886426, 126.257794, -126.663422, 120.263113, 0.022],
  [-139, 100, -130.6, 99.7, 0.32],
  [-136.7, 80, -128.2, 82.5, 1.26],
  [-130.1, 61.5, -122.3, 65.5, 2.24],
  [-118.6, 45.6, -112.3, 51.4, 3.12],
  [-105.9, 33.1, -100.5, 40.6, 3.85],
  [-91.3, 24.7, -87.4, 33.9, 4.57],
]);
const west = direction(-1, north, [
  [-131.102297, 125.060751, -121.972793, 118.924616, 0.022],
  [-134.7, 101, -126, 100.8, 0.38],
  [-133.7, 83.3, -125.3, 85.2, 1.31],
  [-129, 65, -121.3, 68.1, 2.36],
  [-120, 48.5, -113, 53.3, 3.45],
  [-107.2, 35.2, -101.3, 42.4, 4.44],
  [-92.4, 25.65, -88.1, 35.2, 5.3],
]);

// Fill the outer embankments, median and ramp gores up to the asphalt.
for (const [side, { main, ramp, entry, span }] of [
  [1, east],
  [-1, west],
]) {
  const verge = [...ramp.slice(0, -1), ...span.slice(0, 3)];
  const foot = ([x, z]) => [Math.sign(x) * 20 + 0.3178 * z, z, 0.014];
  for (const run of [verge, span.slice(4)]) {
    const shoulder = run.map(({ b }, i) => {
      const [x, z, y] = b;
      const [p, q] = run[Math.max(0, i - 1)].b,
        [r, t] = run[Math.min(i + 1, run.length - 1)].b;
      const f = (y * 1.55) / Math.hypot(r - p, t - q);
      return { a: b, b: [x - (t - q) * f, z + (r - p) * f, 0.014] };
    });
    const end = run === verge ? shoulder.at(-1) : shoulder[0];
    banks.push(shoulder, [end, { a: end.a, b: foot(end.a) }]);
  }
  const oppositeEdge = [0, 0, 1, 1, 2, 2, 3, 4];
  banks.push(ramp.map(({ a }, i) => ({ a: entry[oppositeEdge[i]].b, b: a })));
  const end = main[8];
  const opposite = (side > 0 ? west : east).main;
  const edge = [opposite[6].b, opposite[6].a, end.a, end.b];
  abutments.push(edge.map((a) => ({ a, b: foot(a) })));
  banks.push(main.slice(8).map(({ a }, i) => ({ a, b: opposite[6 - i].a })));
}

const faces = [];
for (const strips of [roads, banks, abutments]) {
  for (const strip of strips) {
    for (let i = 1; i < strip.length; i++) {
      const { a, b } = strip[i - 1],
        { a: d, b: e } = strip[i];
      for (const [p, q] of [
        [b, e],
        [e, d],
      ]) {
        const dx = p[0] - a[0],
          dz = p[1] - a[1],
          ex = q[0] - a[0],
          ez = q[1] - a[1];
        const det = dx * ez - dz * ex;
        if (Math.abs(det) < 1e-5) continue;
        faces.push({
          a,
          p,
          q,
          dx,
          dz,
          ex,
          ez,
          det,
          bridge:
            strips === roads && Math.max(Math.abs(a[0]), Math.abs(e[0])) <= 44,
          min: Math.min(a[0], p[0], q[0]),
          max: Math.max(a[0], p[0], q[0]),
        });
      }
    }
  }
}

export function highwayLevel(x, z, height = 0) {
  if (x < 2015 || x > 2420 || z < -1785 || z > -1510) return;
  const d = (x - 2217.95) * c + (z + 1647.15) * s;
  const t = (z + 1647.15) * c - (x - 2217.95) * s;
  for (const f of faces) {
    if (d < f.min || d > f.max || (f.bridge && height < 5.3)) continue;
    const dx = d - f.a[0],
      dz = t - f.a[1];
    const u = (dx * f.ez - dz * f.ex) / f.det;
    if (u < -1e-6 || u > 1.000001) continue;
    const v = (dz * f.dx - dx * f.dz) / f.det;
    if (v < -1e-6 || u + v > 1.000001) continue;
    return f.a[2] + u * (f.p[2] - f.a[2]) + v * (f.q[2] - f.a[2]);
  }
}
