import { garage, garageEntry as entry } from "./king-uptown-grade.js";
import { beam } from "./king-uptown-terrace.js";
import { warehousePatios } from "./king-uptown-warehouse.js";

const p = garage.point;
const width = 16.46, center = width / 2, depth = 38.78;
const peak = 9.03, eave = 4.86, parapet = 7.18;
const iron = 0x292b30, paint = 0xc4d5e5;

function stairs(g, detail, f) {
  const { left: l, right: r, front, back, steps, tread, rise, floor } = entry;
  const top = floor + rise * steps;
  const last = front - tread * steps;
  f.deck(l, r, back, last, top, "slate");
  f.panel(l, r, top, 3.57, "clubDoor", back);
  f.deck(l, r, 0, back, 3.57, "granite");
  f.stop(l, r, back);
  for (let i = 0; i < steps; i++) {
    const y = floor + rise * i, d = front - tread * i;
    f.panel(l, r, i ? y : -0.035, y + rise, "granite", d);
    f.deck(l, r, d - tread, d, y + rise, "sidewalk", 0xb7b2ae);
    if (d > 0.157) {
      const z = Math.max(0.157, d - tread);
      g.wall(p(l, z), p(l, d), -0.02, y + rise, "granite");
      g.wall(p(r, d), p(r, z), -0.02, y + rise, "granite");
    }
  }
  for (const [a, b, low, high] of [[p(l, front), p(l, last), floor, top], [p(r, last), p(r, front), top, floor]]) {
    beam(detail.face(a, b), 0, steps * tread, low + 0.88, high + 0.88, 0.048, 0.117, iron);
  }
  const t = detail.face(p(0, 0), p(width, 0));
  for (const x of [l + 0.095, r - 0.095]) {
    t.box(x - 0.026, x + 0.026, 0.12, 1.02, 0.21, 0.26, iron, iron, true);
    t.box(x - 0.026, x + 0.026, top - 0.13, top + 0.878, last + 0.033, last + 0.082, iron, iron, true);
  }
  for (const [a, b] of [[p(l, 0), p(l, back)], [p(r, back), p(r, 0)]]) {
    g.wall(a, b, 0, 3.57, "cast", 0x791f39);
    g.collision(a, b, 0.094);
  }
  f.panel(l, r, 3.57, 6.08, "cast");
  f.box(l - 0.12, r + 0.12, 3.58, 5.78, 0, 0.53, "crown", iron);
}

function elevation(g, detail, f) {
  const t = detail.face(p(0, 0), p(width, 0));
  for (const [l, r] of [[0, entry.left], [entry.right, width]]) {
    f.bays(l, r, -0.07, 1.14, 3, 1, "granite");
    f.bays(l, r, 1.14, 6.08, 3, 2, "cast");
    f.stop(l, r, 0.11);
  }
  for (const [l, r] of [[1.04, 4.04], [4.88, 5.92], [10.54, 11.58], [12.42, 15.42]]) {
    const wide = r - l > 2;
    f.panel(l, r, 1.14, 3.94, wide ? "clubGlass" : "steelShade", 0.032, 0xd9dadb);
    f.panel(l, r, 3.94, 5.76, "cast", 0.032, 0xb8b9c0);
    t.panel(l, r, 5.1, 5.19, 0x5e6771, 0.051);
    t.box(l - 0.017, r + 0.017, 1.09, 1.14, 0.01, 0.202, "granite");
    if (wide) t.box(l - 0.017, r + 0.017, 2.23, 2.28, 0.014, 0.143, iron);
  }
  for (const [l, r] of [[0, 1.04], [4.04, 4.88], [5.92, entry.left], [entry.right, 10.54], [11.58, 12.42], [15.42, width]]) {
    f.box(l, r, 1.136, 6.08, 0, 0.157, "cast");
    f.panel(l, r, -0.04, 1.136, "granite", 0.157);
    g.wall(p(l, 0), p(l, 0.157), -0.04, 1.136, "granite");
    g.wall(p(r, 0.157), p(r, 0), -0.04, 1.136, "granite");
  }
  stairs(g, detail, f);
  const edge = (parapet - eave) * center / (peak - eave);
  for (const [l, r, y, h] of [
    [0, edge, parapet, parapet], [edge, center, parapet, peak],
    [center, width - edge, peak, parapet], [width - edge, width, parapet, parapet],
  ]) {
    f.panel(l, r, 6.08, [h, y], "cast");
    t.panel(l, r, [y - 0.107, h - 0.107], [h, y], iron, 0.042);
    if (y === h) {
      f.deck(l, r, -0.342, 0, y, iron);
      f.panel(r, l, eave, y, "cast", -0.342);
    }
  }
  for (const [l, r] of [[0, 1.04], [4.04, 4.88], [11.58, 12.42], [15.42, width]]) {
    f.box(l - 0.021, r + 0.021, 7.11, 7.46, -0.328, 0.063, "cast", "cast", true);
    t.panel(l, r, 7.35, 7.47, iron, 0.083);
  }
}

