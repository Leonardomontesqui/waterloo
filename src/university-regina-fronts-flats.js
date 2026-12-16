import { block, plant, shell } from "./university-regina-fronts-site.js";

const linen = 0xe5dfd4, red = 0x9e2830, charcoal = 0x424448;
const sandstone = [0xf2eddc, 0xe2e0da, 0xe8e5e0, 0xfefbf2];
const clay = [0xfff6ed, 0xf0dcd4, 0xf8efeb, 0xe9d8d2];

function apartments(m, ring, y, top, floors, skin, tint, skip = -1) {
  const walls = shell(m, ring, top, null, y);
  for (let i = 1; i < walls.length; i++) {
    if (i === skip) continue;
    const f = walls[i];
    const w = f.length;
    if (w < 2) f.panel(0, w, y, top, "blank", 0, 0xd3b7a0);
    else f.bays(0, w, y, top, Math.max(1, Math.round(w / 3.8)), floors, skin, 0, tint);
  }
  return walls;
}

function balconies(m, trim, f, a, b, y, pitch, n, reach) {
  for (let j = 0; j < n; j++) {
    const h = y + pitch * j;
    f.box(a, b, h - 0.15, h, 0, reach, 0xc7c3bb, 0x99968f);
    f.panel(a, b, h, h + 1.03, "rail", reach);
    m.wall(f.point(a), f.point(a, reach), h, h + 1.03, "rail");
    m.wall(f.point(b, reach), f.point(b), h, h + 1.03, "rail");
    const close = trim.face(f.point(a), f.point(b));
    close.box(-0.013, b - a + 0.013, h + 1, h + 1.052, reach - 0.037, reach + 0.044, linen);
  }
}

export function offCampus(m, trim, path, road) {
  const a = [1797.38, 155.59], b = [1809.86, 155.71], c = [1810.43, 154.01];
  const d = [1818.34, 154.09], e = [1824.18, 136.14], rear = [1804.18, 134.64];
  const core = [a, b, [1816.23, 137.22], rear];
  const [ground] = shell(m, core, 3.7, [null, "back", "back", "pale"], -0.024, false);
  ground.panel(0, 7.35, -0.012, 3.7, "store");
  ground.panel(7.35, ground.length, -0.012, 3.7, "lobby");
  ground.box(-0.03, ground.length, 2.87, 3.49, 0, 1.13, red, 0x792c30);
  ground.panel(8.57, 9.87, 2.91, 3.43, "number", 1.173);
  const ring = [a, b, c, d, e, [1815.54, 136], [1815.19, 136.91], rear];
  const [front, , right, east] = apartments(m, ring, 3.7, 24.59, 7, "sand", sandstone, 2);
  m.quad(c, core[2], e, d, 3.7, 3.7, 0x88827a);
  front.bays(0, 7.43, 3.7, 24.59, 1, 7, "slider");
  front.bays(7.43, front.length, 3.7, 24.59, 2, 7, "sand", 0, [0xb9a492, 0xcab198]);
  balconies(m, trim, front, 0.16, 7.29, 3.74, 2.98, 6, 1.51);
  front.box(0.1, 7.42, 21.08, 21.24, 0, 1.52, 0xccbfb2);
  for (const j of [0.12, 7.15]) front.box(j, j + 0.215, 21.24, 24.74, 1.19, 1.495, red, red, true);
  front.box(0.08, 7.42, 24.59, 24.81, -0.02, 1.525, red, red, true);
  right.bays(0, right.length, 3.7, 24.59, 1, 7, "slider");
  balconies(m, trim, right, 0.11, right.length - 0.125, 3.89, 2.98, 7, 1.43);
  for (const x of [0.33, 6.43, 12.54, 18.32]) {
    east.box(x - 0.204, x + 0.204, -0.023, 3.69, -0.56, -0.09, "pale", 0xb99d84, true);
    east.stop(x - 0.204, x + 0.204, -0.325, 0.253);
  }
  for (const f of [front, right]) f.stop(0, f.length, 1.43, 0.05, 3.59, 23.44);
  shell(m, [[1803.31, 155.54], [1808.09, 155.59], [1813.7, 136.86], [1809.47, 135.76]],
    27.48, "pale", 24.56);
  plant(front, 4.83, 11.62, 24.51, 1.6, 2.08, 0.77);
  path.polygon([[1801.63, 163.336], [1803.51, 155.655], b, [1812.1774, 153.6499],
    [1811.5474, 157.6499], [1810.62, 163.48]], 0.019);
  road.polygon([b, core[2], [1817.2019, 137.22], [1812.2493, 153.3392],
    [1814.4001, 154], [1812.1774, 153.6499]], 0.022);
}

