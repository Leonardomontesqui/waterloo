import { twin, foyer as lobby } from "./king-uptown-grade.js";

const cornice = 4.19;
const stone = 0xd7cec0;
const iron = 0x343338;

function twinScreen(g, f, w) {
  const depths = [0.12, 0.82, 1.17, 1.4, 1.58, 1.72, 1.83, 1.82, 1.59, 1.39, 1.03, 0.68, 0.12];
  const p = f.point;
  const top = 6.07;
  for (let i = 0; i < 12; i++) {
    const l = (i * w) / 12, r = ((i + 1) * w) / 12;
    const a = p(l, depths[i]), b = p(r, depths[i + 1]);
    const c = p(r, depths[i + 1] - 0.08), d = p(l, depths[i] - 0.08);
    g.wall(a, b, cornice, top, "sail" + i);
    g.wall(c, d, cornice, top, "metal", 0xc0c8d0);
    g.quad(d, a, b, c, top, top, "metal");
    const start = i === 0 ? 0.2 : l, end = i === 11 ? w - 0.2 : r;
    g.quad(p(start, -0.2), d, c, p(end, -0.2), cornice, cornice, "metal", 0x86878b);
    g.quad(a, p(l), p(r), b, cornice - 0.08, cornice - 0.08, "slate");
    g.wall(a, b, cornice - 0.08, cornice, iron);
    if (!i) {
      g.wall(d, a, cornice, top, iron);
      g.wall(p(0), a, cornice - 0.08, cornice, iron);
    }
    if (i === 11) {
      g.wall(b, c, cornice, top, iron);
      g.wall(b, p(w), cornice - 0.08, cornice, iron);
    }
  }
  for (let i = 0; i <= 12; i += 3) {
    const x = Math.min(w - 0.12, Math.max(0.12, (i * w) / 12));
    const l = x - 0.05, r = x + 0.05, d = depths[i] - 0.07;
    g.quad(p(l, -1.8), p(r, -1.8), p(r, d), p(l, d), 3.73, 5.68, iron);
    g.quad(p(r, -1.93), p(l, -1.93), p(l, d - 0.13), p(r, d - 0.13), 3.73, 5.68, iron);
    for (const u of [l, r]) {
      const [a, b] = u === l ? [-0.13, 0] : [0, -0.13];
      g.quad(p(u, -1.8 + a), p(u, -1.8 + b), p(u, d + b), p(u, d + a), 3.73, 5.68, iron);
    }
  }
}

function display(g, f, l, r, glass, sign, base, top) {
  f.panel(l, r, -0.08, base, "limestone");
  f.panel(l, r, base, top, glass, -0.14);
  f.deck(l, r, -0.14, 0, base, "metal");
  f.deck(l, r, 0, -0.14, top, iron);
  g.wall(f.point(l), f.point(l, -0.14), base, top, iron);
  g.wall(f.point(r, -0.14), f.point(r), base, top, iron);
  f.bays(l, r, top, cornice, 4, 1, "slate", 0, 0x7b787c);
  const width = (r - l) * (sign === "cafe" ? 0.71 : 0.66);
  const x = (l + r - width) * 0.5;
  const y = sign === "cafe" ? 3.18 : 3.04;
  f.panel(x, x + width, y, 3.88, sign, 0.04);
}

function cafeAwning(g, f) {
  const p = f.point, l = 12.34, r = 18.95;
  g.quad(p(l, 1.35), p(r, 1.35), p(r, 0), p(l, 0), 2.73, 3.08, "awning");
  g.quad(p(r, 1.22), p(l, 1.22), p(l, -0.13), p(r, -0.13), 2.73, 3.08, "awning", 0xbdb7af);
  g.quad(p(l, 1.22), p(l, 1.35), p(l, 0), p(l, -0.13), 2.73, 3.08, stone);
  g.quad(p(r, 1.35), p(r, 1.22), p(r, -0.13), p(r, 0), 2.73, 3.08, stone);
  f.deck(l, r, 1.327, 1.22, 2.73, "awning");
  f.panel(l, r, 2.48, 2.73, "striped", 1.35);
  f.panel(r, l, 2.48, 2.73, "awning", 1.327);
  f.deck(l, r, 1.35, 1.327, 2.48, stone);
}

