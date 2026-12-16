import { awning, cap, face, p, paving, plane, plant, shop, split, upper, wall, youngWalk } from "./king-young-kit.js";
import { caesar, porch } from "./king-young-grade.js";

const dark = 0x31292a, milk = 0xe4e0d1;

export function mcphails(g, detail) {
  const a = [9.51, 616.27], b = [9.51, 633.94], c = [25.38, 633.94], d = [25.38, 616.27];
  const f = shop(g, a, b, 6.97, "red", [
    [0.42, 4.1, "mcShow", 0.36, 2.96], [4.45, 8.21, "mcShow", 0.36, 2.96],
    [8.55, 11.19, "double", 0, 2.96, 0.88], [11.58, 16.95, "mcShow", 0.36, 2.96],
  ]);
  const t = face(detail, a, b);
  for (const x of [2.43, 6.7, 10.97, 15.24]) upper(f, t, x, 3.82, 4.83, 6.29, "clerestory", milk);
  f.panel(0.2, 17.35, 3.58, 4.85, "mc", 0.092);
  awning(g, f, 0.18, 17.38, 3.06, 3.71, 1.86, "canopy", "valance", 0.212);
  t.box(0.018, f.length - 0.018, 6.75, 7.09, -0.1, 0.098, dark);
  const blade = detail.face(f.point(16.98), f.point(16.98, 1.34));
  blade.box(0, 1.29, 5.08, 6.26, -0.078, 0.078, "bright", dark, true);
  blade.panel(1.29, 0, 5.08, 6.26, "bright", -0.099);
  const north = wall(g, d, a, 6.97, "red");
  for (let x = 2.7; x < 13.6; x += 4.08) north.panel(x - 1.49, x + 1.49, 4.76, 6.24, "clerestory", 0.033);
  const rear = wall(g, c, d, 6.97, "red");
  rear.panel(4.6, 6.81, 0.025, 2.74, "double", 0.028);
  rear.panel(12.51, 13.65, 0.022, 2.42, "service", 0.028);
  wall(g, b, c, 6.97, "red", 3.78);
  cap(g, [a, b, c, d], 6.97, "walk", 0xfff7e6);
  plant(g, 23.82, 619.7, 1.04, 1.42, 6.97, 0.64);
  youngWalk(g, 614.546, [[4.59, 13.01, 613.697, 613.68], [13.01, 23.4, 613.68, 613.432]]);
  youngWalk(g, 616.27, [[4.59, 13.01, 614.546, 614.546], [13.01, 23.4, 614.546, 614.546],
    [23.4, 25.38, 614.546, 614.538]]);
  paving(g, [[616.27, 4.62, 9.51], [624.84, 4.92, 9.51], [633.94, 4.9, 9.51]]);
  paving(g, [[616.27, 25.38, 29.08], [617.65, 25.38, 29.08], [633.94, 25.38, 29.08]], "asphalt");
}

function bistro(g, trim, x, s, cover) {
  const h = caesar.y;
  const f = plane(trim);
  f.box(x - 0.43, x + 0.43, h + 0.7, h + 0.775, s - 0.39, s + 0.39, "black", "deck", true);
  f.box(x - 0.079, x + 0.079, h - 0.035, h + 0.73, s - 0.069, s + 0.069, dark, dark, true);
  for (const sign of [-1, 1]) {
    const k = x + 0.751 * sign;
    f.box(k - 0.21, k + 0.21, h + 0.4, h + 0.46, s - 0.21, s + 0.21, "black", "deck", true);
    for (const d of [-0.174, 0.174]) {
      f.box(k - 0.17, k + 0.17, h - 0.016, h + 0.421, s + d - 0.019, s + d + 0.019, dark, dark, true);
    }
    const r = k + sign * 0.19;
    f.box(r - 0.027, r + 0.027, h + 0.45, h + 0.96, s - 0.216, s + 0.216, "black", "black", true);
  }
  g.collision(p(x - 0.65, s), p(x + 0.65, s), 0.367, -0.04, h + 0.96);
  if (!cover) return;
  const a = plane(g);
  a.box(x - 0.04, x + 0.04, h - 0.02, h + 2.71, s - 0.04, s + 0.04, dark, dark, true);
  const q = (i, r) => p(x + r * Math.cos(Math.PI * i / 4), s - r * Math.sin(Math.PI * i / 4));
  for (let i = 0; i < 8; i++) {
    g.quad(q(i, 1.18), q(i + 1, 1.18), q(i + 1, 0.04), q(i, 0.04), h + 2.25, h + 2.66, "black");
    g.quad(q(i + 1, 1.18), q(i, 1.18), q(i, 0.04), q(i + 1, 0.04), h + 2.222, h + 2.632, dark);
    g.wall(q(i, 1.18), q(i + 1, 1.18), h + 2.222, h + 2.25, dark);
  }
}

