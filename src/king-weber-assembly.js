import { lots, walks } from "./king-weber-grade.js";
import { apron, belt, pylon, shell, stalls, storefront } from "./king-weber-lots.js";

function gable(main, point, from, end, centre, half, peak, skin) {
  const north = centre - half, south = centre + half;
  const wide = [[from, south], [end, south], [end, north], [from, north]];
  const eaves = wide.map(([x, z]) => point(x, z));
  const ridge = wide.map(([x, z]) => point(x, centre + (z > centre ? 0.06 : -0.06)));
  for (const i of [0, 2]) {
    main.wall(eaves[i], eaves[i + 1], 4.375, 4.44, "panels");
    main.quad(eaves[i], eaves[i + 1], ridge[i + 1], ridge[i], 4.44, peak, "roof", 0x97928b);
  }
  for (const i of [1, 3]) {
    const a = eaves[i], b = eaves[(i + 1) % 4];
    const line = main.face(a, b);
    const p = line.point(half);
    main.quad(a, p, p, a, 4.375, [4.45, peak], skin);
    main.quad(p, b, b, p, 4.375, [peak, 4.45], skin);
  }
  main.cap(ridge, peak, "metal", 0x878481);
}

function sanctuary(main, detail) {
  const p = main.face([1845, -655], [1878, -645.5]).point;
  const walls = [[-28.3, -31.4], [-28.3, -5.6], [-21.48, -5.6], [-21.48, 14.9],
    [-24.1, 14.9], [-24.1, 23.45], [9.65, 23.45], [9.65, 12.7], [15.5, 6.08],
    [19.84, 6.08], [19.84, -5.72], [16.8, -5.72], [14.55, -9.95],
    [16.6, -11.83], [21.28, -11.83], [21.28, -20.4], [32.6, -20.4],
    [32.6, -38.3], [-2.55, -38.3], [-2.55, -31.4]].map(([x, z]) => p(x, z));
  shell(main, walls, 4.375, "pale");
  main.cap(walls, 4.375, "roof");
  const facets = [[-13.5, -5.4], [-13.5, 6.2], [-5.51, 14.33], [6, 14.33],
    [14.1, 6.2], [14.1, -5.4], [6, -13.7], [-5.51, -13.7]];
  const octagon = facets.map(([x, z]) => p(x, z));
  const peak = facets.map(([x, z]) => p(0.24 + x * 0.021, 0.34 + z * 0.021));
  belt(main, octagon, peak, 4.375, 9.06, "roof", 0x898684);
  main.cap(peak, 9.06, "metal");
  gable(main, p, 0.34, 19.84, 0.18, 5.9, 9.14, "pale");
  gable(main, p, -28.3, 0.95, -23.8, 7.6, 8.03, "brick");
  gable(main, p, 9.86, 30.5, -29.35, 8, 6.71, "pale");
  const front = main.face(walls[9], walls[10]);
  front.panel(3.96, 7.84, 2.66, 6.95, "cross", 0.04);
  for (const x of [0, 9.64]) {
    front.bays(x, x + 2.16, 0.09, 4.31, 1, 2, "brick", 0.025);
    const a = front.point(x, 0.025), b = front.point(x + 2.16, 0.025);
    main.quad(a, b, b, a, 4.31, x ? [6.08, 4.43] : [4.43, 6.08], "brick");
  }
  const lobby = main.face(walls[14], walls[15]);
  storefront(lobby, 0.42, lobby.length - 0.53, 2.87, 3, 1);
  main.cap(walks.church, apron, "paving");
  const wing = main.face(walls[16], walls[17]);
  wing.panel(0, wing.length, 0.1, 0.61, "panels", 0.024);
  for (let i = 0; i < 6; i++)
    wing.panel(i * 2.7 + 1.4, i * 2.7 + 2.75, 1.3, 3.09, "glass", 0.032);
  wing.box(0.1, 17.8, 3.74, 3.97, 0, 0.64, "metal");
  const entry = main.face(walls[5], walls[6]);
  storefront(entry, 0.64, 9.89, 3.2, 5, 2);
  entry.bays(12.5, 31.5, 1.1, 3.16, 9, 1, "glass", 0.026);
  entry.panel(3.27, 8.12, 3.19, 4.24, "wpa", 0.034);
  entry.box(0.36, 11.62, 4.21, 4.99, 0.016, 6.03, "metal", "roof", true);
  for (const x of [1.35, 10.64]) {
    entry.box(x - 0.23, x + 0.23, 0.032, 4.21, 4.56, 5.08, "brick", "panels", true);
    entry.stop(x, x, 4.82, 0.28);
  }
  entry.deck(0, entry.length, -0.01, 2.17, apron, "herring");
  const side = detail.face(walls[1], walls[2]);
  side.panel(1.18, 3.69, 0.048, 2.42, "entry", 0.022);
  for (const [x, z] of [[-18, -11], [-17, 8.1], [-1.3, -30.1], [11.3, -15.6]])
    detail.face(p(x, z), p(x + 1, z)).box(-1.27, 1.27, 4.375, 5.44, -1, 1,
      "louver", "cladding", true);
}

