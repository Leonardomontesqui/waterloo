import { portal } from "./king-uptown-grade.js";

const iron = 0x282429;
const trim = 0xf1ece0;

export function blade(g, f, x, y, top, out, name, border = iron) {
  const l = x - 0.065, r = x + 0.065, p = f.point;
  g.wall(p(l), p(l, out), y, top, name);
  g.wall(p(r, out), p(r), y, top, name);
  f.panel(l, r, y, top, border, out);
  f.deck(l, r, 0, out, top, border);
  f.deck(l, r, out, 0, y, border);
}

function original(g, t, f) {
  const { left: l, right: r, front, back, step, base, landing } = portal;
  const p = f.point, mid = (base + landing) / 2;
  f.panel(l, r, -0.08, mid, "render", front);
  f.deck(l, r, step, front, mid, "limestone");
  f.panel(l, r, mid, landing, "render", step);
  f.deck(l, r, back, step, landing, "limestone");
  g.wall(p(l, step), p(l, front), -0.06, mid, "render");
  g.wall(p(r, front), p(r, step), -0.06, mid, "render");
  g.wall(p(l), p(l, back), landing, 3.14, "render", 0xd1cbb5);
  g.wall(p(r, back), p(r), landing, 3.14, "render", 0xd1cbb5);
  f.panel(l, r, landing, 3.14, "oldDoor", back);
  f.deck(l, r, 0.035, back, 3.14, "render");
  f.bays(l, r, 3.14, 11.08, 1, 3, "paleBrick");
  for (const [a, b] of [[l - 0.48, l], [r, r + 0.48]]) {
    f.panel(a, b, -0.07, 0.31, "paleBrick", 0.19);
    f.box(a, b, 0.31, 3.25, 0, 0.19, "oldPier", trim);
  }
  f.box(l - 0.51, r + 0.51, 3.255, 3.9, 0, 0.265, "oldFace", trim);
  f.box(l - 0.59, r + 0.59, 3.91, 4.09, 0, 0.47, "frieze", trim);
  blade(g, f, (l + r) / 2, 4.29, 5.08, 1.79, "oldBlade", trim);
  for (const x of [l - 0.82, r + 0.8]) {
    t.box(x - 0.025, x + 0.025, 2.84, 2.89, 0, 0.38, iron);
    t.box(x - 0.107, x + 0.107, 2.69, 2.83, 0.27, 0.49, 0x36745d, 0x437564, true);
  }
  g.collision(p(l, 0.17), p(l, back));
  g.collision(p(r, back), p(r, 0.17));
  f.stop(l, r, back);
}

export function princessStreet(g, f, t) {
  const { left: l, right: r } = portal;
  f.stop(0, l);
  f.stop(r, f.length);
  f.bays(0, 8.38, -0.11, 11.08, 3, 5, "creamBrick");
  f.panel(0.39, 8.14, 4.25, 5.01, "brewSign", 0.04);
  f.panel(1.33, 6.9, 0.02, 4.13, "brewDoor", 0.045);
  for (const x of [1.52, 4.04, 6.56]) {
    f.panel(x - 0.59, x + 0.59, 5.47, 8.58, "sash2", 0.028, 0x989597);
    t.box(x - 0.66, x + 0.66, 5.35, 5.47, 0, 0.11, "metal");
  }
  f.bays(8.38, l, -0.09, 11.08, 1, 4, "paleBrick");
  f.bays(r, 31.67, -0.09, 11.08, 5, 4, "paleBrick");
  f.bays(31.67, 34.16, -0.09, 11.08, 1, 4, "render", 0xfff5e1);
  original(g, t, f);
  for (const [x, w, name] of [
    [14.54, 0.62, "movieC"], [16.06, 0.89, "movieD"], [17.5, 0.89, "movieA"],
  ]) f.panel(x, x + w, 0.72, 2.12, name, 0.057);
  for (const x of [12.54, 19.96, 24.92, 29.82]) {
    f.panel(x - 0.59, x + 0.59, 6.87, 8.65, "shutter", 0.034);
    t.box(x - 0.65, x + 0.65, 6.76, 6.87, 0, 0.12, 0x7f7469);
  }
  for (const x of [20.03, 24.93, 29.81]) {
    f.panel(x - 0.7, x + 0.7, 1.64, 4.16, "archedTall", 0.03);
    t.box(x - 0.77, x + 0.77, 1.5, 1.64, 0, 0.15, "render");
    f.panel(x - 0.43, x + 0.43, 0.03, 0.4, "vents", 0.031);
  }
  f.panel(26.53, 28.74, 0, 2.56, "brewDoor", 0.033);
  f.box(26.29, 28.94, 2.59, 2.81, 0, 0.86, "barley", iron);
  blade(g, f, 27.66, 3.18, 4.08, 1.08, "lion");
  f.panel(32.17, 33.05, 0.01, 2.34, "hotelDoor", 0.044);
  for (const y of [4.39, 7.28]) f.panel(32.55, 33.33, y, y + 1.74, "sash", 0.036);
  for (const x of [8.41, 31.55]) t.box(x, x + 0.11, 0.07, 11.04, 0, 0.16, 0x685b52);
  const p = f.point;
  for (const [a, b, from, to] of [
    [0, 10.54, 0.0715, 0.074], [10.54, 20.787, 0.074, 0.0767],
    [20.787, 26.981, 0.6532, 0.6473], [26.981, 43.5, 0.6473, 0.6132],
  ]) g.quad(p(a, from), p(b, to), p(b), p(a), 0.019, 0.028, "sidewalk");
}
