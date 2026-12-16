const trim = 0x494e53;
const edge = 0xa5a7a8;
const eave = 10.14;
const west = 2.36,
  east = 64.24;

function vault({ quad, wall }) {
  const top = (u) => 15.61 - 0.00529 * (u - 33.3) ** 2;
  for (let i = 0; i < 24; i++) {
    const u = west + ((east - west) * i) / 24,
      r = west + ((east - west) * (i + 1)) / 24;
    const a = top(u),
      b = top(r);
    for (let j = 0; j < 6; j++) {
      const t = 54 + ((143.27 - 54) * j) / 6,
        d = 54 + ((143.27 - 54) * (j + 1)) / 6;
      quad([u, t], [u, d], [r, d], [r, t], a, b, "roof", j % 2 ? 0xf7f8f8 : 0xfffcf8);
    }
    wall([u, 143.27], [r, 143.27], eave, [b - 0.29, a - 0.29], "skin");
    wall([u, 143.27], [r, 143.27], [a - 0.29, b - 0.29], [b, a], trim);
    wall([r, 54], [u, 54], eave, [a - 0.29, b - 0.29], "skin");
    wall([r, 54], [u, 54], [b - 0.29, a - 0.29], [a, b], trim);
  }
  for (let x of [west, east]) {
    const a = [x, x === west ? 54 : 143.27],
      b = [x, x === west ? 143.27 : 54];
    wall(a, b, eave, top(x), trim);
  }
}

function sideGallery(g, x, t, b, h) {
  const a = [x, t],
    d = [x, b];
  const n = Math.ceil(Math.abs(b - t) / 8);
  g.run(a, d, -1.48, 5.13, "base", n);
  g.run(a, d, 5.13, 7.94, "smoke", n);
  g.run(a, d, 7.94, h, "stone", n);
  g.stop(a, d, h);
}

function loading(g) {
  const { deck, side, stop, face } = g;
  const f = face([0, 143.27], [1, 143.27]);
  for (let x of [9.51, 47]) {
    side([x, 143.27], [x, 147.16], 8.32);
    side([x, 147.16], [x + 9.77, 147.16], 8.32);
    side([x + 9.77, 147.16], [x + 9.77, 143.27], 8.32);
    deck(x, 143.27, x + 9.77, 147.16, 8.32);
  }
  f.panel(8.74, 9.51, -1.48, 8.32, "base");
  f.panel(56.77, 57.32, -1.48, 8.32, "base");
  f.panel(19.28, 28.89, -1.48, 4.34, "base");
  f.panel(28.89, 33.97, -0.04, 4.34, "garage");
  f.panel(33.97, 35.77, -1.48, 4.34, "base");
  f.panel(35.77, 37.89, -0.04, 2.41, "service");
  f.panel(37.89, 41.67, -1.48, 2.41, "stone");
  f.panel(41.67, 44.14, -0.04, 2.41, "service");
  f.panel(35.77, 44.14, 2.41, 4.34, "stone");
  f.panel(44.14, 47, -1.48, 4.34, "base");
  f.bays(19.28, 47, 4.34, 5.16, 4, 1, "stone");
  f.bays(19.28, 47, 5.16, 8.32, 4, 1, "smoke");
  f.bays(west, east, 8.32, eave, 8, 1, "stone");
  stop([8.74, 143.27], [57.32, 143.27]);
}

function exits(g, sign) {
  const { side, wall, run, deck, stop } = g;
  const x = sign === 1 ? east : west;
  const out = sign === 1 ? 68.21 : -1.98;
  const rear = sign === 1 ? 57.32 : 8.74;
  const limit = sign === 1 ? 56.77 : 9.51;
  const low = [out, 135.72],
    high = [x, 135.72],
    corner = [rear, 143.27];
  const directed = (a, b) => (sign === 1 ? [b, a] : [a, b]);
  for (const [a, b] of [
    [
      [x, 121.1],
      [out, 121.1],
    ],
    [[out, 121.1], low],
    [low, high],
  ]) {
    side(...directed(a, b), 8.32);
  }
  deck(Math.min(x, out), 121.1, Math.max(x, out), 135.72, 8.32);
  const [a, b] = directed(high, corner);
  run(a, b, -1.48, 1.62, "cement");
  run(a, b, 1.62, 5.06, "smoke", 2);
  run(a, b, 5.06, 8.32, "emerald", 2);
  stop(a, b);
  g.quad(
    ...(sign === 1
      ? [high, [x, 143.27], corner, [rear, 135.72]]
      : [high, [rear, 135.72], corner, [x, 143.27]]),
    8.32,
    8.32,
    "metal",
  );
  wall(...directed([x, 121.1], high), 8.32, eave, "stone");

  const outer = [
    [out, 135.72],
    [out, 146.3],
    [limit, 147.16],
  ];
  const original = [
    [x, 135.72],
    [(x + rear) / 2, 139.495],
    [rear, 143.27],
  ];
  function stair(t) {
    return original.map(([u, v], j) => [u + t * (outer[j][0] - u), v + t * (outer[j][1] - v)]);
  }
  for (let j = 0; j < 10; j++) {
    const inner = stair(j / 10),
      far = stair((j + 1) / 10);
    const y = (10 - j) * 0.162;
    for (let i = 0; i < 2; i++) {
      const [p, q] = directed(far[i], far[i + 1]);
      const [r, s] = directed(inner[i], inner[i + 1]);
      wall(p, q, j === 9 ? -0.04 : y - 0.162, y, "cement");
      g.quad(r, p, q, s, y, y, "tread");
    }
  }
  for (let i = 0; i < 2; i++) {
    stop(outer[i], outer[i + 1], 1.67);
    const end = (n) => {
      const row = stair(n),
        t = i === 0 ? 0.15 : 0.85;
      return row[i].map((v, j) => v * (1 - t) + row[i + 1][j] * t);
    };
    g.rail(end(0.05), end(0.95), 2.56, 1.1, trim);
  }
}

