import { awning, cap, face, p, paving, plane, plant, shop, split, upper, wall, youngWalk } from "./king-young-kit.js";

const iron = 0x342a27, pearl = 0xccc3ae, green = 0x2b453d;

export function waxonomy(g, detail) {
  const a = [-17.83, 634.35], b = [-17.83, 629.06], c = [-20.51, 626.34];
  const d = [-20.51, 616.08], e = [-39.86, 616.08], k = [-39.86, 634.35];
  const h = 7.18;
  const outer = shop(g, a, b, h, "buff", [
    [0.44, 2.43, "wax", 0.28, 2.68], [2.72, 4.84, "arch", 0.28, 2.68],
  ]);
  outer.panel(0.36, 4.98, 2.81, 3.63, "waxonomy", 0.046);
  const corner = shop(g, b, c, h, "buff", [[0.61, 3.18, "double", 0, 2.67, 0.47]]);
  corner.panel(0.47, 3.32, 2.81, 3.64, "tattoo", 0.045);
  const front = shop(g, c, d, h, "buff", [
    [0.47, 2.68, "frost", 0.29, 2.7], [2.92, 4.07, "shopDoor", 0, 2.71, 0.24],
    [4.44, 6.7, "arch", 0.29, 2.7], [7.28, 9.71, "arch", 0.28, 2.7],
  ]);
  front.panel(0.48, 6.7, 2.79, 3.61, "waxonomy", 0.045);
  const north = wall(g, d, e, h, "buff");
  const back = wall(g, e, k, h, "buff");
  for (const [f, l, r, centers] of [
    [outer, a, b, [1.43, 3.81]], [corner, b, c, [1.92]], [front, c, d, [1.44, 4, 6.43, 8.88]],
    [north, d, e, [1.9, 4.54, 7.18, 9.82, 14.5, 17.14]], [back, e, k, [2.9, 6.05, 11.2, 15.06]],
  ]) {
    const t = face(detail, l, r);
    for (const [i, x] of centers.entries())
      upper(f, t, x, 1.12, 4.41, 6.64, "ventWindow", 0x734332, i % 2 ? 0xe4d8ca : 0xfbf6ed);
    t.box(0.049, f.length - 0.049, 6.97, h + 0.08, -0.034, 0.112, iron);
  }
  north.panel(2.2, 4.15, 0.03, 2.86, "arch", 0.04);
  back.panel(6.21, 7.37, 0.02, 2.32, "service", 0.039);
  cap(g, [a, b, c, d, e, k], h);
  plant(g, -24.38, 620.69, 1.41, 2.44, h, 1.15);
  plant(g, -31.78, 629.28, 2.05, 2.44, h, 1.54);
  youngWalk(g, 614.96, [[-37.37, -18.97, 614.08, 613.765], [-18.97, -17.32, 613.765, 613.75]]);
  youngWalk(g, 616.08, [[-39.86, -37.37, 614.957, 614.96], [-37.37, -18.97, 614.96, 614.96],
    [-18.97, -17.32, 614.96, 614.96]]);
  paving(g, [[616.08, -20.51, -17.28], [624, -20.51, -16.95], [626.34, -20.51, -16.91],
    [629.06, -17.83, -16.87], [634.35, -17.83, -16.79]]);
}

export function optical(g, detail) {
  const a = [-17.52, 653.91], b = [-17.52, 634.35], c = [-39.86, 634.35], d = [-39.86, 653.91];
  const h = 7.79;
  const f = shop(g, a, b, h, "stone", [
    [0.4, 2.32, "optical", 0.38, 2.61], [2.53, 3.82, "shopDoor", 0, 2.61, 0.34],
    [4.04, 5.82, "optical", 0.38, 2.61], [6.14, 7.55, "darkDoor", 0, 2.59, 0.54],
    [7.93, 10.61, "barber", 0.31, 2.61], [10.87, 12.16, "shopDoor", 0, 2.61, 0.24],
    [12.51, 14.71, "studio", 0.34, 2.61], [15.12, 16.51, "darkDoor", 0, 2.63, 0.46],
    [16.77, 19.08, "smoke", 0.28, 2.63],
  ]);
  const trim = face(detail, a, b);
  for (const [l, r, sign] of [[0.3, 5.94, "super"], [6.04, 7.77, "piercd"],
    [7.84, 12.31, "headline"], [14.92, 19.28, "smokeTime"]]) {
    f.panel(l, r, 2.79, 3.66, sign, 0.061);
    trim.box(l, r, 2.731, 2.799, -0.004, 0.09, iron);
  }
  for (let j = 0; j < 7; j++)
    upper(f, trim, 1.26 + j * 2.24, 1.86, 4.28, 6.46, j === 1 ? "bay" : "office", 0x785d49);
  f.box(0.028, f.length - 0.028, 6.62, h + 0.09, -0.09, 0.245, "divider", iron, true);
  trim.box(7.81, 12.33, 3.69, 3.84, -0.015, 0.46, 0x99342e);
  wall(g, b, [-17.83, 634.35], h, "stone");
  wall(g, [-17.83, 634.35], c, h, "stone", 7.18);
  const rear = wall(g, c, d, h, "buff");
  wall(g, d, a, h, "stone");
  rear.panel(2.21, 3.38, 0.02, 2.27, "service", 0.03);
  rear.panel(14.48, 15.61, 0.02, 2.27, "service", 0.03);
  for (let i = 0; i < 5; i++) rear.panel(1.3 + i * 3.65, 3.08 + i * 3.65, 4.2, 6.26, "office", 0.037);
  cap(g, [a, b, c, d], h);
  plant(g, -26.27, 639.66, 2.18, 1.54, h, 1.02);
  plant(g, -30.08, 650.44, 2.32, 1.52, h, 1.04);
  paving(g, [[634.35, -17.52, -16.79], [635.79, -17.52, -16.8]], "walk", 0xfef7eb, 0.027);
  paving(g, [[635.79, -17.52, -17.36], [640.23, -17.52, -17.3]], "walk", 0xfef7eb, 0.028);
  paving(g, [[640.23, -17.52, -16.74], [653.91, -17.52, -16.52]], "walk", 0xfef7eb, 0.027);
  paving(g, [[653.91, -39.86, -16.52], [655.96, -39.86, -16.49]], "asphalt");
}

