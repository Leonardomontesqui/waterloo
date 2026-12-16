import { tibbits, roofing, masonry, sheds } from "./tibbits-campus-plan.js";
import { glass, whites } from "./tibbits-campus-mesh.js";

function roofingCentre(m) {
  const [west, front, east, north] = m.boundary(roofing, 8.17);
  for (const f of [west, east, north]) {
    const n = f === north ? 5 : 10;
    f.bays(0, f.length, -0.18, 0.79, n, 1, "slab");
    f.bays(0, f.length, 0.79, 8.06, n, 3, "precast", 0, whites);
    f.panel(0, f.length, 8.06, 8.17, 0xa7a083);
    for (let i = 0; i < n; i++) {
      const x = f.length / n * (i + 0.5);
      f.panel(x - 1.03, x + 1.03, 5.82, 6.99, "window", 0.022);
    }
  }
  for (const x of [14.3, 23.4, 32.4]) east.panel(x, x + 5.1, 0.02, 4.66, "loading", 0.026);
  north.panel(11.6, 13.6, 0.018, 2.56, "exit", 0.031);
  front.bays(0, 25.05, -0.18, 8.06, 5, 4, "precast", 0, whites);
  front.panel(0, 25.05, 8.06, 8.17, 0xa7a083);
  for (const [l, r] of [[0.2, 1.55], [2.9, 6.25], [8.35, 9.68], [15.81, 17.2], [19.4, 25.05]])
    front.panel(l, r, 1.21, 3.4, "window", 0.03);
  east.panel(0, 2.5, 1.21, 3.4, "window", 0.03);
  front.panel(11.59, 13.91, 0.012, 3.35, "doors", 0.03);
  for (const x of [18, 20.8, 23.6]) front.panel(x, x + 0.76, 5.51, 7.2, "lobby", 0.03);
  front.box(-0.12, 27.2, 3.59, 4.05, 0, 2.27, 0xd8d6c8, "soffit", true);
  front.box(10.1, 15.4, 3.36, 4.07, 2.27, 3.56, 0xdad8c9, "slab", true);
  const at = (x, v) => front.point(x, v);
  m.quad(at(10.1, 0), at(10.1, 3.56), at(15.4, 3.56), at(15.4, 0), [5.78, 4.07], [4.07, 5.78], "siding");
  for (const x of [10.4, 15.1]) {
    m.post(142.65 + x, -152.48, 0.23, -0.11, 3.36, 0xd6d4cc);
    m.collision(at(x - 0.005, 3.12), at(x + 0.005, 3.12), 0.23, -0.12, 3.36);
  }
  for (const x of [16.4, 19.2, 22, 24.8]) {
    m.beam([142.65 + x, 5.16, -155.6], [142.65 + x, 4.05, -153.49], 0.044, 0x575955);
  }
  m.cap(roofing, 8.17, "roof");
  m.shell(154.1, -168.5, 159.2, -163.9, 8.17, 9.47, "grille", "fan");
  for (const x of [146.8, 154.8, 162.7]) m.shell(x, -198, x + 1.4, -196.5, 8.17, 8.65, "steel", "grille");
}

function arch(m, sign) {
  const arc = [], inner = [];
  const { point } = tibbits;
  for (let i = 0; i <= 8; i++) {
    const a = 0.95 * i / 8;
    arc.push([212 + sign * 7.2 * Math.cos(a), -169.4 + 7.2 * Math.sin(a)]);
    inner.push([212 + sign * 3.15 * Math.cos(a), -169.4 + 3.15 * Math.sin(a)]);
  }
  for (let i = 0; i < 8; i++) {
    const p = sign < 0 ? i : i + 1, q = sign < 0 ? i + 1 : i;
    const f = m.face(arc[p], arc[q]);
    f.panel(0, f.length, 3.04, 5.74, "limestone", 0, whites[i % 4]);
    f.panel(0, f.length, 5.74, 5.88, 0x2e3033);
    const a = point(...arc[p]), b = point(...arc[q]);
    const c = point(...inner[q]), d = point(...inner[p]);
    m.quad(a, b, c, d, 5.88, 5.88, "roof");
    m.quad(b, a, d, c, 3.04, 3.04, "soffit");
  }
}