function terrace(g, detail) {
  const { north, south, west, east, y } = caesar;
  const a = [west, north], b = [west, south - 0.99], c = [west + 0.99, south];
  const d = [east, south], e = [east, north];
  cap(g, [a, b, c, d, e], y, "deck", 0xf4debd);
  for (const [u, v] of [[a, b], [b, c], [c, d], [d, e]]) {
    const f = face(g, u, v);
    f.panel(0, f.length, -0.053, y, "black");
    const start = u === a ? 1.38 : 0, n = Math.ceil((f.length - start) / 1.35);
    f.box(start + 0.059, f.length - 0.059, 1.055, 1.117, -0.055, 0.022, dark, dark, true);
    f.stop(start, f.length, 0, 0.06, -0.04, 1.12);
    for (let j = 0; j < n; j++) {
      const x = start + (f.length - start) * j / n;
      f.box(x - 0.031, x + 0.031, y - 0.014, 1.071, -0.041, 0.017, dark, dark, true);
    }
  }
  for (const [x, s, canopy] of [[9.2, 645.29, true], [12.13, 645.02, false],
    [15.02, 645.25, true], [17.66, 645.02, false], [11.88, 647.12, false], [17.54, 647.12, false]])
    bistro(g, detail, x, s, canopy);
}

export function caesarBar(g, detail) {
  const a = [5.57, 633.94], b = [5.57, 643.58], c = [34.19, 643.58], d = [34.19, 633.94];
  const f = shop(g, a, b, 4.92, "black", [
    [0.45, 5.12, "barRoll", 0.26, 2.98], [5.49, 7.53, "barEntry", 0, 3.01, 0.42],
    [7.8, 9.32, "gilded", 0.26, 2.98],
  ]);
  f.panel(0, 9.64, 3.14, 4.89, "caesar", 0.045);
  const trim = face(detail, a, b);
  for (let x = 0.86; x < 9.4; x += 1.93) {
    trim.box(x - 0.025, x + 0.025, 4.94, 5.011, -0.16, 0.33, dark, dark, true);
    trim.box(x - 0.04, x + 0.04, 4.77, 4.97, -0.17, -0.09, dark, dark, true);
    trim.box(x - 0.112, x + 0.112, 4.83, 4.968, 0.206, 0.401, dark, dark, true);
  }
  awning(g, f, 0.51, 5.04, 2.925, 3.136, 0.414, "awning", "awning", 0.116);
  wall(g, [9.51, 633.94], a, 3.78, "cedar");
  wall(g, d, [25.38, 633.94], 3.78, "cedar");
  const front = wall(g, b, c, 3.78, "cedar");
  front.panel(11.73, 12.91, 0.14, 2.37, "darkDoor", 0.039);
  const rear = wall(g, c, d, 3.78, "red");
  rear.panel(5.63, 6.84, 0.02, 2.33, "service", 0.037);
  cap(g, [a, b, c, d], 3.78, "shingles");
  const k = [18.49, 643.58], l = [18.49, 633.94];
  g.wall(p(...b), p(...k), 3.78, 4.82, "cedar");
  g.wall(p(...k), p(...l), 3.78, [3.841, 4.82], "cedar");
  g.quad(p(...a), p(...b), p(...k), p(...l), [3.841, 4.82], [4.82, 3.841], "shingles");
  f.panel(9.64, 0, [4.82, 3.841], 4.92, "black", -0.098);
  f.deck(0, 9.64, -0.1, 0.071, 4.92, dark);
  plant(g, 20.98, 637.19, 1.05, 1.21, 3.78, 1.19);
  plant(g, 16.53, 640.49, 0.84, 1.29, 4.29, 1.35);
  paving(g, [[633.94, 4.88, 5.57], [643.58, 4.92, 5.57]]);
  paving(g, [[643.58, 4.92, 6.74], [648.16, 4.92, 6.74]]);
  paving(g, [[643.58, 6.74, 34.2], [648.13, 6.74, 34.2]], "asphalt");
  paving(g, [[648.13, 14.78, 34.2], [652.67, 14.82, 34.2]], "asphalt", 0xefeeeb, 0.023);
  paving(g, [[652.67, 4.92, 34.2], [655.68, 4.92, 34.2]], "asphalt");
  terrace(g, detail);
}

