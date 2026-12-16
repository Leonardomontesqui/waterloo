const roof = 20.8;
const silver = 0xc8c6c1;
const reveal = 0x67696b;
const light = [0xffffff, 0xf4f5f6, 0xe7e9ec];
const shade = [0xdbdde0, 0xbfc7d0, 0xcbd1d3];

function tower(g, trim, base, back) {
  const near = back + 14.4;
  const p = (x, z) => base.point(z, -x);
  const north = 5.3, south = 36.9;
  const top = roof + 19 * 2.92;
  const west = g.face(p(back, north), p(back, south));
  const east = g.face(p(near, south), p(near, north));
  for (const side of [west, east]) {
    side.bays(0, 16.8, roof, top, 4, 5, "whiteGlass", 0, light);
    side.bays(16.8, side.length, roof, top, 3, 5, "blue", 0, light);
    side.box(-0.025, 16.8, top - 0.04, top + 0.68, -0.22, 0.06, silver, 0x93969a, true);
    side.box(16.83, side.length + 0.025, top - 0.05, top + 0.24, -0.18, 0.04, 0x50778a, silver, true);
  }
  for (const [a, b] of [
    [p(back, south), p(near, south)],
    [p(near, north), p(back, north)],
  ]) {
    const end = g.face(a, b), bay = trim.face(a, b);
    end.bays(0, 3.18, roof, top, 1, 5, "blue", 0, shade);
    end.bays(3.18, 6.7, roof, top, 1, 5, "blue", 0, shade);
    end.bays(6.7, end.length, roof, top, 3, 5, "pale", 0, light);
    end.box(6.84, end.length - 0.25, top - 0.09, top + 2.09, -0.32, 0.07, silver, 0x93969a, true);
    for (let i = 0; i < 19; i++) {
      const y = roof + i * 2.92;
      end.box(3.18, 6.72, y + 0.07, y + 0.25, 0, 1.44, 0xe2dfd7, 0xc3c1bd);
      end.panel(3.18, 6.72, y + 0.25, y + 1.28, "guard", 1.4, 0x8b969e);
      for (const x of [3.18, 6.72]) {
        const a = end.point(x, 0), b = end.point(x, 1.4);
        g.wall(...(x === 3.18 ? [a, b] : [b, a]), y + 0.25, y + 1.28, "guard", 0x9da5aa);
      }
      bay.box(3.16, 6.74, y + 1.28, y + 1.33, 1.36, 1.44, 0xe6e2d9, silver, true);
    }
  }
  g.cap([p(back, north), p(back, south), p(near, south), p(near, north)], top);
  west.box(14.6, 23.4, top - 0.12, top + 2.12, -9.3, -3.8, "louvers", 0x989693, true);
  west.box(6.3, 9.4, top - 0.16, top + 1.24, -12.5, -10.2, "metal", reveal, true);
}

function retail(f, l, r, signs, y) {
  const w = (r - l) / signs.length;
  for (const [i, sign] of signs.entries()) {
    const x = l + i * w, end = x + w;
    const centre = x + w * 0.5;
    const door = Math.min(1.5, w * 0.21);
    const glass = y - 0.9;
    const n = Math.max(1, Math.round((w / 2 - door) / 3.1));
    f.bays(x, centre - door, -0.14, glass, n, 1, "kingCorner", 0, i % 2 ? light : shade);
    f.panel(centre - door, centre + door, -0.14, glass, "kingShop");
    f.bays(centre + door, end, -0.14, glass, n, 1, "kingCorner", 0, i % 2 ? shade : light);
    f.panel(x, end, glass, y, "metal", 0, 0xc0bcb5);
    const size = Math.min(1.84, w * 0.4);
    if (sign) f.panel(centre - size, centre + size, glass + 0.1, y - 0.09, sign, 0.035);
    f.box(x + 0.03, end - 0.03, y - 0.03, y + 0.11, 0, 0.87, "copper", 0x674327);
    f.deck(x + 0.04, end - 0.04, 0.86, 0, y - 0.046, "soffit");
    for (const j of [x + 0.05, centre - door, centre + door]) {
      f.box(j - 0.04, j + 0.04, 0.01, glass, 0, 0.09, 0xb8b8b7, reveal);
    }
  }
}

function podiumBays(g, f, l, r, y, top, count) {
  const h = (top - y) / count;
  const w = r - l;
  for (let i = 0; i < count; i++) {
    const b = y + h * i;
    f.bays(l, r, b, b + h, 2, 1, "balcony", 0, shade);
    f.box(l, r, b + 0.12, b + 0.31, 0, 1.45, 0xdcd9d3, 0xbdb7af);
    f.panel(l, r, b + 0.31, b + 1.33, "guard", 1.43, 0xd0d5da);
    g.wall(f.point(l), f.point(l, 1.43), b + 0.31, b + 1.33, "guard");
    g.wall(f.point(r, 1.43), f.point(r), b + 0.31, b + 1.33, "guard");
    f.box(l, r, b + 1.33, b + 1.37, 1.4, 1.47, 0xcbc9c4, reveal, true);
    for (let j = 1; j < 6; j++) {
      const x = l + (w * j) / 6;
      f.panel(x - 0.022, x + 0.022, b + 0.31, b + 1.33, 0x828386, 1.46);
    }
  }
}