export function assembly(main, detail) {
  sanctuary(main, detail);
  main.lot(lots.assembly);
  stalls(detail, [1788, -625.5], [1853.3, -625.5], 24);
  stalls(detail, [1852.7, -614.7], [1787.66, -614.7], 24);
  stalls(detail, [1786.7, -606], [1847.46, -606], 22);
  stalls(detail, [1847.46, -595.33], [1786.7, -595.33], 22);
  stalls(detail, [1810.8, -588.84], [1844.05, -588.84], 12);
  stalls(detail, [1868.02, -613.42], [1852.58, -565.1], 18, 4.87);
  stalls(detail, [1772.74, -584.91], [1779.92, -617.18], 12, 4.84);
  stalls(detail, [1780.38, -627.65], [1795.47, -697.74], 26, 4.83);
  stalls(detail, [1809.15, -694.3], [1794.86, -630.77], 24);
  stalls(detail, [1871.63, -654.57], [1863.15, -628.53], 10, 4.58);
  pylon(main, [1874.57, -629.51], [1875.89, -633.51], 0.69, 2.64, "wpa");
}

function patio(main, detail, a, b) {
  const f = main.face(a, b);
  const g = detail.face(a, b);
  f.deck(1.1, 17.6, 0, 10.33, apron, "herring");
  f.bays(17.6, 1.1, 0.056, 1.91, 6, 1, "patio", 10.28);
  f.bays(1.1, 17.6, 0.056, 1.91, 6, 1, "patio", 10.39);
  f.stop(1.1, 17.6, 10.33);
  for (let i = 0; i <= 6; i++) {
    const x = 1.1 + 2.75 * i;
    g.box(x - 0.09, x + 0.09, 0.017, 1.98, 10.14, 10.52, "darkBrick", "panels", true);
  }
  for (const x of [1.1, 17.6]) {
    const side = main.face(f.point(x, 2.11), f.point(x, 10.31));
    side.bays(0, side.length, 0.046, 1.91, 3, 1, "patio", 0.03);
    side.panel(side.length, 0, 0.046, 1.91, "wood", -0.03);
    side.stop(0, side.length);
  }
  for (const [x, z, color] of [[4.25, 6.37, 0x943690], [9.26, 4.87, 0x302c31], [14.32, 7.01, 0x9c3e90]]) {
    const rim = [], top = [];
    for (let n = 0; n < 8; n++) {
      const angle = (-n * Math.PI) / 4, u = Math.cos(angle), v = Math.sin(angle);
      rim.push(f.point(x + 1.65 * u, z + 1.65 * v));
      top.push(f.point(x + 0.037 * u, z + 0.037 * v));
    }
    belt(detail, rim, top, 2.24, 2.68, "metal", color);
    belt(detail, rim.reverse(), top.reverse(), 2.226, 2.666, "metal", color);
    g.box(x - 0.029, x + 0.029, 0.023, 2.72, z - 0.029, z + 0.029, 0x241d17, undefined, true);
    g.box(x - 0.62, x + 0.62, 0.76, 0.83, z - 0.49, z + 0.49, "wood", "darkBrick", true);
    g.box(x - 0.09, x + 0.09, 0.017, 0.76, z - 0.09, z + 0.09, 0x24241e, undefined, true);
    f.stop(x - 0.57, x + 0.57, z, 0.5);
    for (const s of [-1, 1]) {
      const u = x + 0.98 * s;
      g.box(u - 0.24, u + 0.24, 0.47, 0.51, z - 0.24, z + 0.24, "wood", "darkBrick", true);
      g.box(u - 0.04, u + 0.04, 0.021, 0.47, z - 0.04, z + 0.04, 0x2d2824, undefined, true);
      g.box(u + 0.21 * s - 0.025, u + 0.21 * s + 0.025, 0.51, 0.91,
        z - 0.24, z + 0.24, 0x352c29, undefined, true);
    }
  }
}

