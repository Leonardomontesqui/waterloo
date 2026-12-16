import * as T from "three";
import { Build, texture, textures as t } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import { atBoardwalk as at, boardwalkAngle, circle } from "./boardwalk-plan.js";
import { aisle, apron, chairs, lawns, plaza, radial, splash } from "./boardwalk-plaza-plan.js";
import { fittings, sprayCircle } from "./boardwalk-plaza-water.js";
import { playGardens } from "./boardwalk-plaza-play.js";

const images = {
  water: [0, 0, 22, 22],
  lattice: [22, 0, 6, 10],
  seat: [28, 0, 4, 5],
  block: [22, 10, 10, 6],
  bay: [22, 16, 10, 6],
  turf: [22, 22, 10, 10],
  line: [0, 22, 18, 4],
  white: [18, 22, 1, 1],
  stone: [0, 26, 10, 6],
  trim: [10, 26, 12, 6],
};
let material, pierced;
const steel = 0x303335,
  iron = 0x454447;
const points = (p) => p.map(([u, v]) => at(u, v));
const beds = [
  [
    [-28.36, -13.11],
    [-22.78, -11.98],
    [-21.27, -10.15],
    [-22.84, -5.12],
    [-23.41, -1.21],
    [-22.93, 4.12],
    [-21.6, 8.16],
    [-23.4, 10.28],
    [-28.17, 11.24],
    [-27.49, 7.19],
    [-26.32, 3.88],
    [-25.84, -0.94],
    [-26.32, -5.72],
    [-27.62, -9.87],
  ],
  [
    [-56.95, -22.24],
    [-51.69, -31.49],
    [-49.18, -30.47],
    [-48.25, -29.02],
    [-50.2, -25.12],
    [-50.76, -21.45],
    [-49.5, -17.88],
    [-52.67, -19.13],
  ],
  [
    [-57.25, 19.93],
    [-51.05, 14.83],
    [-49.35, 15.66],
    [-50.64, 19.21],
    [-50.53, 23.53],
    [-48.27, 27.42],
    [-51.24, 29.8],
  ],
  [
    [-53.39, -7.45],
    [-52.06, -6.61],
    [-52.97, -3.06],
    [-53.14, 0.98],
    [-52.38, 4.25],
    [-53.75, 4.85],
    [-54.81, 2.45],
    [-55.06, -1.01],
    [-54.68, -4.62],
  ],
];

function landscape({ b, m, stop }) {
  const pad = circle(...splash, 64);
  const fields = lawns.map((l) => circle(...l, 48));
  const line = m.face(at(-39.76, -15.18), at(-35.3, -14.1));
  const mark = [
    line.point(0, 0.45),
    line.point(line.length, 0.45),
    line.point(line.length, -0.45),
    line.point(0, -0.45),
  ];
  b.floor(points(plaza), apron, t.path, [points(pad), ...fields.map(points), ...beds.map(points), mark]);
  b.floor(points(aisle), apron, t.path);
  m.quad(...mark, apron, apron, "line");
  m.cap(points(pad), apron, "water");
  for (const lawn of fields) m.cap(points(lawn), apron, "turf");

  for (const ring of [plaza, aisle]) {
    const p = points(ring);
    for (let i = 0; i < p.length; i++) {
      if (ring === plaza && (i > 24 || i === 0 || i === 1 || i === 22 || i === 23)) continue;
      b.wall(p[i], p[(i + 1) % p.length], -0.01, apron + 0.01, t.path);
    }
  }
  const paint = m.face(at(-69.075, -1.22), at(-64.575, -1.22));
  for (let i = 0; i < 6; i++) paint.deck(0.21 + i * 0.733, 0.59 + i * 0.733, -1.05, 1.05, 0.028, 0xf6f5e7);

  for (const border of beds) {
    b.floor(points(border), apron, t.humus);
    const normals = border.map(([u, v], i) => {
      const [x, z] = border[(i + 1) % border.length];
      const d = Math.hypot(x - u, z - v);
      return [(v - z) / d, (x - u) / d];
    });
    const mitres = normals.map(([x, z], i) => {
      const [a, b] = normals.at(i - 1);
      const k = 1 / (1 + a * x + b * z);
      return [(a + x) * k, (b + z) * k];
    });
    for (let j = 0; j < border.length; j++) {
      const next = (j + 1) % border.length;
      const p = border[j],
        q = border[next];
      const f = m.face(at(...p), at(...q));
      const n = Math.max(1, Math.round(f.length / 1.13));
      const w = f.length / n;
      const inset = (u, d, axis) => {
        const t = u / f.length;
        return at(p[0] + (q[0] - p[0]) * t + axis[0] * d, p[1] + (q[1] - p[1]) * t + axis[1] * d);
      };
      for (let i = 0; i < n; i++) {
        const slope = Math.sin((i + 1.18 * j) * 2.01);
        const l = i * w + 0.007,
          r = (i + 1) * w - 0.007;
        const first = i ? normals[j] : mitres[j],
          last = i === n - 1 ? mitres[next] : normals[j];
        const h = 0.468 + 0.021 * slope,
          d = 0.246 + 0.022 * Math.cos(1.71 * i - j);
        const a = inset(l, -d, first),
          b = inset(l + 0.007, d, first);
        const c = inset(r - 0.004, d, last),
          e = inset(r, -d, last);
        m.quad(a, b, c, e, h, h, "stone", 0xe7e2dd);
        for (const [v, t] of [
          [a, b],
          [b, c],
          [c, e],
          [e, a],
        ])
          m.wall(v, t, apron - 0.01, h, "stone");
      }
      stop(p, q, 0.243, 0.484);
    }
  }
}

