import { hotel, patio } from "./king-uptown-grade.js";
import { umbrellas } from "./king-uptown-tables.js";

const steel = 0x272829;
const p = hotel.point;
const { floor, base, edge, top, start, back, north, left, leftRail, rightRail } = patio;

export function beam(f, a, b, y, end, h, d, color = steel) {
  f.panel(a, b, [y, end], [end + h, y + h], color, d);
  f.panel(b, a, [end, y], [y + h, end + h], color, d - 0.036);
}

function rail(g, detail, a, b, first, last) {
  const f = g.face(a, b), t = detail.face(a, b);
  const n = Math.ceil(f.length / 1.72);
  f.stop(0, f.length, 0, 0.053, floor - 0.1, floor + 1.18);
  const h = 0.046, joinStart = first === "turn", joinEnd = last === "turn";
  const l = joinStart ? -h : 0, r = f.length + (joinEnd ? h : 0);
  const x = f.point(-l, -h), y = f.point(l, h);
  const z = f.point(r, h), w = f.point(2 * f.length - r, -h);
  const low = floor + 1.01, high = floor + 1.09;
  g.wall(y, z, low, high, steel);
  g.wall(w, x, low, high, steel);
  g.quad(x, y, z, w, high, high, steel);
  g.quad(y, x, w, z, low, low, steel);
  if (!first) g.wall(x, y, low, high, steel);
  if (!last) g.wall(z, w, low, high, steel);
  beam(t, 0, f.length, floor + 0.13, floor + 0.13, 0.055, 0.018);
  for (let i = 0; i <= n; i++) {
    const x = i * f.length / n;
    if (!joinStart || !joinEnd || (i && i !== n))
      f.box(x - 0.035, x + 0.035, floor - 0.12, floor + 1.045, -0.035, 0.035, steel, steel, true);
    if (i === n) break;
    const u = x + f.length / n;
    beam(t, x + 0.035, u - 0.035, floor + 0.19, floor + 0.98, 0.034, 0.014);
    beam(t, x + 0.035, u - 0.035, floor + 0.98, floor + 0.19, 0.034, 0.023);
  }
}

function steps(g, detail) {
  const a = p(start, leftRail), b = p(start, rightRail);
  const f = g.face(a, b), n = patio.steps;
  const run = start - top, w = f.length;
  for (let i = 0; i < n; i++) {
    const y = base + (floor - base) * i / n;
    const h = base + (floor - base) * (i + 1) / n;
    const q = -run * i / n, z = -run * (i + 1) / n;
    f.panel(0, w, y, h, "metal", q, 0x525051);
    f.deck(0, w, z, q, h, "slate", 0xb7b6b3);
    g.wall(f.point(0, z), f.point(0, q), base, h, steel);
    g.wall(f.point(w, q), f.point(w, z), base, h, steel);
  }
  for (const v of [leftRail, rightRail]) {
    const f = g.face(p(top, v), p(start, v));
    const t = detail.face(p(top, v), p(start, v));
    f.stop(0, run);
    beam(f, 0, run, floor + 1.02, base + 1.02, 0.074, 0.018);
    beam(t, 0, run, floor + 0.49, base + 0.49, 0.034, 0.018);
    for (let i = 0; i <= 5; i++) {
      const x = (run - 0.14) * i / 5 + 0.07;
      const y = floor - (floor - base) * x / run;
      f.box(x - 0.031, x + 0.031, y - 0.01, y + 1.06, -0.031, 0.031, steel, steel, true);
    }
  }
  f.stop(0, w, -run, 0.045, -0.2, floor - 0.22);
}

function coveredTables(g, f) {
  const ridge = (north + back) / 2;
  for (const x of [21.98, 28.64]) {
    for (const z of [north + 0.2, back - 0.21]) {
      f.box(x - 0.05, x + 0.05, floor - 0.013, 6.66, z - 0.05, z + 0.05, steel, steel, true);
      f.stop(x, x, z, 0.081, floor - 0.02, 6.68);
    }
  }
  for (const [a, b, d] of [[21.83, 28.79, back - 0.1], [28.79, 21.83, north + 0.09]]) {
    g.quad(p(a, d), p(b, d), p(b, ridge), p(a, ridge), 6.56, 7.51, "cloth", 0x527a97);
    g.quad(p(b, d), p(a, d), p(a, ridge), p(b, ridge), 6.51, 7.46, "cloth", 0x485d73);
    f.panel(a, b, 6.31, 6.56, "cloth", d, 0x334b62);
  }
}

