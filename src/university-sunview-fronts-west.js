import { porch } from "./university-sunview-fronts-grade.js";
import {
  balcony,
  bays,
  concrete,
  entry,
  hip,
  metal,
  panes,
  pave,
  plane,
  rect,
  side,
  skin,
} from "./university-sunview-fronts-kit.js";

// Match the back edge of the existing 39.41 m driveway off Lester.
const drive = (x) => [x, 128.92529 + (859.46987 - x) * 0.031];

export function lester(g, detail, path, road) {
  const a = [829.04, 157.72],
    b = [839.42, 157.72],
    c = [839.42, 138.89],
    d = [829.04, 138.89];
  const first = 8.04,
    roof = 17.44;
  const u = [833.75, a[1]],
    v = [833.75, c[1]];
  const lobby = entry(g, u, b, first, "red", [[3.15, 5.41, "entry", 7.14, 0.21]]);
  lobby.panel(2.28, 2.96, 6.1, 6.62, "n116", 0.028);
  lobby.panel(0.56, 1.94, 5.37, 6.89, "sash", 0.035);
  lobby.box(2.76, 5.64, 7.24, 7.46, -0.02, 1.08, metal, concrete);
  side(g, b, c, first, "red");
  side(g, c, v, first, "red");
  const under = side(g, v, u, first, "plinth");
  under.panel(3.3, 4.5, 5.12, 7.48, "service", 0.035);
  plane(g).deck(a[0], u[0], a[1], c[1], first, 0x8b887f);
  const p = plane(g);
  for (const s of [139.35, 145.11, 151.06, 156.94]) {
    p.box(829.14, 829.62, 4, first - 0.005, s - 0.26, s + 0.26, "plinth", "plinth", true);
    p.stop(829.13, 829.63, s, 0.24, 3.94, first);
  }
  const west = bays(g, d, a, first, roof, "patio", 6, 3);
  bays(g, a, b, first, roof, "lester", 3, 3);
  bays(g, c, d, first, roof, "lester", 3, 3);
  bays(g, b, c, first, roof, "vipSide", 5, 3);
  for (const z of [0.036, 9.43, 18.61]) west.box(z, z + 0.18, first - 0.21, roof + 0.35, -0.02, 1.24, "red");
  for (let i = 0; i < 3; i++) {
    for (const k of [0.19, 9.62]) balcony(g, west, k, k + 9.01, first + 3.13 * i + 0.025, 1.18, "rail");
  }
  g.cap([a, b, c, d], roof);
  p.box(835.14, 838.87, 17.38, 20.19, 144.04, 151.41, "steel", "steel", true);
  plane(detail).box(835.5, 838.3, 20.11, 20.91, 145.18, 146.88, "vents", "steel", true);
  pave(
    road,
    [drive(828.29), drive(842.47), [842.47, 138.91], [833.76, 138.91], [833.76, 157.83], [828.29, 157.83]],
    0.025,
  );
  rect(path, 836.63, 839.5, 157.48, 157.78, 0.043);
}

export function house(g, detail, _path, road) {
  const a = [844.09, 158.94],
    b = [856.23, 158.94],
    c = [856.23, 150.57],
    d = [853.57, 150.57],
    e = [853.57, 145.79],
    h = [844.09, 145.79];
  const ledge = 7.06,
    roof = 10.26;
  const f = entry(g, a, b, ledge, "red", [[7.59, 8.83, "houseDoor", 6.73]]);
  const t = detail.face(a, b);
  for (const x of [1.47, 4.2, 9.38]) f.panel(x, x + 1.66, 4.98, 6.44, "house", 0.04);
  f.panel(6.95, 7.48, 5.79, 6.21, "n114", 0.04);
  for (const [p, q, n] of [
    [a, b, 4],
    [b, c, 2],
    [c, d, 1],
    [d, e, 1],
    [e, h, 3],
    [h, a, 4],
  ]) {
    if (p !== a) {
      const w = side(g, p, q, ledge, "red");
      if (w.length > 4.8) w.panel(1.32, 2.64, 5.45, 6.61, "sash", 0.031);
    }
    bays(g, p, q, ledge, roof, "row", n, 1);
  }
  hip(g, 843.83, 853.83, 145.57, 158.63, roof + 0.18, 12.42, 0xc59d84);
  hip(g, 844.48, 856.46, 151.33, 159.21, roof + 0.185, 11.82, 0xc59d84);
  const p = plane(g);
  p.box(853.48, 856.2, 10.18, 10.59, 150.56, 151.74, "shingles", "shingles", true);
  t.box(6.63, 9.29, 6.85, 7.05, -0.043, 1.04, 0x775747, concrete);
  for (const x of [6.78, 9.12]) {
    t.box(x, x + 0.092, 4.1, 6.92, 0.89, 0.98, 0xededdb, 0xe5decf, true);
    f.stop(x, x + 0.092, 0.93, 0.044, 4.07, 6.9);
  }
  pave(road, [drive(842.47), drive(859.47), [859.47, 141.57], [842.47, 141.57]], 0.025);
  pave(
    road,
    [
      [856.98, 141.57],
      [859.47, 141.57],
      [859.67, 164.87],
      [856.89, 164.84],
    ],
    0.025,
  );
}

