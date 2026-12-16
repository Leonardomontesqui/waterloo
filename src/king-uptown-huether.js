import { hotel, patio } from "./king-uptown-grade.js";
import { princessStreet, blade } from "./king-uptown-princess.js";
import { barleyWorks, beam } from "./king-uptown-terrace.js";

const p = hotel.point;
const iron = 0x292529;
const eave = 11.36, peak = 14.49;
const end = 43.5, west = 34.16, rear = patio.back;

function dormer(g, f, x) {
  const at = f.point;
  const a = x - 0.73, b = x + 0.73;
  f.panel(a, b, eave, 13.54, "dormer", 0.12);
  f.panel(a, x, 13.54, [14.3, 13.64], "metal", 0.12);
  f.panel(x, b, 13.54, [13.64, 14.3], "metal", 0.12);
  g.wall(at(a, -0.9), at(a, 0.12), eave, 13.64, "shingles");
  g.wall(at(b, 0.12), at(b, -0.9), eave, 13.64, "shingles");
  for (const [l, r, low, high] of [[a, x, 13.64, 14.3], [x, b, 14.3, 13.64]]) {
    g.quad(at(l, 0.2), at(r, 0.2), at(r, -1.16), at(l, -1.16), [low, high], [high, low], "shingles");
    f.panel(l, r, [low - 0.085, high - 0.085], [high, low], 0xb3aea3, 0.2);
  }
}

function mansard(g, f) {
  const a = p(west, 0), b = p(end, 0), c = p(end, rear), d = p(west, rear);
  const e = p(west + 1.1, -1.1), h = p(end - 1.1, -1.1);
  const j = p(end - 1.1, rear + 1.1), k = p(west + 1.1, rear + 1.1);
  for (const points of [[a, b, h, e], [b, c, j, h], [c, d, k, j], [d, a, e, k]])
    g.quad(...points, eave, peak, "shingles");
  f.deck(west + 1.1, end - 1.1, rear + 1.1, -1.1, peak, "roof");
  for (const z of [-0.21, rear + 0.91])
    f.box(38.14, 38.96, eave - 0.07, 14.97, z - 0.65, z, "buff", "buff", true);
  for (const x of [36.19, 41.07]) dormer(g, f, x);
}

function awning(g, f, x, width, tall) {
  const arc = [0, 0.68, 0.92, 1, 0.92, 0.68, 0];
  const at = f.point, l = x - width, r = x + width;
  const rise = tall ? 0.85 : 0.58;
  for (let i = 0; i < 6; i++) {
    const a = l + i * width / 3, b = l + (i + 1) * width / 3;
    const y = 2.72 + rise * arc[i], z = 2.72 + rise * arc[i + 1];
    g.quad(at(a, 0.84), at(b, 0.84), at(b), at(a), [y, z], [z, y], "canopy");
    f.panel(a, b, 2.58, [z, y], "canopy", 0.84, 0xe9dacf);
  }
  g.wall(at(l), at(l, 0.84), 2.58, 2.72, "canopy");
  g.wall(at(r, 0.84), at(r), 2.58, 2.72, "canopy");
  f.deck(l, r, 0.84, 0, 2.58, "canopy", 0x887466);
}

