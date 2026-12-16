// Metres along Weber towards the east, then across to the south. The rail
// axis below is skew to the expansion joints by about 4.6 degrees.
const c = 0.8063206637366127,
  s = 0.5914786447804758;
export const weberPoint = ([d, t]) => [
  1250.4 + d * c - t * s,
  -2042.15 + d * s + t * c,
];
export const railAxis = (t) => 0.39 + 0.08112 * t;
export const joint = 18.75;

// Chainage, crown, centre stripe, half roadway and shared path. The 2018
// CanElevation profile crests west of the span. Ease both ends to the flat
// city tiles, preserving the normals of all six connecting OSM ribbons.
const profile = [
  [-202, 0.022],
  [-197, 0.071, -1.38, 4.78, 2.26, 3.54],
  [-189, 0.29, -0.96, 5.61, 2.44, 1.85],
  [-175, 0.9, -0.45, 6.83, 2.92],
  [-160, 1.69, -0.32],
  [-140, 2.91, -0.26],
  [-115, 4.55, -0.2],
  [-90, 6.14, -0.14],
  [-72, 7.23, -0.1],
  [-60, 7.82, -0.05],
  [-48, 8.2, -0.02],
  [-36, 8.4, 0],
  [-31, 8.4, 0.015],
  [-25.3, 8.38, 0.03, 6.85, 2.43],
  [-joint, 8.33, 0.05, 6.82, 2.43],
  [-9, 8.26, 0.07, 6.82, 2.43],
  [0, 8.14, 0.09, 6.82, 2.43],
  [9, 7.97, 0.11, 6.82, 2.43],
  [joint, 7.76, 0.13, 6.82, 2.43],
  [25.3, 7.53, 0.14, 6.85, 2.43],
  [31, 7.35, 0.15],
  [45, 6.8, 0.14],
  [60, 6.18, 0.12],
  [75, 5.55, 0.1],
  [90, 4.79, 0.08],
  [105, 4.03, 0.06],
  [120, 3.3, 0.04],
  [135, 2.53, 0.02],
  [145, 2.03, 0],
  [155, 1.44, -0.07, 6.83, 2.92],
  [166, 0.71, -0.24, 5.97, 2.52, 1.52],
  [175, 0.18, -0.4, 4.85, 2.28, 3.45],
  [181, 0.022],
];

export const weberEnds = [
  [
    [-202, -1.599753, 0.00873471],
    [-202, -12.434865, 0.07433955],
    [-202, 7.511319, 0.00346996],
  ],
  [
    [181, -0.4913494, -0.00303024],
    [181, -10.1815755, -0.01082431],
    [181, 10.0064413, 0.00940888],
  ],
];
function rim([d, t, slope], width, y) {
  const offset = width / Math.hypot(1, slope);
  return [d - offset * slope, t + offset, y];
}

export const weberSections = profile.map(
  ([d, y, t, half = 6.9, walk = 3.04, apron = 0]) => {
    const end = t === undefined ? weberEnds[Number(d > 0)] : null;
    const crown = [d, end ? end[0][1] : t, y];
    const sides = [-1, 1].map((sign, i) => {
      if (end) {
        const back = rim(end[i + 1], sign * 1.1, 0.019);
        return {
          sign,
          curb: rim(end[0], sign * 4.5, 0.022),
          front: rim(end[i + 1], -sign * 1.1, 0.019),
          back,
          toe: [back[0], back[1], -0.02],
        };
      }
      const edge = t + sign * half;
      const lip = Math.min(1, y / 0.72);
      const top = y + lip * 0.025;
      const outer = edge + sign * (walk + apron);
      return {
        sign,
        curb: [d, edge, y - 0.12 * lip],
        front: [d, edge + sign * apron, top],
        back: [d, outer, top],
        toe: [d, outer + sign * 1.43 * y, -0.02],
      };
    });
    return { d, crown, sides };
  },
);

export const weberPanels = [];
const bins = Array.from({ length: 49 }, () => []);
function panel(kind, a, b, c, d, deck = false) {
  weberPanels.push({ kind, a, b, c, d });
  if (kind === "curb") return;
  for (const [p, q] of [
    [b, c],
    [c, d],
  ]) {
    const dx = p[0] - a[0],
      dz = p[1] - a[1],
      ex = q[0] - a[0],
      ez = q[1] - a[1];
    const det = dx * ez - dz * ex;
    if (Math.abs(det) < 1e-6) continue;
    const face = {
      a,
      dx,
      dz,
      ex,
      ez,
      det,
      dy: p[2] - a[2],
      ey: q[2] - a[2],
      deck,
      street: kind === "road" || kind === "path" || kind === "concrete",
    };
    const lo = Math.min(a[0], p[0], q[0]),
      hi = Math.max(a[0], p[0], q[0]);
    for (let i = (lo + 203) >> 3; i <= (hi + 203) >> 3; i++) bins[i].push(face);
  }
}

for (let i = 1; i < weberSections.length; i++) {
  const p = weberSections[i - 1],
    q = weberSections[i];
  const span = p.d >= -joint && q.d <= joint;
  for (let k = 0; k < 2; k++) {
    const a = p.sides[k],
      b = q.sides[k];
    panel("road", p.crown, a.curb, b.curb, q.crown, span);
    const left = a.front[1] === a.curb[1],
      right = b.front[1] === b.curb[1];
    panel(
      left && right ? "curb" : left || right ? "apron" : "grass",
      a.curb,
      a.front,
      b.front,
      b.curb,
    );
    panel(
      p.d >= -25.3 && q.d <= 25.3 ? "concrete" : "path",
      a.front,
      a.back,
      b.back,
      b.front,
      span,
    );
    if (!span) panel("grass", a.back, a.toe, b.toe, b.back);
  }
}

export const abutments = [];
for (const section of weberSections) {
  if (Math.abs(section.d) !== joint) continue;
  const sign = Math.sign(section.d);
  const bottom = (t) => [railAxis(t) + sign * 6.38, t, -0.02];
  const shoulders = [];
  const edges = section.sides.map(({ back, toe, curb }) => {
    const foot = bottom(back[1]);
    panel("grass", back, toe, foot, back);
    // Keep the bank beneath the pavement across the road's crossfall.
    const cap = [section.d, curb[1], curb[2] - 0.14];
    const base = bottom(curb[1]);
    panel("bank", back, foot, base, cap);
    shoulders.push({ cap, base });
    return { back, foot };
  });
  const [p, q] = shoulders;
  panel("bank", p.cap, p.base, q.base, q.cap);
  abutments.push(edges);
}

function level(x, z, height, street) {
  if (x < 1070 || x > 1410 || z < -2175 || z > -1915) return;
  const d = (x - 1250.4) * c + (z + 2042.15) * s;
  const t = (z + 2042.15) * c - (x - 1250.4) * s;
  if (Math.abs(t) > 23 || d < -202.1 || d > 181.1) return;
  const row = bins[(d + 203) >> 3];
  for (let i = 0; i < row.length; i++) {
    const f = row[i];
    if ((street && !f.street) || (f.deck && height < 5.4)) continue;
    const u = d - f.a[0],
      v = t - f.a[1];
    const a = (u * f.ez - v * f.ex) / f.det;
    if (a < -1e-6 || a > 1.000001) continue;
    const b = (v * f.dx - u * f.dz) / f.det;
    if (b < -1e-6 || a + b > 1.000001) continue;
    return Math.max(0, f.a[2] + a * f.dy + b * f.ey);
  }
}
export function weberLevel(x, z, height = 0) {
  return level(x, z, height, false);
}
export function weberDeck(x, z) {
  return level(x, z, 10, true);
}