function steepRoof(g, f, length, reach, eave, ridge, hip) {
  const q = f.point, u = length / 2;
  const a = q(0), b = q(u), c = q(length);
  const d = q(0, -reach), e = q(u, -reach), h = q(length, -reach);
  g.quad(a, b, e, d, [eave, ridge], [ridge, eave], "shingles", 0x89e6c2);
  g.quad(b, c, h, e, [ridge, eave], [eave, ridge], "shingles", 0x89e6c2);
  for (const [l, r] of [[d, a], [c, h]]) g.wall(l, r, eave - 0.04, eave, "black");
  for (const [l, r] of [[a, b], [h, e]]) g.wall(l, r, eave - 0.04, [ridge, eave], hip);
  for (const [l, r] of [[b, c], [e, d]]) g.wall(l, r, eave - 0.04, [eave, ridge], hip);
}

export function roost(g, detail) {
  const a = [-17.4, 666.81], b = [-17.4, 655.96], c = [-26.78, 655.96], d = [-26.78, 666.81];
  const f = shop(g, a, b, 6.34, "whiteBrick", [
    [0.87, 2.01, "sash", 0.67, 2.51], [4.3, 5.67, "darkDoor", 0, 2.57, 0.263],
    [7.89, 9.07, "sash", 0.68, 2.52],
  ]);
  const front = face(detail, a, b);
  for (const u of [1.42, 4.96, 8.49]) upper(f, front, u, 1.22, 4.04, 5.63, "house", green);
  f.panel(3.24, 6.97, 2.72, 3.8, "roost", 0.043);
  front.box(0.03, f.length - 0.03, 6.09, 6.37, -0.018, 0.204, green);
  wall(g, b, c, 6.34, "whiteBrick");
  const end = wall(g, d, a, 6.34, "whiteBrick");
  const t = face(detail, d, a);
  for (const x of [2.68, 6.75]) {
    upper(end, t, x, 1.11, 4.03, 5.66, "house", green);
    end.panel(x - 0.57, x + 0.57, 0.44, 2.42, "sash", 0.039);
  }
  end.panel(4.22, 5.16, 6.81, 8.02, "sash", 0.035);
  steepRoof(g, end, end.length, 10.85, 6.38, 9.12, "whiteBrick");
  const i = [-26.78, 657.84], j = [-36.76, 657.84], k = [-36.76, 664.03], l = [-26.78, 664.03];
  wall(g, c, i, 6.34, "whiteBrick");
  wall(g, l, d, 6.34, "whiteBrick");
  wall(g, i, j, 6.22, "whiteBrick");
  const rear = wall(g, j, k, 6.22, "whiteBrick");
  wall(g, k, l, 6.22, "whiteBrick");
  steepRoof(g, rear, 6.19, 9.98, 6.26, 8.72, "whiteBrick");
  const roof = plane(g);
  for (const z of [656.85, 665.85]) roof.box(-22.71, -21.78, 8.09, 9.9, z - 0.28, z + 0.28, "whiteBrick", "whiteBrick", true);
  roof.box(-36.49, -26.97, 6.59, 6.736, 663.47, 663.52, "black", "black", true);
  roof.box(-36.49, -26.97, 8.09, 8.197, 661.63, 661.68, "black", "black", true);
  g.quad(p(-36.58, 663.54), p(-26.88, 663.54), p(-26.88, 661.61), p(-36.58, 661.61),
    6.72, 8.252, "solar");
  for (const x of [-36.41, -33.61, -30.81, -28.01]) {
    roof.box(x, x + 0.124, 0.018, 3.74, 666.38, 666.5, "timber", "timber", true);
    roof.stop(x, x + 0.124, 666.44, 0.07, -0.05, 3.76);
  }
  roof.box(-36.55, -27.73, 3.63, 3.79, 664.02, 666.67, "siding", "siding", true);
  paving(g, [[655.96, -17.4, -16.49], [666.81, -17.4, -16.35]]);
  paving(g, [[664.03, -36.76, -26.78], [666.81, -36.76, -26.78]], "deck");
  paving(g, [[666.81, -40.31, -16.35], [668.75, -40.31, -16.31]], "asphalt");
  paving(g, [[668.75, -40.31, -24.64], [673.21, -40.31, -24.64]], "asphalt", 0xf4f3f1, 0.023);
  paving(g, [[673.21, -40.31, -16.26], [675.82, -40.31, -16.22]], "asphalt");
}

