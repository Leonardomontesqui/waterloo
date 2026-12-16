import { point, pads } from "./king-central-fronts-grade.js";
import {
  iron,
  light,
  apron,
  bays,
  boxRing,
  gable,
  plinth,
  shell,
  vents,
} from "./king-central-fronts-kit.js";
import { loungePatio, roadhousePatio } from "./king-central-fronts-patios.js";

function sign(g, a, b, base, high, panel, metal, pair = false) {
  const f = g.face(point(...a), point(...b));
  for (const u of pair ? [0.23, f.length - 0.23] : [f.length / 2]) {
    f.box(u - 0.079, u + 0.079, -0.04, base, -0.082, 0.082, metal, metal, true);
    f.stop(u, u, 0, 0.1, -0.09, high);
  }
  f.box(0, f.length, base, high, -0.119, 0.119, panel, metal);
  f.panel(f.length, 0, base, high, panel, -0.119);
  if (base < 1.8) f.stop(0, f.length, 0, 0.12, base, high);
  return f;
}

export function ethels(g, t, road, path) {
  const cream = 0xe4d7af,
    red = 0xaa2620;
  const ring = [
    [4.32, 521.86],
    [4.32, 535.81],
    [17.21, 535.81],
    [17.21, 538.85],
    [25.78, 538.85],
    [25.78, 522.08],
  ].map((p) => point(...p));
  const [f, a, b, c, back, north] = shell(g, ring, 3.725, "buff");
  f.box(-0.08, 13.97, 3.695, 4.196, -0.56, 0.176, "red", red, true);
  f.panel(0.54, 10.95, 2.77, 3.981, "ethWall", 0.21);
  f.panel(0, 13.95, 0.034, 0.23, "red", 0.044);
  f.panel(11.26, 13.23, 0.034, 2.71, "brewDoor", 0.05);
  f.panel(11.22, 13.26, 2.96, 3.49, "n114", 0.029);
  for (const x of [0.46, 4.05, 7.61]) {
    f.panel(x, x + 3.19, 0.43, 2.68, "bar", 0.031);
    t.face(f.point(0), f.point(f.length)).box(x - 0.04, x + 3.23, 0.364, 0.428, 0, 0.102, "stone", cream);
  }
  const p = f.point;
  g.quad(p(10.81, 1.21), p(14.14, 1.21), p(14.14, 0.18), p(10.81, 0.18), 2.87, 3.566, "red", red);
  f.box(10.81, 14.14, 2.635, 2.87, 1.08, 1.21, "red", red, true);
  for (const x of [10.89, 13.84]) {
    f.box(x - 0.045, x + 0.045, -0.022, 2.632, 1.097, 1.197, red, red, true);
    f.stop(x, x, 1.14, 0.061, 0, 2.84);
  }
  for (const side of [a, c, north]) {
    const n = side === a ? 4 : side === c ? 2 : 5;
    bays(side, n, 0.88, 1.69, "bar", side === north ? 2.12 : 2.49);
    side.box(0.012, side.length - 0.012, 3.31, 3.818, -0.04, 0.18, "red", red, true);
  }
  b.panel(0.58, 2.33, 0.031, 2.54, "brewDoor", 0.024);
  back.panel(3.06, 4.32, 0.026, 2.34, "service", 0.027);
  const menu = sign(g, [4.27, 537.47], [7.08, 537.47], 2.56, 4.33, "ethBoard", cream);
  menu.box(0, 2.81, 4.63, 6.15, -0.135, 0.135, "ethSign", iron);
  menu.panel(2.81, 0, 4.63, 6.15, "ethSign", -0.135);
  menu.box(1.32, 1.49, 4.331, 4.629, -0.071, 0.071, iron, iron, true);
  f.panel(10.88, 11.19, 1.24, 1.88, "ethMenu", 0.035);
  apron(path, pads.ethels);
  apron(road, pads.ethelsDrive);
  for (let j = 0; j < 5; j++) {
    const mark = t.face(point(6.57, 545.19 + 2.64 * j), point(11.74, 545.19 + 2.64 * j));
    mark.deck(0, 5.17, 0, 0.086, 0.04, 0xc1b69b);
  }
  plinth(g, 3.43, 5.77, 547.46, 554.3, 0, 0.045, "concrete", "mulch");
  vents(g, 10.28, 530.57, 3.725);
  vents(g, 18.7, 525.06, 3.725);
  loungePatio(g, t);
}