function entrance(g, f) {
  const l = 23.43, r = 27.91, top = 5.76;
  f.panel(l, r, -0.11, top, "kingDoor", -1.07);
  f.panel(l, r, top, 6.79, "kingSign", 0.08);
  f.deck(l, r, 0.08, -1.07, top, "metal", 0x9e958c);
  f.deck(l, r, -1.07, 0, 0.039, "concrete");
  g.wall(f.point(l), f.point(l, -1.07), -0.06, top, "metal", 0x988f82);
  g.wall(f.point(r, -1.07), f.point(r), -0.06, top, "metal", 0x988f82);
  f.stop(0, l);
  g.collision(f.point(l), f.point(l, -1.07));
  f.stop(l, r, -1.07);
  g.collision(f.point(r, -1.07), f.point(r));
  f.stop(r, f.length);
}

function westFront(g, ring) {
  const f = g.face(ring[5], ring[4]);
  const end = f.length;
  const course = 4.18;
  f.bays(0, 22.48, -0.11, 5.66, 7, 1, "kingDouble", 0, light);
  f.panel(0, 22.48, 5.66, 6.79, "metal");
  for (const [x, sign] of [[5.1, "gc"], [12.35, "tut"]]) {
    f.panel(x - 1.84, x + 1.84, 5.87, 6.56, sign, 0.05);
    f.panel(x - 1.44, x + 1.44, 0, 2.95, "kingShop", 0.06);
  }
  f.box(0.34, 22.44, 6.59, 6.76, 0, 1.3, "copper", 0x73523d);
  f.deck(0.37, 22.4, 1.28, 0.02, 6.57, "soffit");
  podiumBays(g, f, 0, 8.27, 6.79, roof, 5);
  f.bays(8.27, 22.48, 6.79, roof, 4, 1, "ribbon", 0, light);
  entrance(g, f);
  f.bays(23.43, 27.91, 6.79, roof, 1, 5, "silver", 0, light);
  for (const [l, r] of [[22.48, 23.43], [27.91, 28.86]]) {
    f.bays(l, r, -0.09, roof, 1, 8, "copper", 0.16);
    g.wall(f.point(l), f.point(l, 0.16), -0.09, roof, 0x965529);
    g.wall(f.point(r, 0.16), f.point(r), -0.09, roof, 0xb36328);
  }
  retail(f, 28.86, end, ["shelby", "aisle"], course);
  podiumBays(g, f, 28.97, 37.35, course, 17.58, 4);
  f.bays(37.35, 41.55, course, 17.58, 1, 1, "ribbon");
  f.bays(28.86, 41.55, 17.58, roof, 4, 1, "silver");
  f.bays(41.55, end, course, roof, 2, 2, "pale");
  f.panel(28.86, 28.97, course, 17.58, silver);
  f.box(0.01, 28.85, roof - 0.46, roof + 0.47, -0.055, 1.49, "copper", 0xa7744f, true);
  f.box(28.9, 42.37, 17.34, 18.1, -0.035, 1.48, "copper", 0xaa6632);
  f.box(41.55, 42.37, -0.11, 17.33, 0, 0.32, "copper", 0xb26426);
  return f;
}

function hickoryFront(f) {
  retail(f, 0, f.length, [null, "egg", "ice", "aca", "puff", null], 4.18);
  const x = f.length;
  for (const [l, r] of [[4.9, 23.9], [30.6, x - 4.95]]) {
    f.bays(l, r, 4.18, 17.58, Math.round((r - l) / 3.2), 1, "ribbon", 0, light);
    f.bays(l, r, 17.58, roof, Math.round((r - l) / 3.2), 1, "silver");
    f.box(l, r, 17.4, 18.2, -0.02, 0.21, "copper", 0xb36833);
  }
  for (const [l, r] of [[0, 4.9], [23.9, 30.6], [x - 4.95, x]]) {
    f.bays(l, r, 4.18, roof, 2, 2, "pale", 0, light);
  }
  for (const l of [4.05, 23.9, 29.75, x - 4.95]) {
    f.box(l, l + 0.85, -0.09, l > 20 && l < 35 ? roof + 1.1 : 18.2, 0, 0.26, "copper", 0xb66829);
  }
  f.box(23.9, 30.6, roof + 1.11, roof + 1.93, -0.12, 0.26, "copper", 0xb66829, true);
}

