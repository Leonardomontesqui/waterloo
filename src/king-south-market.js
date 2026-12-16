import { king, site } from "./king-south-kit.js";

const cast = 0x353534, buff = 0xf4dfac, limestone = 0xd2c2ac;
const lights = [0xe8ebdf, 0xf6f3ef, 0xcad3d2, 0xe1dfd4, 0xd7dddb];

function mill(mesh, fine, kit) {
  const { p, sides, block } = kit;
  const plan = [
    p(-13.26, 11.64), p(-52.21, 11.64), p(-52.21, 47.1),
    p(-25.58, 47.1), p(-25.58, 55.64), p(-13.26, 55.64),
  ];
  // The 1920 mill has twelve recessed bays along King. The vestibule
  // occupies the third one from the north. The south return faces the patio.
  const counts = [10, 9, 7, 2, 3, 12];
  for (let i = 0; i < 6; i++) {
    const a = plan[i], b = plan[(i + 1) % 6];
    const f = mesh.face(a, b), trim = fine.face(a, b);
    const count = counts[i], w = f.length / count;
    f.bays(0, f.length, -0.077, 8.74, count, 1, "mill", 0, lights);
    f.stop(0, f.length);
    for (let n = 1; n < count; n++) {
      const x = w * n;
      f.box(x - 0.244, x + 0.244, -0.05, 8.39, 0, 0.134, "buff");
      if (i === 5 || i === 2)
        trim.box(x - 0.305, x + 0.305, 8.21, 8.41, 0, 0.191, 0xaf9464);
    }
    if (i === 5) {
      const l = w * 9 + 0.28, r = w * 10 - 0.28;
      f.box(l, r, -0.044, 4.27, 0, 0.481, "cafeEntry", "buff");
      f.stop(l, r, 0.429);
      f.box(l - 0.16, r + 0.16, 4.27, 4.47, 0, 0.741, cast);
    } else if (i === 4) {
      f.panel(w * 2 + 0.48, w * 3 - 0.43, 3.28, 3.95, "gallery", 0.072);
      f.panel(0.49, w - 0.49, 0.07, 4.02, "cafeEntry", 0.052);
    } else if (i === 2) {
      for (let j = 0; j < count; j++) {
        const door = j === 2 || j === 5;
        f.panel(w * j + 0.41, w * (j + 1) - 0.41, door ? 0.41 : 0.66, 4.06,
          door ? "cafeEntry" : "cafeWindow", 0.056);
      }
      f.panel(7.29, 11.55, 4.25, 5.02, "market", 0.16);
      f.panel(18.8, 23.14, 4.21, 4.91, "bakery", 0.16);
      mesh.quad(f.point(18.86, 1.24), f.point(23, 1.24), f.point(23, 0), f.point(18.86, 0),
        3.3, 4.13, "marketCanopy");
    }
  }
  sides(plan, 8.74, 8.89, "metal", 0x88887d);
  mesh.cap(plan, 8.89, "roof", 0xada99e);
  block(-49.21, 13.1, -44.73, 19.24, 8.89, 10.23, "vent", null, "metal");
  block(-31.8, 12.99, -27.81, 17.17, 8.89, 9.69, "pier", null, "metal");
  block(-51.96, 22.31, -49.62, 34.66, 8.89, 9.75, "metal", null, "roof");
}

function marketOffices(mesh, kit) {
  const { p, sides, block } = kit;
  const plan = [
    p(-61.35, 10.34), p(-94.25, 10.34), p(-94.25, 56.68), p(-69.34, 56.68),
    p(-69.34, 42.24), p(-61.35, 42.24), p(-61.35, 38.32),
    p(-52.21, 38.32), p(-52.21, 22.96), p(-61.35, 22.96),
  ];
  sides(plan, -0.12, 0.47, "stone", 0x948576, true, 0, 7);
  const walls = sides(plan, 0.47, 15.74, "brick", 0xd69783, false, 4.2, 7);
  for (const [i, f] of walls.entries()) {
    if (i === 7) {
      f.panel(0, f.length, 8.89, 15.74, "brick", 0, 0xc98472);
      continue;
    }
    const bays = Math.max(1, Math.round(f.length / 7.73));
    for (let j = 0; j < bays; j++) {
      const l = f.length * j / bays, r = f.length * (j + 1) / bays;
      for (const y of [5.29, 9.01, 12.73])
        f.panel(l + 0.55, r - 0.55, y, y + 2.39, "loftOffice", 0.047, lights[(j + i) % 5]);
      f.panel(l + 0.37, r - 0.37, 0.49, 3.88, "display", 0.048);
      if ((i === 1 && j === 4) || (i === 6 && j === 0) || (i === 0 && j === 1)) {
        f.panel(l + 1.23, l + 3.75, 0.03, 3.82, "agency", 0.104);
        f.panel(l + 0.51, r - 0.51, 3.92, 5.06, i === 1 ? "vine" : "shops", 0.066);
      }
    }
  }
  sides(plan, 15.74, 16.04, "metal", 0xb7a99d);
  mesh.cap(plan, 16.04, "roof");
  const terrace = block(-69.34, 42.24, -61.35, 56.68, -0.13, 11.69, "brick",
    0xc9917d, "roof", true, 1);
  for (const i of [2, 3]) {
    const f = terrace[i];
    f.bays(0.56, f.length - 0.56, 4.59, 11.24, i - 1, 2, "loftOffice", 0.048);
    f.bays(0.48, f.length - 0.48, 0.39, 3.99, i - 1, 1, "display", 0.047);
  }
  terrace[2].panel(0.78, 7.18, 3.7, 4.71, "vine", 0.111);
  block(-77.82, 25.23, -69.93, 35.47, 16.04, 18.33, "vent", 0xadaa9d, "metal");
  block(-62.35, 30.67, -55.96, 34.38, 16.04, 17.84, "metal", null, "roof");
}