function barFace(g, detail, a, b, n, door, signs, shade) {
  const f = face(g, a, b), t = face(detail, a, b), step = f.length / n;
  const fill = Array.from({ length: n }, (_, j) => {
    const x = step * (j + 0.5), w = step * (j === door ? 0.31 : 0.264);
    return [x - w, x + w, j === door ? "pubEntry" : "pubGlass", j === door ? 0 : 0.57, 2.84, j === door ? 0.56 : 0.13];
  });
  shop(g, a, b, 3.23, "orange", fill);
  for (let i = 0; i <= n; i++) {
    const u = i * step;
    const x = i === n ? f.length : fill[i][0], l = i === 0 ? 0 : fill[i - 1][1];
    t.box(l + 0.008, x - 0.008, -0.04, 0.84, -0.005, 0.049, "black");
    if (i < n && i > 0) {
      f.panel(u - 0.23, u + 0.23, 1.73, 2.37, "lamp", 0.038);
      t.box(x - 0.12, x + 0.025, 0.835, 3.16, -0.02, 0.124, "black", iron, true);
    }
  }
  f.panel(0, f.length, 3.23, 4.37, 0x115964);
  for (const [u, width, key] of signs) f.panel(u, u + width, 3.28, 4.28, key, 0.034);
  for (const y of [3.14, 4.32]) t.box(0.03, f.length - 0.03, y, y + 0.115, -0.017, 0.16, iron);
  split(f, 0, f.length, 4.37, 7.65, "stucco");
  for (let i = 0; i <= n; i++) {
    const x = 0.11 + i * (f.length - 0.22) / n;
    if (shade.some((u) => Math.abs(u - x) < 1.73)) continue;
    t.box(x - 0.078, x + 0.078, 4.365, 7.626, -0.014, 0.085, "black");
  }
  for (const x of shade) {
    f.panel(x - 1.64, x + 1.64, 4.65, 6.86, "bay", 0.048);
    awning(g, f, x - 1.83, x + 1.83, 6.34, 7.08, 0.79, "stripe", "stripe");
  }
  t.box(0.015, f.length - 0.015, 7.49, 7.71, -0.008, 0.16, iron);
  return f;
}

export function pub(g, detail) {
  const a = [-17.16, 694.9], b = [-17.16, 675.82], c = [-40.31, 675.82], d = [-40.31, 694.9];
  const f = barFace(g, detail, a, b, 5, 2, [[0.49, 4.58, "pub"], [6.48, 6.22, "ribbon"], [14.14, 4.53, "pub"]], [4.31, 14.53]);
  const m = [-34.23, 694.9];
  barFace(g, detail, m, a, 4, 1, [[0.52, 4.69, "pub"], [5.9, 5.54, "ribbon"], [12, 4.61, "pub"]], [3.5, 8.5, 13.52]);
  wall(g, b, c, 7.65, "render");
  wall(g, c, d, 7.65, "render");
  wall(g, d, m, 7.65, "render");
  cap(g, [a, b, c, d], 7.65);
  steepRoof(g, f, 8.66, 17.07, 7.69, 9.93, "stucco");
  const t = face(detail, a, b);
  t.box(4.248, 4.388, 7.61, 9.874, -0.04, 0.07, iron);
  for (const x of [2.22, 6.42]) t.box(x - 0.06, x + 0.06, 7.63, 8.71, -0.04, 0.07, iron);
  const blade = detail.face(f.point(8.37), f.point(8.37, 1.73));
  blade.box(0.21, 1.61, 4.19, 6.14, -0.045, 0.045, "pubBlade", iron, true);
  blade.panel(1.61, 0.21, 4.19, 6.14, "pubBlade", -0.071);
  blade.box(-0.01, 1.71, 6.12, 6.22, -0.041, 0.041, iron, iron, true);
  plant(g, -33.64, 678.09, 2.34, 1.65, 7.65, 0.82);
  plant(g, -26.82, 682.49, 2.27, 1.65, 7.65, 1.42);
  paving(g, [[675.82, -17.16, -16.22], [694.9, -17.16, -15.974]]);
  for (const [l, r, z, h] of [[-40.31, -31.7, 696.29, 696.18], [-31.7, -22.83, 696.18, 697.45],
    [-22.83, -15.94, 697.45, 697.51]]) {
    g.quad(p(l, 694.9), p(l, z), p(r, h), p(r, 694.9), 0.025, 0.025, "walk");
  }
}
