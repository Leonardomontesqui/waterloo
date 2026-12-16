import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { king } from "./king-student-grade.js";
import { frontageMesh } from "./king-student-mesh.js";
import { kingLots } from "./king-lots.js";
import { kingConstruction } from "./king-hickory-fronts-site.js";
import { doors, stepRun, stepRise } from "./king-hickory-fronts-grade.js";

const images = {
  red: [0, 0, 8, 7], brown: [8, 0, 8, 7], stone: [16, 0, 8, 7], siding: [24, 0, 8, 7],
  roof: [0, 7, 8, 6], russet: [8, 7, 8, 6], stucco: [16, 7, 6, 6], gableBrown: [22, 7, 5, 5],
  lintel: [27, 7, 5, 5], white: [22, 12, 1, 1], vent: [23, 12, 3, 1],
  entry: [0, 13, 5, 6], storm: [5, 13, 3, 6], wood: [8, 13, 3, 6],
  divided: [11, 13, 3, 6], glass: [14, 13, 3, 6], porch: [17, 13, 3, 6],
  slider: [20, 13, 5, 6], casement: [25, 13, 3, 5], curtains: [28, 13, 4, 5],
  sash: [0, 19, 3, 4], gableSiding: [3, 19, 3, 4], single: [6, 19, 3, 4],
  bay: [9, 19, 6, 4], picture: [15, 19, 6, 4], wide: [21, 19, 6, 4], hip: [27, 19, 5, 4],
  basement: [0, 23, 5, 2], low: [5, 23, 5, 2], narrow: [10, 23, 4, 2],
  pair: [14, 23, 5, 4], half: [19, 23, 5, 4], light: [24, 23, 5, 4], shutter: [29, 23, 2, 4],
  shadow: [0, 25, 7, 5], side: [7, 25, 7, 5], shingles: [14, 27, 8, 5],
  porchGlass: [22, 27, 5, 5], gableRed: [27, 27, 3, 5],
  n342: [0, 30, 2, 1], n338: [2, 30, 2, 1], n336: [4, 30, 2, 1],
  n334: [6, 30, 2, 1], n332: [8, 30, 2, 1], n330: [10, 30, 2, 1],
  n328: [12, 30, 2, 1], n326: [0, 31, 2, 1], n324: [2, 31, 2, 1],
  n311: [4, 31, 2, 1], n310: [6, 31, 2, 1], n309: [8, 31, 2, 1],
};

// The former 351 King house had already been removed in the 2024 orthophoto.
const sites = {
  "4_-1": [
    [1795.7, -372.5, 351],
    [1823.8, -303, 342], [1820.7, -287.2, 338], [1820.8, -275.6, 336],
    [1813.9, -261.8, 334], [1804.3, -248.8, 332], [1800.1, -228.1, 330],
    [1784.3, -215.9, 328], [1779.4, -200.1, 326], [1774.2, -185.4, 324],
    [1710.6, -112.4, 311], [1764.4, -102.9, 310], [1708.1, -97.3, 309],
    [1699.2, -83, 303],
  ],
};

const trim = 0xdcd9d1;
const reveal = 0x87837b;
const rail = 0x353436;
const tones = [0xffffff, 0xf6f4f3, 0xecebec, 0xf9f8f8];

function front(g, u, v, width) {
  return g.face(king.point(u, v), king.point(u, v + Math.sign(u) * width));
}

function faces(g, { point: p, length: w }, depth) {
  const a = p(0), b = p(w), c = p(w, -depth), d = p(0, -depth);
  return [g.face(a, b), g.face(b, c), g.face(c, d), g.face(d, a)];
}

function lite(f, x, y, w, h, skin, d = 0) {
  f.box(x - w / 2, x + w / 2, y, y + h, d, d + 0.048, skin, reveal);
}

function windows(f, y, h, w, skin, ...xs) {
  for (const x of xs) lite(f, x, y, w, h, skin);
}

