import { lots, walks } from "./king-weber-grade.js";
import { apron, belt, pylon, shell, stalls, storefront } from "./king-weber-lots.js";

export function sleepCountry(main, detail, [a, b, c, d]) {
  const ring = [a, d, c, b];
  shell(main, ring, 4.12, "brick");
  main.cap(ring, 4.12);
  const front = main.face(c, b);
  const side = main.face(d, c);
  main.cap(walks.king, apron, "paving");
  for (const [f, n] of [[front, 5], [side, 2]]) {
    const w = f.length / n;
    for (let i = 0; i < n; i++) {
      const l = i * w, r = l + w;
      const clinic = f === front && i === n - 1;
      storefront(f, l + 0.31, r - 0.31, 2.69, 3, clinic || i === 2 ? 1 : -1);
      f.panel(l + 0.06, r - 0.06, 2.76, 3.77, clinic ? "physio" : "sleep", 0.49);
    }
    f.box(0, f.length, 2.68, 3.85, 0.012, 0.46, 0x403931, "panels");
  }
  front.box(13.65, 25.74, 4.12, 4.59, -3.67, 0.33, "metal", "cladding", true);
  const hood = [[13.65, 0.33], [25.74, 0.33], [25.74, -3.67], [13.65, -3.67]].map(([u, v]) => front.point(u, v));
  const ridge = [[16.08, -0.25], [23.31, -0.25], [23.31, -3.09], [16.08, -3.09]].map(([u, v]) => front.point(u, v));
  belt(main, hood, ridge, 4.59, 6.02, "cladding", 0x9f9f9c);
  main.cap(ridge, 6.02, "roof");
  main.lot(lots.south);
  stalls(detail, [1932.98, -450.41], [1908.6, -456.68], 9);
  pylon(main, [1860.24, -464.38], [1860.2, -461.55], 1.18, 2.25, "sleep", 0x9c221e);
}

export function billiards(main, detail, [a, b, c, d]) {
  const upper = [[1902, -496.76], d, c, [1902, -474.9]];
  const eaves = [[1902.7, -497.5], [1869.88, -497.54], [1869.99, -474.19], [1902.7, -474.19]];
  const fascia = [[1901.75, -496.42], [1870.93, -496.46], [1871.03, -475.22], [1901.75, -475.22]];
  for (let i = 0; i < 4; i++) {
    const f = main.face(upper[i], upper[(i + 1) % 4]);
    f.bays(0, f.length, -0.05, 3.31, Math.ceil(f.length / 3.66), 1, i === 1 ? "brick" : "siding");
    if (i !== 3) f.stop(0, f.length);
  }
  belt(main, upper, eaves, 3.31, 3.32, "panels");
  belt(main, eaves, fascia, 3.32, 4.23, "shingles");
  main.cap(fascia, 4.23);
  const back = main.face(b, a);
  back.box(0, back.length, -0.07, 2.12, -4.55, 0, "siding");
  back.stop(0, back.length);
  for (const x of [0, back.length]) main.collision(back.point(x, -4.55), back.point(x));
  main.quad(back.point(0, 0.36), back.point(back.length, 0.36), back.point(back.length, -4.64),
    back.point(0, -4.64), 2.12, 3.3, "cladding");
  for (const [x, flip] of [[0, false], [back.length, true]]) {
    const inside = back.point(x, -4.64), outside = back.point(x, 0);
    const [p, q] = flip ? [outside, inside] : [inside, outside];
    main.quad(p, q, q, p, 2.12, flip ? [3.3, 2.2] : [2.2, 3.3], "siding");
  }
  const wall = main.face(d, c);
  wall.panel(0.34, 1.35, 1.9, 2.44, "poolID", 0.017);
  for (const x of [2.26, 6.35, 14.6, 18.59]) wall.panel(x, x + 1.39, 0.89, 2.73, "poolWindow", 0.024);
  wall.panel(10.66, 11.74, 0.02, 2.55, "poolDoor", 0.024);
  const f = main.face(upper[0], d);
  f.panel(19.09, 22.28, 2.34, 3.11, "poolBand", 0.03);
  f.panel(22.76, 23.82, 0.042, 2.23, "poolDoor", 0.03);
  f.panel(25.64, 27.16, 1.02, 2.65, "poolLight", 0.03);
  for (const u of [4.46, 8.42, 12.38, 16.34]) f.panel(u, u + 2.4, 0.84, 2.61, "shutter", 0.03);
  const g = detail.face(upper[0], d);
  g.panel(0.62, 3.47, 0.02, 2.81, "shutter", 0.036);
  for (const u of [9.4, 14.8]) g.box(u, u + 0.23, 4.23, 4.81, -2.5, -2.29, 0x564d44, undefined, true);
  pylon(main, [1869.78, -487.3], [1866.87, -488.3], 0.86, 3.04, "pool");
  main.lot(lots.billiards);
  stalls(detail, [1891.6, -508.05], [1871.35, -508.17], 7, 4.72);
}

