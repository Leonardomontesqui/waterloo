import { tobyBay, tobySite } from "./toby-jenkins-city.js";

const { point } = tobySite;
const chalk = 0xe7e3d5, ink = 0x222837;
const entryBed = [[-38.57, 14.44], [-41.18, 18.57], [-36.1, 20.03], [-33.2, 18.11], [-31.32, 14.44]]
  .map(([u, v]) => point(u, v));

function approaches(road, path) {
  road.polygon([[41.84, -992.14], [41.7, -997.8], [42.01919, -996.19692], [41.98081, -991.69708]], 0.022);
  road.polygon([[42.86, -931.873], [42.868515, -929.623], [42.86, -929.62]], 0.022);
  const north = (x) => [x, -991.69708 + (x - 41.98081) * 0.947 / 111];
  path.polygon([
    [40.28, -982.28], point(-45.18, -16.39), north(43.08), north(44.8),
    point(-43.47, -22.79), point(-43.47, -11.77), point(-45.18, -11.77),
    point(-45.18, -14.65), [40.28, -980.54],
  ], 0.019);
  path.polygon([
    point(-30.45, -22.79), north(57.815), north(61.426), point(-26.84, -22.79),
  ], 0.019);
  path.polygon([
    [38, -942.54], point(-48.17, 22.98), point(-46.9, 22.17), point(-45.71, 20.49),
    point(-45.38, 18.36), point(-45.71, 16.37), point(-47.61, 13.3), point(-49.1, 10.61),
    point(-49.35, 8.38), point(-48.47, 5.24), point(-43.47, 1.06), point(-38.57, 5.96),
    point(-42.81, 10.2), ...entryBed, point(-24.74, 21.02),
    point(-21.5, 17.78), point(-15.28, 24), point(14.96, 24), point(21.8, 17.16),
    [115.7, -941.91], [129.6, -941.91], [129.6, -939.76], [63.22, -939.76],
    [63.22, -935.79], [56.29, -935.79], [56.29, -939.76], [45.28, -939.76], [38, -940.42],
  ], 0.019);
  path.polygon([
    point(42.43, -5.26), [133.1, -970.59], [133.1, -967.558],
    [133.04756, -967.06], point(42.43, -1.76),
  ], 0.019);
  path.polygon([
    point(42.43, 1.59), [132.6749, -963.52], [132.32123, -960.16], point(42.43, 4.97),
  ], 0.019);
}

function parking(m) {
  const f = m.face([0, 0], [1, 0]);
  const line = (x) => f.deck(x - 0.043, x + 0.043, -939.66, -934.56, 0.031, chalk);
  for (let i = 0; i <= 20; i++) line(tobyBay(i));
  for (const x of [45.43, 48.07, 49.57, 52.21, 53.71, 56.24, 63.3, 66.49, 67.97, 70.61, 72.04]) line(x);
  for (const x of [48.82, 52.96, 67.23, 71.32]) {
    for (let j = 0; j < 7; j++) {
      const z = -939.61 + 0.724 * j;
      m.quad([x - 0.64, z], [x - 0.64, z + 0.11], [x + 0.64, z + 0.68], [x + 0.64, z + 0.57],
        0.031, 0.031, chalk);
    }
  }
  for (const x of [46.75, 50.89, 54.98, 64.9, 69.29, 73.35]) {
    f.deck(x - 0.83, x + 0.83, -936.23, -934.64, 0.031, "accessible");
    f.box(x - 0.028, x + 0.028, 0, 1.62, -940.05, -939.99, "steel", "steel", true);
    f.box(x - 0.154, x + 0.154, 1.42, 1.91, -940, -939.976, "permit", "steel", true);
    f.stop(x, x, -940.02, 0.055, 0, 1.91);
  }
}