function shell(g, f, depth, y, floors, skin, { open = -1, base = 0.56, blank = [] } = {}) {
  const sides = faces(g, f, depth);
  sides.forEach((wall, i) => {
    if (i === open) return;
    const w = wall.length;
    const n = Math.max(1, Math.round(w / 3.35));
    wall.stop(0, w);
    wall.bays(0, w, -0.13, base, n, 1, "stucco", 0xb4afa8);
    const full = i > 0 && !blank.includes(i);
    const cells = full && (skin === "red" || skin === "brown");
    if (cells) {
      wall.bays(0, w, base, y, n, floors, skin === "red" ? "side" : "shadow", 0, tones);
    } else {
      wall.bays(0, w, base, y, n, floors, skin, 0, tones);
      if (full) {
        const row = (y - base) / floors;
        for (let j = 0; j < floors; j++) {
          for (let k = 0; k < n; k++) {
            const sash = (k + 2 * j + i) % 3;
            lite(wall, w * (k + 0.5) / n, base + (j + 0.31) * row, 1.22, row * 0.43, ["pair", "half", "light"][sash]);
          }
        }
      }
    }
  });
  return sides;
}

function gable(g, f, y, peak, skin) {
  const p = f.point, x = f.length / 2;
  const cap = skin === "brown" ? "gableBrown" : skin === "red" ? "gableRed" : "gableSiding";
  g.quad(p(x), p(2 * x), p(x), p(0), y, [peak, y], cap);
}

// A zero inset runs the ridge out to the gable. Positive values are hipped ends.
function pitch(g, f, depth, eave, peak, inset, skin, end = "siding", overhang = 0.26) {
  const p = f.point, w = f.length, x = w / 2;
  const a = p(-overhang, overhang), b = p(w + overhang, overhang);
  const c = p(w + overhang, -depth - overhang), d = p(-overhang, -depth - overhang);
  const near = p(x, inset ? -inset : overhang), far = p(x, inset ? inset - depth : -depth - overhang);
  const mid = (l, r) => [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2];
  for (const [l, r, top, back] of [[d, a, near, far], [b, c, far, near]]) {
    const slices = Math.max(1, Math.round(depth / 5));
    const along = g.face(l, r), ridge = g.face(back, top);
    for (let j = 0; j < slices; j++) {
      const t = j / slices, s = (j + 1) / slices;
      g.quad(along.point(t * along.length), along.point(s * along.length),
        ridge.point(s * ridge.length), ridge.point(t * ridge.length), eave, peak, skin);
    }
    g.wall(l, r, eave - 0.16, eave, trim);
    g.quad(l, along.point(0, -overhang), along.point(along.length, -overhang), r, eave - 0.16, eave - 0.16, reveal);
  }
  for (const [l, r, apex, side] of [[a, b, near, f], [c, d, far, g.face(p(w, -depth), p(0, -depth))]]) {
    const left = side.point(0), right = side.point(w), centre = side.point(x);
    if (inset) {
      const tint = skin === "russet" ? 0xe1b7a8 : skin === "roof" ? 0xbfbec5 : 0xffffff;
      g.quad(mid(l, r), r, apex, l, eave, [peak, eave], "hip", tint);
      g.wall(l, r, eave - 0.16, eave, trim);
      g.quad(side.point(0, overhang), left, right, side.point(w, overhang), eave - 0.16, eave - 0.16, reveal);
    } else {
      const base = eave + (peak - eave) * overhang / (x + overhang);
      const rise = Math.max(eave, base - 0.12);
      if (rise > eave) g.wall(left, right, eave, rise, trim);
      gable(g, side, rise, peak, end);
      g.wall(l, apex, [eave - 0.12, peak - 0.12], [peak, eave], trim);
      g.wall(apex, r, [peak - 0.12, eave - 0.12], [eave, peak], trim);
      g.quad(l, left, centre, apex, [eave - 0.12, base - 0.12], peak - 0.12, trim);
      g.quad(apex, centre, right, r, peak - 0.12, [base - 0.12, eave - 0.12], trim);
    }
  }
}
function post(g, f, x, d, y, top, w, skin) {
  const r = w / 2;
  const corners = [f.point(x - r, d + r), f.point(x + r, d + r), f.point(x + r, d - r), f.point(x - r, d - r)];
  corners.forEach((p, i) => g.wall(p, corners[(i + 1) % 4], y, top, skin));
}