function kingSide(g, detail) {
  const a = p(end, 0), b = p(end, rear);
  const f = g.face(a, b), t = detail.face(a, b);
  f.bays(0, f.length, -0.08, eave, 7, 4, "buff");
  f.stop(0, f.length);
  for (const [i, x] of [2.14, 6.44, 10.81, 15.18, 19.48].entries()) {
    const tower = i % 2 === 0, d = tower ? 0.185 : 0;
    const l = x - 1.53, r = x + 1.53;
    if (tower) {
      f.bays(l, r, 3.53, 14.79, 1, 4, "buff", d);
      for (const [y, top, back] of [[3.53, eave, 0], [eave, 14.79, -1.19]]) {
        g.wall(f.point(l, back), f.point(l, d), y, top, "buff");
        g.wall(f.point(r, d), f.point(r, back), y, top, "buff");
      }
      f.panel(r, l, peak, 14.79, "buff", -1.19);
      f.deck(l, r, -1.19, d, 14.79, iron);
      f.deck(l, r, d, 0, 3.53, "buff");
      f.panel(l + 0.17, r - 0.17, 11.43, 14.49, "archedPair", d + 0.031);
    } else {
      dormer(g, f, x);
      f.panel(l - 0.45, r + 0.45, 10.7, eave - 0.035, "frieze", 0.052);
    }
    f.panel(x - 1.11, x + 1.11, 4.1, tower ? 6.74 : 7.34, tower ? "windowPair" : "archedPair", d + 0.034);
    f.panel(x - 1.11, x + 1.11, 7.69, 10.15, "windowPair", d + 0.034);
    for (const h of [4.1, 7.69, ...(tower ? [11.43] : [])]) {
      t.box(x - 1.17, x + 1.17, h - 0.105, h, d, d + 0.128, 0x8d7660);
      t.panel(x - 1.12, x + 1.12, h - 0.39, h - 0.105, "frieze", d + 0.04);
    }
    const w = i === 1 ? 1.08 : 0.87;
    f.panel(x - w, x + w, 0.018, 2.77, i === 0 || i === 3 ? "pubDoor" : "hotelDoor", 0.043);
    awning(g, f, x, w + 0.12, i === 1);
  }
  f.panel(12.03, 15.41, 3.55, 4.96, "notice", 0.35);
  f.panel(4.07, 5.03, 0.87, 1.91, "movieD", 0.072);
  blade(g, f, 0.81, 4.55, 5.69, 1.12, "lion");
  blade(g, f, 0.74, 3.2, 4.13, 0.95, "cafe1842");
  blade(g, f, 20.83, 3.95, 4.95, 1.07, "jazz");
  const q = f.point;
  for (const [u, v, from, to] of [
    [0.55, 21.62, 1.29, 0.915], [21.62, 29.43, 0.915, 0.7759],
  ]) g.quad(q(u, from), q(v, to), q(v), q(u), 0.019, 0.028, "sidewalk");
}

function fireEscape(g, detail, a, b, onPatio = false) {
  const f = g.face(a, b), t = detail.face(a, b);
  const levels = [3.91, 6.54, 9.24, 11.88];
  if (onPatio) {
    f.stop(3.45, 5.65, 0.86, 0.06, patio.floor - 0.04, 6.53);
    g.collision(f.point(5.65), f.point(5.65, 0.86), 0.06, patio.floor - 0.04, 6.53);
  }
  for (const [i, y] of levels.entries()) {
    if (!i && onPatio) continue;
    const x = i % 2 ? 2.37 : 6.41;
    f.box(x - 0.78, x + 0.78, y - 0.15, y, 0, 1.54, iron);
    beam(f, x - 0.77, x + 0.77, y + 0.92, y + 0.92, 0.06, 1.53);
    for (const h of [x - 0.74, x + 0.74]) {
      t.box(h - 0.024, h + 0.024, y - 0.03, y + 0.96, 1.46, 1.511, iron, iron, true);
      g.quad(f.point(h - 0.03), f.point(h + 0.03), f.point(h + 0.03, 1.46), f.point(h - 0.03, 1.46), y - 1.1, y - 0.14, iron);
    }
    beam(t, x - 0.71, x + 0.71, y + 0.02, y + 0.93, 0.039, 1.482);
    beam(t, x - 0.71, x + 0.71, y + 0.93, y + 0.02, 0.039, 1.474);
    if (!i) continue;
    const low = levels[i - 1], l = 3.15, r = 5.63;
    const u = i % 2 ? y : low, v = i % 2 ? low : y;
    const d0 = i % 2 ? 0.09 : 0.83, d1 = d0 + 0.676;
    for (const d of [d0, d1]) {
      beam(f, l, r, u - 0.15, v - 0.15, 0.16, d);
      beam(f, l, r, u + 0.89, v + 0.89, 0.055, d);
    }
    for (let j = 0; j < 13; j++) {
      const x = l + (r - l) * j / 13;
      const z = u + (v - u) * (j + 0.5) / 13;
      t.deck(x, x + (r - l) / 13, d0 - 0.015, d1 - 0.015, z, iron);
      t.deck(x, x + (r - l) / 13, d1 - 0.015, d0 - 0.015, z - 0.038, iron);
      if (j % 4 === 2) t.panel(x - 0.019, x + 0.019, z - 0.03, z + 0.92, iron, d1 + 0.013);
    }
  }
}

