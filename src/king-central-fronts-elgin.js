import { point, pads } from "./king-central-fronts-grade.js";
import {
  apron,
  bays,
  boxRing,
  gable,
  hip,
  iron,
  light,
  plinth,
  sash,
  shell,
  vents,
  walls,
} from "./king-central-fronts-kit.js";

function planter(g, l, r, n, s) {
  plinth(g, l, r, n, s, 0.005, 0.23, "stone", "mulch");
  g.collision(point((l + r) / 2, n + 0.1), point((l + r) / 2, s - 0.1), (r - l) / 2, -0.1, 0.29);
}

export function elginApartments(g, t, road, path) {
  const [f, a, , b] = walls(g, boxRing(4.62, 15.06, 436.12, 444.78), -0.048, 7.11, "ash");
  const [, c, d, e] = walls(g, boxRing(15.076, 24.66, 434.12, 446.7), -0.048, 7.24, "ash");
  hip(g, 4.62, 15.06, 436.12, 444.78, 7.11, 9.02, 0x8f959c, iron, 0.19);
  hip(g, 15.076, 24.66, 434.12, 446.7, 7.24, 9.34, 0x8f959c, iron, 0.22);
  for (const face of [a, b, c, d, e]) {
    bays(face, 3, 0.62, 1.43, "windowPair", 2.06);
    bays(face, 3, 3.73, 1.39, "windowPair", 2.06);
    face.box(0, face.length, 5.76, 7.02, 0, 0.145, "shingles", iron);
    bays(t.face(face.point(0, 0.15), face.point(face.length, 0.15)), 3, 5.97, 0.91, "small", 1.11);
  }
  for (const y of [0.68, 3.81]) {
    sash(f, 2.04, y, 2.52, 1.52, "windowPair");
    sash(f, 6.63, y, 2.14, 1.52, "windowPair");
  }
  f.box(0, 8.66, 5.76, 7.035, 0, 0.148, "shingles", iron);
  for (const x of [1.97, 4.43, 6.77]) f.panel(x - 0.51, x + 0.51, 5.94, 6.95, "small", 0.176);
  f.panel(3.59, 5.04, 0.031, 2.48, "blackDoor", 0.04);
  const hood = g.face(f.point(3.28, 1.28), f.point(5.4, 1.28));
  gable(g, hood, 1.35, 2.53, 3.35, "board", 0x686569, iron, 0.12);
  f.panel(5.13, 5.47, 1.53, 1.8, "n124", 0.024);
  apron(path, pads.elginApartments);
  apron(road, pads.elginApartmentsDrive);
}

export function dentistry(g, t, road, path) {
  const ring = [
    [7, 448.33],
    [7, 456.48],
    [13.04, 456.48],
    [13.04, 462.39],
    [22.61, 462.39],
    [22.61, 448.33],
  ].map(([x, z]) => point(x, z));
  const [f, a, b, c, d, e] = shell(g, ring, 6.95, "ivory");
  for (const side of [a, b, c, d, e]) {
    const n = Math.max(1, Math.floor(side.length / 3.38));
    bays(side, n, 0.84, 4.61, "narrow", 0.87);
    side.box(0, side.length - (side === a ? 0.204 : 0), 5.78, 6.99, 0, 0.19, "cedar", iron);
  }
  const trim = t.face(f.point(0), f.point(f.length));
  f.box(-0.12, 8.29, 6.09, 7.76, 0, 0.23, "cedar", 0x695952);
  for (const x of [0.96, 2.58, 4.16]) {
    f.panel(x - 0.55, x + 0.55, 0.19, 5.79, "narrow", 0.025);
    trim.box(x - 0.62, x + 0.62, 5.82, 6.05, 0.001, 0.18, "cedar");
  }
  f.panel(5.18, 7.34, 2.94, 5.31, "den", 0.034);
  f.panel(5.73, 7.52, 0.03, 2.51, "toothDoor", 0.035);
  f.panel(7.56, 7.92, 1.49, 1.74, "n122", 0.032);
  f.box(5.36, 7.91, 2.55, 2.78, 0, 1.08, "cedar", iron);
  f.panel(5.43, 7.84, 2.56, 2.77, "dentist", 1.106);
  apron(path, pads.dentistry);
  apron(road, pads.dentistryDrive);
  planter(g, 3.4, 4.36, 448.68, 453.32);
  for (const x of [4.9, 7.64, 10.37]) {
    const stripe = t.face(point(x, 457.2), point(x, 462.21));
    stripe.deck(0, 5.01, -0.038, 0.038, 0.041, 0xe7e1b6);
  }
}