function table(m, f, x, z, angle) {
  const ring = Array.from({ length: 10 }, (_, i) =>
    point(x + Math.cos(i * Math.PI / 5) * 0.66, z - Math.sin(i * Math.PI / 5) * 0.66));
  m.cap(ring, 0.774, "steel");
  for (let i = 0; i < ring.length; i++) m.wall(ring[i], ring[(i + 1) % ring.length], 0.713, 0.774, chalk);
  f.box(x - 0.074, x + 0.074, 0, 0.737, z - 0.074, z + 0.074, ink, ink, true);
  for (let i = 0; i < 4; i++) {
    const a = angle + Math.PI * i / 2;
    const stool = m.face(point(x, z), point(x + Math.cos(a), z + Math.sin(a)));
    stool.box(-0.239, 0.239, 0.396, 0.451, 0.7, 1.047, ink, "slats", true);
    stool.box(-0.046, 0.046, 0, 0.404, 0.82, 0.907, ink, ink, true);
  }
  f.stop(x, x, z, 0.945, 0, 0.775);
}

function patio(m, f) {
  for (const [x, z, y] of [[-41.45, 21.58, 8.64], [-40.16, 19.66, 11.7], [-37.35, 19.71, 10.53]]) {
    f.box(x - 0.27, x + 0.27, -0.03, y, z - 0.269, z + 0.269, 0x16192b, 0x1e2131, true);
    f.stop(x, x, z, 0.328);
  }
  for (const p of [
    [-43.67, 3.28, 0.64], [-46.18, 5.73, 0.19], [-41.82, 5.72, 0.18],
    [-47.05, 9.12, 0.59], [-46.11, 12.21, 0.31], [-43.42, 11.45, 0.5],
  ]) table(m, f, ...p);
  const bench = m.face(point(-45.48, 17.95), point(-46.26, 20.73));
  bench.box(0, 1.94, 0.397, 0.485, -0.16, 0.38, "bench", "bench", true);
  for (const x of [0.2, 1.74]) bench.box(x - 0.064, x + 0.064, 0, 0.428, -0.1, 0.3, ink, ink, true);
  bench.stop(0.09, 1.85, 0.08, 0.19, 0, 0.49);
  f.box(-42.97, -42.19, 0, 0.87, 20.91, 21.73, "paving", "paving", true);
  f.box(-42.92, -42.24, 0.86, 0.93, 20.96, 21.68, 0x4f5352, 0x4f5352, true);
  f.deck(-42.83, -42.33, 21.14, 21.5, 0.936, 0x11171b);
  f.stop(-42.56, -42.56, 21.3, 0.44, 0, 0.931);
  const racks = m.face(point(-21.5, 17.78), point(-15.28, 24));
  for (let i = 0; i < 4; i++) {
    const u = 1.42 + i * 0.976;
    for (const d of [0.43, 1.11]) racks.box(u - 0.023, u + 0.023, 0, 0.754, d - 0.023, d + 0.023, ink, ink, true);
    racks.box(u - 0.025, u + 0.025, 0.715, 0.767, 0.421, 1.13, ink, ink, true);
    racks.stop(u, u, 0.76, 0.35, 0, 0.77);
  }
}

