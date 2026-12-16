import { point, pads, springSteps, youngSteps } from "./king-central-fronts-grade.js";
import {
  apron,
  bays,
  boxRing,
  gable,
  hip,
  iron,
  light,
  plinth,
  rail,
  sash,
  shell,
  walls,
} from "./king-central-fronts-kit.js";

function porch(g, t, p, finish, trim) {
  const { wall, lip, left: n, right: s, start, end, run, rise, steps } = p;
  const top = 0.031 + steps * rise;
  plinth(g, wall + 0.006, lip, n, s, -0.04, top, finish, trim);
  for (let j = 1; j < steps; j++) {
    const edge = lip + j * run;
    const f = g.face(point(edge, end), point(edge, start));
    f.panel(0, f.length, -0.035, top - j * rise, finish);
    f.deck(0, f.length, -run, 0, top - j * rise, trim);
    for (const side of [start, end]) {
      const base = point(edge - run, side),
        outer = point(edge, side);
      const [a, b] = side === end ? [base, outer] : [outer, base];
      g.wall(a, b, -0.035, top - j * rise, finish);
    }
  }
  const nose = lip + (steps - 1) * run;
  for (const [a, b] of [
    [n, start],
    [end, s],
  ]) {
    g.collision(point(lip, a), point(lip, b), 0.035, -0.1, top + 0.94);
  }
  for (const side of [n, s]) g.collision(point(wall, side), point(lip, side), 0.035, -0.12, top + 0.94);
  for (const side of p === springSteps ? [start, (start + end) / 2, end] : [start, end]) {
    const f = t.face(point(lip, side), point(nose, side));
    if (p === youngSteps || (side !== start && side !== end)) {
      const paint = p === youngSteps ? iron : 0x85372c;
      for (const u of [0, f.length]) {
        const y = u ? 0.031 + rise : top;
        f.box(u - 0.028, u + 0.028, y - 0.03, y + 0.847, -0.024, 0.024, paint, paint, true);
      }
      const a = top + 0.857,
        b = rise + 0.888;
      const l = f.point(0, -0.036),
        r = f.point(f.length, -0.036);
      const L = f.point(0, 0.036),
        R = f.point(f.length, 0.036);
      t.quad(L, R, r, l, [a, b], [b, a], paint);
      t.wall(L, R, [a - 0.062, b - 0.062], [b, a], paint);
      t.wall(r, l, [b - 0.062, a - 0.062], [a, b], paint);
    }
    f.stop(0, f.length, 0, 0.032, -0.2, top + 0.91);
  }
  return top;
}

function brackets(f, xs, y) {
  for (const x of xs) {
    f.box(x - 0.076, x + 0.076, y - 0.51, y - 0.06, 0, 0.138, "cedar");
    f.box(x - 0.1, x + 0.1, y - 0.21, y - 0.008, 0.14, 0.353, "cedar");
  }
}

export function central(g, t, road, path) {
  const ring = boxRing(-29.89, -19.68, 478.43, 490.7);
  const [rear, side, f, north] = walls(g, ring, -0.048, 6.46, "mottle");
  hip(g, -29.89, -19.68, 478.43, 490.7, 6.46, 9.02, 0xbfc3cc, light, 0.4);
  const cornice = t.face(f.point(0), f.point(f.length));
  f.box(-0.13, f.length + 0.13, 6.03, 6.43, 0, 0.255, "plinth", light);
  f.panel(0, f.length, 0.025, 0.28, "baseBrick", 0.013);
  for (const y of [0.87, 3.96]) {
    for (const x of [2.06, 10.23]) sash(f, x, y, 1.28, 1.88, "cream", undefined, cornice);
    for (const face of [side, north]) {
      bays(face, 3, y, 1.77, "sash", 1.04);
      face.box(
        -0.09,
        face.length - 0.008,
        y === 0.87 ? 0.18 : 6.04,
        y === 0.87 ? 0.29 : 6.422,
        0,
        0.122,
        y === 0.87 ? "stone" : "plinth",
      );
    }
    bays(rear, 3, y, 1.55, "cream");
  }
  for (const x of [5.43, 6.78]) sash(f, x, 3.96, 0.86, 1.88, "cream", undefined, cornice);
  f.panel(5.06, 7.21, 0.038, 3.13, "navy", 0.034);
  f.panel(0.54, 0.92, 1.59, 1.84, "n115", 0.026);
  f.panel(11.4, 11.78, 1.59, 1.84, "n117", 0.026);
  const pediment = g.face(f.point(4.12, 0.32), f.point(8.15, 0.32));
  gable(g, pediment, 1.4, 6.585, 7.86, "buff", 0xb5b6bf, light, 0.158);
  brackets(cornice, [0.51, 3.53, 5.13, 7.12, 8.78, 11.7], 6.03);
  for (const x of [0.135, 12.14]) cornice.box(x - 0.04, x + 0.04, 0.15, 6.032, 0, 0.085, light);
  const wing = boxRing(-32.12, -29.904, 479.14, 495.21);
  const [, end] = shell(g, wing, 2.89, "cedar");
  end.panel(0.42, 1.81, 0.01, 2.49, "service", 0.025);
  const porch = g.face(point(-25.62, 495.21), point(-25.62, 490.72));
  porch.box(0, porch.length, 2.54, 2.925, -4.278, 0.05, "cedar", iron, true);
  for (const x of [0.13, 4.34]) {
    porch.box(x - 0.082, x + 0.082, 0, 2.54, -0.16, 0, 0x644033, undefined, true);
    porch.stop(x, x, -0.08, 0.103, -0.2, 2.54);
  }
  apron(path, pads.central);
  apron(path, pads.centralSide);
}

