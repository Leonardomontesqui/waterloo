import { axes } from "./plan";
import { textures as t } from "./build";
import { environmentGrade as grade, site } from "./environment-grade";
import { timberCircle, greenTables, gardenBenches } from "./environment-seats";

const dark = 0x493729,
  gold = 0xae7745,
  tan = 0xc29763;
function block(b, p, a, c, r, y, h) {
  b.walls.between(y - 0.13, y + h).add(p(...a), p(...c), r, false).top = y + h;
}

// Project contact shadows onto the field, preserving the same ground
// triangles as the gravel and the surrounding grass and tree beds.
export function contact(b, x, z, w, d, angle = 0) {
  const { point, local } = axes(x, z, angle);
  site.draw(
    {
      face(points, m, uv, index) {
        b.face(
          points,
          m,
          uv.map(([x, z]) => {
            const [u, v] = local(x, z);
            return [0.5 + u / w, 0.5 + v / d];
          }),
          index,
        );
      },
    },
    [
      point(-w / 2, -d / 2),
      point(w / 2, -d / 2),
      point(w / 2, d / 2),
      point(-w / 2, d / 2),
    ],
    t.contact,
    [],
    0.034,
  );
}

function trunk(b, [x, z, a, length], index) {
  const { point: p } = axes(x, z, a);
  const y = grade(x, z),
    w = length / 2;
  // A pair of imperfect, nonconcentric sections. The upper chord is
  // planed off and the ends expose the dark centre of the cut wood.
  const outline = [
    [-0.197, 0.454],
    [0.204, 0.454],
    [0.267, 0.396],
    [0.31, 0.279],
    [0.293, 0.153],
    [0.252, 0.039],
    [0.154, -0.066],
    [-0.118, -0.08],
    [-0.232, 0.002],
    [-0.296, 0.124],
    [-0.318, 0.248],
    [-0.261, 0.387],
  ];
  const v = (u, j, scale = 1) => {
    const i = j % outline.length,
      [d, h] = outline[i],
      m = scale * (1 + 0.037 * Math.cos(i * 2 + index + u));
    const [x, z] = p(u, d * m + 0.009 * Math.sin(4 * index + 2 * u));
    return [x, y + (i < 2 && scale === 1 ? h : 0.208 + (h - 0.208) * m), z];
  };
  for (let i = 0; i < outline.length; i++) {
    const q = (u) => [v(u, i), v(u, i + 1)];
    const [s, t0] = q(-w),
      [r, h] = q(w);
    b.face([s, t0, h, r], i ? t.bark : t.wood, [
      [0, i * 0.151],
      [0, (i + 1) * 0.151],
      [length, (i + 1) * 0.151],
      [length, i * 0.151],
    ]);
  }
  for (const side of [-1, 1]) {
    const i = side * w;
    for (const [scale, c] of [
      [1, 0xbe8959],
      [0.798, 0xc7955c],
      [0.556, 0x815338],
      [0.369, 0x603d2d],
      [0.201, 0x4b3228],
    ]) {
      const [u, k] = p(i + side * 0.0018 * (1 - scale), -0.003);
      // Keep annual colour changes as thin bands in the same cross section.
      const f =
        scale === 1
          ? 0.96
          : scale === 0.798
            ? 0.75
            : scale === 0.556
              ? 0.53
              : scale === 0.369
                ? 0.327
                : 0.178;
      const [ux, uz] = p(i, 0.212 + index * 0.0001);
      const r = Math.atan2(ux - u, uz - k);
      b.pole(
        u,
        y + 0.211,
        k,
        f * 0.515,
        0.007 + 0.003 * (1 - scale),
        c,
        r,
        0,
        Math.PI / 2,
      );
    }
    const ring = outline.map((_, j) => v(i, j));
    const faces = [];
    for (let j = 2; j < ring.length; j++)
      faces.push(...(side > 0 ? [0, j - 1, j] : [0, j, j - 1]));
    b.face(ring, t.wood, outline, faces);
  }
  block(b, p, [-w + 0.164, 0], [w - 0.164, 0], 0.224, y, 0.454);
  contact(b, x, z, length + 0.95, 1.16, a);
}

