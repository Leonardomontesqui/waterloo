import { lobby, slopes, kingWeberLevel, lots } from "./king-weber-grade.js";
import { apron, stalls, belt } from "./king-weber-lots.js";

const first = lobby + 3.08;
const storey = 2.645;
const lounge = first + 18 * storey;
const roof = lobby + 53.3;
const lawn = 0xb9ffb6;
const ivory = 0xede5db;
const bays = [0xf8f7f4, 0xe3dfda, 0xffffff, 0xf1ede7, 0xe9e7e4];

function balcony(main, f, l, r) {
  const back = -1.87;
  f.bays(l, r, first, lounge, 1, 18, "recess", back, bays);
  for (let i = 0; i < 18; i++) {
    const y = first + i * storey;
    if (i) f.deck(l, r, 0, back, y - 0.16, "concrete", 0xbbb2a9);
    f.panel(l, r, i ? y - 0.16 : y, y + 1.04, "guard");
    f.deck(l, r, back, -0.024, y, "concrete");
  }
  for (const x of [l - 0.105, r]) {
    f.panel(x, x + 0.105, first, lounge, "flutes");
    main.wall(f.point(x, back), f.point(x), first - 0.16, lounge, "concrete", ivory);
    main.wall(f.point(x + 0.105), f.point(x + 0.105, back), first - 0.16, lounge, "concrete", ivory);
  }
}

function tower(main, detail) {
  const corners = [[1772.6, -511.9], [1820.2, -511.9], [1820.2, -538.4], [1772.6, -538.4]];
  for (let i = 0; i < 4; i++) {
    const a = corners[i], b = corners[(i + 1) % 4];
    const f = main.face(a, b);
    const width = f.length, mid = width / 2;
    const side = i % 2 === 1;
    const l = side ? 6.25 : 10.1, r = l + 4.4;
    const back = side ? 0 : -1.39;
    for (const start of [l, width - r]) balcony(main, f, start, start + 4.4);
    f.bays(r + 0.105, mid - 0.14, first, lounge, 1, 18, side ? "ribbon" : "stripe", back, bays);
    f.bays(mid + 0.14, width - r - 0.105, first, lounge, 1, 18, side ? "ribbon" : "stripe", back, bays);
    f.box(mid - 0.14, mid + 0.14, first, lounge, back, 0.06, "flutes", "concrete");
    if (side) {
      f.bays(0, l - 0.105, first, lounge, 1, 18, "stripe", 0, bays);
      f.bays(width - l + 0.105, width, first, lounge, 1, 18, "stripe", 0, bays);
    } else {
      for (const x of [0, width - 6.4]) {
        f.panel(x, x + 6.4, lobby - 0.12, first + storey, "flutes");
        f.bays(x, x + 6.4, first + storey, lounge, 1, 17, "core");
        f.stop(x, x + 6.4);
      }
      for (const x of [6.4, width - l + 0.105])
        f.bays(x, x + l - 6.505, first, lounge, 1, 18, "ribbon", back, bays);
      main.wall(f.point(6.4), f.point(6.4, back), lobby, lounge, "concrete", ivory);
      main.wall(f.point(width - 6.4, back), f.point(width - 6.4), lobby, lounge, "concrete", ivory);
    }
    const offset = side ? 1.45 : 1.72;
    const start = side ? 1.72 : 6.4, end = width - start;
    if (!side) {
      for (const [x, sign] of [[0, 1], [width, -1]]) {
        const p = f.point(x), q = f.point(x, -1.72);
        const r = f.point(x + sign * 6.4, -1.72);
        main.wall(...(sign > 0 ? [q, p] : [p, q]), lobby, first - 0.16, "flutes");
        main.wall(...(sign > 0 ? [r, q] : [q, r]), lobby, first - 0.16, "concrete");
        main.collision(q, p);
        main.collision(q, r);
      }
    } else {
      for (const x of [6.2, 10.7, 15.8, 20.3]) {
        f.box(x - 0.12, x + 0.12, lobby, first - 0.16, -1.45, -0.07, "flutes", "concrete");
        f.stop(x - 0.12, x + 0.12, -0.07);
      }
    }
    const ground = i === 0 ? 9 : side ? 6 : 10;
    for (let j = 0; j < ground; j++) {
      const x = start + ((end - start) * j) / ground;
      const right = start + ((end - start) * (j + 1)) / ground;
      const skin = i === 0 && j === 5 ? "entry" : j % 3 === 0 && i ? "panels" : "glass";
      f.panel(x, right, lobby - 0.12, first - 0.16, skin, -offset);
    }
    f.stop(start, end, -offset);
    f.panel(side ? 0 : start, side ? width : end, first - 0.16, first, "flutes");
    f.bays(0, width, lounge, roof - 0.35, Math.round(width / 3), 1, "glass", 0, bays);
    f.panel(-0.75, width + 0.75, roof - 0.35, roof, "flutes", 0.75);
    f.deck(side ? 0 : -0.75, side ? width : width + 0.75, 0.75, 0, roof - 0.35, "concrete");
  }
  const south = main.face(corners[0], corners[1]);
  south.deck(-0.75, 48.35, -27.25, 0.75, roof, "roof");
  south.deck(0, 47.6, 0, -26.5, lounge, "concrete", ivory);
  south.deck(0, 47.6, 0, -26.5, first - 0.16, "concrete");
  south.box(10.58, 37.16, roof, roof + 2.57, -16.2, -10.15, "cladding", "cladding", true);
  for (const x of [12, 19.2, 26.4, 33.6])
    detail.face(corners[0], corners[1]).panel(x, x + 1.68, roof + 0.67, roof + 1.78, "louver", -10.12);
}

