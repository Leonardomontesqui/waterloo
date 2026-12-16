const east = 0.84,
  west = -58.38,
  back = -49.9;
const north = 0.99,
  south = 42.24;
const fascia = 0x6d828d,
  shade = 0x454749,
  cap = 0x8498a0;

function pier(f, l, r, h, d, lamp) {
  const mid = (l + r) / 2,
    base = lamp - 0.324,
    high = lamp + 0.324;
  f.panel(l, r, -0.06, 0.88, "slab", d);
  f.bays(l, r, 0.88, base, 1, Math.ceil((base - 0.88) / 1.6), "pier", d);
  f.panel(l, mid - 0.216, base, high, "flank", d);
  f.panel(mid - 0.216, mid + 0.216, base, high, "lamp", d);
  f.panel(mid + 0.216, r, base, high, "flank", d);
  if (h - high < 0.8) f.panel(l, r, high, h, "pier", d, 0xffffff, (h - high) / 1.35);
  else f.bays(l, r, high, h, 1, Math.round((h - high) / 1.35), "pier", d);
}
function reveal(g, f, x, d, from, to, y, h, skin) {
  const a = f.point(x, from),
    b = f.point(x, to);
  g.side(
    d > 0 ? a : b,
    d > 0 ? b : a,
    y,
    h,
    skin === "brick" ? "reveal" : skin,
    1,
    Math.max(1, Math.round((h - y) / 3.14)),
  );
}
function arch(g, f, l, r, side = false) {
  const m = side ? 1.1 : 1.24,
    left = l + m,
    right = r - m;
  const d = side ? 0.34 : 0.52;
  for (const [a, b] of [
    [l, left],
    [right, r],
  ]) {
    pier(f, a, b, 9.43, d, 6.46);
    reveal(g, f, a, 1, 0, d, -0.06, 9.43, "brick");
    reveal(g, f, b, -1, 0, d, -0.06, 9.43, "brick");
  }
  if (side) {
    const centre = (left + right) / 2;
    f.panel(centre - 5.1, centre + 5.1, 4.55, 8.43, "wordmark");
    for (const [a, b] of [
      [left, centre - 5.1],
      [centre + 5.1, right],
    ])
      f.panel(a, b, 4.55, 8.43, "veneer");
  } else f.panel(left, right, 4.55, 8.43, "wordmark");
  if (side) {
    const centre = (l + r) / 2;
    f.panel(centre - 5.1, centre + 5.1, 8.43, 9.43, "slogan");
    f.bays(left, centre - 5.1, 8.43, 9.43, 1, 1, "brick");
    f.bays(centre + 5.1, right, 8.43, 9.43, 1, 1, "brick");
  } else f.panel(left, right, 8.43, 9.43, "slogan");
  f.box(l - 0.49, r + 0.49, 9.43, 10.055, -0.64, d + 0.37, "metal", fascia, true);
  f.panel(r, l, 7.05, 9.43, 0x8e8278, -0.09);
  for (const [x, sign] of [
    [l, 1],
    [r, -1],
  ])
    reveal(g, f, x, sign, -0.09, 0, 8.405, 9.43, "brick");
}
function panel(f, l, r) {
  f.panel(l, r, 4.55, 4.68, fascia);
  f.panel(l, r, 4.68, 8.405, "stucco");
  f.box(l === 0 ? 0.21 : l, r, 8.405, 8.76, -0.21, 0.24, "metal", fascia, true);
  f.panel(r, l, 7.05, 8.405, 0x8f887f, -0.09);
}
function glazing(f, l, r, skin, tint) {
  if (skin !== "entry") f.panel(l, r, -0.06, 0.44, "slab", 0, 0xffe0bd);
  f.panel(l, r, skin === "entry" ? -0.06 : 0.44, 3.66, skin, 0, tint);
  f.panel(l, r, 3.66, 4.55, "metal", 0, 0xd9dee0);
}
function front(g) {
  const f = g.face([east, south], [east, north]);
  for (const [l, r] of [
    [0, 1.4],
    [39.85, 41.25],
  ]) {
    pier(f, l, r, 8.405, 0.32, 6.44);
    reveal(g, f, l, 1, 0, 0.32, -0.06, 8.405, "brick");
    reveal(g, f, r, -1, 0, 0.32, -0.06, 8.405, "brick");
    f.box(l, r, 8.405, 8.76, -0.21, 0.47, "metal", fascia, true);
    f.panel(r, l, 7.05, 8.405, 0x8b867a, -0.09);
  }
  for (const [l, r] of [
    [1.4, 14.55],
    [26.85, 39.85],
  ])
    panel(f, l, r);
  for (const [l, r] of [
    [1.4, 4.42],
    [36.96, 39.85],
  ]) {
    f.panel(l, r, -0.06, 0.44, "slab", 0, 0xffe0bd);
    f.panel(l, r, 0.44, 3.66, "brick");
    f.panel(l, r, 3.66, 4.55, "metal");
  }
  for (const [l, r, skin] of [
    [4.42, 7.45, "two"],
    [8.51, 14.55, "four"],
    [15.79, 18.08, "two"],
    [19.11, 22.25, "entry"],
    [23.28, 25.61, "two"],
    [26.85, 32.9, "four"],
    [33.96, 36.96, "two"],
  ]) {
    glazing(f, l, r, skin);
    f.box(l + 0.015, r - 0.015, 3.66, 3.88, 0, 1.29, shade, 0x373b3c);
  }
  for (const l of [7.45, 18.08, 22.25, 32.9]) {
    const r = l + (l < 8 || l > 30 ? 1.06 : 1.03);
    pier(f, l, r, 4.55, 0.35, 3.78);
    reveal(g, f, l, 1, 0, 0.35, -0.06, 4.55, "brick");
    reveal(g, f, r, -1, 0, 0.35, -0.06, 4.55, "brick");
    f.box(l, r, 4.55, 4.63, 0.006, 0.4, fascia);
    if (l < 8 || l > 30) f.box(l + 0.3, r - 0.3, 4.64, 8.405, 0, 0.21, fascia, shade);
  }
  arch(g, f, 14.55, 26.85);
  reveal(g, f, 0, 1, -0.09, 0, 7.68, 8.405, "brick");
  g.stop([east, north], [east, south], 8.76);
  for (const [l, r] of [
    [0, 1.4],
    [7.45, 8.51],
    [14.55, 15.79],
    [18.08, 19.11],
    [22.25, 23.28],
    [25.61, 26.85],
    [32.9, 33.96],
    [39.85, 41.25],
  ]) {
    const d = l === 14.55 || l === 25.61 ? 0.49 : 0.31;
    g.stop(f.point(l, d), f.point(r, d));
  }
}
function parkingFace(g) {
  const f = g.face([east, north], [west, north]);
  for (const [l, r] of [
    [0, 18.6],
    [39.6, 59.22],
  ])
    panel(f, l, r);
  for (const [l, r] of [
    [0, 5.28],
    [8.78, 18.6],
    [40.8, 59.22],
  ]) {
    f.panel(l, r, -0.06, 0.44, "slab", 0, 0xffe0bd);
    const n = Math.ceil((r - l) / 5.2);
    f.bays(l, r, 0.44, 3.66, n, 1, "brick");
    f.bays(l, r, 3.66, 4.55, n, 1, "metal");
  }
  glazing(f, 5.28, 8.78, "two");
  f.panel(39.6, 40.8, -0.06, 2.42, "service");
  f.panel(39.6, 40.8, 2.42, 3.66, "brick");
  f.panel(39.6, 40.8, 3.66, 4.55, "metal");
  arch(g, f, 18.6, 39.6, true);
  reveal(g, f, 59.22, -1, -0.09, 0, 7.68, 8.405, "stucco");
  const width = (18.8 - 3) / 4;
  for (let i = 0; i < 4; i++) {
    const a = 19.7 + i * (width + 1),
      b = a + width;
    glazing(f, a, b, i === 3 ? "narrow" : "frost");
    if (i === 3) continue;
    pier(f, b, b + 1, 4.55, 0.22, 3.72);
    reveal(g, f, b, 1, 0, 0.22, -0.06, 4.55, "brick");
    reveal(g, f, b + 1, -1, 0, 0.22, -0.06, 4.55, "brick");
    f.deck(b, b + 1, 0, 0.22, 4.55, cap);
  }
  g.stop([west, north], [east, north], 8.76);
  for (const a of [18.6, 38.5]) g.stop(f.point(a, 0.34), f.point(a + 1.1, 0.34));
}
function service(g) {
  const { deck, stop, unit } = g;
  for (const [a, b] of [
    [
      [west, north],
      [west, 7.53],
    ],
    [
      [west, 7.53],
      [back, 7.53],
    ],
    [
      [back, 7.53],
      [back, south],
    ],
    [
      [back, south],
      [east, south],
    ],
  ]) {
    const f = g.face(a, b),
      n = Math.ceil(f.length / 6.7);
    stop(a, b, 7.68);
    if (a[0] === back && a[1] === 7.53) {
      f.panel(0, 4.24, -0.06, 3.67, "louvre");
      f.panel(4.24, 7.67, -0.06, 3.67, "brick");
      f.panel(7.67, 9.1, -0.06, 2.4, "service");
      f.panel(7.67, 9.1, 2.4, 3.67, "brick");
      f.bays(9.1, f.length, -0.06, 3.67, n - 1, 1, "brick");
    } else f.bays(0, f.length, -0.06, 3.67, n, 1, "slab");
    f.bays(0, f.length, 3.67, 7.55, n, 1, "stucco");
    f.panel(0, f.length, 7.55, 7.68, fascia);
    const from = a[0] === b[0] ? 0 : 0.14;
    const to = f.length + (b[0] === back && b[1] === 7.53 ? 0.14 : 0);
    f.panel(to, from, 7.05, 7.68, 0xa59d8d, -0.14);
    f.deck(from, to, -0.14, 0, 7.68, fascia);
  }
  deck(west, north, back, 7.53, 7.05, "roof");
  deck(back, north, east, south, 7.05, "roof", 6, 5);
  for (const [a, b] of [
    [-9.09, 9.53],
    [-9.2, 31.16],
    [-21.8, 23.96],
    [-39.21, 9.55],
    [-39.27, 23.91],
    [-39.14, 31.12],
  ])
    unit(a, b, 7.05, 3.26, 1.94, 1.18);
  unit(-34.48, 27.95, 7.05, 2.35, 6.02, 1.52);
  unit(-44.13, 9.95, 7.05, 1.81, 2.39, 0.98);
  g.block(-40.34, 35.78, -39.98, 36.14, 7.05, 13.34, shade, cap);
}
export function grocer(g) {
  front(g);
  parkingFace(g);
  service(g);
}
