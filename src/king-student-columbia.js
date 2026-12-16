import { king } from "./king-student-grade.js";

const silver = 0xcac8c2, graphite = 0x4b4b4e, black = 0x29292b;
const glazing = [0xd2d5d3, 0x9fa5ad, 0xc2c8ce, 0xb5b9bb];

function windows(f, l, r, y, top, n, skin, color = graphite) {
  f.bays(l, r, y, top, n, 1, skin, 0, glazing);
  for (let i = 0; i <= n; i++) {
    const x = l + (r - l) * i / n;
    f.box(x - 0.041, x + 0.041, y - 0.014, top + 0.024, 0, 0.104, color, black);
  }
}

function marqFace(g, trim, a, b, height, roof, long) {
  const f = g.face(a, b), d = trim.face(a, b);
  const w = f.length, m = w / 2;
  if (long) {
    const l = m - 8.94, r = m + 8.94;
    f.panel(l, r, height, roof, "marq");
    for (const [x, z] of [[0, l], [r, w]]) {
      const u = (x + z) * 0.5 - 2.83;
      f.bays(x, u, height, roof, 1, 5, "marqStone");
      f.bays(u, u + 5.63, height, roof, 1, 5, "marqRows");
      f.bays(u + 5.63, z, height, roof, 1, 5, "marqStone");
      f.box(u - 0.15, u + 0.03, height, roof + 0.14, 0, 0.24, 0x9f9fa0);
    }
    for (const [i, x, z] of [[1, 0, 0.55], [3, 0.41, 1], [5, 0, 0.67], [8, 0.15, 1],
      [11, 0, 0.43], [13, 0.4, 1], [16, 0, 0.77], [18, 0.23, 1]]) {
      const y = height + i * (roof - height) / 20;
      f.box(l + x * (r - l), l + z * (r - l), y, y + 0.17, 0, 0.52, silver, 0x8a8c8c);
    }
    for (const x of [l, r]) {
      f.box(x - 0.13, x + 0.13, height - 0.024, roof - 0.045, 0, 0.25, silver, 0x85868b);
    }
    f.box(l - 0.45, r + 0.45, roof - 0.23, roof + 0.82, -1.94, 0.74, 0x787b7d, graphite, true);
    f.box(l + 0.41, r - 0.41, roof + 0.77, roof + 1.17, -1.2, 1.55, silver, graphite, true);
  } else {
    f.bays(0, 4.1, height, roof, 1, 5, "marqRows");
    f.bays(4.1, w - 5.49, height, roof, 3, 8, "metal");
    f.bays(w - 5.49, w, height, roof, 1, 5, "marqStone");
    for (let j = 0; j < 20; j++) {
      const y = height + (roof - height) * j / 20;
      for (const x of [6.11, 8.45]) d.panel(x, x + 0.79, y + 0.9, y + 2.26, "office", 0.038);
    }
  }
  f.box(0.38, w - 0.38, roof - 0.1, roof + 0.23, -0.23, 0.18, 0x97999b, graphite, true);
}

export function marq(g, trim, ring) {
  const roof = 69.15, base = 7.64;
  const across = g.face(ring[1], ring[0]);
  const southWest = across.point(0, -48.47);
  const tower = [ring[0], ring[1], southWest, ring[5]];
  g.cap(ring, base);
  g.cap(tower, roof);
  for (let i = 0; i < 4; i++) {
    const a = tower[(i + 1) % 4], b = tower[i];
    marqFace(g, trim, a, b, base, roof, i % 2);
  }
  across.box(6.31, 12.74, roof - 0.05, roof + 2.56, -33.81, -17.53, "louvers", 0x8a8986, true);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[(i + 1) % ring.length], b = ring[i];
    const f = g.face(a, b), w = f.length;
    f.stop(0, w);
    if (i === 0 || i === 5 || i === 1) {
      const n = Math.round(w / 3.78);
      windows(f, 0.14, w - 0.14, -0.05, base - 0.54, n, "marqGlass");
      for (let j = 0; j <= n; j++) {
        const x = 0.36 + (w - 0.72) * j / n;
        f.box(x - 0.23, x + 0.23, -0.02, base - 0.26, 0.035, 0.59, 0xc3c1b8, 0x9d9b95, true);
        f.stop(x, x, 0.32, 0.334);
      }
      f.panel(0, 0.14, -0.09, base, silver);
      f.panel(w - 0.14, w, -0.09, base, silver);
      f.panel(0.14, w - 0.14, base - 0.54, base, silver);
      f.box(0.05, w - 0.05, base - 0.56, base + 0.06, 0, 0.76, silver, 0x9b9b94);
      if (i === 5) {
        const x = 2 * w / n;
        f.panel(x + 0.24, x + 3.46, 0.05, 3.21, "bank", 0.14);
        f.box(x - 0.06, x + 3.84, 3.14, 3.41, 0.12, 1.63, 0x555559, graphite);
        f.panel(x + 0.03, x + 3.77, 3.41, 4.07, "marqID", 1.62);
        f.deck(x - 1.08, x + 4.86, 0, 3.91, 0.035, "paving");
      }
    } else {
      f.bays(0, w, -0.07, base, Math.ceil(w / 2.85), 2, "metal", 0, glazing);
      f.panel(w * 0.18, w * 0.71, 0.51, 3.05, "shop", 0.045, 0x949497);
    }
  }
}