export function ennios(main, detail, ring) {
  const walls = ring.slice().reverse();
  shell(main, walls, 4.32, "darkBrick");
  main.cap(walls, 4.32);
  for (const [a, b] of [[7, 6], [6, 5], [5, 4]]) {
    const f = main.face(ring[a], ring[b]);
    const n = a === 6 ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const l = (f.length / n) * i, r = (f.length / n) * (i + 1);
      const door = a === 5 && i === 4;
      f.panel(l + 0.44, r - 0.44, door ? 0.03 : 0.85, 2.8, door ? "entry" : "glass", 0.023);
    }
    f.box(0.02, f.length - 0.02, 3.14, 4.43, 0.03, 0.66, "wood", "panels", true);
    f.panel(f.length / 2 - 2.06, f.length / 2 + 2.06, 3.19, 4.39, "ennios", 0.69);
  }
  const g = main.face(ring[4], ring[3]);
  g.panel(0.44, g.length - 0.44, 0.048, 2.66, "glass", 0.026);
  const dining = main.face(ring[7], ring[6]);
  dining.deck(17.6, dining.length, 0, 1.59, apron, "herring");
  patio(main, detail, ring[7], ring[6]);
  pylon(main, [1896.6, -600.26], [1899.96, -599.23], 1.1, 3.01, "ennios");
  main.lot(lots.ennios);
  const east = main.face(ring[5], ring[4]);
  stalls(detail, east.point(0.91, 1.03), east.point(22.54, 1.03), 8);
  stalls(detail, [1933.82, -569.88], [1945.52, -574.48], 4, 4.8);
}

export function timHortons(main, detail, [a, b, c, d]) {
  const walls = [d, c, b, a];
  shell(main, walls, 4.57, "brick");
  main.cap(walls, 4.57);
  const front = main.face(d, c);
  front.bays(0, front.length, 0, 4.56, 3, 1, "timWall", 0.018);
  front.box(1.38, 7.78, 0.04, 6.24, 0.05, 1.21, "timGlass", "panels", true);
  front.panel(1.38, 7.78, 2.81, 6.24, "tim", 1.244);
  main.quad(front.point(1.97, 2.03), front.point(7.16, 2.03),
    front.point(7.16, 1.24), front.point(1.97, 1.24), 2.51, 2.81, "timGlass", 0xbda5a5, 0.26);
  front.stop(1.38, 7.78, 1.21);
  for (let i = 1; i < 4; i++) {
    const line = main.face(walls[i], walls[(i + 1) % 4]);
    const span = line.length;
    line.bays(0, span, 0.07, 4.58, i === 2 ? 3 : 6, 1, "timWall", 0.028);
    if (i === 1) {
      line.panel(2.3, 4.38, 0.04, 2.58, "entry", 0.055);
      line.panel(7.32, 13.78, 2.67, 4.41, "tim", 0.058);
    }
    if (i === 3) line.box(1.31, 5.46, 0.038, 3.11, 0.04, 0.68, "timWall", "stone", true);
    line.box(0.1, span - 0.1, 4.46, 4.86, -0.09, 0.066, "wood", undefined, true);
    line.deck(0, span, 0, i === 1 ? 1.92 : 0.99, apron, "paving");
  }
  front.deck(0, front.length, 0, 2.82, apron, "paving");
  stalls(detail, [1931.74, -607.37], [1949.88, -605.79], 7);
  pylon(main, [1903.92, -619.63], [1905.31, -623.78], 2.46, 4.68, "tim");
}