export function coffee(g, t, road, path) {
  const ring = [
    [-34.81, 538.31],
    [-34.81, 549.83],
    [-30.28, 549.83],
    [-30.28, 551.3],
    [-23.64, 551.3],
    [-22.15, 549.85],
    [-21.06, 549.85],
    [-20.04, 548.8],
    [-20.04, 539.37],
    [-21.32, 538.31],
  ].map((p) => point(...p));
  const sides = shell(g, ring, 4.52, "brick", 0xd1b6a4);
  for (const [i, face] of sides.entries()) {
    const w = face.length;
    if (i === 3 || i >= 6) {
      const count = Math.ceil(w / 2.66);
      for (let j = 0; j < count; j++) {
        const l = (j * w) / count + 0.129,
          r = ((j + 1) * w) / count - 0.129;
        const door = (i === 8 && j === 3) || (i === 3 && j === 1);
        face.panel(l, r, door ? 0.038 : 0.47, 2.83, door ? "timDoor" : "timWindow", 0.032);
      }
      face.box(0, w, 2.88, 3.222, 0.016, 0.57, "red", 0x512f29);
    }
    face.box(
      i === 5 ? 0.095 : 0.009,
      w - (i === 1 ? 0.154 : 0.009),
      4.194,
      4.618,
      0.002,
      0.143,
      "cedar",
      iron,
    );
  }
  const f = sides[8],
    n = sides[9];
  f.box(1.67, 7.91, 3.27, 5.79, -0.15, 0.23, "board", 0x302622, true);
  f.panel(1.95, 7.66, 3.54, 5.56, "tim", 0.261);
  n.box(2.11, 10.71, 4.56, 5.96, -0.35, 0.31, "red", 0x681d1b, true);
  n.panel(2.89, 9.88, 4.751, 5.842, "timCoffee", 0.343);
  f.panel(8.88, 9.25, 1.23, 1.53, "n109", 0.056);
  sides[5].panel(0.1, 1, 1.06, 2.43, "timCup", 0.036);
  sides[0].panel(2.67, 4.01, 0, 2.31, "service", 0.03);
  vents(g, -31.72, 541.32, 4.52);
  apron(path, pads.coffee);
  apron(road, pads.coffeeDrive);
  const parking = t.face(point(-47.73, 525.18), point(-25.01, 525.18));
  for (let i = 0; i <= 8; i++) parking.deck(i * 2.84, i * 2.84 + 0.074, 0, 3.46, 0.016, 0xd3c8a8);
  sign(g, [-25.44, 526.43], [-23.77, 526.43], 1.66, 3.48, "timCup", 0x512a29, true);
}

export function kentucky(g, t, road, path) {
  const ring = [
    [-49.04, 561.17],
    [-49.04, 581.61],
    [-18.51, 581.61],
    [-18.51, 575.22],
    [-39.86, 575.22],
    [-39.86, 561.17],
  ].map((p) => point(...p));
  const [rear, side, f, patio, courtyard, north] = shell(g, ring, 4.015, "ivory");
  for (const face of [rear, side, f, patio, courtyard, north])
    face.box(0, face.length - (face === patio ? 0.166 : 0), 3.94, 4.19, 0.02, 0.156, iron, 0x222224);
  for (const [face, n] of [
    [patio, 6],
    [courtyard, 4],
  ]) {
    for (let i = 0; i < n; i++) {
      const dx = face.length / n;
      face.panel(dx * i + 0.44, dx * (i + 1) - 0.44, 0.037, 2.64, i % 3 === 2 ? "entry" : "glass", 0.032);
    }
    face.panel(1.2, face.length - 1.08, 2.8, 3.796, "kentLong", 0.035);
  }
  f.panel(0.34, 5.99, 2.13, 3.674, "kent", 0.043);
  f.panel(2.34, 3.88, 0.035, 2.09, "blackDoor", 0.034);
  f.panel(4.28, 4.68, 1.28, 1.59, "n103", 0.042);
  bays(side, 7, 1.04, 1.24, "blinds", 1.49);
  sign(g, [-22.92, 563.62], [-19.56, 563.62], 2.37, 3.96, "kent", iron, true);
  vents(g, -43.65, 568.45, 4.015);
  vents(g, -33.95, 578.76, 4.015);
  apron(path, pads.kentucky);
  apron(path, pads.kentuckySide);
  roadhousePatio(g, t);
}

export function barber(g, t, road, path) {
  const [f, south, , north] = shell(g, boxRing(4.87, 15.52, 561.75, 567.89), 4.77, "siding");
  gable(g, f, 10.65, 4.77, 7.09, "siding", 0x939799, light);
  f.panel(0.4, 5.73, 2.62, 3.66, "collect", 0.031);
  f.panel(0.53, 3.29, 0.55, 2.46, "store", 0.034);
  f.panel(3.61, 5.42, 0.028, 2.49, "collectDoor", 0.031);
  f.panel(2.47, 3.69, 4.98, 6.17, "window", 0.032);
  f.panel(5.52, 5.88, 1.52, 1.79, "n108", 0.028);
  south.panel(0.34, 5.02, 2.54, 3.97, "barber", 0.034);
  south.panel(0.41, 1.91, 0.032, 2.49, "barberDoor", 0.032);
  south.panel(6.33, 7.22, 0.91, 2.55, "single", 0.031);
  south.panel(8.17, 9.36, 0.034, 2.37, "service", 0.03);
  south.box(4.78, 5.63, 3.72, 4.38, 0.005, 0.27, "fan", light);
  bays(north, 3, 1.23, 1.12, "small");
  apron(path, pads.barber);
}