function entry(g, detail, n, door, canopy = false) {
  const { u, v, width: w, depth, side, steps } = doors[n];
  const f = front(g, u, v - side * w / 2, w);
  const h = 0.025 + steps * stepRise, x = w / 2;
  const size = n === 303 ? 1.94 : 1.09;
  lite(f, x, h + 0.005, size, n === 303 ? 2.34 : 2.16, door);
  if (n !== 303) f.panel(x - 0.19, x + 0.19, h + 2.21, h + 2.4, "n" + n, 0.046);
  for (let j = 0; j < steps; j++) {
    const y = h - j * stepRise;
    const a = j ? depth + (j - 1) * stepRun : 0, b = depth + j * stepRun;
    f.deck(0, w, a, b, y, "lintel", 0xcac4b9);
    f.panel(0, w, j + 1 === steps ? 0 : y - stepRise, y, "stucco", b);
    g.wall(f.point(0, a), f.point(0, b), 0, y, "stucco");
    g.wall(f.point(w, b), f.point(w, a), 0, y, "stucco");
  }
  if (steps >= 3) {
    for (const x of [0.072, w - 0.072]) {
      const a = depth - 0.135, b = a + (steps - 1) * stepRun;
      const end = h + 0.91 - (steps - 1) * stepRise;
      const p = f.point(x, a), q = f.point(x, b);
      g.collision(f.point(x, 0), q, 0.05, 0, h + (canopy ? 2.54 : 0.94));
      const railFace = detail.face(p, q), s = railFace.length;
      if (!canopy) post(detail, f, x, a, h, h + 0.91, 0.048, rail);
      post(detail, f, x, b, 0.025 + stepRise, end, 0.048, rail);
      for (const off of [-0.032, 0.032]) {
        const l = railFace.point(0, off), r = railFace.point(s, off);
        if (off < 0) detail.wall(r, l, [end - 0.06, h + 0.85], [h + 0.91, end], rail);
        else detail.wall(l, r, [h + 0.85, end - 0.06], [end, h + 0.91], rail);
      }
      detail.quad(railFace.point(0, -0.032), railFace.point(0, 0.032), railFace.point(s, 0.032),
        railFace.point(s, -0.032), h + 0.91, end, rail);
    }
  }
  if (canopy) {
    for (const x of [0.072, w - 0.072]) post(g, f, x, depth - 0.135, h, h + 2.54, 0.144, trim);
    const e = h + 2.54, peak = e + 0.78, d = depth + 0.22;
    const a = f.point(-0.19, d), b = f.point(w + 0.19, d);
    const end = g.face(a, b);
    gable(g, end, e, peak, "siding");
    g.quad(f.point(-0.19), a, f.point(x, d), f.point(x), e, peak, "roof");
    g.quad(b, f.point(w + 0.19), f.point(x), f.point(x, d), e, peak, "roof");
    f.deck(-0.19, w + 0.19, d, 0, e, trim);
  }
}

function walk(g, n, left, right, w, centre = doors[n].v) {
  const { u, v, side, depth, steps } = doors[n];
  const back = u - side * (depth + stepRun * (steps - 1) - 0.01);
  const a = front(g, back, v - w * side / 2, w);
  g.quad(a.point(0), king.point(left, centre - w * side / 2), king.point(right, centre + w * side / 2),
    a.point(w), [0.033, 0.019], [0.019, 0.033], "lintel", 0xd5ccc0);
}

function yard(road, ...uv) {
  road.polygon(uv.map(([u, v]) => king.point(u, v)), 0.022);
}

function balconies(g, detail, f, x, width, floors) {
  const l = x - width / 2, r = x + width / 2;
  for (const y of floors) {
    f.box(l, r, y - 0.18, y, 0, 1.02, "stucco");
    if (y < 2) {
      f.stop(l, r, 1.02, 0.04, 0, y + 1);
      for (const a of [l, r]) g.collision(f.point(a), f.point(a, 1.02), 0.04, 0, y + 1);
    }
    lite(f, x, y + 0.01, 1.78, 2.06, y < 3 ? "curtains" : "slider");
    const rails = detail.face(f.point(l, 0.97), f.point(r, 0.97));
    rails.box(0, width, y + 0.94, y + 1, -0.029, 0.029, rail, rail, true);
    const count = Math.ceil(width / 0.145);
    for (let i = 0; i <= count; i++)
      post(detail, f, l + 0.036 + (width - 0.072) * i / count, 0.97, y, y + 0.94, 0.036, rail);
    for (const a of [l + 0.036, r - 0.036]) {
      const end = detail.face(f.point(a), f.point(a, 0.94));
      end.box(0, 0.94, y + 0.94, y + 1, -0.025, 0.025, rail, rail, true);
      for (let i = 1; i < 7; i++) post(detail, f, a, i * 0.136, y, y + 0.94, 0.036, rail);
    }
  }
}

