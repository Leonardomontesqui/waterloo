import { atBoardwalk as at } from "./boardwalk-plan.js";
import { lawns, parasols, radial } from "./boardwalk-plaza-plan.js";

const zinc = 0xadb5ba,
  charcoal = 0x3c464b,
  rope = 0x9a937d,
  cyan = 0x267c9e;
const turn = 2 * Math.PI;
const arc = (n, point) => Array.from({ length: n + 1 }, (_, i) => point(i / n));
function cable(tube, a, b, sag, color = rope, width = 0.019) {
  const mid = a.map((v, i) => (v + b[i]) / 2);
  mid[2] -= sag;
  tube([a, mid, b], width, color, 4);
}

function dome({ tube, orb, stop, m }) {
  const center = lawns[0];
  const rib = (i, t) => {
    const a = 0.796 + (i * turn) / 6;
    return [...radial(a, 3.86 * Math.cos((t * Math.PI) / 2), center), 0.016 + 3.663 * Math.sin((t * Math.PI) / 2)];
  };
  orb(...center.slice(0, 2), 3.683, 0.187, 0.094, zinc, 10);
  for (let i = 0; i < 6; i++) {
    const p = rib(i, 0);
    const q = rib(i, 0.35);
    tube(
      arc(9, (s) => rib(i, s)),
      0.079,
      zinc,
      7,
    );
    stop(p, q, 0.091, q[2]);
    for (const j of [0.21, 0.39, 0.59])
      tube(
        [-0.014, -0.009, 0.009, 0.014].map((t) => rib(i, j + t)),
        [0.054, 0.113, 0.113, 0.054],
        charcoal,
        7,
      );
    const shade = i % 2 ? cyan : rope;
    const meshPoint = (s, t) => {
      const a = rib(i, t),
        b = rib(i + 1, t);
      const point = a.map((v, k) => v + (b[k] - v) * s);
      point[2] -= 0.86 * s * (1 - s);
      return point;
    };
    for (let j = 0; j < 6; j++) {
      const t = 0.156 + j * 0.096;
      cable(tube, rib(i, t), rib(i + 1, t), 0.215, shade, j ? 0.017 : 0.032);
    }
    for (let j = 1; j < 9; j++)
      tube(
        arc(4, (t) => meshPoint(j / 9, 0.156 + t * 0.48)),
        0.014,
        shade,
        4,
      );
    stop(rib(i, 0.12), rib(i + 1, 0.12), 0.094, 2.49);
    cable(tube, rib(i, 0.192), rib(i + 2, 0.192), 0.39, rope, 0.069);
    cable(tube, rib(i, 0.334), rib(i + 3, 0.186), 0.54, cyan, 0.023);
  }
  const a = rib(5, 0.37);
  const e = radial(0.796 + (5 * turn) / 6, 4.14, center);
  const ladder = m.face(at(...a), at(...e));
  for (const side of [-1, 1]) {
    const p = radial(0.796 + (5 * turn) / 6 + Math.PI / 2, 0.217 * side, e);
    tube([[...p, 0.027], [...p, 0.53], a], 0.045, cyan, 5);
  }
  for (let i = 0; i < 6; i++) {
    const d = 1 - i / 6;
    ladder.box(
      d * ladder.length - 0.027,
      d * ladder.length + 0.027,
      0.337 + i * 0.27,
      0.38 + i * 0.27,
      -0.212 * d,
      0.212 * d,
      cyan,
      cyan,
      true,
    );
  }
  stop(a, e, 0.204, 2.14);
}