function foyer(g, trim, f, t) {
  const { left: l, right: r, depth, floor } = lobby;
  const height = 2.9;
  const p = f.point;
  const left = g.face(p(l), p(l, -depth)), right = g.face(p(r, -depth), p(r));
  for (const side of [left, right]) {
    side.stop(0, depth);
    side.panel(0, depth, -0.05, 0.17, "slate");
    side.bays(0, depth, 0.17, height, 2, 1, "render", 0, 0xe4cfae);
  }
  f.stop(0, l + 0.57);
  f.stop(r - 0.57, f.length);
  f.stop(l, r, -depth);
  for (const [a, b] of [[l, l + 0.57], [r - 0.57, r]]) {
    f.panel(a, b, -0.05, 2.36, "cafeWindow");
    f.panel(b, a, -0.05, 2.36, "cafeWindow", -0.064);
    if (a !== l) g.wall(p(a, -0.064), p(a), -0.05, 2.36, iron);
    if (b !== r) g.wall(p(b), p(b, -0.064), -0.05, 2.36, iron);
  }
  f.panel(l, r, 2.36, height, "number");
  f.panel(r, l, 2.36, height, iron, -0.064);
  f.deck(l + 0.57, r - 0.57, 0, -0.064, 2.36, "metal");
  for (let i = 0; i < 6; i++)
    f.deck(l, r, -depth * (i + 1) / 6, -depth * i / 6, floor, "lobbyTile");
  f.deck(l, r, -0.064, -depth, height, "render", 0xe4dacb);
  f.panel(l, r, -0.06, height, "walnut", -depth);
  f.panel(r - 1.08, r - 0.04, 0.02, 2.27, "exitDoor", 0.04 - depth);
  f.panel(l + 0.08, l + 1.98, 1.76, 2.36, "tickets", 0.045 - depth);
  f.box(l + 0.04, l + 1.93, 0.018, 0.96, -depth, 0.63 - depth, "walnut", iron);
  f.stop(l, l + 1.93, 0.63 - depth);
  g.collision(p(l + 1.93, 0.63 - depth), p(l + 1.93, -depth));
  right.panel(4.22, 5.86, 0.02, 2.35, "ticketDoor", 0.035);
  right.panel(2.51, 3.95, 1.05, 2.14, "cafeWindow", 0.05);
  right.panel(2.51, 3.95, 2.16, 2.66, "pickup", 0.05);
  right.panel(1.42, 2.24, 0.72, 2.14, "movieC", 0.06);
  right.panel(0.46, 1.28, 0.72, 2.14, "movieD", 0.06);
  for (const [i, title] of ["movieA", "movieB", "movieC", "movieD"].entries()) {
    const x = 0.42 + i * 1.22;
    left.panel(x, x + 0.89, 0.72, 2.14, title, 0.055);
  }
  const cafe = trim.face(p(r, -depth), p(r));
  cafe.box(2.46, 4, 1, 1.05, 0, 0.21, "metal");
  for (const d of [-1, -3.03, -5.05])
    t.deck(9.63, 10.15, d + 0.18, d - 0.18, height - 0.025, 0xf9e6c4);
}