function picnic(b, x, z, a) {
  const y = grade(x, z);
  const { point: p } = axes(x, z, a);
  // Eight sides cut through the same boards, with a gap between planks.
  const board = (u, v, w, d, h, k, c, rot = a, at = p) => {
    const [r, s] = at(u, v);
    b.box(r, y + h, s, w, k, d, c, rot);
  };
  for (let i = -5; i <= 5; i++) {
    const dz = i * 0.131,
      r = 0.735 - Math.max(0, Math.abs(dz) - 0.308);
    board(
      0,
      dz,
      2 * r,
      0.126,
      0.741,
      0.058,
      [0xad7944, 0xb6814e, 0xc18b51][(i + 6) % 3],
    );
    for (const s of [-1, 1])
      board(s * (r - 0.087), dz, 0.019, 0.021, 0.771, 0.007, dark);
  }
  for (let k = 0; k < 4; k++) {
    const d = a + (Math.PI * k) / 2,
      { point } = axes(x, z, d);
    for (const v of [0.911, 1.061])
      board(0, v, 1.16, 0.143, 0.425, 0.058, k % 2 ? tan : gold, d, point);
    for (const side of [-1, 1]) {
      const u = side * 0.385;
      const [sx, sz] = point(u, 0.954);
      const lo = grade(sx, sz) - y - 0.074;
      board(
        u,
        0.954,
        0.093,
        0.085,
        (0.355 + lo) / 2,
        0.355 - lo,
        gold,
        d,
        point,
      );
      board(u, 0.718, 0.103, 0.669, 0.345, 0.085, 0xa67548, d, point);
      board(u, 0.437, 0.101, 0.111, 0.514, 0.407, gold, d, point);
      board(u, 0.972, 0.029, 0.034, 0.391, 0.017, dark, d, point);
    }
    block(b, point, [-0.454, 0.984], [0.454, 0.984], 0.134, y, 0.454);
  }
  b.walls.between(y - 0.167, y + 0.765).add([x, z], [x, z], 0.669, false).top =
    y + 0.77;
  contact(b, x, z, 3.496, 3.496, a);
}

function bench(b, x, z, a, style) {
  const y = grade(x, z),
    { point: p } = axes(x, z, a),
    metal = style === "violet" ? 0x512e40 : 0x363435;
  const bar = (u, v, h, w, d, k, c, slope = 0) => {
    const [x, z] = p(u, v);
    b.box(x, y + h, z, w, k, d, c, a, slope);
  };
  const base = (u, v) => {
    const [x, z] = p(u, v);
    return grade(x, z) - y - 0.083;
  };
  const slab = style === "slab";
  if (slab) {
    bar(0, 0, 0.39, 1.978, 0.51, 0.128, 0x938b7e);
    for (const s of [-0.694, 0.694]) {
      const lo = base(s, 0);
      bar(s, 0, (0.339 + lo) / 2, 0.198, 0.453, 0.339 - lo, 0x766e63);
    }
  } else {
    const wood = style === "wood";
    const rows = wood ? 5 : 11;
    for (let i = 0; i < rows; i++) {
      const v = (i / (rows - 1) - 0.5) * 0.441;
      bar(
        0,
        v,
        0.431,
        1.904,
        wood ? 0.097 : 0.03,
        0.046,
        wood ? (i % 2 ? 0xa26938 : 0xc5955d) : metal,
      );
      bar(
        0,
        -0.267 - (0.063 * i) / rows,
        0.672 + v * 0.787,
        1.89,
        0.033,
        wood ? 0.073 : 0.029,
        wood ? 0xaf7448 : metal,
        -0.171,
      );
    }
    for (const u of [-0.821, 0.821]) {
      for (const v of [-0.193, 0.201]) {
        const lo = base(u, v);
        bar(u, v, (0.43 + lo) / 2, 0.053, 0.063, 0.43 - lo, metal);
      }
      bar(u, -0.265, 0.651, 0.055, 0.04, 0.528, metal, -0.152);
      bar(u, 0.001, 0.403, 0.055, 0.527, 0.049, metal);
      if (!wood) {
        bar(u, 0.211, 0.553, 0.038, 0.044, 0.247, metal);
        bar(u, -0.003, 0.675, 0.042, 0.478, 0.046, metal);
      }
    }
  }
  block(b, p, [-0.782, 0], [0.782, 0], 0.215, y, slab ? 0.454 : 0.906);
  contact(b, x, z, 2.778, 1.242, a);
}
export function seating(b) {
  const loop = [
    [-164.24, 299.123],
    [-163.839, 297.779],
    [-162.137, 296.494],
    [-160.058, 296.294],
    [-157.095, 297.344],
    [-155.874, 298.684],
    [-156.343, 302.546],
    [-157.991, 303.782],
    [-161.011, 304.144],
    [-163.129, 303.365],
    [-164.171, 301.55],
  ];
  const rim = loop.map(([x, z]) => [
    -160 + 1.45 * (x + 160),
    300 + 1.342 * (z - 300),
  ]);
  site.draw(b, rim, t.humus, [], 0.001);
  const screenings = t.pebbled.clone();
  screenings.color.setRGB(2.351, 2.277, 2.137);
  screenings.normalScale.setScalar(0.37);
  site.draw(b, loop, screenings, [], 0.012);
  timberCircle.forEach((trunkPlan, index) => trunk(b, trunkPlan, index));
  for (const place of greenTables) picnic(b, ...place);
  for (const place of gardenBenches) bench(b, ...place);
}