function masonryCentre(m) {
  const walls = m.boundary(masonry, [
    10.59, 5.14, 5.14, 5.14, 5.14, 5.9, 7.2, 7.2, 7.2, 5.9, 5.14,
    5.14, 5.14, 5.14, 5.14, 5.14, 10.59, 10.59, 8.47, 8.47, 8.47, 10.59,
  ]);
  for (const [i, f] of walls.entries()) {
    const w = f.length;
    if (i === 5 || i === 9) {
      f.panel(0, 0.72, -0.13, 3.04, "limestone");
      f.panel(0.72, 3.08, -0.13, 3.04, "pair");
      f.panel(3.08, w, -0.13, 3.04, "limestone");
      f.panel(0, w, 3.04, 5.14, "limestone");
      continue;
    }
    if (i === 7) {
      f.panel(0, 4, -0.13, 7.07, "limestone");
      f.panel(4, 6, -0.13, 7.07, "lobby");
      f.panel(6, w, -0.13, 7.07, "limestone");
      f.panel(0, w, 7.07, 7.2, 0x313134);
      for (const x of [2.46, 7.54]) f.box(x - 0.1, x + 0.1, 5.5, 5.8, 0, 0.24, 0x363b3c);
      continue;
    }
    const stone = i === 6 || i === 8;
    const h = stone ? 7.2 : i === 0 || i === 16 || i === 17 || i === 21 ? 10.59
      : i >= 18 ? 8.47 : 5.14;
    f.bays(0, w, -0.13, h - 0.12, Math.ceil(w / 5.4), Math.ceil(h / 5.5),
      stone ? "limestone" : "brick", 0, whites);
    f.panel(0, w, h - 0.12, h, 0x383536);
  }
  const high = m.side(195.6, -180, 227.7, -180);
  high.bays(0, 32.1, 5.14, 10.47, 6, 1, "brick", 0, whites);
  high.panel(0, 32.1, 10.47, 10.59, 0x383536);
  for (const x of [1.4, 13, 14.4, 15.8, 17.2, 18.6, 30.1])
    high.panel(x, x + 0.61, 5.14, 9.86, "curtain", 0.025);
  m.side(215.6, -194.7, 206.9, -194.7).panel(0, 8.7, 8.47, 10.59, "brick");
  walls[19].panel(1.9, 6.8, 0.02, 5.6, "loading", 0.023);
  walls[13].panel(0, 1.55, 0.05, 5, "lobby", 0.029);
  walls[3].panel(8.2, 9.4, 0.05, 5, "lobby", 0.029);
  m.rect(195.6, -194.7, 227.7, -180, 10.59, "roof");
  m.rect(206.9, -202.8, 215.6, -194.7, 8.47, "roof");
  m.cap(masonry.slice(2, 6).concat(masonry.slice(10, 16)), 5.14, "roof");
  m.cap(masonry.slice(6, 10), 7.2, "slab");
  m.side(215.4, -166.4, 208.6, -166.4).panel(0, 6.8, 5.14, 7.2, "limestone");
  for (const sign of [-1, 1]) arch(m, sign);
  for (const x of [202.6, 220.8]) m.post(x, -188.1, 0.62, 10.59, 11.3, 0xbcc0c1, 8);
  m.shell(209, -178.3, 211.5, -176, 5.14, 6.26, "grille", "fan");
}

export function trainingCentres(m) {
  roofingCentre(m);
  masonryCentre(m);
  for (const [x, z, u, v] of sheds) {
    m.boundary([[x, z], [x, v], [u, v], [u, z]], 4.06);
    m.shell(x, z, u, v, -0.17, 4.06, "steel", "roof", 0xb3b2a8);
    m.side(x, v, u, v).bays(0.68, u - x - 0.68, 0.019, 3.42, 2, 1, "loading", 0.036, glass);
  }
  m.finish("Conestoga College roofing and masonry centres");
}