function setting(g, detail, f, x, d, shade) {
  const t = detail.face(p(0, 0), p(43.5, 0));
  const tip = 6.98, hem = 6.4;
  const ring = (radius, i) => p(x + radius * Math.cos(i * Math.PI / 4), d + radius * Math.sin(i * Math.PI / 4));
  const crown = [];
  for (let i = 0; i < 8; i++) {
    const a = ring(1.33, i + 1), b = ring(1.33, i);
    const c = ring(0.105, i), e = ring(0.105, i + 1);
    g.quad(a, b, c, e, hem, tip, "cloth", shade);
    g.quad(b, a, e, c, hem - 0.035, tip - 0.035, "cloth", shade);
    g.wall(a, b, hem - 0.1, hem, "cloth", shade);
    crown.push(c);
  }
  g.cap(crown, tip, "cloth", shade);
  f.box(x - 0.036, x + 0.036, floor - 0.033, tip - 0.014, d - 0.036, d + 0.036, steel, steel, true);
  f.box(x - 0.59, x + 0.59, floor + 0.7, floor + 0.78, d - 0.43, d + 0.43, "walnut", "walnut", true);
  for (const a of [-0.86, 0.86]) {
    t.box(x + a - 0.21, x + a + 0.21, floor + 0.39, floor + 0.46, d - 0.22, d + 0.22, steel, "walnut", true);
    const b = x + a * 1.22;
    t.box(b - 0.03, b + 0.03, floor + 0.436, floor + 0.93, d - 0.19, d + 0.19, "walnut", "walnut", true);
    for (const k of [-0.17, 0.17])
      t.box(x + a - 0.174, x + a + 0.174, floor - 0.014, floor + 0.414, d + k - 0.024, d + k + 0.024, steel, steel, true);
  }
  f.stop(x - 0.68, x + 0.68, d, 0.46, floor - 0.06, floor + 0.92);
}

export function barleyWorks(g, detail, f) {
  const below = floor - 0.27;
  f.deck(left, 43.5, north, back, base, "roof", 0x9f9992);
  for (const [a, b, end] of [[north, rightRail, edge], [rightRail, leftRail, top], [leftRail, back, edge]]) {
    f.deck(left, top, a, b, floor, "walnut", 0xf4e4d4);
    f.deck(left, top, b, a, below, "metal", 0x595a5a);
    if (end !== edge) continue;
    const tread = (start - top) / patio.steps;
    f.deck(top, top + tread, a, b, floor, "walnut");
    f.deck(top + tread, end, a, b, floor, "walnut");
    f.deck(top, end, b, a, below, "metal");
    g.wall(p(end, b), p(end, a), below, floor, steel);
    rail(g, detail, p(end, b), p(end, a), b === back && "wall", a === north && "turn");
  }
  f.panel(edge, left, below, floor, steel, north);
  g.wall(p(left, north), p(left, back), below, floor, steel);
  rail(g, detail, p(edge, north), p(left, north), "turn", "turn");
  rail(g, detail, p(left, north), p(left, back), "turn", "wall");
  for (const x of [left + 0.14, 21.93, 28.45, 34.85, edge - 0.14]) {
    const z = north + 0.16;
    f.box(x - 0.12, x + 0.12, base - 0.016, below + 0.023, z - 0.12, z + 0.12, steel, steel, true);
    f.stop(x, x, z, 0.17, -0.12, below);
  }
  steps(g, detail);
  const end = g.face(p(edge, back), p(edge, leftRail));
  end.panel(0.28, end.length - 0.12, below - 0.46, floor - 0.085, "barley", 0.045);
  coveredTables(g, f);
  for (const [x, z, shade] of umbrellas) setting(g, detail, f, x, z, shade);
}