function paving(mesh, p) {
  const apron = [
    [-11.3941, 20.802], [-11.8023, 14.123], [-13.2007, 11.3984], [-15.6998, 9.1732],
    [-18.5817, 7.82], [-21.8475, 7.3028], [-54.6784, 6.4694], [-85.5859, 6.2828],
    [-87.1587, 6.3573], [-89.1038, 7.1496], [-92.5491, 9.3675], [-93.5926, 10.34],
    [-61.35, 10.34], [-61.35, 22.96], [-52.21, 22.96], [-52.21, 11.64],
    [-13.26, 11.64], [-13.26, 55.64], [-11.66045, 55.64], [-11.22732, 31.62698], [-11.21614, 30.99147],
    [-11.35987, 20.80439],
  ];
  mesh.cap(apron.map(([u, s]) => p(u, s)), 0.019, "stone", 0xd4cdc1);
  // Retain the original cross walk on its two slight diagonals.
  const court = [
    [-25.58, 55.64], [-25.58, 47.1], [-52.21, 47.1], [-52.21, 38.32],
    [-55.4464, 38.32], [-55.505799, 56.533536], [-55.51019, 57.9022], [-17.9214, 58.0415],
    [-17.9127, 58.0508], [-13.26, 58.0601], [-13.26, 55.64],
  ];
  mesh.cap(court.map(([u, s]) => p(u, s)), 0.019, "stone", 0xd5c7b4);
  mesh.cap([
    p(-94.25, 56.68), p(-94.25, 57.7587), p(-57.7105, 57.8939),
    p(-57.6469, 38.32), p(-61.35, 38.32), p(-61.35, 56.68),
  ], 0.019, "stone", 0xd5c7b4);
}

function patio(mesh, fine, kit) {
  const { block, p, sides } = kit;
  const f = mesh.face(p(-51.56, 47.1), p(-27.72, 47.1));
  f.box(0, 15.95, -0.064, 0.445, 0.021, 4.24, "base", "pavers");
  f.stop(0.14, 15.81, 4.14, 0.147);
  for (const x of [0, 15.95]) mesh.collision(f.point(x), f.point(x, 4.21));
  f.box(18.99, 21.94, -0.065, 0.401, 0.031, 1.01, "base", "stone");
  f.stop(19, 21.94, 0.84, 0.21);
  const stair = (width, d, y, top) => {
    const shape = Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI * i / 10;
      return f.point(8.5 - Math.cos(a) * width, 4.24 + d * Math.sin(a));
    });
    sides(shape, y, top, "stone", 0xd6c6b0, false, 0, 10);
    mesh.cap(shape, top, "stone", 0xeadbc7);
  };
  stair(2.99, 1.64, -0.075, 0.163);
  stair(2.64, 1.28, 0.163, 0.306);
  f.stop(6.06, 10.79, 5.26, 0.39);
  for (const x of [0.24, 4.04, 11.98, 15.76]) {
    f.box(x - 0.068, x + 0.068, 0.445, 3.58, 3.93, 4.077, cast, cast, true);
    f.box(x - 0.077, x + 0.077, 3.58, 3.76, 0, 4.08, cast);
  }
  f.box(0.025, 15.96, 3.72, 3.98, 3.95, 4.17, cast, cast, true);
  f.panel(5.57, 10.7, 3.72, 4.38, "kitchen", 4.19);
  const g = fine.face(f.point(0), f.point(1));
  for (const x of [2.05, 13.9]) {
    g.box(x - 1.65, x + 1.65, 0.445, 1.03, 3.39, 3.87, "base", "garden", true);
    g.box(x - 0.64, x + 0.64, 1.13, 1.2, 1.48, 2.59, 0x75604d, 0x554536, true);
    g.box(x - 0.073, x + 0.073, 0.441, 1.15, 1.97, 2.091, cast, cast, true);
    for (const a of [-0.88, 0.88]) {
      g.box(x + a - 0.235, x + a + 0.235, 0.445, 0.913, 1.81, 2.24, 0x444039, cast, true);
      g.box(x + a * 1.22 - 0.033, x + a * 1.22 + 0.033, 0.88, 1.33, 1.84, 2.21, 0x675749, cast, true);
    }
  }
  for (const [x, z] of [[-51, 54.88], [-59.21, 49.87]]) {
    const sign = block(x - 0.21, z - 1.02, x + 0.21, z + 1.02, -0.035, 2.35,
      "stone", 0xe4dcca, limestone, true);
    for (const i of [1, 3]) sign[i].panel(0.08, 1.96, 1.32, 1.82, "market", 0.034);
  }
}

export function bauerMarket(mesh, fine, id) {
  const kit = site(mesh, king);
  if (id === 150) return marketOffices(mesh, kit);
  mill(mesh, fine, kit);
  paving(mesh, kit.p);
  patio(mesh, fine, kit);
}