export function vip(g, detail, path) {
  const a = [861.76, 157.39],
    b = [874.82, 157.39],
    c = [874.82, 151.98],
    d = [878.44, 151.98];
  const e = [878.44, 157.39],
    h = [891.75, 157.39],
    j = [891.75, 125.34];
  const k = [878.48, 125.34],
    l = [878.48, 133.81],
    m = [874.68, 133.81];
  const n = [874.68, 125.34],
    p = [861.76, 125.34];
  const base = 4.72,
    mid = 10.68,
    roof = 22.92;
  const gallery = entry(g, c, d, base + 3.1, "ribs", [[0.22, 3.4, "vipDoor", base + 2.53, 0.24]]);
  gallery.panel(1.52, 2.1, base + 2.57, base + 3.05, "n110", 0.028);
  gallery.bays(0, gallery.length, base + 3.1, roof, 1, 5, "smoked", 0, panes);
  for (const [u, v] of [
    [a, b],
    [e, h],
  ]) {
    const f = side(g, u, v, base, "plinth"),
      right = u === e;
    const L = f.length;
    for (const [lo, hi, low, high] of right
      ? [
          [0, 3.68, "ribs", "vipStair"],
          [3.68, 5.14, "smoked", "smoked"],
          [5.14, L, "vipRed", "vipRed"],
        ]
      : [
          [0, 8.29, "vipRed", "vipStair"],
          [8.29, 9.61, "red", "smoked"],
          [9.61, L, "vipSide", "vipPale"],
        ]) {
      const wide = hi - lo > 6;
      f.bays(lo, hi, base, mid, wide ? 2 : 1, 2, low, 0, panes);
      f.bays(lo, hi, mid, roof - 3.06, wide ? 2 : 1, 3, high, 0, panes);
      f.bays(lo, hi, roof - 3.06, roof, wide ? 2 : 1, 1, high === "vipRed" ? "vipPale" : high);
    }
    f.box(0, L, mid - 0.074, mid + 0.03, 0, 0.086, concrete);
    f.box(0, L, roof - 0.13, roof + 0.12, 0, 0.32, metal);
    f.box(right ? 0 : 4.35, right ? 11.53 : L, 7.83, 8.22, 0, 0.67, 0xbbbcb5);
    const t = detail.face(u, v);
    t.box(0.08, L - 0.08, 4.15, 4.65, 0.42, 1.11, "plinth", "slab", true);
    t.deck(0.18, L - 0.18, 0.55, 0.98, 4.663, 0x524b34);
    f.stop(0.08, L - 0.08, 1.02, 0.13, 3.75, 4.67);
    if (!right) f.panel(10.16, 12.01, 6.07, 7.13, "vip", 0.064);
  }
  for (const [u, v, count] of [
    [b, c, 1],
    [d, e, 1],
    [h, j, 8],
    [j, k, 3],
    [k, l, 2],
    [l, m, 1],
    [m, n, 2],
    [n, p, 3],
    [p, a, 8],
  ]) {
    const f = side(g, u, v, base, "plinth");
    if (count < 3) skin(f, 0, f.length, base, roof, count === 2 ? "red" : "pale");
    else {
      f.bays(0, f.length, base, roof - 3.04, count, 5, "vipSide", 0, panes);
      f.bays(0, f.length, roof - 3.04, roof, count, 1, "lightBrick");
    }
  }
  g.cap([a, b, c, d, e, h, j, k, l, m, n, p], roof);
  const frame = plane(g);
  frame.box(874.76, 878.52, 7.84, 8.21, 151.95, 158.04, 0xaaa9a3, 0x999891, true);
  frame.box(871.78, 882.56, 22.78, 26.06, 138.71, 148.41, "ribs", "roof", true);
  plane(detail).box(868.62, 871.33, 22.84, 24.77, 142.45, 145.41, "vents", "steel", true);
  rect(path, 874.75, 878.53, 151.71, 157.45, 0.043);
  rect(path, 873.2, 875.535, 157.45, 159.22, 0.043);
  rect(path, 877.065, 880.05, 157.45, 159.22, 0.043);
}

