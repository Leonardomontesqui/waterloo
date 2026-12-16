const length = Math.hypot(113.4, 241.5);
const c = 241.5 / length;
const s = 113.4 / length;

// Station, west edge, east edge and height above the King South slab.
// Both tactile strips flare with the approach ramps.
const deck = [
  [20.696497, -1.019622, 1.612035, 0.161112],
  [30, -0.92, 2.02, 0.16],
  [40, -0.74, 1.98, 0.16],
  [46.52, -1.32, 2.44, 0.362],
  [107.48, -1.88, 1.88, 0.362],
  [114, -1.45, 1.38, 0.16],
  [136.6, -1.75, 1.26, 0.16],
  [143.2, -1.88, 1.05, 0.16],
  [146.82, -1.89, 0.98, 0.025],
];

// Black tactile bands opposite the four ION doors in the northern berth.
const doorBands = [49.325, 50.575, 56.475, 58.175, 66.725, 68.425, 74.325, 75.575];

function section(a, b, at) {
  const t = (at - a[0]) / (b[0] - a[0]);
  return a.map((value, i) => value + (b[i] - value) * t);
}

export function allenHeight(x, z) {
  const u = (x - 1267.6) * c - (z - 1966.6) * s;
  if (u < -1.89 || u > 2.44) return;
  const v = (x - 1267.6) * s + (z - 1966.6) * c;
  if (v < deck[0][0]) return;
  for (let i = 1; i < deck.length; i++) {
    if (v > deck[i][0]) continue;
    const [, left, right, y] = section(deck[i - 1], deck[i], v);
    if (u >= left && u <= right) return y;
    return;
  }
}

export function allenPlatform(sheet, colours) {
  const concrete = [2.39, 2.54, 2.96];
  const tactile = [4.59, 2.86, 0.12];
  const boarding = [0.2, 0.23, 0.27];
  const joint = [0.75, 0.8, 0.91];
  const kerb = [1.28, 1.33, 1.49];
  function face(a, b, i, j, colour) {
    const base = sheet.position.length / 3;
    for (const [row, k] of [
      [a, i],
      [a, j],
      [b, j],
      [b, i],
    ]) {
      const [u, v, y] = row[k];
      sheet.point(1267.6 + c * u + s * v, y, 1966.6 - s * u + c * v);
      colours.push(...colour);
    }
    sheet.index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  function edge([v, left, right, y]) {
    return [
      [left - 0.04, v, 0.023],
      [left, v, y],
      [left + 0.58, v, y],
      [right - 0.58, v, y],
      [right, v, y],
      [right + 0.04, v, 0.023],
    ];
  }
  function span(a, b, stripe, paving) {
    const from = edge(a),
      to = edge(b);
    // AllenApproach ends on two slightly skewed concrete panels.
    if (a === deck[0]) {
      from[2] = from[1];
      from[3] = [0.643653, 20.71071, a[3]];
      from[4][1] = from[5][1] = 20.71136;
    }
    face(from, to, 0, 1, kerb);
    face(from, to, 4, 5, kerb);
    // Carry the tactile edge vertices through each neighbouring joint.
    face(from, to, 1, 2, stripe);
    face(from, to, 2, 3, paving);
    face(from, to, 3, 4, stripe);
  }
  function panel(a, b, warning, join) {
    const paving = join ? joint : concrete;
    if (!warning) return span(a, b, paving, paving);
    let stripe = tactile;
    for (const at of doorBands) {
      if (at >= b[0]) break;
      if (at > a[0]) {
        const end = section(a, b, at);
        span(a, end, stripe, paving);
        a = end;
      }
      stripe = stripe === tactile ? boarding : tactile;
    }
    span(a, b, stripe, paving);
  }
  for (let i = 1; i < deck.length; i++) {
    const a = deck[i - 1],
      b = deck[i];
    const count = Math.max(1, Math.round((b[0] - a[0]) / 4.5));
    const warning = a[0] >= 40 && b[0] <= 114;
    let from = a;
    for (let k = 1; k < count; k++) {
      const at = a[0] + ((b[0] - a[0]) * k) / count;
      const before = section(a, b, at - 0.018);
      const after = section(a, b, at + 0.018);
      panel(from, before, warning, false);
      panel(before, after, warning, true);
      from = after;
    }
    panel(from, b, warning, false);
  }
}
