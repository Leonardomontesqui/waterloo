import { marslandSite, marslandBay, walkEdge, rearCurb } from "./marsland-campus-city.js";

const { point } = marslandSite;
const paint = 0xe1ddc3;

function drives(road, path) {
  const sidewalk = (v) => [walkEdge(v), v];
  const verge = (v) => [v < 17.0745
    ? -16.29971 + (v - 17.10455) * 0.094965
    : -16.30376 + (v - 17.04471) * 0.04018, v];
  const street = (v) => [-19.40906 - (v - 10.383295) * 0.01146545, v];
  const pave = (ring) => path.polygon(ring.map(([u, v]) => point(u, v)), 0.019);
  road.polygon([street(12.29), verge(12.75), verge(17.0745), verge(21.2), street(21.53)]
    .map(([u, v]) => point(u, v)), 0.01);
  pave([
    sidewalk(0.72), [-9.9, 0.72], [-9.19, -0.14], [-7.82, -0.14], [-7.82, 4.27],
    [-8.97, 4.27], [-9.73, 2.62], sidewalk(2.62),
  ]);
  pave([
    sidewalk(11.54), [-7.82, 11.54], [-7.82, 11.12], [11.12, 11.12], [11.12, -7.82],
    [14.28, -7.82], [14.28, -1.52], [14.28, 2.01], [13.2, 6.6], [13.2, 10.89],
    [12.56, 12.22], [11.24, 12.75], sidewalk(12.75),
  ]);
  pave([
    [-3.94, 25.95], [-3.94, 21.55], [-3.47, 20.5], [-2.42, 20.06], [16.62, 20.06],
    [16.62, 21.82], [1.25, 21.86], [0.69, 22.58], [-1.89, 22.58], [-1.89, 26.5],
    [-1.42, 26.5], [-1.42, 31.6], [-3.94, 31.6],
  ]);
}

function stripes(m, f) {
  const row = (l, n, a, b) => {
    for (let i = l; i <= l + n; i++) {
      const u = marslandBay(i);
      f.deck(u - 0.042, u + 0.042, a, b, 0.025, paint);
    }
  };
  row(0, 20, -9.46, -4.11);
  row(2, 14, 2.65, 8.03);
  row(2, 5, 8.17, 13.49);
  f.deck(marslandBay(2), marslandBay(16), 8.036, 8.135, 0.025, paint);
  for (let i = 0; i <= 9; i++) {
    const u = 18.1 + i * 2.765;
    f.deck(u - 0.044, u + 0.044, 20.14, 25.32, 0.025, paint);
  }
  for (let j = 0; j < 4; j++) {
    const v = 4.09 + j * 2.68;
    f.deck(13.96, 19.01, v - 0.043, v + 0.043, 0.025, paint);
  }
  f.deck(19.88, 21.47, -5.9, -4.28, 0.025, "accessible");
  f.deck(22.68, 24.27, -5.9, -4.28, 0.025, "accessible");
  f.deck(22.64, 22.72, 2.65, 13.49, 0.025, paint);
  for (let i = 0; i < 12; i++) {
    const v = 2.78 + i * 0.886;
    m.quad(point(22.81, v + 0.719), point(22.81, v + 0.814),
      point(24.66, v + 0.095), point(24.66, v), 0.025, 0.025, paint);
  }
  for (const [x, z] of [[38.74, 16.18], [38.3, 16.18], [2.41, 16.42], [67.04, -2.55]])
    f.deck(x - 0.174, x + 0.174, z - 0.196, z + 0.196, 0.027, "louvre", 0x54504d);
}

function curbs(m) {
  for (let i = 1; i < rearCurb.length; i++) {
    const f = m.face(point(...rearCurb[i - 1]), point(...rearCurb[i]));
    f.box(0.117, f.length - 0.117, -0.013, 0.098, -0.086, 0.086, "coping", "cream", true);
  }
}