export function kingColumbia(g, _, ring) {
  const height = 7.43;
  g.cap(ring, height);
  for (let i = 0; i < 4; i++) {
    const f = g.face(ring[(i + 1) % 4], ring[i]), w = f.length;
    f.stop(0, w);
    f.bays(0, w, 3.38, height, Math.round(w / 3.4), 1, "brick");
    const n = Math.round(w / 3.22);
    f.bays(0, w, -0.11, 3.38, n, 1, "storeBrick");
    if (i !== 3) {
      f.bays(0.41, w - 0.41, 4.49, 6.4, n, 1, "office", 0.042, glazing);
      f.box(0.37, w - 0.37, 4.4, 4.52, 0.03, 0.18, 0xad9f94, 0x6b5e55);
    }
    f.box(0.13, w - 0.13, height - 0.14, height + 0.09, -0.09, 0.085, 0x5f534f, black, true);
    if (i !== 1 && i !== 2) {
      f.panel(4.71, 8.91, 0.038, 3.16, "louvers", 0.036);
      continue;
    }
    const signs = i === 1 ? ["mattress", "ilex", "embody", null, null] : [null, "mattress"];
    const bay = w / signs.length;
    for (const [j, sign] of signs.entries()) {
      const l = j * bay, r = l + bay;
      f.bays(l + 0.34, r - 2.59, 0.56, 2.98, 4, 1, "shop", 0.051, glazing);
      f.panel(r - 2.38, r - 0.49, 0.022, 2.98, "takeout", 0.044);
      f.box(l + 0.31, r - 0.29, 2.9, 3.22, -0.026, 0.72, 0x493e3b, black);
      if (sign) {
        const x = (l + r) / 2;
        f.panel(x - 2.96, x + 2.96, 3.25, 4.27, sign, 0.049);
      }
      const x = r - 2.42;
      f.box(x - 0.06, x + 0.06, 0.018, 0.86, 0.72, 0.84, 0xd6a02a, 0xb8861e, true);
      f.stop(x, x, 0.78, 0.07);
    }
    f.deck(0, w, 0, i === 1 ? 0.98 : 2.13, 0.041, "concrete");
  }
  const front = g.face(ring[2], ring[1]);
  for (const x of [4.78, 17.61, 36.28, 43.71]) {
    front.box(x, x + 3.22, height - 0.21, height + 1.04, -15.53, -12.21, "louvers", graphite, true);
  }
}

export function mcdonalds(g, _, ring) {
  const h = 5.19;
  g.cap(ring, h);
  for (const [i, b] of ring.entries()) {
    const a = ring[(i + 1) % ring.length], f = g.face(a, b), w = f.length;
    f.stop(0, w);
    f.bays(0, w, -0.07, 3.24, Math.max(1, Math.round(w / 3)), 1, "stone", 0, glazing);
    f.bays(0, w, 3.24, h, Math.max(1, Math.round(w / 3.7)), 1, "cladding", 0, glazing);
    if (i < 3) {
      if (i !== 1) f.panel(1.36, 3.28, 1.16, 2.42, "food", 0.038);
      continue;
    }
    const l = i === 3 ? 0.95 : i === 4 ? 3.01 : w - 12.9;
    const r = i === 3 ? 13.04 : i === 4 ? w - 0.9 : w - 0.82;
    f.bays(l, r, 0.64, 3.01, 6, 1, "base", 0.042, glazing);
    for (let j = 0; j <= 6; j++) {
      const x = l + j * (r - l) / 6;
      f.box(x - 0.048, x + 0.048, 0.54, 3.05, 0, 0.132, black, graphite);
    }
    const m = (l + r) / 2;
    f.box(l - 0.27, r + 0.27, 3.03, 3.32, 0, 0.95, 0xebe8dd, silver);
    f.box(l - 0.42, l + 0.02, -0.033, h + 0.32, -0.09, 0.36, 0xac2124, 0x811a1b, true);
    if (i === 4) {
      f.panel(l + 2.08, l + 4.02, 0.036, 3.05, "takeout", 0.157);
      f.panel(m - 0.78, m + 0.78, 3.45, 4.96, "logo", 0.066);
      f.deck(0.4, w - 0.4, 0, 1.61, 0.036, "concrete");
    } else {
      f.panel(m - 2.67, m + 2.67, 3.6, 4.82, "mcd", 0.052);
    }
  }
  const front = g.face(ring[4], ring[3]);
  for (const x of [7.34, 16.41]) {
    front.box(x, x + 3.14, h - 0.08, h + 0.71, -9.52, -7.31, "louvers", graphite, true);
  }
  const s = g.face(king.point(13.34, -5.66), king.point(15.73, -6.93));
  const center = s.length / 2;
  s.box(center - 0.11, center + 0.11, -0.09, 3.19, -0.12, 0.12, graphite, black, true);
  s.box(0, s.length, 3.15, 6.89, -0.16, 0.16, "arches", graphite, true);
  s.panel(s.length, 0, 3.15, 6.89, "arches", -0.178);
  s.stop(center, center, 0, 0.143);
}