function lamp(main, detail, x, z, address = false) {
  const y = kingWeberLevel(x, z) ?? 0;
  const f = main.face([x, z], [x + 0.31, z - 0.95]);
  const g = detail.face([x, z], [x + 0.31, z - 0.95]);
  const top = y + (address ? 1.17 : 2.32);
  const w = address ? 0.58 : 0.04;
  const d = address ? 0.31 : 0.04;
  f.box(-w, w, y - 0.16, top, -d, d, address ? "flutes" : 0x322f2b, undefined, true);
  if (address) {
    g.box(-0.62, 0.62, top, top + 0.075, -0.35, 0.35, "metal", "concrete", true);
    g.panel(-0.26, 0.26, top - 0.59, top - 0.11, "id375", 0.33);
  }
  const head = top + (address ? 0.11 : 0.04);
  g.box(-0.14, 0.14, head - 0.05, head + 0.32, -0.14, 0.14, 0xede5d2, undefined, true);
  g.box(-0.19, 0.19, head + 0.32, head + 0.39, -0.19, 0.19, 0x37352f, undefined, true);
  f.stop(-w, w, 0, d);
}

function entrance(main, detail) {
  const f = main.face([1798, -511.9], [1799, -511.9]);
  for (const x of [-4.25, 4.25]) {
    for (const z of [0.5, 7.3]) {
      f.box(x - 0.22, x + 0.22, lobby + 0.02, lobby + 2.83, z - 0.26, z + 0.26, "flutes", "concrete", true);
      f.stop(x - 0.22, x + 0.22, z, 0.26);
    }
  }
  f.box(-4.87, 4.87, lobby + 2.83, lobby + 3.54, 0.16, 7.8, "flutes", "concrete", true);
  f.deck(-4.87, 4.87, 0.16, -1.72, lobby + 2.83, "concrete");
  const g = detail.face([1798, -511.9], [1799, -511.9]);
  for (const x of [-3.6, 3.6])
    g.box(x - 0.16, x + 0.16, lobby + 2.74, lobby + 2.83, 4, 4.55, 0xe6ded0, undefined, true);
  for (const x of [-4.25, 4.25]) {
    g.box(x - 0.95, x + 0.95, lobby + 0.025, lobby + 0.14, 6.25, 8.32, "concrete", undefined, true);
    g.deck(x - 0.84, x + 0.84, 6.36, 8.21, lobby + 0.147, "soil");
  }
}