function hotelEnds(g, detail, f) {
  const a = p(end, rear), b = p(west, rear);
  const north = g.face(a, b);
  f.bays(west, end, -0.08, eave, 3, 4, "buff");
  for (const x of [35.81, 38.6, 41.49]) {
    f.panel(x - 0.47, x + 0.47, 0.54, 2.73, "shutter", 0.032);
    f.panel(x - 0.52, x + 0.52, 4.14, 6.81, "archedTall", 0.048);
    f.panel(x - 0.45, x + 0.45, 7.7, 10.12, "sash", 0.032);
  }
  north.bays(0, north.length, -0.08, 3.85, 3, 1, "buff");
  north.bays(0, north.length, 3.85, eave, 3, 2, "render", 0xfff8ec);
  north.panel(0.49, 1.37, 4, 10.69, "wallSign", 0.04);
  north.panel(0.45, 1.63, 0.01, 2.39, "hotelDoor", 0.039);
  north.panel(1.94, 3.23, 4.52, 6.91, "shutter", 0.035);
  north.panel(1.94, 3.23, 7.81, 10.16, "sash", 0.035);
  north.panel(0, north.length, 10.73, eave, "frieze", 0.046);
  dormer(g, north, 2.18);
  dormer(g, north, 6.82);
  north.stop(0, north.length);
  fireEscape(g, detail, p(west, 0), p(end, 0));
  fireEscape(g, detail, a, b, true);
}

function brewery(g, f) {
  const side = g.face(p(0, -24.07), p(0, 0));
  const turn = g.face(p(8.38, rear), p(8.38, -24.07));
  const end = g.face(p(8.38, -24.07), p(0, -24.07));
  const court = g.face(p(west, rear), p(8.38, rear));
  for (const w of [side, turn, end]) {
    w.bays(0, w.length, -0.08, 11.08, Math.ceil(w.length / 3.8), 4, "creamBrick");
    w.stop(0, w.length);
  }
  side.panel(2.26, 3.58, 0, 2.28, "exitDoor", 0.042);
  court.bays(0, court.length, -0.08, 9.46, 7, 3, "buff");
  court.stop(0, court.length);
  for (const u of [1.19, 6.32, 8.64, 11.16, 14.73, 18.22, 21.19, 23.44])
    court.panel(u - 0.49, u + 0.49, 7.4, 8.34, "shutter", 0.03);
  court.panel(0.76, 2.51, patio.floor, 6.32, "pubDoor", 0.043);
  court.panel(3.1, 6.77, 4.72, 6.57, "windowPair", 0.035);
  court.panel(7.18, 9.31, patio.floor, 6.35, "brewDoor", 0.053);
  court.panel(9.62, 12.91, 4.72, 6.57, "windowPair", 0.035);
  f.deck(0, 8.38, -24.07, -18.37, 11.08, "roof");
  f.deck(0, 8.38, -18.37, 0, 11.08, "roof");
  f.deck(8.38, west, -18.37, 0, 11.08, "roof");
  g.quad(p(west, rear), p(8.38, rear), p(8.38, -18.37), p(west, -18.37), 9.46, 11.08, "shingles");
  g.wall(p(west, rear), p(west, 0), 9.46, eave, "buff");
  f.box(19.08, 23.33, 11.04, 12.55, -17.24, -15.16, "vents", "metal", true);
  f.box(28.34, 30.88, 11.06, 12.86, -9.11, -6.88, "metal", "metal", true);
}

export function huether(g, detail) {
  const f = g.face(p(0, 0), p(end, 0)), t = detail.face(p(0, 0), p(end, 0));
  princessStreet(g, f, t);
  kingSide(g, detail);
  mansard(g, f);
  hotelEnds(g, detail, f);
  brewery(g, f);
  barleyWorks(g, detail, f);
}