export function universityPlace(m, trim, path) {
  const ring = [[1830.3, 150.9], [1848.5, 156.6], [1852.1, 145.2], [1850.6, 144.7],
    [1853.9, 134], [1855.2, 134.4], [1858.7, 123.2], [1854.1, 121.8], [1855, 118.8],
    [1848.9, 116.9], [1848, 119.8], [1841.1, 117.7], [1840.4, 119.9], [1839, 119.5],
    [1836.2, 128.4], [1837.8, 128.9], [1834.5, 139.5], [1832.7, 138.9], [1830, 147.7],
    [1831.2, 148.1]];
  const [f] = apartments(m, ring, -0.02, 20.82, 7, "sand", sandstone);
  f.bays(0, 7.53, -0.02, 20.82, 2, 7, "sand", 0, sandstone);
  f.bays(11.58, f.length, -0.02, 20.82, 2, 7, "sand", 0, sandstone);
  f.panel(7.53, 11.58, 0, 20.82, "blank");
  f.panel(3.47, 7.31, -0.01, 3.07, "lobby", 0.122);
  f.box(7.49, 11.62, 0, 22.72, -2.12, 0.69, "slit", 0xd5d2cb, true);
  const drum = f.point(1.66, 1.58);
  const arc = (r, n) => Array.from({ length: n }, (_, j) => {
    const t = -j * 2 * Math.PI / n;
    return [drum[0] + Math.sin(t) * r, drum[1] - Math.cos(t) * r];
  });
  const post = arc(0.937, 14);
  shell(m, post, 2.78, red, -0.03, false);
  const canopy = [f.point(1.66, 3.1), f.point(11.91, 3.1), f.point(11.91), f.point(1.66)];
  for (let j = 1; j < 9; j++) {
    const t = Math.PI * j / 9;
    canopy.push(f.point(1.66 - Math.sin(t) * 1.55, 1.55 - Math.cos(t) * 1.55));
  }
  for (let j = 0; j < canopy.length; j++)
    m.wall(canopy[j], canopy[(j + 1) % canopy.length], 2.77, 3.46, red);
  m.cap(canopy, 3.46, 0x8b4141);
  f.deck(1.66, 11.91, 3.1, 0, 2.77, 0xaeaaa0);
  for (let j = 0; j < 4; j++)
    m.quad(canopy[3 + j], canopy[(12 - j) % 12], canopy[11 - j], canopy[4 + j], 2.77, 2.77, 0xaeaaa0);
  f.box(14.18, 17.47, 20.78, 21.25, -15.23, -11.27, 0x9b998e, 0xbcb6a9, true);
  plant(f, 9.4, 25.69, 20.76, 2.31, 3.29, 1.54);
  const curb = trim.face(ring[0], ring[1]);
  curb.box(-0.06, f.length + 0.06, 20.6, 20.94, -0.11, 0.147, "coping");
  path.polygon([[1832.8497, 153.273], [1834.9503, 153.927], f.point(7.48, 1.67),
    f.point(7.48), f.point(3.29)], 0.019);
}

export function collegeResidence(m, trim, path) {
  const ring = [[1972.91, 155.39], [1989.92, 155.59], [1990.06, 134.98],
    [1980.82, 134.88], [1980.73, 140], [1977.71, 140.04], [1976.31, 142.08],
    [1977.74, 143.31], [1977.71, 146.05], [1972.98, 146]];
  const [f] = apartments(m, ring, -0.02, 13.29, 4, "brown", clay);
  f.bays(0, 12.23, -0.02, 13.29, 4, 4, "brown", 0, clay);
  f.panel(12.23, f.length, -0.02, 3.3, "lobby");
  f.bays(12.23, f.length, 3.3, 13.29, 1, 3, "pair");
  f.box(12.02, f.length + 0.067, 2.75, 3.19, -0.15, 1.34, 0xad653b, 0x52473d);
  const coping = trim.face(ring[0], ring[1]);
  coping.box(-0.06, f.length + 0.06, 13.17, 13.55, -0.139, 0.137, "coping");
  for (let i = 0; i < 3; i++) plant(f, 3.26 + 1.5 * i, 3.01, 13.23, 1.17, 1.52, 0.84);
  plant(f, 13.15, 14.28, 13.23, 2.67, 1.46, 0.96);
  path.polygon([[1988.38, 155.8], [1989.92, 155.82], ring[1], f.point(12.22),
    f.point(12.22, 1.85), [1988.35, 157.44]], 0.019);
}