export function columbiaPlace(main, detail) {
  for (const [a, b, c, d, skin] of slopes)
    main.quad(a, b, c, d, 0.024, lobby + 0.024, skin, skin === "grass" ? lawn : undefined);
  main.cap(slopes.map((q) => q[3]), lobby + 0.024, "grass", lawn);
  main.cap([[1767, -512], [1811.5, -512], [1812, -508.6], [1811, -501.9],
    [1807, -501], [1786, -501], [1777, -502], [1767, -502]], lobby + 0.038, "asphalt");
  main.cap([[1781, -514], [1805.5, -514], [1805.5, -510], [1781, -510]], lobby + 0.049, "paving");
  main.lot(lots.garage);
  stalls(detail, [1831.1, -550.7], [1845.8, -550.7], 5);
  main.cap([[1771.3, -512], [1771.3, -539.6], [1821.65, -539.6], [1821.65, -514.3],
    [1820.3, -512.7], [1816.12, -511.85], [1816.12, -510], [1821.4, -510.9],
    [1823.46, -513.7], [1823.46, -541.38], [1769.5, -541.38], [1769.5, -512]],
    lobby + 0.042, "paving");
  for (const [x, z] of [[1835.5, -502.5], [1833, -495.6], [1823, -509], [1824.1, -520], [1823.4, -529]])
    lamp(main, detail, x, z, x > 1830);
  entrance(main, detail);
  tower(main, detail);
}

export function bianca(main, detail) {
  const front = [[1797.4, -470], [1805.6, -494.45]];
  const f = main.face(...front);
  const wall = [...front, [1785.8, -494.3], [1780.3, -470.4]];
  const eaves = [f.point(-1.04, 1.24), f.point(f.length + 1.2, 1.24),
    [1784.85, -495.44], [1778.95, -469.27]];
  const peak = [f.point(2.65, -8.15), f.point(15.6, -8.2),
    f.point(15.56, -8.3), f.point(2.61, -8.25)];
  const trim = wall.map(([x, z], i) => [
    x * 0.7 + eaves[i][0] * 0.3, z * 0.7 + eaves[i][1] * 0.3,
  ]);
  for (let i = 0; i < wall.length; i++) {
    const a = wall[i], b = wall[(i + 1) % wall.length];
    const line = main.face(a, b);
    line.bays(0, line.length, -0.04, 3.04, Math.ceil(line.length / 4), 1, "brick");
    line.stop(0, line.length);
  }
  belt(main, wall, trim, 3.04, 3.1, "wood");
  belt(main, trim, eaves, 3.1, 4.26, "wood");
  belt(main, eaves, peak, 4.26, 7.75, "roof", 0x797674);
  main.cap(peak, 7.75, "roof", 0x797674);
  f.panel(0.55, 4.27, 0.43, 2.36, "drinks", 0.022);
  f.panel(4.85, 6.32, 0.08, 2.36, "door", 0.022);
  f.panel(6.32, 10.51, 0.43, 2.36, "drinks", 0.022, 0xdaccc2);
  f.panel(11.1, 16.75, 0.06, 2.36, "bakery", 0.022);
  f.bays(17.42, 25.24, 0.44, 2.36, 2, 1, "glass", 0.022, 0x9d776b);
  f.panel(20.38, 22.23, 0.06, 2.36, "entry", 0.04);
  f.panel(0.55, 10.51, 2.38, 3.03, "convenience", 0.03);
  f.panel(17.42, 25.24, 2.38, 3.03, "boutique", 0.03);
  for (const [l, r, skin] of [[8.3, 17.36, "pizza"], [18.1, 24.65, "boutique"]])
    main.quad(f.point(l, 0.41), f.point(r, 0.41), f.point(r, 1.28), f.point(l, 1.28), 3.12, 4.25, skin);
  main.lot(lots.bianca);
  f.deck(0, f.length, -0.02, 1.64, apron, "paving");
  stalls(detail, f.point(0.32, 1.7), f.point(11.2, 1.7), 4);
  stalls(detail, f.point(14.9, 1.7), f.point(23.2, 1.7), 3);
  stalls(detail, [1822.86, -488.29], [1820.96, -480.43], 3);
  stalls(detail, [1818.1, -473.59], [1814.75, -462.45], 4);
  const rear = detail.face(wall[2], wall[3]);
  for (const x of [3, 18]) rear.panel(x, x + 1.3, 0.03, 2.19, "entry", 0.027);
}
