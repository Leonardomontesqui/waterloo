import { bistro, towerSteps, westFronts } from "./king-dupont-west-grade.js";

function planter(g, f, x, d, width, style) {
  const half = width / 2, top = style === "juniper" ? 0.38 : 0.745;
  f.box(x - half, x + half, 0.012, top, d - half, d + half, "graphite", "graphite", true);
  f.box(x - half - 0.018, x + half + 0.018, top, top + 0.055, d - half - 0.018, d + half + 0.018, "graphite", "graphite", true);
  f.deck(x - half + 0.03, x + half - 0.03, d - half + 0.03, d + half - 0.03, top + 0.066, 0x41342a);
  f.stop(x - 0.093, x + 0.093, d, half, -0.2, top + 0.46);
  const high = style === "juniper" ? 2.57 : 1.38;
  for (let i = 0; i < 3; i++) {
    const a = (i + 0.12) * Math.PI / 3;
    const u = Math.cos(a), v = Math.sin(a), l = half + 0.088;
    for (const s of [-1, 1]) {
      const end = (t) => f.point(x + s * (u * t - v * 0.007), d + s * (v * t + u * 0.007));
      g.wall(end(-l), end(l), top - 0.02, high, style);
    }
  }
  f.deck(x - half, x + half, d - half, d + half, top + 0.238, "leaf");
}

function gable(g, f, x, w, y, h, d, back, skin, trim) {
  const left = x - w / 2, right = x + w / 2, p = f.point;
  g.quad(p(left, d), p(right, d), p(x + 0.036, d), p(x - 0.036, d), y, h, skin);
  g.quad(p(right, back), p(left, back), p(x - 0.036, back), p(x + 0.036, back), y, h, skin);
  for (const [u, a, b] of [[left, back, d], [right, d, back]]) {
    const v = x + (u < x ? -0.036 : 0.036);
    g.quad(p(u, a), p(u, b), p(v, b), p(v, a), y, h, trim);
  }
  f.deck(x - 0.036, x + 0.036, back, d, h, trim);
}

function attic(g, f, x, h, width, tall) {
  const w = width / 2, peak = tall ? h + 4.32 : h + 3.13;
  const top = tall ? h + 1.54 : h + 1.91;
  const skin = tall ? "red" : "postSash";
  f.panel(x - w, x + w, h, top, skin, 0.038);
  for (const u of [x - w, x + w]) {
    const a = f.point(u, -1.36), b = f.point(u, 0.038);
    if (u > x) g.wall(b, a, h, top, "lead");
    else g.wall(a, b, h, top, "lead");
  }
  gable(g, f, x, width + 0.09, top, peak, 0.038, -1.79, "red", "lead");
  if (tall) {
    f.panel(x - 1.08, x + 1.08, h + 0.12, h + 2.52, "postAttic", 0.068);
    f.box(x - 0.64, x + 0.64, h + 0.46, h + 0.59, 0.069, 0.17, "brown");
  }
}

function mansard(g, f, h, width) {
  const a = f.length, p = f.point;
  const low = [p(0), p(a), p(a, -width), p(0, -width)];
  const high = [p(1.43, -1.25), p(a - 1.43, -1.25), p(a - 1.43, 1.25 - width), p(1.43, 1.25 - width)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    g.quad(low[i], low[j], high[j], high[i], h, 13.43, "lead");
  }
  g.cap(high, 13.43, "roof");
}

function cornice(f, h) {
  const w = f.length;
  f.box(0.02, w - 0.02, 4.98, 5.146, 0, 0.105, "brown");
  f.box(0.021, w - 0.021, h - 0.41, h - 0.309, 0, 0.137, "brown");
  f.box(0.01, w - 0.01, h - 0.303, h - 0.178, 0, 0.212, "red");
  f.box(0.014, w - 0.014, h - 0.176, h, 0, 0.272, "brown");
}