export function kingHouse(g, t, road, path) {
  const [f, a, rear, b] = shell(g, boxRing(4.53, 12.74, 468.74, 478.53), 4.43, "rough");
  gable(g, a, 9.79, 4.43, 7.02, "rough", 0x935f52, 0x614739);
  const [porch] = shell(g, boxRing(2.21, 4.514, 471.09, 476.39), 2.96, "rough");
  gable(g, porch, 2.37, 2.96, 3.78, "rough", 0x935f52, 0x614739, 0.143);
  porch.panel(0.44, 4.88, 1.08, 2.73, "boarded", 0.027);
  porch.panel(0.12, 0.48, 0.56, 0.8, "n120", 0.025);
  for (const side of [a, b]) {
    for (const x of [1.24, 3.88, 6.5]) sash(side, x, 1.22, 1.08, 1.69, "single");
    for (const x of [3.1, 5.12]) sash(side, x, 4.68, 0.77, 1.09, "small");
  }
  sash(f, 1.2, 1.24, 1.06, 1.73, "single");
  sash(f, 8.63, 1.24, 1.06, 1.73, "single");
  const attic = g.face(f.point(3.12, 0.12), f.point(6.49, 0.12));
  attic.box(0, attic.length, 4.57, 5.99, -2.52, 0, "rough");
  attic.panel(0.81, 2.56, 4.71, 5.87, "ply", 0.026);
  gable(g, attic, 2.83, 5.99, 6.77, "rough", 0x935f52, 0x614739, 0.13);
  plinth(g, 9.94, 10.48, 469.93, 470.51, 5.08, 7.43, "buff", "concrete");
  plinth(g, 12.76, 15.69, 470.84, 475.78, -0.06, 2.78, "siding", "shingles");
  g.collision(point(15.69, 470.84), point(15.69, 475.78), 0.05, -0.14, 2.79);
  for (const z of [470.84, 475.78]) g.collision(point(12.74, z), point(15.69, z), 0.05, -0.14, 2.79);
  bays(rear, 2, 3.1, 1.09, "small");
  apron(path, pads.kingHouse);
}

export function applewood(g, t, road, path) {
  const ring = boxRing(8.97, 26.84, 495.06, 504.94);
  const [f, a, b, c] = walls(g, ring, -0.048, 3.31, "brick");
  const eave = boxRing(8.36, 27.45, 494.45, 505.55);
  const fascia = boxRing(8.75, 27.06, 494.84, 505.16);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    g.quad(ring[i], ring[j], eave[j], eave[i], 3.31, 3.31, light);
    g.quad(eave[i], eave[j], fascia[j], fascia[i], 3.31, 4.52, "cedar", 0xdbd7d3);
    g.wall(fascia[i], fascia[j], 4.52, 4.655, light);
  }
  g.cap(fascia, 4.655, "roof");
  vents(g, 18.49, 499.58, 4.655);
  vents(g, 16.37, 499.88, 4.655);
  for (const side of [a, c]) bays(side, 4, 0.84, 1.89, "frost", 2.84);
  b.panel(1.16, 2.41, 0.01, 2.34, "service", 0.034);
  for (const x of [0.43, 5.95]) f.panel(x, x + 3.48, 0.79, 2.81, "frost", 0.031);
  f.panel(4.11, 5.78, 0.032, 2.57, "toothDoor", 0.032);
  const k = 0x256654;
  for (let i = 0; i < 8; i++) {
    const theta = (i * Math.PI) / 8,
      next = ((i + 1) * Math.PI) / 8;
    const a = 4.97 - Math.cos(theta) * 1.245,
      b = 4.97 - Math.cos(next) * 1.245;
    const y = 2.535 + Math.sin(theta) * 0.852,
      h = 2.535 + Math.sin(next) * 0.852;
    const p = f.point;
    g.quad(p(a, 1.51), p(b, 1.51), p(b), p(a), [y, h], [h, y], "canopy", k);
    g.wall(p(a, 1.51), p(b, 1.51), 2.414, [h, y], k);
  }
  f.panel(4.57, 5.34, 2.626, 2.93, "n118", 1.538);
  apron(path, pads.applewood);
  const sign = g.face(point(4.31, 495.76), point(4.31, 498.47));
  sign.box(0, sign.length, 0.43, 1.47, -0.12, 0.12, "apple", 0x1e5145);
  sign.panel(sign.length, 0, 0.43, 1.47, "apple", -0.12);
  for (const x of [0.14, 2.56]) sign.box(x - 0.048, x + 0.048, 0, 0.43, -0.055, 0.055, iron, iron, true);
  sign.stop(0, sign.length, 0, 0.13, -0.11, 1.51);
  planter(g, 7.09, 8.12, 495.82, 498.94);
  planter(g, 7.09, 8.12, 500.99, 504.72);
  apron(road, pads.applewoodDrive);
  apron(road, pads.applewoodExit);
  const marks = t.face(point(3.54, 485.05), point(25.56, 485.05));
  for (let i = 0; i <= 8; i++) {
    const y = i === 0 ? 0.042 : 0.016;
    marks.deck(2.75 * i, 2.75 * i + 0.076, 0, 3.7 - 0.05 * i, y, 0xccc7ac);
  }
}