function canopies({ b, m, shade, box, stop }) {
  for (let i = 0; i < 4; i++) {
    const double = i % 2;
    const span = i === 0 ? 0.951 : 0.758;
    const n = i === 0 ? 10 : 8;
    const profile = double
      ? [
          [9.95, 3.44],
          [12.55, 2.78],
          [14.69, 3.36],
        ]
      : [
          [10.02, 3.45],
          [12.805, 2.72],
        ];
    const start = (i * Math.PI) / 2 - span / 2;
    for (let j = 0; j <= n; j++) {
      const a = start + (j * span) / n,
        next = start + ((j + 1) * span) / n;
      const p = radial(a, 12.55);
      box(...p, 0.067, 0.135, 2.807, 0.132, steel, a);
      box(...p, 0.027, 0.228, 0.094, 0.22, iron, a);
      stop(p, p, 0.1, 2.82);
      for (let k = 1; k < profile.length; k++) {
        const [inner, y] = profile[k - 1],
          [outer, top] = profile[k];
        const [x, z] = at(...radial(a, (inner + outer) / 2));
        b.box(
          x,
          (y + top) / 2,
          z,
          Math.hypot(top - y, outer - inner),
          0.125,
          0.085,
          steel,
          boardwalkAngle - a,
          0,
          Math.atan2(top - y, outer - inner),
        );
        if (j === n) continue;
        const v = points([radial(a, inner), radial(next, inner), radial(next, outer), radial(a, outer)]);
        shade.quad(...v, y, top, "lattice");
        if (k === 1) b.line(v[0], v[1], y - 0.014, 0.058, 0.074, iron);
        b.line(v[2], v[3], top - 0.014, 0.066, 0.075, iron);
      }
    }
  }
  for (const [u, v, a] of chairs) {
    const p = [u, v];
    const f = m.face(at(u, v), at(...radial(a + Math.PI / 2, 1, p)));
    const tint = 0x475054;
    for (const side of [-1, 1]) {
      const base = radial(a + (side * Math.PI) / 2, 0.276, p);
      box(...base, 0.632, 0.656, 0.686, 0.075, tint, a);
      for (const d of [-0.17, 0.17]) box(...radial(a, d, base), 0.026, 0.058, 0.644, 0.055, steel, a);
    }
    f.box(-0.284, 0.284, 0.421, 0.484, -0.26, 0.209, tint, "seat", true);
    m.quad(
      f.point(-0.248, -0.208),
      f.point(0.248, -0.208),
      f.point(0.248, -0.331),
      f.point(-0.248, -0.331),
      0.467,
      1.123,
      "seat",
      0x536166,
    );
    f.stop(-0.162, 0.162, -0.036, 0.217, 0, 1.12);
  }
}