export function arena(g) {
  vault(g);
  sideGallery(g, west, 59.6, 121.1, eave);
  sideGallery(g, east, 121.1, 104.83, eave);
  g.run([east, 104.83], [east, 67.09], 5.89, eave, "smoke", 6);
  g.run([east, 67.09], [east, 54], 7.41, eave, "stone", 2);
  g.wall([east, 54], [west, 54], 8.15, eave, "stone");
  g.wall([west, 54], [west, 59.6], 8.31, eave, "stone");
  loading(g);
  exits(g, -1);
  exits(g, 1);
}

export function civic(g) {
  const { run, face, deck, stop, side, block } = g;
  const front = face([0, 104.83], [1, 104.83]);
  front.panel(east, 68.14, -1.48, 5.89, "stone");
  front.panel(68.14, 73.7, -0.045, 3.45, "entryD");
  front.panel(68.14, 73.7, 3.45, 5.89, "smoke");
  front.panel(73.7, 76.22, -1.48, 5.89, "base");
  front.box(64.71, 76.22, 3.55, 3.88, 0, 2.55, "metal", 0x859194);
  stop([east, 104.83], [76.22, 104.83]);
  side([76.22, 104.83], [76.22, 107.68], 5.89);
  side([76.22, 107.68], [95.65, 107.68], 5.89, "base", -1.48, 3);
  const long = face([95.65, 107.68], [95.65, 67.09]);
  long.bays(0, 40.59, -1.48, 1.94, 5, 1, "stone");
  long.panel(0, 5.08, 1.94, 4.36, "stone");
  long.bays(5.08, 30.45, 1.94, 4.36, 4, 1, "smoke");
  long.panel(30.45, 40.59, 1.94, 4.36, "stone");
  long.bays(0, 40.59, 4.36, 5.89, 5, 1, "stone");
  stop([95.65, 107.68], [95.65, 67.09], 10.24);
  run([95.65, 67.09], [86.52, 67.09], -1.48, 5.89, "court");
  stop([95.65, 67.09], [86.52, 67.09]);
  deck(east, 67.09, 76.22, 104.83, 5.89, "roof", 2, 4);
  deck(76.22, 102.9, 95.65, 107.68, 5.89, "roof", 2);
  for (const [a, b] of [
    [
      [76.22, 67.09],
      [76.22, 102.9],
    ],
    [
      [76.22, 102.9],
      [95.65, 102.9],
    ],
    [
      [95.65, 102.9],
      [95.65, 67.09],
    ],
    [
      [95.65, 67.09],
      [76.22, 67.09],
    ],
  ]) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7.65);
    if (a[1] === 67.09 && b[1] === 67.09) {
      run(a, [86.52, 67.09], 5.89, 6.16, trim);
      run(a, [86.52, 67.09], 6.16, 9.86, "emerald", 2);
      run([86.52, 67.09], b, 7.45, 9.86, "emerald", 2);
    } else {
      run(a, b, 5.89, 6.16, trim);
      run(a, b, 6.16, 9.86, "emerald", n);
    }
    run(a, b, 9.86, 10.22, edge);
  }
  deck(76.22, 67.09, 95.65, 68.06, 10.22, "metal", 3);
  deck(76.22, 101.93, 95.65, 102.9, 10.22, "metal", 3);
  deck(76.22, 68.06, 77.19, 101.93, 10.22, "metal", 1, 4);
  deck(94.68, 68.06, 95.65, 101.93, 10.22, "metal", 1, 4);
  deck(77.19, 68.06, 94.68, 101.93, 10.22, "pv", 2, 4);
  for (const x of [80.26, 89.41]) block(x, 104.13, x + 1.28, 105.23, 5.89, 6.61, "vent", edge);
}