export function curex(main, detail, ring) {
  const [a, b, c, d, e, f, g, h, i, j] = ring;
  const k = [1901.02, -530.49];
  const courtyard = [1897.4, -531.67];
  const low = [h, g, f, e, k, courtyard];
  const high = [j, i, h, courtyard, k, e, d, c, b, a];
  for (let n = 0; n < ring.length; n++) main.collision(ring[n], ring[(n + 1) % ring.length]);
  for (const [outline, top, skin] of [[low, 4.77, "panels"], [high, 6.43, "cladding"]]) {
    for (let n = 0; n < outline.length; n++) {
      const line = main.face(outline[n], outline[(n + 1) % outline.length]);
      const internal = n >= 2 && n <= 4 && outline === high;
      if (outline === low && n >= 3) continue;
      line.bays(0, line.length, internal ? 4.77 : -0.034, top, Math.ceil(line.length / 4), 1, skin);
    }
    main.cap(outline, top, "roof");
  }
  const south = main.face(g, f);
  const west = main.face(h, g);
  const clinic = main.face(j, i);
  for (const [line, signs] of [[south, ["cheez", "dessert"]], [west, ["dessert", "cheez"]]]) {
    for (let n = 0; n < 2; n++) {
      const l = n * line.length / 2, r = l + line.length / 2;
      storefront(line, l + 0.27, r - 0.27, 2.57, 3, n === 0 ? 2 : 0);
      line.panel(l + 0.16, r - 0.16, 2.84, 4.21, signs[n], 0.052);
    }
    line.panel(0, line.length, 2.72, 4.49, "slats", 0.022, 0x4c4945);
    line.box(0, line.length, 2.59, 2.72, 0, 0.87, "metal");
    line.deck(0, line.length, 0, 1.74, apron, "paving");
  }
  for (const line of [clinic, main.face(a, j), main.face(d, c)]) {
    const count = Math.ceil(line.length / 8.4), w = line.length / count;
    for (let n = 0; n < count; n++) {
      const l = n * w, r = l + w;
      const skin = ["health", "restore", "clinic", "clinic"][n % 4];
      storefront(line, l + 0.24, r - 0.24, 2.72, 3, 1);
      line.panel(l + 0.14, r - 0.14, 3, 6.49, skin === "clinic" ? skin : "slats", 0.048);
      if (skin !== "clinic") line.panel(l + 0.41, r - 0.41, 3.79, 5.08, skin, 0.079);
    }
    line.box(0, line.length, 2.77, 2.97, 0.02, 0.81, "metal");
    line.deck(0, line.length, 0, 1.52, apron, "paving");
  }
  main.lot(lots.medical);
  stalls(detail, clinic.point(1.04, 1.65), clinic.point(29, 1.65), 10, 4.61);
  const east = main.face(d, c);
  stalls(detail, east.point(0.04, 1.63), east.point(33.72, 1.63), 12);
  stalls(detail, south.point(1.9, 1.86), south.point(7.6, 1.86), 2, 4.59);
}