function pavilions({ m }) {
  for (const s of [-1, 1]) {
    const a = Math.PI - s * 0.479;
    const front = radial(a, 17.33);
    const f = m.face(at(...front), at(...radial(a + Math.PI / 2, 1, front)));
    const wall = [
      [-4.05, 0],
      [4.05, 0],
      [4.05, -3.76],
      [1.62, -4.54],
      [-1.89, -4.51],
      [-4.05, -3.58],
    ];
    const p = wall.map(([u, v]) => f.point(u, v));
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length;
      m.wall(p[i], p[j], 0.02, 3.53, i ? "block" : "trim");
      m.wall(p[i], p[j], 3.53, 3.654, 0x777a7c);
      m.collision(p[i], p[j], 0.051, 0, 3.66);
    }
    m.cap(p, 3.654, 0xd7d6ca);
    f.box(-1.38, 1.38, 0.025, 2.44, -0.012, 0.069, "bay", 0x53575a);
    f.box(-1.61, 1.61, 2.48, 2.577, -0.021, 0.385, 0x44484b);
    f.box(s * 2.58 - 1.027, s * 2.58 + 1.027, 0.016, 4.889, -3.145, -1.07, "trim", 0x454750, true);
    f.box(s * 2.58 - 1.093, s * 2.58 + 1.093, 4.848, 5.034, -3.204, -1.01, 0x1767aa, 0x3386bc, true);
    f.box(-s * 0.92 - 0.54, -s * 0.92 + 0.54, 3.624, 4.146, -3.612, -2.627, 0xb7bac0, 0xbfc1be, true);
  }
}

function lamps({ tube, orb, pole, stop }) {
  for (const [u, v, a] of [
    [-49.74, -22.03, 0],
    [-34.2, -22.06, 0],
    [-41.83, -31.47, 1.57],
    [-41.74, 30.03, 1.57],
    [-34.05, 21.06, 0],
    [-50.1, 21.26, 0],
  ]) {
    pole(u, v, 0.015, 4.88, 0.108, steel);
    pole(u, v, 0.02, 0.419, 0.223, iron);
    stop([u, v], [u, v], 0.104, 4.95);
    orb(u, v, 4.9, 0.09, 0.123, steel, 8);
    for (const side of [-1, 1]) {
      const p = radial(a, 0.587 * side, [u, v]);
      tube(
        [
          [u, v, 4.58],
          [...radial(a, 0.379 * side, [u, v]), 4.66],
          [...p, 4.595],
          [...p, 4.462],
        ],
        0.031,
        steel,
      );
      orb(...p, 4.335, 0.204, 0.157, steel, 10);
      orb(...p, 4.246, 0.189, 0.091, 0xf1e3b8, 10);
    }
  }
}

export function boardwalkPlaza(group, edges, details) {
  if (!material) {
    const map = texture("art/BoardwalkPlaza");
    map.flipY = false;
    material = new T.MeshStandardMaterial({ map, vertexColors: true, side: T.DoubleSide, roughness: 0.75 });
    pierced = material.clone();
    pierced.alphaTest = 0.47;
  }
  const paving = new Build(4096),
    b = new Build(4096);
  const base = frontageMesh(group, edges, { images, material });
  const play = new T.Group(),
    jets = new T.Group();
  const m = frontageMesh(play, edges, { images, material });
  const shade = frontageMesh(play, edges, { images, material: pierced });
  const gear = fittings(play);
  const kit = {
    m,
    b,
    shade,
    ...gear,
    stop([u, v], [a, d], r, top) {
      m.collision(at(u, v), at(a, d), r, 0, top);
    },
    pole(u, v, lo, hi, diameter, color) {
      const [x, z] = at(u, v);
      b.pole(x, (lo + hi) / 2, z, diameter, hi - lo, color);
    },
    box(u, v, lo, w, hi, d, color, a = 0) {
      const [x, z] = at(u, v);
      b.box(x, (lo + hi) / 2, z, w, hi - lo, d, color, boardwalkAngle - a);
    },
  };
  landscape({ b: paving, m: base, stop: kit.stop });
  pavilions({ m: base });
  canopies(kit);
  lamps(kit);
  sprayCircle(kit, jets);
  playGardens(kit);
  gear.finish();
  base.finish("The Boardwalk Central Village");
  m.finish("Central Village furnishings");
  shade.finish("Central Village shade panels");
  play.add(b.finish());
  group.add(paving.finish(), play, jets);
  const [x, z] = at(...splash);
  details.push((p, mobile) => {
    const d2 = (p.x - x) ** 2 + (p.z - z) ** 2;
    jets.visible = d2 < (mobile ? 44 : 83) ** 2;
    play.visible = d2 < (mobile ? 142 : 215) ** 2;
  });
}
