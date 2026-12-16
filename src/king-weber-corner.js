import { lots } from "./king-weber-grade.js";
import { apron, pylon, shell, stalls, storefront } from "./king-weber-lots.js";

function block(main, source, lot, height, skin, tint) {
  const walls = source.slice().reverse();
  shell(main, walls, height, skin, tint);
  main.cap(walls, height);
  main.lot(lot);
}

export function kingPot(main, detail, ring) {
  block(main, ring, lots.pot, 4.03, "dark", 0x9b8f89);
  const entrance = main.face(ring[8], ring[7]);
  const side = main.face(ring[9], ring[8]);
  entrance.bays(0.23, 5.6, 0.54, 2.8, 2, 1, "glass", 0.032);
  entrance.box(5.68, 17.64, 0.024, 4.16, 0.04, 0.58, "pot", "dark");
  const a = entrance.point(5.68, 0.58);
  const b = entrance.point(17.64, 0.58);
  const p = entrance.point(12.04, 0.58);
  main.quad(a, p, p, a, 4.16, [4.19, 5.82], "dark", 0x8f8481);
  main.quad(p, b, b, p, 4.16, [5.82, 4.19], "dark", 0x8f8481);
  const rear = entrance.point(12.04, -0.93);
  main.quad(entrance.point(5.68, -0.93), a, p, rear, 4.19, 5.82, "dark");
  main.quad(b, entrance.point(17.64, -0.93), rear, p, 4.19, 5.82, "dark");
  const left = entrance.point(5.68, -0.93), right = entrance.point(17.64, -0.93);
  main.quad(right, rear, rear, right, 4.03, [4.19, 5.82], "dark");
  main.quad(rear, left, left, rear, 4.03, [5.82, 4.19], "dark");
  entrance.panel(7.21, 11.68, 0.073, 2.83, "potDoor", 0.616);
  entrance.stop(5.68, 17.64, 0.58);
  entrance.deck(0, entrance.length, 0, 1.86, apron, "paving");
  side.bays(0.39, 14.44, 0.62, 2.84, 4, 1, "glass", 0.026, 0x94877e);
  side.box(0, side.length, 2.94, 3.23, 0.012, 1.31, "dark");
  side.panel(4.1, 10.6, 3.29, 4.01, "potLogo", 0.052);
  pylon(main, [1922.19, -658.4], [1923.76, -663.37], 1.2, 2.87, "potLogo");
  stalls(detail, [1930.61, -646.5], [1946.5, -646.57], 6, 4.85);
  stalls(detail, [1964.39, -668.05], [1962.46, -648.31], 7, 4.84);
}

export function strip(main, detail, ring) {
  block(main, ring, lots.strip, 4.73, "brickShop");
  const f = main.face(ring[3], ring[2]);
  const g = detail.face(ring[3], ring[2]);
  const shops = ["subway", "twice", "urwa", "signature"];
  const start = [0, 6.31, 12.95, 21.24, f.length];
  for (let i = 0; i < 4; i++) {
    const l = start[i], r = start[i + 1];
    const name = shops[i];
    if (name === "twice") f.panel(l + 0.08, r - 0.08, 0.04, 2.76, "pizzaDoor", 0.043);
    else storefront(f, l + 0.13, r - 0.13, 2.76, 3, i === 2 ? 0 : 2);
    f.panel(l + 0.05, r - 0.05, 2.81, 4.09, name, 0.119);
    g.box(r - 0.1, r, 0.06, 4.09, 0.02, 0.097, 0x352e2b);
  }
  f.box(0, f.length, 4.56, 4.82, 0.02, 0.16, "metal");
  f.deck(0, f.length, 0, 1.94, apron, "paving");
  const back = main.face(ring[1], ring[0]);
  for (const x of [0.82, 7.13, 16.53])
    back.panel(x, x + 1.18, 0.047, 2.19, "poolDoor", 0.027);
  for (const x of [5.33, 16.44, 24.51])
    g.box(x, x + 1.71, 4.73, 5.32, -4.6, -3.15, "louver", "cladding", true);
  stalls(detail, f.point(1.45, 2), f.point(25.9, 2), 9);
  stalls(detail, [1966.53, -703.05], [1968.21, -688.43], 5);
}

export function harvey(main, detail, ring) {
  block(main, ring, lots.harvey, 4.49, "dark", 0x837d7b);
  const g = main.face(ring[7], ring[6]);
  const h = main.face(ring[6], ring[5]);
  g.bays(1.94, g.length - 0.29, 0.68, 2.71, 2, 1, "harveyWindow", 0.043);
  g.panel(6.01, 7.61, 0.034, 2.74, "entry", 0.071);
  g.box(0.13, g.length - 0.13, 2.77, 4.84, 0.014, 0.43, "harvey", "dark", true);
  h.bays(0.3, 11.85, 0.6, 2.65, 2, 1, "harveyWindow", 0.024);
  h.box(0, 11.45, 2.8, 4.81, 0.03, 0.39, "harvey", "dark", true);
  const takeout = main.face(ring[2], ring[1]);
  takeout.box(-0.41, takeout.length + 0.21, 2.74, 5.04, -0.01, 0.63, "drive", 0xce501e, true);
  takeout.panel(1.2, takeout.length - 1.6, 1.03, 2.51, "glass", 0.069);
  g.deck(0, g.length, 0, 1.76, apron, "paving");
  h.deck(0.01, h.length, 0, 1.22, apron, "paving");
  pylon(main, [1944.48, -735.69], [1946.27, -740.29], 2.4, 4.16, "harvey");
  stalls(detail, g.point(0.64, 1.97), g.point(15.29, 1.97), 5);
  stalls(detail, [1946.4, -723.22], [1952.55, -741.61], 7, 4.94);
}