export function midnightRun(g, detail) {
  const a = [8.3, 655.68], b = [8.3, 672.31], c = [25.42, 672.31], d = [25.42, 662.2];
  const e = [37.58, 662.2], k = [37.58, 655.68];
  const f = shop(g, a, b, 4.49, "divider", [
    [0.37, 2.45, "frost", 0.35, 2.77], [2.7, 3.93, "shopDoor", 0, 2.78, 0.29],
    [4.28, 5.62, "shopDoor", 0, 2.78, 0.18], [5.9, 7.92, "cafe", 0.32, 2.78],
    [8.28, 11.15, "cafe", 0.29, 2.79], [11.32, 12.4, "darkDoor", 0, 2.81, 0.27],
    [12.68, 13.86, "shopDoor", 0, 2.83, 0.36], [14.03, 16.26, "pizza", 0.34, 2.79],
  ]);
  for (const [l, r, skin] of [[0.34, 4.06, "art"], [7.85, 12.45, "midnight"], [12.64, 16.25, "fratello"]])
    f.panel(l, r, 2.96, 3.89, skin, 0.061);
  const t = face(detail, a, b);
  awning(g, f, 7.85, 12.43, 2.714, 2.967, 0.68, "awning", "awning", 0.133);
  t.box(0.018, f.length - 0.018, 4.32, 4.515, -0.094, 0.093, 0x765d50);
  const side = wall(g, b, c, 4.49, "divider");
  side.panel(0.35, 4.03, 0.71, 2.69, "pizza", 0.039);
  side.panel(0.66, 3.76, 2.97, 3.64, "salad", 0.04);
  wall(g, c, d, 4.49, "red");
  const rear = wall(g, d, e, 4.49, "red");
  rear.panel(9.19, 10.41, 0.036, 2.31, "service", 0.037);
  wall(g, e, k, 4.49, "red");
  wall(g, k, a, 4.49, "red");
  cap(g, [a, b, c, d, e, k], 4.49, "roof");
  const i = [8.77, 657.86], j = [8.77, 666.98], m = [25.42, 666.98], n = [25.42, 657.86];
  const upperFace = wall(g, i, j, 8.72, "siding", 4.49);
  const trim = face(detail, i, j);
  for (const x of [1.26, 3.47, 5.68, 7.89]) upper(upperFace, trim, x, 1.24, 5.13, 7.36, "house", milk);
  trim.box(-0.043, 9.17, 8.31, 8.72, -0.033, 0.17, 0x783832);
  g.wall(p(...j), p(...m), 4.49, [6.96, 8.72], "siding");
  g.wall(p(...n), p(...i), 4.49, [8.72, 6.96], "siding");
  wall(g, m, n, 6.96, "siding", 4.49);
  g.quad(p(...i), p(...j), p(...m), p(...n), 8.72, 6.96, "roof");
  plane(g).box(16.48, 17.17, 4.45, 7.92, 667.12, 667.81, "buff", "buff", true);
  paving(g, [[655.68, 4.92, 8.3], [672.31, 4.92, 8.3]]);
  paving(g, [[662.2, 25.42, 37.58], [672.31, 25.42, 37.58]], "asphalt");
}

function hip(g, x, z, u, v, height, rise, inset) {
  const q = (d) => [p(x + d, z + d), p(x + d, v - d), p(u - d, v - d), p(u - d, z + d)];
  const a = q(0), b = q(inset);
  for (let j = 0; j < 4; j++) {
    const k = (j + 1) % 4;
    g.quad(a[j], a[k], b[k], b[j], height, height + rise, "shingles");
    g.wall(a[j], a[k], height - 0.21, height, "render", 0xfff9f1);
  }
  g.cap(b, height + rise, "slate");
}

function dormer(g, f, x) {
  const q = f.point;
  const a = q(x - 1.51, 0.084), b = q(x + 1.51, 0.084), c = q(x, 0.084);
  const d = q(x - 1.51, -2.37), e = q(x + 1.51, -2.37), k = q(x, -2.37);
  g.wall(a, c, 7.51, [9.67, 8.81], "siding");
  g.wall(c, b, 7.51, [8.81, 9.67], "siding");
  g.wall(d, a, 7.51, 8.81, "siding");
  g.wall(b, e, 7.51, 8.81, "siding");
  g.quad(a, c, k, d, [8.81, 9.67], [9.67, 8.81], "shingles");
  g.quad(c, b, e, k, [9.67, 8.81], [8.81, 9.67], "shingles");
  g.wall(e, d, 7.51, 8.81, "siding");
  g.wall(e, k, 8.81, [9.67, 8.82], "siding");
  g.wall(k, d, 8.81, [8.82, 9.67], "siding");
  f.deck(x - 1.51, x + 1.51, 0.084, -0.02, 7.51, milk);
  f.panel(x - 0.72, x + 0.72, 7.67, 8.78, "sashPair", 0.112);
}