function climber({ tube, pole, stop, m, orb }) {
  const a = [-40.63, 21.95],
    b = [-44.71, 23.78];
  const run = m.face(at(...a), at(...b));
  const ride = [
    [0, 1.29],
    [0.56, 1.21],
    [1.46, 0.789],
    [1.98, 0.745],
    [2.91, 0.288],
    [3.44, 0.252],
  ];
  for (let j = 1; j < ride.length; j++) {
    const [l, y] = ride[j - 1],
      [r, h] = ride[j];
    const p = run.point(l, -0.283),
      q = run.point(l, 0.283);
    const s = run.point(r, 0.283),
      t = run.point(r, -0.283);
    m.quad(p, q, s, t, y, h, 0xd7dcde);
    m.quad(p, t, t, p, [y, h], [h + 0.117, y + 0.117], zinc);
    m.quad(s, q, q, s, [h, y], [y + 0.117, h + 0.117], zinc);
  }
  for (const k of [0.397, 1.65, 3.13]) {
    const p = run.point(k);
    m.collision(p, p, 0.061, 0, 1.39);
    m.face(p, run.point(k + 1)).box(
      -0.048,
      0.048,
      0.012,
      k < 1 ? 1.245 : k < 2 ? 0.762 : 0.276,
      -0.059,
      0.059,
      zinc,
      zinc,
      true,
    );
  }
  run.stop(0.05, 3.31, 0, 0.324, 0, 1.41);
  const deck = [
    [-40.68, 21.39],
    [-40.19, 22.49],
    [-39.14, 23.43],
    [-38.48, 21.38],
  ];
  m.cap(
    deck.map(([u, v]) => at(u, v)),
    1.29,
    0x594f43,
  );
  for (const [i, p] of deck.entries()) {
    const q = deck[(i + 1) % deck.length];
    pole(...p, 0.021, 2.46, 0.112, i < 2 ? charcoal : zinc);
    stop(p, p, 0.095, 2.49);
    if (i) {
      cable(tube, [...p, 2.38], [...q, 2.38], 0.08, charcoal, 0.032);
      cable(tube, [...p, 1.79], [...q, 1.79], 0.12, charcoal);
      m.wall(at(...p), at(...q), 1.231, 1.29, charcoal);
      stop(p, q, 0.05, 2.39);
    }
  }
  for (const sign of [-1, 1]) {
    const origin = [-41.28, 22.75 + sign * 0.813];
    const ring = (t) => [
      ...radial(-1.125, Math.cos(t * Math.PI) * 3.02, origin),
      0.025 + 2.53 * Math.sin(t * Math.PI),
    ];
    tube(arc(13, ring), 0.052, zinc, 6);
    for (const t of [0, 1]) stop(ring(t), ring(t * 0.74 + 0.13), 0.09, 1.42);
    for (let j = 0; j < 8; j++) {
      const p = ring(0.15 + j * 0.099);
      tube([p, [p[0], p[1], 0.237]], 0.017, charcoal, 4);
    }
    for (let j = 0; j < 4; j++) {
      const y = 0.25 + j * 0.286;
      const p = ring(0.15),
        q = ring(0.843);
      cable(tube, [p[0], p[1], y], [q[0], q[1], y], 0.106, j === 0 ? cyan : charcoal);
    }
    stop(ring(0.124), ring(0.876), 0.046, 2.29);
  }
  for (const [u, v] of [
    [-46.11, 18.23],
    [-44.28, 17.58],
  ]) {
    const ends = [-1, 1].map((s) => [u + 0.275 * s, v - 0.61 * s]);
    for (const p of ends) pole(...p, 0.026, 0.847, 0.089, charcoal);
    const pt = (s, d) => [u + 0.275 * s + 0.91 * d, v - 0.61 * s + 0.41 * d];
    for (let j = 0; j < 6; j++) {
      const a = j / 3 - 1,
        b = (j + 1) / 3 - 1;
      const shade = 0x475655;
      m.quad(
        ...[pt(a, -0.124), pt(a, 0.124), pt(b, 0.124), pt(b, -0.124)].map((p) => at(...p)),
        0.314 + 0.396 * a * a,
        0.314 + 0.396 * b * b,
        shade,
      );
    }
    stop(...ends, 0.135, 0.86);
  }
  const center = [-39.53, 18.37];
  pole(...center, 0.025, 0.281, 0.278, charcoal);
  orb(...center, 0.39, 0.764, 0.181, 0xc8c0af, 14);
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 2;
    tube(
      arc(7, (s) => [
        ...radial(a, 0.297 + 0.227 * Math.cos(s * Math.PI), center),
        0.521 + 0.38 * Math.sin(s * Math.PI),
      ]),
      0.027,
      0xab3430,
      5,
    );
  }
  stop(center, center, 0.75, 0.917);
}

function tables({ m, stop, pole, box }) {
  for (const [i, [u, v, a]] of parasols.entries()) {
    const origin = [u, v];
    const circle = (j, r) => radial(a + (j * Math.PI) / 4, r, origin);
    pole(u, v, 0.012, 2.914, 0.065, charcoal);
    pole(u, v, 0.026, 0.766, 0.291, charcoal);
    pole(u, v, 0.737, 0.807, 1.193, 0xb7ac95);
    stop(origin, origin, 0.581, 0.809);
    for (let j = 0; j < 8; j++) {
      m.quad(
        ...[circle(j, 1.628), circle(j + 1, 1.628), circle(j + 1, 0.028), circle(j, 0.028)].map((p) => at(...p)),
        2.29,
        2.85,
        (i + j) % 3 ? 0xd5da52 : 0xc7d047,
      );
      if (j % 2) continue;
      const p = circle(j, 0.852);
      const orientation = a + (j * Math.PI) / 4;
      box(...p, 0.411, 0.37, 0.482, 0.79, 0xb8ad98, orientation);
      for (const side of [-1, 1]) {
        const t = radial(orientation + Math.PI / 2, 0.257 * side, p);
        box(...t, 0.024, 0.071, 0.446, 0.073, charcoal, orientation);
      }
      stop(radial(orientation + Math.PI / 2, -0.26, p), radial(orientation + Math.PI / 2, 0.26, p), 0.196, 0.489);
    }
  }
}

export function playGardens(kit) {
  dome(kit);
  climber(kit);
  tables(kit);
}