export function dulux(main, detail, ring) {
  block(main, ring, lots.dulux, 4.95, "cladding");
  const f = main.face(ring[0], ring[6]);
  f.box(0, f.length, 3.11, 4.98, 0.014, 0.18, 0x194270, "metal", true);
  f.panel(5.78, 16.24, 3.19, 4.86, "dulux", 0.216);
  storefront(f, 2.2, f.length - 2.2, 3.03, 7, 3);
  f.deck(0, f.length, 0, 1.67, apron, "paving");
  const rear = main.face(ring[3], ring[2]);
  for (const x of [1.24, 6.47, 19.06])
    rear.panel(x, x + 3.32, 0.03, 3.87, "wash", 0.03);
  rear.panel(15.89, 17.08, 0.05, 2.16, "poolDoor", 0.025);
  stalls(detail, [1986.96, -743.72], [1999.34, -740.48], 5, 4.6);
}

export function dollar(main, detail, ring) {
  block(main, ring, lots.dollar, 6.02, "panels");
  const f = main.face(ring[1], ring[0]);
  const side = main.face(ring[0], ring[3]);
  for (const line of [f, side]) {
    line.bays(0, line.length, 0, 4.43, Math.ceil(line.length / 4.1), 1, "brickShop", 0.015);
    line.box(0.03, line.length - 0.03, 3.39, 4.12, 0.022, 1.12, "cladding", "panels", true);
    line.deck(0.02, line.length - 0.02, 0, 1.95, apron, "paving");
  }
  storefront(f, 0.47, f.length - 0.54, 3.28, 5, 3, 0.054);
  storefront(side, 0.38, 9.32, 3.17, 4, 1, 0.046);
  f.panel(0.78, f.length - 0.62, 4.18, 5.74, "dollar", 0.048);
  side.panel(3.12, 14.5, 4.18, 5.74, "dollar", 0.049);
  stalls(detail, side.point(1.2, 2.24), side.point(23.75, 2.24), 8);
  stalls(detail, [1873.8, -747.41], [1902.45, -738.47], 11, 4.87);
  stalls(detail, [1867.11, -722.95], [1871.62, -739.61], 6, 4.92);
}

function island(main, detail, a, b) {
  const f = main.face(a, b);
  const g = detail.face(a, b);
  f.box(-1.92, 1.92, 0.026, 0.173, -0.65, 0.65, "concrete", "metal", true);
  f.box(-0.25, 0.25, 0.173, 4.63, -0.26, 0.26, "metal", "cladding", true);
  for (const x of [-1.07, 1.07]) {
    f.box(x - 0.41, x + 0.41, 0.17, 2.11, -0.29, 0.29, "fuel", 0x244370, true);
    f.panel(x + 0.41, x - 0.41, 0.197, 2.1, "fuel", -0.302);
    const u = x * 1.58;
    g.box(u - 0.065, u + 0.065, 0.15, 0.91, -0.073, 0.073, 0xcab356, undefined, true);
  }
  f.stop(-1.74, 1.74, 0, 0.55);
}

export function station(main, detail, ring) {
  block(main, ring, lots.station, 4.1, "pale");
  for (const [a, b] of [[ring[0], ring[3]], [ring[2], ring[1]]]) {
    const line = main.face(a, b);
    line.panel(0.73, line.length - 0.73, 0.049, 3.03, "wash", 0.026);
    line.panel(1.81, line.length - 1.81, 3.12, 3.94, "esso", 0.034);
  }
  const f = main.face([1875.54, -760.41], [1889.27, -756.06]);
  f.box(0, 14.4, -0.02, 4.13, -8.77, 0, "pale", "panels", true);
  f.stop(0, 14.4);
  f.stop(0, 14.4, -8.77);
  for (const x of [0, 14.4]) main.collision(f.point(x), f.point(x, -8.77));
  const forecourt = main.face(f.point(14.4, -8.77), f.point(0, -8.77));
  forecourt.bays(0.68, 13.72, 0.17, 3.12, 3, 1, "forecourt", 0.035);
  forecourt.panel(6.13, 8.1, 0.052, 2.43, "entry", 0.058);
  forecourt.deck(0, 14.4, 0, 1.69, apron, "paving");
  const east = main.face(f.point(14.4), f.point(14.4, -8.77));
  east.panel(0, 8.77, 0, 1.18, "dark", 0.025);
  east.panel(0.39, 8.13, 2.14, 3.23, "circle", 0.039);
  east.panel(3.44, 4.75, 0.29, 2.02, "timPost", 0.05);
  f.box(-0.08, 14.48, 4.62, 5.39, -29.6, -8.24, "metal", "cladding", true);
  const top = [f.point(-0.08, -8.24), f.point(14.48, -8.24),
    f.point(14.48, -29.6), f.point(-0.08, -29.6)];
  for (let i = 0; i < 4; i++) {
    const line = main.face(top[i], top[(i + 1) % 4]);
    line.panel(0.05, line.length - 0.05, 4.85, 5.34, "metal", 0.018, 0xc41f35);
  }
  for (const x of [3.45, 10.95])
    for (const z of [-13.94, -24.23])
      island(main, detail, f.point(x, z), f.point(x, z - 1));
  pylon(main, [1914.08, -766.69], [1914.93, -769.36], 1.49, 4.13, "esso", 0xe0d9ca);
  stalls(detail, [1905.15, -778.66], [1918.2, -773.64], 5);
}