function shrubs(m, u, v, w, d, h) {
  const leaf = (j, scale) => point(u + w * Math.cos(j * Math.PI / 5) * scale, v - d * Math.sin(j * Math.PI / 5) * scale);
  const top = [];
  for (let j = 0; j < 10; j++) {
    const l = leaf(j, 0.87), r = leaf(j + 1, 0.87);
    m.quad(leaf(j, 0.95), leaf(j + 1, 0.95), r, l, 0, h, "hedge", 0xa8ab87);
    top.push(l);
  }
  m.cap(top, h, "hedge", 0xd5d9b0);
  const p = point(u, v);
  if (h > 0.59) m.collision(p, p, Math.min(w, d) * 0.87, 0, h);
}

function hydrant(m, f, u, v) {
  const cap = 0x9c3f29, barrel = 0xd8973c;
  const rim = (r) => Array.from({ length: 8 }, (_, j) =>
    point(u + r * Math.cos(j * Math.PI / 4), v - r * Math.sin(j * Math.PI / 4)));
  let ring = rim(0.127), base = 0;
  for (const [h, r, color] of [[0.22, 0.127, cap], [0.27, 0.111, cap], [0.65, 0.111, barrel],
    [0.72, 0.143, cap], [0.78, 0.141, cap], [0.87, 0.068, cap]]) {
    const next = rim(r);
    for (let j = 0; j < 8; j++) {
      const k = (j + 1) % 8;
      m.quad(ring[j], ring[k], next[k], next[j], base, h, color);
    }
    ring = next;
    base = h;
  }
  m.cap(ring, base, cap);
  f.box(u - 0.185, u + 0.184, 0.5, 0.617, v - 0.062, v + 0.062, cap, cap, true);
  f.stop(u, u, v, 0.142, 0, base);
}

function verge(m, f) {
  const bed = (ring) => m.cap(ring.map(([x, z]) => point(x, z)), 0.011, "mulch");
  bed([[-10.7, -9.79], [-7.82, -9.19], [-7.82, -0.14], [-9.19, -0.14],
    [-9.9, 0.72], [-13.01, 0.72], [-13.16, -3.48], [-12.32, -7.46]]);
  bed([[-12.91, 2.62], [-9.73, 2.62], [-8.97, 4.27], [-7.82, 4.27], [-7.82, 11.54],
    [-12.12, 11.54], [-12.84, 8.11]]);
  for (const row of [
    [-9.55, -3.07, 1.35, 1.79, 0.78], [-11.23, -5.62, 1.04, 1.65, 0.65],
    [-9.29, 5.82, 1.45, 1.2, 0.8], [-10.27, 7.66, 1.27, 1.02, 0.62],
    [-9.15, 9.51, 1.05, 1.61, 0.43], [-11.47, 22.79, 1.63, 1.77, 0.83],
    [-10.19, 28.58, 1.31, 1.84, 0.6], [-1.91, 33.77, 0.92, 1.18, 0.56],
  ]) shrubs(m, ...row);
  hydrant(m, f, -12.51, 10.44);
  const board = m.face(point(-12.75, 9.15), point(-10.64, 9.86));
  board.box(0, board.length, 0, 0.43, -0.185, 0.165, "stone", "stone", true);
  board.box(0.111, board.length - 0.111, 0.418, 2.2, -0.075, 0.072, "directory", 0xddd4c1, true);
  board.stop(0.05, board.length - 0.05, 0, 0.153, 0, 2.2);
  for (const x of [-12.67, -10.37]) f.box(x - 0.062, x + 0.062, 0, 0.76, 26.31, 26.439, "dark", "dark", true);
  f.box(-12.77, -10.27, 0.581, 0.982, 26.273, 26.471, "number", "cream");
  f.panel(-10.27, -12.77, 0.581, 0.982, "number", 26.273);
  f.stop(-12.73, -10.32, 26.37, 0.111, 0, 0.99);
}

export function marslandCourt(m, road, path) {
  const f = m.face(point(0, 0), point(1, 0));
  drives(road, path);
  stripes(m, f);
  curbs(m);
  verge(m, f);
}