export function spring(g, t, road, path) {
  const p = springSteps;
  const [, side, f, side2] = shell(g, boxRing(-35.67, p.wall, 496.33, 503.65), 3.71, "red");
  const top = porch(g, t, p, "cedar", 0x79503f);
  f.panel(0.85, 4.21, top + 0.89, top + 2.37, "shop", 0.032);
  f.panel(4.58, 5.89, top, top + 2.46, "blackDoor", 0.032);
  f.panel(6.1, 6.52, top + 1.64, top + 1.94, "n113", 0.025);
  bays(side, 4, 1.16, 1.65, "single");
  bays(side2, 3, 1.17, 1.6, "single");
  for (const [a, b] of [
    [496.51, 496.87],
    [503.12, 503.47],
  ]) {
    plinth(g, p.lip - 0.37, p.lip + 0.017, a, b, -0.03, 3.59, "red");
    g.collision(point(p.lip - 0.37, (a + b) / 2), point(p.lip, (a + b) / 2), 0.19, -0.12, 3.55);
  }
  f.box(0, f.length, 3.41, 3.709, 0.009, 2.34, "board", light);
  const end = g.face(point(-35.67, 503.65), point(-21.88, 503.65));
  gable(g, end, 7.32, 3.71, 7.94, "board", 0xbfc4d3, light, 0.29);
  const attic = g.face(point(-23.6, 502.14), point(-23.6, 497.9));
  attic.box(0, attic.length, 4.66, 6.63, -3.45, 0, "board", "board");
  attic.panel(0.39, 3.85, 4.86, 6.49, "row", 0.025);
  gable(g, attic, 3.68, 6.63, 7.63, "board", 0xc3c9ca, light, 0.16);
  for (const side of [496.68, 503.31])
    rail(t.face(point(p.wall, side), point(p.lip - 0.39, side)), 0, 1.7, top, 0.87);
  apron(path, pads.spring);
  apron(road, pads.springDrive);
}

export function young(g, t, road, path) {
  const p = youngSteps;
  const [rear, side, f, north] = walls(g, boxRing(-36.52, p.wall, 589.3, 598.49), -0.048, 7.01, "buff");
  hip(g, -36.52, p.wall, 589.3, 598.49, 7.01, 10.16, 0x915950, 0x9f7866, 0.34);
  const wing = boxRing(-42.75, -36.535, 590.18, 599.5);
  const [back, returnSide] = walls(g, wing, -0.048, 5.78, "buff");
  hip(g, -42.75, -36.535, 590.18, 599.5, 5.78, 8.38, 0x815752, 0x856451);
  bays(back, 2, 3.62, 1.37, "single");
  bays(returnSide, 2, 1.04, 1.55, "sash");
  const top = porch(g, t, p, "stone", "concrete");
  for (const a of [4.69, 6.65]) f.panel(a, a + 1.05, top + 0.81, top + 2.27, "single", 0.028);
  f.panel(0.85, 2.04, top, top + 2.57, "panelled", 0.025);
  for (const x of [1.87, 5.47, 7.42]) sash(f, x, 4.41, 1.06, 2.03, "single");
  for (const face of [side, north]) {
    bays(face, 3, 1.23, 1.83, "single");
    bays(face, 3, 4.41, 1.82, "single");
  }
  bays(rear, 3, 6.01, 0.82, "small");
  const entry = g.face(point(p.lip, p.right), point(p.lip, p.left));
  entry.box(-0.18, 7.4, 3.66, 3.932, -1.75, 0.12, "plinth", light);
  hip(g, p.wall + 0.03, p.lip, p.left, p.right, 3.94, 4.32, 0xa88172, light, 0.155);
  for (const x of [0.26, 2.47, 6.94]) {
    entry.box(x - 0.16, x + 0.16, top + 0.004, 3.655, -0.35, 0, "buff", "buff", true);
    entry.stop(x, x, -0.17, 0.18, -0.12, 3.66);
  }
  entry.box(2.64, 6.78, top + 0.006, top + 0.86, -0.32, 0, "buff", "stone", true);
  entry.panel(0.1, 0.42, top + 0.56, top + 0.81, "n99", 0.025);
  const pediment = g.face(f.point(4.15, 0.28), f.point(8.71, 0.28));
  gable(g, pediment, 3.7, 6.99, 9.37, "buff", 0x905b56, 0x795044);
  pediment.panel(1.72, 2.84, 7.19, 8.4, "multi", 0.026);
  const front = t.face(f.point(0), f.point(f.length));
  brackets(front, [0.3, 3.7, 4.35, 8.79], 7.02);
  const dormer = g.face(point(-35.19, 598.47), point(-33.46, 598.47));
  dormer.box(0, 1.73, 7.2, 8.73, -2.1, 0, "buff");
  dormer.panel(0.34, 1.39, 7.4, 8.55, "multi", 0.025);
  gable(g, dormer, 2.3, 8.73, 9.36, "buff", 0x915950, light, 0.11);
  apron(path, pads.young);
  apron(path, pads.youngSide);
}
