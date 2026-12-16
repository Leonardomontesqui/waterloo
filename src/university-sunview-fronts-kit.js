import { eastGrade } from "./east-grade.js";

export const grade = ([x, z]) => eastGrade(x, z) ?? 0;
export const plane = (g) => g.face([0, 0], [1, 0]);
export const panes = [0xfffdf9, 0xeaeef1, 0xefe8e2, 0xe2e4e8, 0xf8f4ec, 0xf9fcff, 0xd7dbe0, 0xf2eff1];
export const concrete = 0xb4b1a8;
export const metal = 0x494844;

export function pave(sheet, ring, height = 0.028) {
  sheet.polygon(ring, height);
}

export function rect(sheet, l, r, n, s, height) {
  pave(
    sheet,
    [
      [l, n],
      [r, n],
      [r, s],
      [l, s],
    ],
    height,
  );
}

export function skin(f, l, r, base, top, surface, tint) {
  if (r - l < 0.003) return;
  f.bays(l, r, base, top, Math.ceil((r - l) / 4.1), Math.ceil((top - base) / 3.45), surface, 0, tint);
}

export function side(g, a, b, top, material, tint) {
  const f = g.face(a, b);
  skin(f, 0, f.length, Math.min(grade(a), grade(b)) - 0.57, top, material, tint);
  f.stop(0, f.length);
  return f;
}

export function bays(g, a, b, y, top, material, n, rows, tint = panes) {
  const f = g.face(a, b);
  f.bays(0, f.length, y, top, n, rows, material, 0, tint);
  return f;
}

// Recess the door itself, including the collision return and soffit.
// The narrow bottom rail follows the surveyed crossfall up to the glass.
export function entry(g, a, b, top, surface, openings, tint) {
  const f = g.face(a, b),
    base = Math.min(grade(a), grade(b)) - 0.76;
  let next = 0;
  function pier(l, r) {
    if (r - l < 0.003) return;
    skin(f, l, r, base, top, surface, tint);
    f.stop(l, r);
  }
  for (const [l, r, glass, head, depth = 0.145] of openings) {
    pier(next, l);
    const left = f.point(l, -depth),
      right = f.point(r, -depth);
    const low = Math.max(grade(left), grade(right), grade(f.point(l)), grade(f.point(r))) + 0.064;
    f.panel(l, r, low, head, glass, -depth);
    f.panel(l, r, base, low, metal, -depth);
    g.wall(f.point(l), left, base, head, surface, tint);
    g.wall(right, f.point(r), base, head, surface, tint);
    f.deck(l, r, 0, -depth, head, 0x554f48);
    if (top > head) skin(f, l, r, head, top, surface, tint);
    g.collision(f.point(l), left);
    g.collision(left, right);
    g.collision(right, f.point(r));
    next = r;
  }
  pier(next, f.length);
  return f;
}

export function hip(g, l, r, n, s, h, peak, tint) {
  const i = Math.min(r - l, s - n) / 2 - 0.065;
  const ring = (d) => [
    [l + d, s - d],
    [r - d, s - d],
    [r - d, n + d],
    [l + d, n + d],
  ];
  const edge = ring(0),
    ridge = ring(i);
  for (let j = 0; j < 4; j++) {
    const k = (j + 1) % 4;
    g.quad(edge[j], edge[k], ridge[k], ridge[j], h, peak, "shingles", tint);
    g.wall(edge[j], edge[k], h - 0.19, h, metal);
  }
  g.cap(ridge, peak, metal);
  plane(g).deck(l, r, s, n, h - 0.19, 0xa9a297);
}

export function balcony(g, f, l, r, y, reach, skin = "guard") {
  f.box(l, r, y - 0.167, y, -0.035, reach, concrete, 0xaaa69e);
  const d = reach - 0.043;
  f.panel(l, r, y, y + 1.045, skin, d);
  g.wall(f.point(l), f.point(l, d), y, y + 1.045, skin);
  g.wall(f.point(r, d), f.point(r), y, y + 1.045, skin);
}