function postFront(g, f, h) {
  const w = f.length, b = w - 4.15;
  for (const u of [0.57, b + 0.12]) planter(g, f, u, 0.708, 0.67, "juniper");
  f.bays(0, b, 0, 5.04, 3, 1, "postArch");
  f.panel(b, w, 0, 5.04, "postGate");
  for (let i = 0; i < 3; i++) {
    const x = (i + 0.5) * b / 3;
    f.panel(i * b / 3, (i + 1) * b / 3, 5.04, h, i === 1 ? "postPair" : "postSash");
    f.box(x - 0.82, x + 0.82, 0.64, 0.81, 0, 0.136, "brown");
    f.box(x - 0.86, x + 0.86, 5.79, 5.926, 0, 0.133, "brown");
    attic(g, f, x, h, 1.44, false);
  }
  f.panel(b, w, 5.04, h, "postSash");
  f.box(b + 0.92, w - 0.92, 5.8, 5.923, 0, 0.13, "brown");
  f.box(b + 0.55, w - 0.55, 4.22, 4.68, 0, 0.041, "plaque", "brown");
  f.box(b - 0.085, b + 0.1, 0, h - 0.47, 0, 0.147, "brown");
  cornice(f, h);
  attic(g, f, (b + w) / 2, 9.57, 4.22, true);
}

function postSide(g, f, h) {
  f.bays(0, f.length, 0, 5.04, 3, 1, "postArch");
  f.bays(0, f.length, 5.04, h, 3, 1, "postSash");
  cornice(f, h);
  attic(g, f, f.length * 0.45, h, 3.97, true);
}

function postRear(g, f, h) {
  const n = Math.max(2, Math.round(f.length / 3.6));
  f.bays(0, f.length, 0, 4.96, n, 1, "postArch");
  f.bays(0, f.length, 4.96, h, n, 1, "red");
  f.box(0.01, f.length - 0.01, h - 0.26, h - 0.13, 0, 0.124, "brown");
  f.box(0.015, f.length - 0.015, h - 0.126, h + 0.03, 0, 0.2, "lead");
}

function stair(g, f, x, run) {
  const { width, rise, base } = towerSteps;
  const { count: n, tread, landing } = run;
  const a = x - width / 2, b = x + width / 2;
  const edge = (i) => i ? landing + (i - 1) * tread : 0;
  for (let i = 0; i < n; i++) {
    const y = (n - i) * rise + base;
    const start = edge(i), end = edge(i + 1);
    // Treads belong to the solid sidewalk mesh, clear of the foliage alpha mask.
    if (g.path) g.path.polygon([f.point(a, start), f.point(a, end), f.point(b, end), f.point(b, start)], y);
    else f.deck(a, b, start, end, y, "lime");
    f.panel(a, b, y - rise, y, "warm", end);
    g.wall(f.point(a, start), f.point(a, end), base, y, "brown");
    g.wall(f.point(b, end), f.point(b, start), base, y, "brown");
  }
  for (const u of [a + 0.06, b - 0.06]) {
    g.collision(f.point(u), f.point(u, edge(n)), 0.03, -0.2, n * rise + 0.94);
    for (let i = 0; i < n; i++) {
      const y = (n - i) * rise + base, d = edge(i + 1) - 0.109;
      f.box(u - 0.019, u + 0.019, y, y + 0.89, d - 0.021, d + 0.021, "iron", "iron", true);
    }
    const y0 = n * rise + 0.979, y1 = 0.979, l = edge(n);
    for (const s of [-0.025, 0.025]) {
      const p = f.point(u + s, 0), q = f.point(u + s, l);
      if (s > 0) g.quad(q, p, p, q, [y1, y0], [y0 + 0.046, y1 + 0.046], "iron");
      else g.quad(p, q, q, p, [y0, y1], [y1 + 0.046, y0 + 0.046], "iron");
    }
    g.quad(f.point(u - 0.025), f.point(u - 0.025, l), f.point(u + 0.025, l), f.point(u + 0.025),
      [y0 + 0.046, y1 + 0.046], [y1 + 0.046, y0 + 0.046], "iron");
  }
}

function towerBase(g, f, h, side) {
  const run = side ? towerSteps.dupont : towerSteps.king;
  const w = f.length, x = w / 2, y = run.count * towerSteps.rise + towerSteps.base;
  f.panel(0, w, 0, y, "brown");
  f.panel(0, w, y, 5.21, "postGate");
  f.panel(0, w, 5.21, h, "postSash");
  f.box(0.011, w - 0.011, 5.12, 5.31, 0, 0.092, "brown");
  f.box(x - 1, x + 1, 6.02, 6.19, 0, 0.134, "brown");
  f.box(x - 0.82, x + 0.82, 4.439, 4.958, 0, 0.049, "plaque", "brown");
  for (const v of [0.307, w - 0.307]) f.panel(v - 0.192, v + 0.192, 3.38, 4.26, "postLight", 0.083);
  stair(g, f, x, run);
}

