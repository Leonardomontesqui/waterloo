const iron = 0x626467,
  silver = 0xb5b7b4,
  pewter = 0x898989,
  trim = 0x45474a;

export function outriggers({ frame: f, detail: d }, at, deck, s, r, span = 1.448, west = true) {
  // The galvanized outriggers flare up towards the two glass edges.
  for (const side of [-1, 1]) {
    if (side < 0 && !west) continue;
    const a = s - 0.077,
      b = s + 0.077;
    const v = side === -1 && r ? -0.588 : r;
    const u = side * span;
    const p = at(a, v),
      q = at(a, u),
      t = at(b, u),
      j = at(b, v);
    const lo = deck + 2.723,
      hi = deck + 3.008,
      x = deck + 3.098,
      y = deck + 3.18;
    const [p0, p1, p2, p3] = side > 0 ? [p, q, t, j] : [j, t, q, p];
    f.quad(p0, p1, p2, p3, [lo, x], [x, lo], iron);
    f.quad(p3, p2, p1, p0, [hi, y], [y, hi], pewter);
    f.wall(p1, p0, [x, lo], [hi, y], iron);
    f.wall(p3, p2, [lo, x], [y, hi], iron);
    f.wall(p2, p1, x, y, silver);
    if (v !== r) f.wall(p0, p3, lo, hi, iron);
    const k = (span - 0.438) * side;
    d.box(a + 0.013, b - 0.013, k - 0.134, k + 0.134, 2.932, 3.015, 0xdad3bb);
  }
}

export function farePosts(f, at, deck, validators) {
  // station.js places the working pad on the inclined face of the reader.
  for (const [s, r, dir, rise = 0] of validators) {
    f.post(s, r, rise - (rise ? 0.01 : 0.003), rise + 0.936, 0.088, silver, 12);
    f.block(s, s, r, 0.13, rise + 1.18, rise);
    const ring = [];
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6,
        u = Math.sin(t) * 0.127;
      ring.push([at(s + u, r + Math.cos(t) * 0.127), deck + rise + 1.072 - 0.71 * (dir * u - 0.007)]);
    }
    for (let i = 0; i < 12; i++) {
      const [a, low] = ring[i],
        [b, high] = ring[(i + 1) % 12];
      f.wall(b, a, deck + rise + 0.917, [low, high], 0x386390);
    }
    for (let i = 1; i < 11; i += 2) {
      const [a, y] = ring[0],
        [b, p] = ring[i + 2],
        [c, q] = ring[i + 1],
        [e, h] = ring[i];
      f.quad(a, b, c, e, [y, p], [q, h], 0x214578);
    }
  }
}

export function fareMachines(f, machines) {
  for (const [s, side] of machines) {
    const a = s - 0.474,
      b = s + 0.474;
    f.box(a, b, -0.299, 0.299, -0.003, 0.302, "foot");
    f.box(
      a - 0.005,
      b + 0.005,
      -0.339,
      0.339,
      0.299,
      2.032,
      side < 0 ? "tvm" : "power",
      side > 0 ? "tvm" : "power",
      "metal",
    );
    f.box(a - 0.021, b + 0.021, -0.367, 0.367, 2.024, 2.107, iron);
    f.block(a + 0.13, b - 0.13, 0, 0.339, 2.107);
  }
  const m = (machines[0][0] + machines[1][0]) / 2;
  f.box(m - 0.707, m + 0.707, -0.079, 0.079, 0.151, 2.035, "diagram", "connections", "metal");
  for (const a of [m - 0.594, m + 0.594]) f.box(a - 0.031, a + 0.031, -0.058, 0.058, -0.002, 0.156, silver);
  f.block(m - 0.693, m + 0.693, 0, 0.083, 2.035);
}

export function stationBenches({ frame: f, detail: d }, at, deck, benches) {
  for (const [index, [s, r, sign]] of benches.entries()) {
    const a = s - 0.938,
      b = s + 0.938;
    f.box(a, b, r - 0.207, r + 0.207, 0.425, 0.462, silver, silver, pewter, pewter, "strip");
    f.block(a + 0.086, b - 0.086, r, 0.207, 0.661);
    for (const v of [s - 0.674, s + 0.674]) {
      d.box(v - 0.097, v + 0.097, r - 0.143, r + 0.143, -0.002, 0.027, pewter);
      f.box(v - 0.041, v + 0.041, r - 0.041, r + 0.041, 0.022, 0.426, iron);
      d.box(v - 0.048, v + 0.048, r - 0.172, r + 0.172, 0.387, 0.422, silver);
    }
    if (index < 2) {
      const back = r - 0.197 * sign;
      d.box(a + 0.042, b - 0.042, back - 0.017, back + 0.017, 0.46, 0.592, silver);
    }
    // The small loop at the centre of each perforated steel bench.
    let prev;
    for (let i = 0; i <= 8; i++) {
      const t = (i * Math.PI) / 8,
        c = Math.cos(t),
        h = Math.sin(t);
      const l = r + 0.17 * c,
        y = deck + 0.461 + 0.179 * h;
      const ring = [
        [-0.011, 0],
        [0, 0.012],
        [0.011, 0],
        [0, -0.012],
      ].map(([v, u]) => [at(s + v, l + c * u), y + h * u]);
      if (prev)
        for (let k = 0; k < 4; k++) {
          const next = (k + 1) % 4;
          const [a, h1] = prev[k],
            [b, h2] = prev[next],
            [c, h3] = ring[next],
            [e, h4] = ring[k];
          d.quad(b, a, e, c, [h2, h1], [h4, h3], pewter);
        }
      prev = ring;
    }
  }
}