function roof(g, detail, f) {
  for (const [u, v] of [[0, depth], [width, 0]]) {
    const other = depth - v;
    g.quad(p(u, -v), p(u, -other), p(center, -other), p(center, -v), eave, peak, "roof", 0x575859);
  }
  f.panel(width, center, eave - 0.08, [peak, eave], "cast", -depth);
  f.panel(center, 0, eave - 0.08, [eave, peak], "cast", -depth);
  f.bays(width, 0, -0.07, eave - 0.08, 5, 2, "cast", -depth);
  f.panel(14.18, 10.73, 0.01, 3.1, "rollUp", -depth - 0.041);
  f.panel(9.41, 8.29, 0.01, 2.38, "exitDoor", -depth - 0.041);
  f.stop(width, 0, -depth);
  for (const [a, b] of [[6.22, 9.17], [16.96, 19.62], [19.94, 22.37], [31.39, 34.26]]) {
    f.box(1.62, 5.78, 5.58, 8.31, -b, -a, "metal", "roof", true);
    f.box(2.48, 4.94, 8.16, 9.24, -b + 0.19, -a - 0.17, "vents", "metal", true);
  }
  const t = detail.face(p(0, 0), p(width, 0));
  const y = (u) => eave + (width - u) * (peak - eave) / center + 0.091;
  for (let i = 0; i < 13; i++) {
    const a = -5.56 - i * 2.05;
    g.quad(p(12.33, a), p(12.33, a - 2.05), p(9.09, a - 2.05), p(9.09, a), y(12.33), y(9.09), "solar");
  }
  t.box(center - 0.1, center + 0.1, 8.97, 9.086, -depth - 0.04, 0.022, iron, iron, true);
}

function side(g, detail, south) {
  const a = south ? p(width, 0) : p(0, -depth);
  const b = south ? p(width, -depth) : p(0, 0);
  const f = g.face(a, b), t = detail.face(a, b);
  f.stop(0, depth);
  f.bays(0, depth, -0.07, eave, 13, 2, "cast", 0, paint);
  const l = south ? 0 : depth - 3.94, r = l + 3.94;
  f.panel(l, r, eave, 6.31, "cast");
  f.panel(south ? 0 : depth - 0.342, south ? 0.342 : depth, 6.31, parapet, "cast");
  f.panel(l + 0.83, r - 0.68, 1.15, 3.65, "steelGlass", 0.036);
  t.box(l + 0.76, r - 0.61, 1.06, 1.15, 0, 0.134, 0x898f94);
  const u = south ? r : l;
  f.deck(l, r, -1.3, 0, 6.31, "roof");
  if (south) g.wall(f.point(u), f.point(u, -1.3), eave, 6.31, "cast");
  else g.wall(f.point(u, -1.3), f.point(u), eave, 6.31, "cast");
  f.panel(r, l, eave, 6.31, "cast", -1.3);
  for (let i = 0; i < 9; i++) {
    const x = south ? 6.03 + i * 3.72 : depth - 6.03 - i * 3.72;
    const front = i === 0 && south, shop = i === 7 && south;
    f.panel(x - 1.46, x + 1.46, 2.51, 4.43, front ? "warehouse" : shop ? "herb" : "factoryGlass", 0.051);
    if (i % 3 === 0 || shop) f.panel(x - 0.64, x + 0.64, 0.028, 2.26, "archExit", 0.042);
    else f.panel(x - 0.89, x + 0.89, 0.69, 2.18, "steelShade", 0.028);
    t.box(x - 1.79, x - 1.61, 0, eave, 0, 0.085, "cast");
    t.box(x - 1.54, x + 1.54, 2.39, 2.51, 0, 0.14, "cast");
  }
}

export function waterlooGarage(g, detail, ring) {
  const f = g.face(p(0, 0), p(width, 0));
  elevation(g, detail, f);
  roof(g, detail, f);
  side(g, detail, false);
  side(g, detail, true);
  warehousePatios(g, detail, f, ring);
}