function hip(m, ring, y, rise, tint) {
  const f = m.face(ring[0], ring[1]), d = m.face(ring[1], ring[2]).length;
  const a = f.length / 2, r = Math.min(a - 0.07, d / 2 - 0.1);
  const cap = [f.point(a - 0.05, -r), f.point(a + 0.05, -r),
    f.point(a + 0.05, r - d), f.point(a - 0.05, r - d)];
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    m.wall(ring[i], ring[j], y - 0.19, y, 0xc8bba7);
    m.quad(ring[i], ring[j], cap[j], cap[i], y, y + rise, "slates", tint);
  }
  m.cap(cap, y + rise, charcoal);
}

export function brickFlats(m, trim, path, road) {
  const ring = block(m, [1997.1, 154.38], [2005.22, 154.08], 22.04);
  const [f] = apartments(m, ring, -0.016, 10.27, 3, "pair", clay);
  f.panel(0, 2.89, 0, 3.23, "lobby");
  f.panel(2.89, f.length, 0, 3.23, "pair");
  f.bays(0, f.length, 3.23, 10.27, 2, 2, "brown", 0, clay);
  const eaves = block(m, f.point(-0.24, 0.23), f.point(f.length + 0.24, 0.23), 22.48);
  hip(m, eaves, 10.39, 1.79, 0x926744);
  f.box(-0.16, 3.21, 2.56, 2.78, -0.088, 1.06, charcoal, charcoal);
  const post = trim.face(ring[0], ring[1]);
  post.box(2.94, 3.06, 0, 2.558, 0.79, 0.91, charcoal, charcoal, true);
  f.stop(2.94, 3.06, 0.85);
  path.polygon([[1997.76, 155.5], [1999.08, 155.42], f.point(3.19, 1.83),
    f.point(3.19), ring[0]], 0.019);
  road.polygon([[1993.12, 165.202], [1997.02, 165.23], [1996.9, 154.3],
    [1996.1, 131.86], [1991.89, 131.86]], 0.022);
}

export function clapboardHouse(m, trim, path, road) {
  const ring = block(m, [2011.77, 151.62], [2021.06, 151.61], 18.29);
  const [f] = shell(m, ring, 5.45, ["clap", "clap", "house", "clap"]);
  const main = block(m, f.point(-0.29, 0.15), f.point(f.length + 0.29, 0.15), 18.82);
  hip(m, main, 5.59, 1.73, 0xe2dfd2);
  const wing = block(m, [2013.84, 156.58], [2021.8, 156.57], 5.009);
  const [entry] = shell(m, wing, 5.39, [null, "clap", "clap", "clap"]);
  entry.panel(0, 2.47, 0, 2.72, "clap");
  entry.panel(0.72, 1.92, 0.04, 2.36, "door", 0.041);
  entry.panel(2.47, entry.length, 0, 2.72, "house");
  entry.bays(0, entry.length, 2.72, 5.39, 2, 1, "house");
  for (const i of [1, 3]) {
    const wall = m.face(ring[i], ring[(i + 1) % 4]);
    for (let j = 0; j < 3; j++)
      wall.bays(2.48 + 5.45 * j, 4.92 + 5.45 * j, 0.06, 5.31, 1, 2, "house", 0.035);
  }
  hip(m, block(m, entry.point(-0.26, 0.31), entry.point(entry.length + 0.26, 0.31), 5.19),
    5.57, 1.41, 0xefece4);
  trim.face(wing[0], wing[1]).box(0.19, 2.21, 2.36, 2.5, -0.01, 0.82, 0xf2ebdf, 0xbbb09d);
  path.polygon([[2014.28, 165.3592], [2016.05, 165.3737], entry.point(2.23), entry.point(0.32)], 0.019);
  road.polygon([[2008.38, 165.31], [2012.98, 165.348], [2012.94, 151.7], [2011.49, 151.5],
    [2011.28, 132.1], [2008.24, 132.12]], 0.022);
}