function dormer(g, f, centre, w, y, top, end, skin = "siding") {
  const l = centre - w / 2, r = centre + w / 2;
  const a = f.point(l), b = f.point(r), c = f.point(r, -end), d = f.point(l, -end);
  const peak = top + w * 0.28;
  f.panel(l, r, y, top, skin);
  gable(g, g.face(a, b), top, peak, skin);
  g.wall(d, a, y, top, skin);
  g.wall(b, c, y, top, skin);
  g.quad(d, a, f.point(centre), f.point(centre, -end), top, peak, "shingles");
  g.quad(b, c, f.point(centre, -end), f.point(centre), top, peak, "shingles");
  lite(f, centre, y + 0.24, w * 0.61, top - y - 0.45, "pair");
}

function north(g, detail, n, road) {
  if (n === 342) {
    const f = front(g, 20.04, 91.96, 8.56);
    const [, right, , left] = shell(g, f, 10.14, 3.45, 1, "red", { blank: [1, 3], base: 0.69 });
    pitch(g, right, f.length, 3.45, 6.58, 0, "russet", "red");
    dormer(g, g.face(f.point(2.7, -0.48), f.point(6.2, -0.48)), 1.75, 3.5, 3.74, 5.18, 4);
    left.box(3.8, 4.41, 0, 7.68, -0.14, 0.21, "red");
    windows(left, 3.62, 1.36, 0.96, "sash", 5.36);
    windows(right, 1.27, 1.22, 1.5, "pair", 1.91, 7.96);
    windows(f, 1.27, 1.48, 2.08, "picture", 1.72, 6.65);
    windows(f, 0.19, 0.52, 1.31, "low", 1.72, 6.65);
    entry(g, detail, n, "divided");
    walk(g, n, 8.09, 8.0798, 1.18, 95.66);
    yard(road, [8.04, 100.72], [18.7, 100.72], [18.7, 96.84], [19.94, 96.84],
      [19.94, 100.72], [21.68, 101.44], [21.6, 104.54], [8.0064, 104.54]);
  } else if (n === 338) {
    const f = front(g, 15.53, 107.88, 7.76);
    shell(g, f, 16.72, 6.81, 2, "siding", { base: 1.19 });
    pitch(g, f, 16.72, 6.81, 7.96, 0.94, "roof");
    windows(f, 4.55, 1.34, 1.57, "pair", 1.91, 5.86);
    windows(f, 1.65, 1.43, 2.32, "bay", 1.91);
    windows(f, 0.36, 0.63, 1.54, "low", 1.91, 4.04);
    entry(g, detail, n, "glass", true);
    walk(g, n, 8.0015, 8.0028, 1.22, 114.03);
    yard(road, [7.9998, 105.29], [15.22, 105.29], [15.22, 107.8], [7.9961, 108.53]);
  } else if (n === 336) {
    const f = front(g, 19.7, 119.08, 9.04);
    shell(g, f, 16.31, 6.69, 2, "brown", { base: 0.93 });
    pitch(g, f, 16.31, 6.69, 8.27, 3.84, "shingles");
    windows(f, 4.49, 1.39, 1.48, "half", 1.64, 4.51, 7.21);
    windows(f, 1.53, 1.44, 1.79, "pair", 1.64, 4.51);
    windows(f, 0.21, 0.63, 1.47, "narrow", 1.64, 4.51);
    entry(g, detail, n, "storm", true);
    yard(road, [8.0456, 124.83], [17.87, 124.83], [17.87, 127.56], [19.65, 127.56],
      [19.65, 128.19], [36, 128.19], [36, 132], [15.22, 132], [15.22, 132.7], [8.086, 132.7]);
  } else if (n === 334) {
    const f = front(g, 15.4, 134.44, 8.56);
    shell(g, f, 18.36, 9.49, 3, "red", { base: 0.77 });
    pitch(g, f, 18.36, 9.49, 11.31, 4.1, "russet");
    balconies(g, detail, f, 2.03, 3.1, [3.64, 6.52]);
    for (const y of [4.35, 7.22]) windows(f, y, 1.47, 1.97, "light", 6.24);
    windows(f, 1.46, 1.56, 2.02, "wide", 2.03);
    entry(g, detail, n, "glass");
    walk(g, n, 8.1248, 8.1312, 1.23, 140.86);
  } else {
    const f = front(g, 20.73, 149.66, 12.7);
    const [, right, back] = shell(g, f, 8.03, 5.53, 2, "siding", { blank: [2] });
    pitch(g, right, 12.7, 5.53, 7.41, 3.88, "shingles");
    const wing = g.face(back.point(0, 8.03), back.point(13.71, 8.03));
    const [,, join] = shell(g, wing, 8.03, 4.07, 1, "siding", { open: 2 });
    join.panel(0, 1.01, -0.1, 4.07, "siding");
    join.stop(0, 1.01);
    pitch(g, wing, 8.03, 4.07, 5.33, 3.19, "shingles", "siding", 0.12);
    windows(f, 3.53, 1.32, 1.72, "half", 1.61, 4.59, 7.49, 10.73);
    windows(f, 0.97, 1.46, 1.95, "picture", 1.61, 4.59, 10.73);
    entry(g, detail, n, "wood", true);
    yard(road, [8.2194, 160.21], [16.46, 160.21], [16.46, 156.21], [18.49, 156.21],
      [18.49, 159.39], [20.6, 159.39], [20.6, 162.47], [36.66, 162.47],
      [36.62, 164.896], [10.993, 165.24], [11.067, 172.55], [8.2769, 172.55]);
  }
}