export function cottage(g, detail, path) {
  const l = 897.91,
    r = 907.4,
    n = 152.51,
    s = 160.31;
  const a = [l, s],
    b = [r, s],
    c = [r, n],
    d = [l, n],
    top = 8.52;
  const f = side(g, a, b, top, "siding");
  f.panel(3.87, 5.41, 5.25, 7.61, "cottageDoor", 0.038);
  f.panel(5.44, 5.93, 7.38, 7.76, "n108", 0.047);
  for (const x of [1.04, 6.83]) f.panel(x, x + 1.46, 5.56, 7.09, "sash", 0.037);
  for (const [u, v] of [
    [b, c],
    [c, d],
    [d, a],
  ]) {
    const w = side(g, u, v, top, "siding");
    for (const x of [1.32, 4.91]) w.panel(x, x + 1.39, 5.45, 7.04, "sash", 0.035);
  }
  const apex = 11.22;
  for (const [p, q] of [
    [b, c],
    [d, a],
  ]) {
    const m = [p[0], (s + n) / 2];
    g.wall(p, m, top, [apex, top + 0.04], "siding");
    g.wall(m, q, top, [top + 0.04, apex], "siding");
    g.face(p, q).panel(3.37, 4.42, 8.81, 9.94, "cottage", 0.04);
  }
  const roof = (u, v, y, h) =>
    g.quad([l - 0.24, u], [r + 0.24, u], [r + 0.24, v], [l - 0.24, v], y, h, "shingles", 0xffdfbc);
  roof(s + 0.17, (n + s) / 2, top - 0.07, apex + 0.06);
  roof((n + s) / 2, n - 0.17, apex + 0.06, top - 0.07);
  const { left, right, rear, front, deck, west, east, tread, count, rise } = porch;
  const p = plane(g);
  p.box(left, right, 3.29, deck, rear - 0.05, front, "timber", "slab");
  for (const [u, v] of [
    [left, west],
    [east, right],
  ])
    p.stop(u, v, front - 0.083, 0.071, 3.3, 6.3);
  for (const x of [left, right]) g.collision([x, rear], [x, front], 0.051, 3.3, 6.3);
  for (let i = 0; i < count; i++) {
    const y = deck - (i + 1) * rise;
    p.box(west, east, 3.51, y, front + i * tread, front + (i + 1) * tread, "timber", "slab");
  }
  for (const x of [west, east]) {
    const end = front + count * tread;
    p.box(x - 0.041, x + 0.041, 3.62, 4.85, end - 0.064, end + 0.016, "timber", "timber", true);
    const y = [4.76, 6.116],
      top = [6.205, 4.85];
    g.wall([x + 0.04, end], [x + 0.04, front], y, top, "timber");
    g.wall([x - 0.04, front], [x - 0.04, end], [y[1], y[0]], [top[1], top[0]], "timber");
    g.quad([x - 0.04, end], [x + 0.04, end], [x + 0.04, front], [x - 0.04, front], top[1], top[0], "timber");
    g.collision([x, front], [x, end], 0.053, 3.42, 6.2);
  }
  for (const x of [0.2, 3.59, 5.88, 9.11]) f.box(x, x + 0.096, 5.22, 6.23, 1, 1.1, "timber", "timber", true);
  for (const [u, v] of [
    [0.17, 3.68],
    [5.86, 9.24],
  ]) {
    f.box(u, v, 6.17, 6.26, 0.979, 1.16, "timber", "timber", true);
    const trim = detail.face(a, b);
    for (let x = u + 0.17; x < v - 0.05; x += 0.23)
      trim.box(x, x + 0.041, 5.245, 6.184, 1.05, 1.083, "timber", "timber", true);
  }
  const e = f.point(3.14, 1.21),
    m = f.point(4.65, 1.21),
    h = f.point(6.16, 1.21);
  g.wall(e, m, 7.58, [8.78, 7.65], "siding");
  g.wall(m, h, 7.58, [7.65, 8.78], "siding");
  g.quad(e, m, f.point(4.65, -0.99), f.point(3.14, -0.99), [7.65, 8.78], [8.78, 7.65], "shingles");
  g.quad(m, h, f.point(6.16, -0.99), f.point(4.65, -0.99), [8.78, 7.65], [7.65, 8.78], "shingles");
  for (const x of [3.23, 5.96]) f.box(x, x + 0.12, 5.25, 7.84, 0.71, 0.83, 0xc7c1b5, 0xc7c1b5, true);
  const foot = front + count * tread;
  pave(
    path,
    [
      [901.54, foot],
      [903.57, foot],
      [903.57, 164.8013],
      [903.09, 164.77],
      [901.54, 164.7597],
    ],
    0.042,
  );
}