function tower(g, f, h, depth) {
  const w = f.length, p = f.point;
  const q = [p(0), p(w), p(w, -depth), p(0, -depth)];
  const peak = [p(w / 2 - 0.12, 0.12 - depth / 2), p(w / 2 + 0.12, 0.12 - depth / 2),
    p(w / 2 + 0.12, -0.12 - depth / 2), p(w / 2 - 0.12, -0.12 - depth / 2)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const side = g.face(q[i], q[j]), length = side.length, x = length / 2;
    side.panel(0, length, h, 12.41, "postPair");
    side.panel(0, length, 12.41, 16.1, "slats");
    side.panel(0, length, 16.1, 18.47, "red");
    side.box(0.015, length - 0.015, 15.58, 15.72, 0, 0.13, "brown");
    side.box(0.021, length - 0.021, 18.34, 18.48, 0, 0.175, "brown");
    side.box(x - 1.34, x + 1.34, 15.69, 19.27, -0.05, 0.168, "clock", "red");
    gable(g, side, x, 2.78, 19.27, 21.22, 0.168, -1.74, "red", "lead");
    g.quad(q[i], q[j], peak[j], peak[i], 18.47, 21.66, "lead");
  }
  g.cap(peak, 21.66, "lead");
  f.box(w * 0.5 - 0.062, w * 0.5 + 0.062, 21.66, 22.06, -depth / 2 - 0.06, -depth / 2 + 0.06, "iron", "iron", true);
}

function curtain(f, x, y, w, h, n, depth) {
  f.bays(x, x + w, y, y + 0.7, n, 1, "spandrel", depth);
  f.bays(x, x + w, y + 0.7, y + h, n, 1, "vision", depth);
  f.box(x, x + w, y + 0.643, y + 0.738, depth, depth + 0.04, "iron");
}

function frameBar(g, f, x, d, v, low, high, width) {
  const r = width / 2, p = f.point;
  const bottom = [p(x - r, d + r), p(x + r, d + r), p(x + r, d - r), p(x - r, d - r)];
  const top = [p(x - r, v + r), p(x + r, v + r), p(x + r, v - r), p(x - r, v - r)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    g.quad(bottom[i], bottom[j], top[j], top[i], low, high, 0x27272b);
  }
}

function bistroSets(g) {
  const base = 0.019, { chair, height } = bistro;
  for (const [i, [r, s]] of bistro.tables.entries()) {
    const f = g.face(westFronts.point(r - 0.5, s), westFronts.point(r + 0.5, s));
    const top = i ? "wood" : "graphite";
    const rim = [];
    for (let j = 0; j < 12; j++) {
      const angle = Math.PI / 6 * j;
      rim.push(f.point(0.5 + 0.334 * Math.sin(angle), 0.334 * Math.cos(angle)));
    }
    g.cap(rim, 0.764, top);
    for (let j = 0; j < rim.length; j++) g.wall(rim[j], rim[(j + 1) % rim.length], 0.73, 0.764, "iron");
    f.stop(0.46, 0.54, 0, 0.302, -0.1, 0.77);
    for (const side of [-1, 1]) {
      frameBar(g, f, 0.5 + side * 0.148, -0.228, 0.16, base, 0.73, 0.022);
      frameBar(g, f, 0.5 + side * 0.177, 0.228, -0.16, base, 0.73, 0.022);
      const row = side * chair, back = row + side * 0.245;
      for (const dx of [-1, 1]) {
        frameBar(g, f, 0.5 + dx * 0.157, row + side * 0.18, row - side * 0.17, base, height - 0.03, 0.023);
        frameBar(g, f, 0.5 + dx * 0.19, row - side * 0.18, row + side * 0.17, base, height - 0.03, 0.023);
        frameBar(g, f, 0.5 + dx * 0.19, row + side * 0.17, back, height - 0.03, 0.883, 0.021);
      }
      f.box(0.285, 0.715, height - 0.036, height, row - 0.196, row + 0.196, top, top, true);
      if (i) {
        for (const y of [0.688, 0.798]) {
          const d = back - side * (0.856 - y) * 0.18;
          f.box(0.287, 0.713, y, y + 0.086, d - 0.013, d + 0.013, "wood", "wood", true);
        }
      } else {
        f.box(0.288, 0.712, 0.861, 0.898, back - 0.018, back + 0.018, "graphite", "iron", true);
        const rail = row + side * 0.208;
        f.box(0.288, 0.712, 0.632, 0.667, rail - 0.018, rail + 0.018, "graphite", "iron", true);
        for (const dx of [-0.12, -0.04, 0.04, 0.12]) frameBar(g, f, 0.5 + dx, rail, back, 0.667, 0.861, 0.026);
      }
      f.stop(0.428, 0.572, row, 0.208, -0.1, 0.91);
    }
  }
}