function conversions(g, detail, n, road) {
  if (n === 330) {
    const f = front(g, 19.54, 170.69, 8.28);
    const [,, back, side] = shell(g, f, 11.54, 6.63, 2, "red", { blank: [2], base: 1.08 });
    pitch(g, f, 11.54, 6.63, 8.94, 4.12, "russet");
    side.box(4.2, 4.94, -0.05, 9.27, -0.24, 0.18, "brown");
    const wing = g.face(back.point(1.12, 3), back.point(5.12, 3));
    shell(g, wing, 3, 5.97, 2, "siding", { open: 2 });
    wing.deck(0, 4, -3, 0, 5.97, "roof");
    windows(f, 4.32, 1.45, 1.73, "pair", 1.97, 6.37);
    windows(f, 1.54, 1.36, 2.27, "picture", 1.87);
    windows(f, 1.54, 1.36, 1.32, "sash", 6.94);
    windows(f, 0.27, 0.62, 1.34, "low", 1.87, 6.94);
    entry(g, detail, n, "porch", true);
    return;
  }
  const old = n === 328;
  const corner = n === 324;
  const [start, width, depth, y, peak] = old
    ? [183.05, 7.69, 8.45, 5.29, 9.16]
    : corner ? [215.46, 8.17, 10.14, 4.15, 8.12] : [199.73, 8.03, 10.22, 4.81, 8.67];
  const u = old ? 19.78 : corner ? 19.74 : 20.06;
  const f = front(g, u, start, width);
  const [,, back, left] = shell(g, f, depth, y, 1, "brown", { blank: [2, 3], base: 1.08 });
  pitch(g, f, depth, y, peak, 0, old ? "shingles" : "russet", old ? "siding" : "brown");
  windows(f, 1.59, 1.55, 2.35, old ? "wide" : "bay", 1.98);
  windows(f, 0.28, 0.63, 1.49, "basement", 1.98);
  windows(f, y + 0.52, 1.47, old ? 1.73 : 1.46, "pair", width / 2);
  if (!old) windows(f, y + 0.39, 1.06, 0.82, "single", 2, width - 2);
  windows(left, 1.81, 1.24, 0.91, "single", 1.47, 4.46, 8.01);
  windows(left, 0.28, 0.58, 1.31, "low", 1.47, 8.01);
  if (corner) dormer(g, left, 4.9, 3.41, 4.4, 6.26, 3.19, "siding");
  if (!old) left.box(6.49, 7.03, -0.05, peak + 0.07, -0.27, 0.14, "red");
  const { u: outer, v } = doors[n];
  const span = old ? 2.96 : corner ? 4.25 : 5.41;
  const begin = old ? 187.26 : corner ? 219.31 : 203.69;
  const porch = front(g, outer, begin, span);
  const porchY = old ? 3.43 : corner ? 3.46 : 3.87;
  shell(g, porch, u - outer, porchY, 1, "siding", { open: 2, blank: [1, 3], base: 0.88 });
  if (old) {
    gable(g, porch, porchY, 4.33, "siding");
    const p = porch.point, w = span / 2;
    g.quad(p(0, outer - u), p(0), p(w), p(w, outer - u), porchY, 4.33, "roof");
    g.quad(p(span), p(span, outer - u), p(w, outer - u), p(w), porchY, 4.33, "roof");
  } else {
    porch.deck(0, span, outer - u, 0, porchY, "shingles");
    windows(porch, 1.43, 1.52, corner ? 0.92 : 2.13, corner ? "porchGlass" : "wide", corner ? 0.76 : 1.45);
    if (corner) windows(porch, 1.43, 1.52, 0.92, "porchGlass", 3.48);
  }
  entry(g, detail, n, old ? "wood" : "divided");
  const extension = old ? 1.64 : corner ? 3.5 : 7.85;
  const out = old ? 1.21 : corner ? 0.72 : -3.45;
  const length = old ? 3.34 : corner ? 7.24 : 12.78;
  const wing = g.face(back.point(out, extension), back.point(out + length, extension));
  const wingTop = old ? 3.51 : corner ? 3.86 : 4.32;
  const [,, join] = shell(g, wing, extension, wingTop, 1, "siding", { open: 2 });
  if (out < 0) {
    join.panel(0, length + out - width, -0.1, wingTop, "siding");
    join.stop(0, length + out - width);
    join.panel(length + out, length, -0.1, wingTop, "siding");
    join.stop(length + out, length);
  }
  wing.deck(0, length, -extension, 0, wingTop, "roof");
  const pathU = outer - doors[n].depth - (doors[n].steps - 1) * stepRun;
  if (old) {
    yard(road, [8.3678, 192.08], [pathU - 1.4, 192.08], [pathU - 1.4, v - 0.77],
      [pathU, v - 0.77], [pathU, 192.08], [30.71, 191.22], [30.71, 197.42], [8.3926, 197.42]);
  } else if (corner) {
    yard(road, [8.5415, 225.12], [pathU - 1.4, 225.12], [pathU - 1.4, v - 0.83],
      [pathU, v - 0.83], [pathU, 225.12], [39.36, 224.88], [39.3, 228.27], [8.5586, 228.27]);
  } else {
    yard(road, [pathU - 1.39, v - 0.77], [pathU, v - 0.77], [pathU, 210.63378], [pathU - 1.39, 210.60167]);
  }
}

