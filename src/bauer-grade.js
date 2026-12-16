const mounds = [
  [
    [490.1, 908.91],
    [490.09, 907.35],
    [491.44, 906.21],
    [493.33, 905.83],
    [495.53, 905.14],
    [496.86, 903.56],
    [497.9, 903.1],
    [499.16, 903.71],
    [499.68, 904.96],
    [499.31, 906.35],
    [498.24, 907.94],
    [496.61, 908.62],
    [494.66, 908.11],
    [493.61, 908.76],
    [492.21, 910.54],
    [490.96, 910.41],
  ],
  [
    [500.11, 912.26],
    [500.21, 911.22],
    [502.83, 909.49],
    [503.95, 909.31],
    [504.77, 910.49],
    [503.91, 911.71],
    [501.81, 912.77],
    [500.94, 912.8],
  ],
];

const sets = [
  [502.31, 953.423, 0.032, 6.24, 2.226, 7],
  [486.698, 931.817, 3.7996, 3.41, 3.104, 6],
  [495.235, 931.9, 1.615, 1.7, 1.52, 2],
  [495.43, 935.93, 1.615, 1.7, 1.52, 2],
  [510.929, 945.844, 1.6074, 11.68, 2.83, 4],
].map(([x, z, angle, width, depth, steps]) => ({
  x,
  z,
  cos: Math.cos(angle),
  sin: Math.sin(angle),
  width,
  depth,
  run: depth / steps,
  across: Math.ceil(width / 1.28),
  steps,
}));

function treadHeights({ x, z, width, depth, across, steps, sin, cos }, grade) {
  const levels = [];
  for (let i = 0; i <= across; i++) {
    const u = width * (i / across - 0.5);
    const row = [];
    let h = -Infinity;
    for (let j = 0; j <= steps; j++) {
      const v = depth * (j / steps - 0.5);
      h = Math.max(
        h,
        grade(x + u * cos + v * sin, z - u * sin + v * cos) + 0.013,
      );
      if (j) row.push(h);
    }
    levels.push(row);
  }
  return levels;
}

function turfHeight(loop, x, z) {
  let nearest = Infinity,
    inside = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const [a, b] = loop[j],
      [u, v] = loop[i];
    const dx = u - a,
      dz = v - b;
    if (b > z !== v > z && x < a + (dx * (z - b)) / dz) inside = !inside;
    const t = Math.max(
      0,
      Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)),
    );
    nearest = Math.min(nearest, (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2);
  }
  if (!inside) return 0;
  const d = Math.min(1, Math.sqrt(nearest) / 1.184);
  return 0.013 + 0.281 * d * (2 - d);
}

export function bauerLevel(x, z, grade) {
  if (z < 914) {
    if (x < 490 || x > 505 || z < 903) return;
    const rise = turfHeight(mounds[x < 500 ? 0 : 1], x, z);
    if (rise) return grade(x, z) + rise;
    return;
  }
  for (const set of sets) {
    const { x: cx, z: cz, cos, sin, width, depth, run, across } = set;
    const dx = x - cx,
      dz = z - cz;
    const u = dx * cos - dz * sin;
    if (Math.abs(u) > width * 0.5) continue;
    const v = dx * sin + dz * cos + depth * 0.5;
    if (v < 0 || v >= depth) continue;
    const rows = (set.rows ??= treadHeights(set, grade));
    const t = across * (u / width + 0.5);
    const i = Math.min(across - 1, Math.floor(t)),
      j = Math.min(set.steps - 1, Math.floor(v / run));
    return rows[i][j] + (rows[i + 1][j] - rows[i][j]) * (t - i);
  }
}
