import { textures as t } from "./build.js";
import { atBoardwalk as at, boardwalkAngle, platformY } from "./boardwalk-plan.js";

const trim = 0xc4c9c8,
  graphite = 0x414849,
  sill = 0x989489;
const face = (m, a, b) => m.face(at(...a), at(...b));

// The two storefront blocks stop either side of a covered pedestrian
// passage. The broad projecting fascia runs around the ends of each block.
function shop({ m, signs, box, pole, wall }, v0, v1, cafe) {
  const west = -28.18,
    east = -13.64;
  const corners = [
    [west, v0],
    [west, v1],
    [east, v1],
    [east, v0],
  ];
  for (let j = 0; j < 4; j++) {
    const a = corners[j],
      b = corners[(j + 1) % 4];
    const f = face(m, a, b);
    const n = j % 2 ? 3 : 7;
    const w = f.length / n;
    for (let i = 0; i < n; i++) {
      const l = w * i,
        r = l + w;
      const door = i === (j % 2 ? 1 : 2) || (!(j % 2) && i === 5);
      const view = ["ribbon", "office", "lobby", "ribbon", "shop"][i % 5];
      if (door) {
        f.panel(l, r, 0.1, 4.24, "kingDoor");
      } else {
        f.panel(l, r, 0.08, 0.653, "retaining", 0, sill);
        f.panel(l, r, 0.653, 4.24, view, 0, 0x98b5c3);
        f.box(l + 0.004, r - 0.004, 0.644, 0.696, 0.01, 0.114, 0x96968b);
      }
      if (i) f.box(l - 0.311, l + 0.311, 0.085, 4.23, 0.012, 0.187, "storeBrick", "brick");
      f.panel(l, r, 4.24, 6.46, "fluted", 0, 0x827a70);
    }
    f.stop(0, f.length, 0, 0.046, -0.2, 6.9);
    const outerL = f.point(-0.362, 0.362),
      outerR = f.point(f.length + 0.362, 0.362);
    const innerL = at(...a),
      innerR = at(...b);
    m.wall(outerL, outerR, 6.46, 6.75, trim);
    m.wall(innerR, innerL, 6.46, 6.75, trim);
    m.quad(innerL, outerL, outerR, innerR, 6.75, 6.75, 0xeaece9);
    m.quad(outerL, innerL, innerR, outerR, 6.46, 6.46, 0xeaece9);
    const label = face(signs, a, b);
    const end = cafe ? "coffee" : "burger";
    if (j % 2) {
      if ((j === 1) !== cafe) {
        label.panel(0.73, f.length - 0.73, 5.03, 6.13, end, 0.058);
        label.panel(f.length - 1.35, f.length - 0.32, 6.16, 6.444, cafe ? "north" : "south", 0.059);
      }
    } else {
      const low = j === 0 ? !cafe : cafe;
      const entry = low ? 0.72 : f.length - 13.52;
      if (cafe) label.panel(entry, entry + 12.8, 5.02, 6.29, "coffee", 0.064);
      else {
        label.panel(entry, entry + 10.21, 5.12, 6.18, "nails", 0.064);
        const south = low ? f.length - 13.2 : 1;
        label.panel(south, south + 12.15, 5.01, 6.18, "burger", 0.064);
      }
    }
  }
  m.cap(
    corners.map((p) => at(...p)),
    6.68,
    "roof",
    0xdbdfd9,
  );
  box(-20.91, (v0 + v1) / 2, 4.18, 20.66, 0.548, v1 - v0 + 2.86, trim);
  for (const u of [-30.8, -11.08]) {
    for (let j = 0; j < 7; j++) {
      const v = v0 - 0.79 + (j * (v1 - v0 + 1.58)) / 6;
      pole(u, v, platformY, 0.323, 4.06, 0xc0c6c8);
      pole(u, v, 0.19, 0.35, 0.102, 0x808989);
      wall([u, v], [u, v], 0.166, 0, 4.79);
    }
  }
  for (const [u, v] of [
    [-21.4, v0 + 7.28],
    [-18.5, v1 - 5.57],
  ]) {
    box(u, v, 6.673, 2.61, 0.795, 1.942, 0xa9aca9);
    for (let j = -2; j <= 2; j++) box(u, v + j * 0.275, 7.466, 2.36, 0.048, 0.087, graphite);
  }
}