function foundation(m, f) {
  const bed = (ring) => m.cap(ring.map(([x, z]) => point(x, z)), 0.011, "mulch");
  bed([[-51.55, -15.51], [-50.18, -21.29], [-45.34, -24.14], [-45.34, -16.55], [-47.6, -16.55]]);
  bed([[-48.39, -9.15], [-45.24, -14.44], [-45.24, -11.61], [-43.47, -11.61], [-43.47, 1.06],
    [-46.3, 3.37], [-49.58, 4.4], [-49.52, 0.41], [-47.89, -5.51]]);
  m.cap(entryBed, 0.011, "mulch");
  for (const [u, v, a, b, h] of [
    [-48.68, -20.76, 1.68, 1.42, 0.74], [-49.78, -18.12, 1.42, 1.84, 1.03],
    [-46.69, -8.34, 1.29, 1.59, 0.91], [-47.58, -3.45, 1.81, 2.17, 1.1],
    [-48.74, 1.47, 1.8, 2.39, 0.97], [-37.74, 16.98, 1.53, 1.21, 0.84],
    [-35.48, 16.25, 1.62, 1.49, 0.97], [-33.59, 15.61, 0.94, 1.07, 0.77],
  ]) {
    const crown = [];
    const leaf = (i, s) => point(u + a * s * Math.cos(i * Math.PI / 5), v - b * s * Math.sin(i * Math.PI / 5));
    for (let i = 0; i < 10; i++) {
      m.quad(leaf(i, 0.89), leaf(i + 1, 0.89), leaf(i + 1, 1), leaf(i, 1), 0, h, "shrub", 0xa8b285);
      crown.push(leaf(i, 1));
    }
    m.cap(crown, h, "shrub", 0xd8d5ac);
    f.stop(u, u, v, Math.min(a, b) * 0.82, 0, h);
  }
  for (let i = 0; i < 13; i++) {
    const x = -39.61 + i * 0.47, z = 18.1 - (i - 5) * 0.17 + Math.sin(i * 2.3) * 0.53;
    const tint = [0xddd9ab, 0xaeb583, 0xefcb99][i % 3];
    for (let j = 0; j < 3; j++) {
      const a = i * 1.33 + j * Math.PI * 2 / 3;
      const face = m.face(point(x, z), point(x + Math.cos(a), z + Math.sin(a)));
      face.panel(-0.76, 0.76, 0.015, 1.32 + 0.24 * Math.sin(i * 2.45), "grass", 0.12, tint);
    }
  }
  for (const [x, z, y] of [[24.4, 17.46, 0.45], [27.3, 19.81, 0.67], [30.3, 20.12, 0.54],
    [33.6, 19.32, 0.6], [35.8, 18.91, 0.49], [38.6, 17.44, 0.41]]) {
    const rock = m.face(point(x, z), point(x + 1, z + y * 2 - 0.95));
    rock.box(-0.51, 0.51, -0.11, y, -0.44, 0.44, "stone", "stone", true);
    rock.stop(0, 0, 0, 0.51, 0, y);
  }
}

function shade(m, f, u, v) {
  const corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  const ring = (i, d) => point(u + d * corners[i][0], v + d * corners[i][1]);
  const top = 3.35;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    m.quad(ring(i, 1.77), ring(j, 1.77), ring(j, 0.085), ring(i, 0.085), 2.61, top, "shade");
    m.quad(ring(j, 1.77), ring(i, 1.77), ring(i, 0.085), ring(j, 0.085), 2.59, top - 0.02, 0x37445d);
    m.wall(ring(i, 1.77), ring(j, 1.77), 2.45, 2.61, 0x2d476a);
    const x = u + 1.59 * corners[i][0], z = v + 1.59 * corners[i][1];
    f.box(x - 0.042, x + 0.042, 0, 2.7, z - 0.042, z + 0.042, ink, ink, true);
    f.stop(x, x, z, 0.07, 0, 2.7);
  }
  f.deck(u - 0.085, u + 0.085, v - 0.085, v + 0.085, top, ink);
}

function garden(m, f) {
  const rim = [[43.73, -24.27], [43.73, -12.47], [48.38, -11.49], [64.85, -11.49],
    [64.85, -19.93], [64.25, -21.37], [62.11, -23.29], [59.55, -24.27]].map(([u, v]) => point(u, v));
  m.cap(rim, 0.018, "play");
  for (let i = 0; i < rim.length; i++) {
    const edge = m.face(rim[i], rim[(i + 1) % rim.length]);
    const n = Math.round(edge.length / 2.24);
    edge.bays(0, edge.length, 0.07, 1.6, n, 1, "fence");
    edge.bays(edge.length, 0, 0.07, 1.6, n, 1, "fence", -0.017);
    edge.stop(0, edge.length, 0, 0.035, 0, 1.6);
    for (let j = 0; j < n; j++) {
      const t = j * edge.length / n;
      edge.box(t - 0.031, t + 0.031, 0, 1.63, -0.041, 0.025, ink, ink, true);
    }
  }
  shade(m, f, 51.68, -21.5);
  shade(m, f, 51.68, -14.98);
  shade(m, f, 58.68, -17.87);
}

export function tobyCourt(m, road, path) {
  const f = m.face(point(0, 0), point(1, 0));
  approaches(road, path);
  parking(m);
  patio(m, f);
  foundation(m, f);
  garden(m, f);
}