function addition(g, f, h) {
  bistroSets(g);
  const w = f.length, p = f.point, depth = 1.53;
  planter(g, f, 3.89, 1.481, 0.88, "flower");
  f.panel(0, 3.82, 0, 4.11, "fire");
  f.panel(3.82, w, 0, 4.11, "poppy");
  f.box(0.018, 0.36, 0, 4.09, 0, 0.14, "lime");
  f.box(3.28, 3.997, 0, 4.09, 0, 0.147, "lime");
  f.box(w - 0.294, w - 0.015, 0, 4.09, 0, 0.165, "iron");
  f.box(0.03, w - 0.034, 4.063, 4.23, 0, 0.58, "iron");
  f.bays(0, w, 4.11, h, 3, 2, "zinc");
  f.box(w - 1.32, w - 0.49, 4.28, h - 0.23, 0, 0.064, "vision", "iron");
  f.box(0.12, 6.83, 4.54, h - 0.69, 0, depth - 0.03, "iron", "iron");
  for (const y of [4.61, 8.73]) {
    curtain(f, 0.17, y, 6.61, 4.116, 4, depth);
    for (const a of [g.face(p(0.116), p(0.116, depth)), g.face(p(6.834, depth), p(6.834))]) {
      curtain(a, 0.03, y, depth - 0.055, 4.116, 1, 0.03);
    }
  }
  f.box(1.624, 1.687, 3.393, 4.034, 0, 0.83, "iron");
  f.panel(0.984, 2.318, 2.564, 3.898, "seal", 0.875);
  f.panel(2.318, 0.984, 2.564, 3.898, "seal", 0.846);
}

function link(g, f, h) {
  f.bays(0, f.length, 0, h, Math.max(2, Math.round(f.length / 1.65)), 3, "vision");
  for (const y of [4.06, 8.16]) f.box(0.01, f.length - 0.01, y, y + 0.23, 0, 0.076, "iron");
}

function glassNorth(g, f, h) {
  const n = 7, width = f.length / n;
  f.bays(0, f.length, 0, h, n, 3, "zinc");
  for (let i = 0; i < n; i++) {
    const u = width * i + 0.04, v = u + width - 0.25;
    const a = f.point(u, 0.043), b = f.point(v, 0.83);
    g.face(a, b).bays(0, Math.hypot(v - u, 0.787), 4.51, h - 0.21, 3, 2, "vision");
    g.wall(b, f.point(v), 4.51, h - 0.21, "zinc");
    g.wall(f.point(u), a, 4.51, h - 0.21, "zinc");
    g.cap([f.point(u), a, b, f.point(v)], h - 0.21, "lead");
    g.quad(f.point(v), b, a, f.point(u), 4.51, 4.51, "iron");
  }
}

export function postOffice(add, plant) {
  const office = 3445701879, infill = 1760824693;
  add(infill, -16.72, -50.43, 850.83, 861.25, 13.62, "zinc", { front: addition, north: glassNorth },
    (g, f, h, width) => {
      f.deck(0, f.length, -width, 0, h, "roof");
      for (const x of [-24, -29.9, -38.1, -44.6]) plant(g, x, 854.4, h, 2.18, 2.16, 1.14);
    });
  add(infill, -44.28, -50.43, 861.25, 868.37, 13.62, "zinc", { front: link });
  add(infill, -18.5, -44.28, 861.25, 863.72, 9.91, "zinc", { front: link }, (g, f, h, width) => {
    f.deck(0, f.length, -width, 0, h, "spandrel");
  });
  add(office, -16.22, -28.26, 863.72, 877.34, 9.57, "red", { front: postFront }, mansard);
  add(office, -28.26, -42.2, 863.72, 873.43, 9.57, "red", { back: postSide }, mansard);
  add(office, -28.26, -42.2, 873.43, 881.91, 5.67, "red", { south: postRear, back: postRear });
  add(office, -19.55, -28.26, 877.34, 880.57, 9.57, "red", { south: postSide }, mansard);
  add(office, -14.91, -19.55, 877.34, 882.17, 9.57, "red", { front: towerBase, south: (g, f, h) => towerBase(g, f, h, true) }, tower);
}