function atHickory(g, detail, n, path) {
  if (n === 311) {
    const f = front(g, -18.32, 319.56, 11.3);
    const [, right, , left] = shell(g, f, 13.94, 6.34, 2, "red", { blank: [1, 3], base: 0.71 });
    pitch(g, f, 13.94, 6.34, 9.68, 0, "shingles", "red");
    for (const side of [left, right]) {
      side.bays(0.04, 13.9, 3.57, 6.34, 4, 1, "siding", 0.038);
      windows(side, 1.63, 1.24, 1.37, "pair", 2.15, 8.43, 11.58);
    }
    windows(f, 1.34, 1.52, 2.35, "bay", 2.61, 8.62);
    windows(f, 4.39, 1.56, 1.43, "pair", 3.73, 7.55);
    windows(f, 0.18, 0.52, 1.4, "low", 2.61, 8.62);
    for (const x of [2.78, 4.68, 6.6, 8.5]) lite(f, x, 4.36, 0.33, 1.6, "shutter");
    f.panel(4.87, 6.42, 7.29, 7.69, "vent", 0.052);
    entry(g, detail, n, "porch");
    path.polygon([
      [-10.6495, 313.5], [-15.86048, 313.39426], [-15.87437, 314.57689], [-10.597, 314.7],
    ].map((q) => king.point(...q)), 0.019);
  } else if (n === 310) {
    const f = front(g, 21.98, 300.85, 12.65);
    const [, right] = shell(g, f, 8, 3.43, 1, "brown", { blank: [2], base: 0.92 });
    pitch(g, right, f.length, 3.43, 6.02, 0, "shingles");
    windows(f, 1.34, 1.5, 1.77, "pair", 1.25, 5.84, 8.29, 10.85);
    windows(f, 0.19, 0.58, 1.29, "basement", 1.25, 5.84, 8.29, 10.85);
    const rear = front(g, 29.98, 303.57, 9.47);
    const [, side] = shell(g, rear, 8.01, 6.23, 2, "red", { open: 0 });
    rear.bays(0, rear.length, 3.43, 6.23, 3, 1, "red");
    pitch(g, side, rear.length, 6.23, 9.23, 0, "russet", "red");
    lite(rear, 4.79, 4.66, 1.44, 1.29, "half");
    entry(g, detail, n, "divided");
    walk(g, n, 8.988, 8.9947, 1.26);
  } else if (n === 309) {
    const f = front(g, -15.82, 333.91, 10.36);
    const [, right] = shell(g, f, 11.02, 3.44, 1, "siding", { base: 0.52 });
    pitch(g, right, f.length, 3.44, 7.85, 0, "roof");
    dormer(g, f, 6.44, 4.24, 3.45, 5.78, 4.91);
    windows(f, 0.96, 1.61, 2.11, "picture", 2.27, 8.14);
    windows(right, 4.32, 1.35, 1.62, "half", 5.5);
    entry(g, detail, n, "storm");
    walk(g, n, -10.3667, -10.3245, 1.26);
  } else {
    const f = front(g, -19.59, 367.33, 27.29);
    const [, side] = shell(g, f, 14.47, 7.29, 2, "stone", { base: 0.16 });
    pitch(g, side, f.length, 7.29, 9.57, 7.11, "roof", "stone", 0.43);
    const mid = 367.33 - doors[n].v;
    const l = mid - 4.06, r = mid + 4.06;
    const peak = 8.58, y = 7.23;
    const end = g.face(f.point(l, 0.82), f.point(r, 0.82));
    gable(g, end, y, peak, "siding");
    end.box(0, end.length, y - 0.16, y, -0.79, 0, trim);
    g.quad(f.point(l, -4.3), f.point(l, 0.82), f.point(mid, 0.82), f.point(mid, -4.3), y, peak, "roof");
    g.quad(f.point(r, 0.82), f.point(r, -4.3), f.point(mid, -4.3), f.point(mid, 0.82), y, peak, "roof");
    for (const x of [mid - 2.52, mid + 2.52]) {
      balconies(g, detail, f, x, 2.76, [1.51, 4.43]);
      lite(f, x, 0.25, 1.47, 0.78, "basement");
    }
    for (const x of [1.73, 5.13, mid - 5.44, mid + 5.44, 21.92, 25.41]) {
      const single = Math.abs(Math.abs(x - mid) - 5.44) < 0.01;
      for (const y of [2.14, 5.04]) lite(f, x, y, single ? 1.01 : 1.94, 1.39, single ? "casement" : "wide");
      lite(f, x, 0.26, 1.39, 0.75, "narrow");
    }
    entry(g, detail, n, "entry");
    path.polygon([
      [-12.27087, 353.41451], [-12.16891, 355.27462], [-11.239, 355.29], [-11.1764, 353.42],
    ].map((q) => king.point(...q)), 0.019);
  }
}

let material;
export function kingHickoryFronts(key, data, group, edges, details, road, path) {
  if (!sites[key]) return data;
  kingConstruction(group, edges);
  if (!material) {
    const map = texture("art/KingHickory");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.78 });
  }
  const blocks = new Map();
  const result = kingLots(key, data, sites, (n) => {
    if (n === 351) return;
    const name = n > 311 ? "King north of Kings Landing" : "Hickory apartments";
    if (!blocks.has(name)) {
      const batch = () => frontageMesh(group, edges, { images, material });
      blocks.set(name, [batch(), batch()]);
    }
    const [g, detail] = blocks.get(name);
    const first = edges.length;
    if (n >= 332) north(g, detail, n, road);
    else if (n > 311) conversions(g, detail, n, road);
    else atHickory(g, detail, n, path);
    g.boundLot(first);
  });
  for (const [name, [g, detail]] of blocks) {
    g.finish(name);
    const railings = detail.finish(name + " railings");
    if (!railings) continue;
    railings.geometry.computeBoundingSphere();
    const { center, radius } = railings.geometry.boundingSphere;
    details.push((pos, phone) => {
      railings.visible = center.distanceToSquared(pos) < (radius + (phone ? 52 : 97)) ** 2;
    });
  }
  return result;
}