function canopy({ b, box, pole, tube }) {
  const crown = (v) => 5.176 + 1.151 * (1 - ((v - 123) / 7.51) ** 2);
  const p = (u, v, h = 0) => {
    const [x, z] = at(u, v);
    return [x, crown(v) + h, z];
  };
  const start = -32.56,
    end = -10.77;
  for (let j = 0; j < 12; j++) {
    const l = 115.49 + j * 1.252,
      r = l + 1.252;
    b.face([p(start, l), p(start, r), p(end, r), p(end, l)], t.atrium, [
      [0, l],
      [0, r],
      [end - start, r],
      [end - start, l],
    ]);
    box((start + end) / 2, l, crown(l) - 0.055, end - start, 0.079, 0.052, trim);
  }
  for (let i = 0; i <= 11; i++) {
    const u = start + ((end - start) * i) / 11;
    for (let j = 0; j < 12; j++) {
      const l = 115.49 + j * 1.252,
        r = l + 1.252;
      const h = crown(r) - crown(l);
      const [x, z] = at(u, (l + r) / 2);
      b.box(
        x,
        (crown(r) + crown(l)) / 2 - 0.098,
        z,
        0.118,
        0.182,
        Math.hypot(r - l, h),
        i % 2 ? 0x9aa5a9 : 0xbcc3c6,
        boardwalkAngle,
        -Math.atan2(h, r - l),
      );
    }
  }
  for (const u of [-30.8, -11.08]) {
    for (const d of [-1, 1]) {
      const v = d < 0 ? 116.45 : 129.52;
      const sign = u < -20 ? 1 : -1;
      const anchor = (i, j) => {
        const x = start + ((end - start) * i) / 11;
        const z = 115.49 + j * 1.252;
        return [x, crown(z) - 0.034, z];
      };
      pole(u, v, 4.702, 0.176, 5.216, 0xb5bec8);
      tube([u, 9.32, v], anchor(sign === 1 ? 1 : 11, 6 + d * 2), 0.033, 0x8a9291);
      tube([u, 8.67, v], anchor(sign === 1 ? 3 : 9, 6 + d * 5), 0.031, 0xb6bcbf);
    }
  }
}

function terrace({ m, b, box, wall, signs }) {
  for (const [a, q] of [
    [
      [-28.21, 169.1],
      [-28.21, 173.46],
    ],
    [
      [-28.21, 173.46],
      [-14.02, 173.46],
    ],
    [
      [-14.02, 173.46],
      [-14.02, 171.24],
    ],
  ]) {
    const f = face(m, a, q);
    const n = Math.ceil(f.length / 2);
    f.box(0.036, f.length - 0.036, 1.042, 1.098, -0.035, 0.035, trim, trim, true);
    b.wall(at(...a), at(...q), 0.281, 0.68, t.atrium);
    for (let i = 0; i < n; i++) {
      const [x, z] = f.point((i * f.length) / n);
      b.pole(x, 0.606, z, 0.059, 0.95, 0xb1baba);
    }
    wall(a, q, 0.051, 0, 1.117);
  }
  for (const u of [-26.47, -23.39, -20.31, -17.23]) {
    for (const [v, h, d] of [
      [171.1, 0.862, 0.749],
      [170.18, 0.573, 0.347],
      [172.02, 0.573, 0.347],
    ]) {
      box(u, v, h, 1.72, 0.072, d, 0xd7d9d3);
      for (const du of [-0.694, 0.694])
        box(u + du, v, platformY, 0.078, h - platformY + 0.01, d * 0.79, 0xafb6b4);
    }
    wall([u - 0.793, 171.1], [u + 0.793, 171.1], 0.924, 0, 1.03);
  }
  face(signs, [-13.652, 169.417], [-13.652, 168.225]).panel(0, 1.19, 0.216, 1.41, "notice");
  box(-13.694, 168.82, 0.144, 0.06, 1.31, 1.23, graphite);
  wall([-13.694, 168.24], [-13.694, 169.39], 0.067, 0, 1.42);
}

export function boardwalkShops(kit) {
  shop(kit, 79.69, 115.66, true);
  shop(kit, 130.31, 168.18, false);
  canopy(kit);
  terrace(kit);
}