export function stationBins(f, positions) {
  for (const s of positions) {
    f.box(s - 0.534, s + 0.534, -0.288, 0.288, 0.081, 1.162, "waste", "waste", "metal");
    f.block(s - 0.382, s + 0.382, 0, 0.293, 1.17);
    for (const v of [s - 0.413, s + 0.413]) f.box(v - 0.036, v + 0.036, -0.229, 0.229, -0.002, 0.085, pewter);
  }
}

export function platformLamp(f, d, s, h) {
  f.box(s - 0.118, s + 0.118, -0.464, 0.464, h - 0.022, h + 0.048, iron);
  for (const side of [-1, 1]) {
    const x = 0.295 * side;
    d.box(s - 0.088, s + 0.088, x - 0.132, x + 0.132, h - 0.032, h - 0.018, 0xe5ddbf);
    d.box(s - 0.097, s + 0.097, x * 0.62 - 0.08, x * 0.62 + 0.08, h - 0.242, h - 0.063, trim);
    d.box(s - 0.033, s + 0.033, x * 0.35 - 0.04, x * 0.35 + 0.04, h - 0.17, h - 0.09, trim);
  }
}

export function windbreak({ frame: f, glass: g, detail: d }, at, deck, a, b, bracket = 0.017) {
  const l = -0.547,
    r = 0.17;
  for (let k = 0; k < 4; k++) {
    const s = a + (k * (b - a)) / 4;
    g.panel(s, r, s + (b - a) / 4, r, 0.09, 2.321, "screen");
  }
  f.block(a, b, r, 0.035);
  for (const s of [a, b]) {
    g.panel(s, l, s, r, 0.09, 2.321, "screen");
    f.collision(at(s, l), at(s, r), 0.035, deck, deck + 2.321);
    for (const x of [l, r]) {
      f.post(s, x, -0.003, 2.344, 0.025, silver, 6);
      d.post(s, x, -0.006, 0.079, 0.056, pewter);
    }
  }
  for (const s of [a + 0.97, a + 1.937, b - 0.97]) d.post(s, r + 0.023, -0.002, 2.334, 0.016, silver, 6);
  f.box(a - 0.018, b + 0.018, l - 0.018, r + 0.018, 2.324, 2.384, trim, trim, iron, iron, "top");
  for (const s of [a - 0.031, b - 0.031]) f.box(s, s + 0.062, r - 0.087, r + bracket, 2.382, 2.712, iron);
}

export function stationCabinet(f, s) {
  f.box(s - 1.539, s + 1.539, -0.509, 0.509, -0.002, 0.127, "plinth");
  f.panel(s - 1.51, 0.49, s - 1.51, -0.49, 0.127, 2.391, "metal");
  f.panel(s + 1.51, -0.49, s + 1.51, 0.49, 0.127, 2.391, "metal");
  for (let k = 0; k < 3; k++) {
    const a = s - 1.51 + (k * 3.02) / 3,
      b = a + 3.02 / 3;
    f.panel(a, -0.49, b, -0.49, 0.127, 2.391, "power");
    f.panel(b, 0.49, a, 0.49, 0.127, 2.391, "power");
  }
  f.box(s - 1.546, s + 1.546, -0.518, 0.518, 2.391, 2.444, pewter, pewter, pewter, pewter, "top");
  f.block(s - 1.362, s + 1.362, 0, 0.511, 2.45);
}

export function stationMap(f, d, s) {
  f.box(s - 0.8285, s + 0.8285, -0.086, 0.086, 0.371, 2.194, "local", "diagram", "metal");
  for (const v of [s - 0.7435, s + 0.7435]) f.post(v, 0, -0.003, 0.375, 0.054, pewter);
  f.block(s - 0.8035, s + 0.8035, 0, 0.089, 2.194);
  d.box(s - 0.8715, s + 0.8715, -0.107, 0.107, 2.192, 2.216, silver);
}