function shell(g, trim, f, w) {
  const p = f.point, depth = 37.6;
  const a = p(0, -depth), b = p(w, -depth);
  const north = g.face(a, p(0)), south = g.face(p(w), b), rear = g.face(b, a);
  for (const side of [north, south, rear]) {
    side.bays(0, side.length, -0.12, cornice - 0.09, Math.round(side.length / 3.6), 2, "block");
    side.panel(0, side.length, cornice - 0.09, cornice, "metal", 0x868284);
    side.stop(0, side.length);
  }
  for (const x of [0.35, 1.44])
    south.panel(x, x + 0.94, 0.68, 2.14, x < 1 ? "movieC" : "movieD", 0.05);
  south.panel(2.73, 3.89, 0.01, 2.28, "exitDoor", 0.045);
  rear.panel(2.91, 4.96, 0.01, 2.4, "ticketDoor", 0.05);
  rear.panel(9.82, 11.87, 0.01, 2.4, "ticketDoor", 0.05);
  for (const [back, front, y] of [[-20, -0.2, 3.74], [0.2 - depth, -20, 4.1]]) {
    f.deck(0.2, w - 0.2, back, front, y, "roof");
    g.wall(p(0.2, front), p(0.2, back), y, cornice, "block");
    g.wall(p(w - 0.2, back), p(w - 0.2, front), y, cornice, "block");
  }
  f.panel(0.2, w - 0.2, 3.74, 4.1, "block", -20);
  f.panel(0.2, w - 0.2, 4.1, cornice, iron, 0.2 - depth);
  f.panel(w - 0.2, 0.2, 3.74, cornice, iron, -0.2);
  const c = p(0.2, 0.2 - depth), d = p(w - 0.2, 0.2 - depth);
  g.quad(a, c, d, b, cornice, cornice, iron);
  g.quad(a, p(0, 0.04), p(0.2, -0.2), c, cornice, cornice, iron);
  g.quad(d, p(w - 0.2, -0.2), p(w, 0.04), b, cornice, cornice, iron);
  for (const [l, r, back, front, roof, top] of [
    [4.51, 5.97, -9.65, -8.28, 3.74, 4.73],
    [4.52, 6.08, -15.91, -13.15, 3.74, 4.74],
    [12.43, 13.62, -9.24, -7.96, 3.74, 4.69],
    [6.54, 8.05, -29.16, -26.25, 4.1, 6.73],
    [10.42, 12.1, -29.12, -26.17, 4.1, 6.81],
  ]) {
    f.box(l, r, roof - 0.035, top, back, front, "vents", "metal", true);
    trim.wall(p(l - 0.025, back + 0.19), p(l - 0.025, front - 0.19), top - 0.65, top - 0.13, "vents");
  }
  const detail = trim.face(p(0), p(w));
  for (const [d, l, r] of [
    [-25.7, 0.52, w - 0.52],
    [-28.13, 0.52, 6.54],
    [-28.13, 8.05, 10.42],
    [-28.13, 12.1, w - 0.52],
    [-29.64, 0.52, 7.04],
    [-29.64, 7.94, w - 0.52],
  ]) {
    detail.panel(l, r, 4.1, 4.29, "metal", d);
    detail.panel(r, l, 4.1, 4.29, "metal", d - 0.11);
    detail.deck(l, r, d - 0.11, d, 4.29, iron);
  }
  detail.box(7.04, 7.94, 4.07, 5.31, -33.1, -29.2, "metal", "metal", true);
}

export function princessTwin(g, trim) {
  const a = twin.point(0, 0), b = twin.point(lobby.width, 0);
  const f = g.face(a, b), t = trim.face(a, b);
  const w = f.length;
  shell(g, trim, f, w);
  twinScreen(g, f, w);
  display(g, f, 0.79, 5.9, "beautyGlass", "truth", 0.28, 2.92);
  display(g, f, 12.32, 18.9, "cafeGlass", "cafe", 0.29, 3.03);
  f.bays(0, 0.79, -0.08, cornice, 1, 3, "limestone");
  f.bays(5.9, 8.32, -0.08, cornice, 1, 2, "limestone");
  f.bays(11.46, 12.32, -0.08, 2.9, 1, 3, "limestone");
  f.bays(18.9, w, -0.08, cornice, 1, 3, "limestone");
  f.panel(6.1, 7.02, 0.68, 2.14, "movieA", 0.07);
  f.panel(7.2, 8.12, 0.68, 2.14, "movieB", 0.07);
  f.panel(8.32, 12.32, 2.9, cornice, "slate");
  f.box(8.36, 12.28, 2.92, 4.08, 0, 0.42, "marquee", iron);
  const walk = (x) => f.point(x, 0.6344 - (0.16816 * x) / w);
  for (const [l, r] of [[0, 4.16], [4.16, 8.32], [8.32, 11.46], [11.46, 15.5], [15.5, w]])
    g.quad(walk(l), walk(r), f.point(r), f.point(l), 0.019, 0.028, "sidewalk");
  foyer(g, trim, f, t);
  cafeAwning(g, f);
}