function coveredPorch(g, detail) {
  const { r, start, end, tread, y } = porch;
  const t = plane(g);
  for (const [a, b, h] of [[r - 2 * tread, r - tread, 0.155], [r - tread, r, 0.285], [r, 17.82, y]]) {
    t.deck(a, b, start, end, h, "walk");
    t.panel(a, b, -0.05, h, "stone", end);
    t.panel(b, a, -0.05, h, "stone", start);
    g.wall(p(a, start), p(a, end), -0.06, h, "stone");
  }
  for (const s of [start + 0.18, end - 0.18]) {
    t.box(r + 0.06, r + 0.38, y - 0.01, 3.37, s - 0.132, s + 0.132, "siding", "siding", true);
    g.collision(p(r + 0.19, s), p(17.82, s), 0.122, 0, 3.39);
    const rail = plane(detail);
    rail.box(r + 0.32, 17.82, y + 0.819, y + 0.89, s - 0.05, s + 0.05, milk, milk, true);
    for (let i = 0; i < 11; i++) {
      const u = r + 0.5 + i * 0.174;
      rail.box(u - 0.021, u + 0.021, y - 0.004, y + 0.836, s - 0.02, s + 0.02, milk, milk, true);
    }
  }
  t.box(r - 0.07, 17.85, 3.29, 3.56, start - 0.13, end + 0.13, "siding", "siding", true);

}

export function rebel(g, detail) {
  const a = [17.82, 677.77], b = [17.82, 690.19], c = [26.45, 690.19];
  const d = [26.45, 691.39], e = [43.51, 691.39], j = [43.51, 681.58];
  const k = [30.16, 681.58], m = [30.16, 677.77];
  const front = wall(g, a, b, 7.54, "siding"), t = face(detail, a, b);
  for (const x of [1.45, 4.57, 8.12, 10.96]) {
    upper(front, t, x, 1.34, 4.25, 6.53, "house", milk);
    if (x < 6 || x > 10) upper(front, t, x, 1.62, 0.83, 2.86, "record", milk);
  }
  front.panel(7.28, 8.91, porch.y, 2.94, "porch", 0.031);
  front.panel(5.5, 6.45, 1.28, 2.19, "rebel", 0.054);
  front.panel(9.22, 9.71, 1.57, 2.08, "number", 0.047);
  coveredPorch(g, detail);
  const side = wall(g, b, c, 7.54, "red"), trim = face(detail, b, c);
  for (const x of [1.73, 5.96]) {
    upper(side, trim, x, 1.15, 4.25, 6.38, "sash", milk);
    upper(side, trim, x, 1.14, 0.91, 2.81, "sash", milk);
  }
  wall(g, c, d, 6.46, "red");
  const wing = wall(g, d, e, 6.46, "red");
  wing.panel(0.43, 1.61, 0.018, 2.53, "woodDoor", 0.038);
  for (const x of [2.31, 4.3, 7.01, 10.97, 13.48, 15.9]) {
    wing.panel(x - 0.52, x + 0.52, 3.64, 5.56, "sash", 0.045);
    wing.panel(x - 0.49, x + 0.49, 0.66, 2.58, "sash", 0.033);
  }
  wall(g, e, j, 6.46, "red");
  wall(g, j, k, 6.46, "red");
  wall(g, k, m, 7.54, "red");
  const north = wall(g, m, a, 7.54, "red");
  for (const x of [2.09, 5.27, 8.57, 10.31])
    north.panel(x - 0.61, x + 0.61, 4.12, 6.39, "sash", 0.033);
  wall(g, c, [30.16, 690.19], 7.54, "red", 6.46);
  wall(g, [30.16, 690.19], k, 7.54, "red", 6.46);
  hip(g, 17.82, 677.77, 30.16, 690.19, 7.75, 2.37, 3.8);
  hip(g, 26.45, 681.58, 43.51, 691.39, 6.67, 2.37, 4.08);
  dormer(g, front, 5.95);
  dormer(g, side, 5.79);
  const roof = plane(g);
  roof.box(27.08, 27.76, 7.52, 10.09, 680.09, 680.77, "red", "red", true);
  paving(g, [[672.31, 4.92, 37.58], [677.77, 4.92, 37.58]], "asphalt", 0xf9f6ef, 0.023);
  paving(g, [[677.77, 4.92, 17.82], [684.08, 4.92, 17.82]], "asphalt");
  paving(g, [[684.08, 4.92, 14.74], [687.52, 4.92, 14.74]], "walk", 0xffd7c2, 0.028);
  paving(g, [[687.52, 4.92, 14.75], [690.08, 4.92, 10.33], [694.66, 5.3, 6.01]]);
  paving(g, [[690.19, 19.03, 20.23], [696.19, 18.43, 19.63]]);
  paving(g, [[691.39, 26.62, 27.86], [696.02, 26.58, 27.77]]);
}