function paving(g, a, b, c, d, across) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3.4);
  const p = (x, z, f) => [x[0] + (z[0] - x[0]) * f, x[1] + (z[1] - x[1]) * f];
  const sample = (i, j) => p(p(a, b, i / n), p(d, c, i / n), j / across);
  const height = (i) => (i ? 0.039 : 0.019);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < across; j++) {
      g.quad(
        sample(i, j), sample(i + 1, j), sample(i + 1, j + 1), sample(i, j + 1),
        height(j), height(j + 1), "paving", light[(i + j) % 3],
      );
    }
  }
}

function bed(g, f, l, r, s, d) {
  f.box(l, r, 0, 0.15, s, d, 0xbbb5a7, 0xc1bdb5, true);
  f.deck(l + 0.12, r - 0.12, s + 0.12, d - 0.12, 0.161, "soil");
  for (const k of [l + 0.1, r - 0.1]) g.collision(f.point(k, s), f.point(k, d));
  f.stop(l, r, s);
  f.stop(l, r, d);
}

function bench(f, x, d) {
  for (const l of [x - 0.83, x + 0.79]) {
    f.box(l, l + 0.04, 0.02, 0.43, d, d + 0.48, 0x595453, 0x353330, true);
    f.box(l, l + 0.04, 0.43, 0.93, d + 0.02, d + 0.06, 0x676360, 0x4a4542, true);
  }
  for (let i = 0; i < 4; i++) {
    const z = d + 0.07 + 0.11 * i;
    f.box(x - 1.02, x + 1.02, 0.43, 0.48, z, z + 0.096, 0xa47d5a, 0x785640, true);
    const h = 0.57 + 0.092 * i;
    f.box(x - 1.02, x + 1.02, h, h + 0.08, d + 0.06, d + 0.099, 0x977050, 0x785640, true);
  }
  f.stop(x - 0.8, x + 0.8, d + 0.25, 0.21);
}

function plaza(g, detail, ring, king) {
  const { point, local } = king;
  const north = local(...ring[5])[1], corner = point(9.3, 379);
  const fade = (s) => (s - north) / (379 - north);
  const f = g.face(ring[5], ring[4]);
  const end = f.point(f.length * fade(363));
  paving(g, point(9.1 + (north - 324) / 390, north), point(9.2, 363), end, ring[5], 4);
  paving(g, point(9.2, 363), corner, ring[4], end, 4);
  paving(g, corner, point(local(...ring[3])[0], 379), ring[3], ring[4], 2);
  for (const [a, b] of [[0.65, 8.18], [9.7, 15.86], [17.8, 23.65], [29.5, 35.8], [38.1, 45.4]]) {
    bed(g, f, a, b, 4.57, 6.71);
    bed(g, f, a + 0.21, b - 0.25, 7.8, 8.73);
  }
  const south = g.face(ring[4], ring[3]);
  for (const [a, b] of [[1.9, 11.7], [14.55, 21.87], [24.94, 33.85], [37.49, 44.1], [47.2, 58.4]]) {
    bed(g, south, a, b, 3.23, 5.05);
  }
  const seats = detail.face(ring[5], ring[4]);
  bench(seats, 30.75, 6.75);
  bench(seats, 19, 6.75);
  for (const x of [24.42, 25.43, 26.47, 27.47]) {
    const rack = detail.face(f.point(x, 5.82), f.point(x, 6.64));
    rack.box(0, 0.045, 0.02, 0.81, 0, 0.05, reveal, silver, true);
    rack.box(0.77, 0.815, 0.02, 0.81, 0, 0.05, reveal, silver, true);
    rack.box(-0.002, 0.817, 0.808, 0.855, -0.002, 0.052, silver, reveal, true);
    rack.stop(0, 0.815, 0, 0.04);
  }
}

export function hickory(g, trim, ring, king) {
  const f = westFront(g, ring);
  hickoryFront(g.face(ring[4], ring[3]));
  for (let i = 0; i < ring.length; i++) {
    if (i === 4) continue;
    const a = ring[(i + 1) % ring.length], b = ring[i];
    g.collision(a, b);
    if (i === 3) continue;
    const side = g.face(a, b);
    const n = Math.round(side.length / 3.5);
    side.bays(0, side.length, -0.1, 4.18, n, 1, "base", 0, shade);
    side.bays(0, side.length, 4.18, roof, n, 2, "pale", 0, light);
  }
  g.cap(ring, roof, "roof");
  tower(g, trim, f, 4.25);
  tower(g, trim, f, 30.65);
  f.box(15.84, 20.6, roof - 0.08, 73.74, -30.64, -18.66, "cladding", reveal, true);
  f.box(22.3, 27.65, roof - 0.09, 73.74, -30.64, -18.66, "cladding", reveal, true);
  plaza(g, trim, ring, king);
}
