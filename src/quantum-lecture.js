import * as T from "three";
import { Build, textures as t, PI } from "./build";
import { swivelChair } from "./lecture";
import { qLevels, retractable } from "./quantum-floor.js";
import { arcBanks, hallSeats, qHalls, rakeZ } from "./quantum-classrooms.js";
import { chairShell } from "./student-chair.js";

const [, g] = qLevels;
const aluminium = 0xb1b2ac,
  shell = 0x6d3730,
  black = 0x161c22,
  white = 0xe2e2da;

function nearby(b, source, x, y, z, distance, hall) {
  const room = source.finish();
  room.position.y = b.datum;
  room.userData.center = new T.Vector3(x, y + b.datum, z);
  room.userData.range = distance;
  if (hall) {
    room.name = "QNC " + hall.name;
    room.userData.eyeMin = y + b.datum - 1.59;
    room.userData.eyeMax = y + b.datum + 2.61;
    room.userData.views = [
      [hall.left - 1.8, -31.1, hall.right + 1.8, hall.rear + 1.6],
      [-8, -46, 42, -26],
    ];
  }
  for (const part of room.children) part.castShadow = false;
  b.group.add(room);
}

// Continuous rolled front, return and top. At each join the edges
// meet exactly, even on the very ends of the longer back tables.
function writingSurface(b, bank) {
  const { inner, outer, at, top, count } = bank;
  const l = Math.min(inner, outer),
    r = Math.max(inner, outer);
  const front = [],
    back = [];
  for (let j = 0; j <= count; j++) {
    const x = l + ((r - l) * j) / count,
      z = at(x);
    front.push([x, z - 0.206]);
    back.push([x, z + 0.219]);
  }
  const contour = [...front, ...back.reverse()];
  b.floor(contour, top + 0.776, t.railtop);
  b.floor(contour, top + 0.742, t.railtop, [], true);
  for (const [i, p] of contour.entries())
    b.wall(contour[(i + 1) % contour.length], p, top + 0.742, 0.034, t.wood);
  for (let j = 0; j < count; j++) {
    const p = front[j],
      q = front[j + 1];
    const span = [p[0], p[1] + 0.043],
      end = [q[0], q[1] + 0.043];
    b.wall(end, span, top + 0.421, 0.315, t.wood);
    b.wall(
      [span[0], span[1] + 0.02],
      [end[0], end[1] + 0.02],
      top + 0.421,
      0.315,
      t.wood,
    );
  }
}

// Straight ends on each side of the auditorium. Keep the change of
// curvature on the same stations for the nosing, riser and carpet.
function terraces(b, r) {
  const xs = [r.left, r.mid - 7.57];
  for (let i = -9; i <= 9; i++) xs.push(r.mid + i * 0.757);
  xs.push(r.mid + 7.57, r.right);
  const edge = (x, i) =>
    i === 0 ? -28.319 : i === 6 ? r.rear : rakeZ(x, r) + (i - 1) * r.pitch;
  for (const j of r.banks.keys()) {
    const y = r.y + j * r.step;
    const line = xs.map((x) => [x, edge(x, j)]);
    if (j)
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1],
          c = line[i];
        b.wall(c, a, y - r.step + 0.006, r.step, t.wood);
        b.line(a, c, y + 0.009, 0.035, 0.006, 0xaf9879);
      }
    b.floor(
      [...line, ...xs.map((x) => [x, edge(x, j + 1)]).reverse()],
      y + 0.006,
      t.broadloom,
    );
  }
}

function frontWall(b, r) {
  const { mid, entries, y } = r;
  for (const [side, [a, c]] of entries.entries()) {
    const x = side ? a - 0.454 : c + 0.454;
    const z = y === g ? -28.533 : -29.209;
    b.sign(x, y + 1.554, z, 0.668, 0.282, PI, r.name);
    b.box(x, y + 1.39, z + 0.002, 0.667, 0.032, 0.015, 0xf6c92c);
    b.sign((a + c) / 2, y + 2.379, -28.296, 0.462, 0.216, 0, "EXIT", "#287042");
  }
  const clock = mid + (y === g ? 5.713 : 6.91);
  b.pole(clock, y + 2.692, -28.257, 0.394, 0.072, black, 0, PI / 2);
  b.pole(clock, y + 2.692, -28.214, 0.364, 0.029, white, 0, PI / 2);
  b.box(
    clock - 0.046,
    y + 2.732,
    -28.192,
    0.134,
    0.015,
    0.012,
    black,
    0,
    0,
    -0.652,
  );
  b.box(
    clock + 0.032,
    y + 2.757,
    -28.183,
    0.013,
    0.161,
    0.012,
    black,
    0,
    0,
    -0.47,
  );
  // Independent sliding boards on four tracks, roll-down projection
  // housing, chalk tray, and a soffit-mounted projector at the centre.
  b.box(mid, y + 1.89, -28.236, 10.185, 2.559, 0.145, 0x656760);
  for (const dx of [-3.741, -1.249, 1.242, 3.736]) {
    const x = mid + dx;
    for (const h of [1.31, 2.526]) {
      b.box(x, y + h, -28.128, 2.434, 1.17, 0.058, 0x293b3b);
      b.box(x, y + h - 0.586, -28.066, 2.443, 0.023, 0.116, aluminium);
    }
    b.box(x - 1.236, y + 1.899, -28.128, 0.029, 2.462, 0.072, aluminium);
    b.box(x + 0.082, y + 0.761, -28.049, 0.138, 0.044, 0.079, 0xe7d2a4);
  }
  b.box(mid, y + 3.402, -28.031, 8.782, 0.181, 0.233, white);
  b.box(mid, y + 3.298, -27.949, 8.716, 0.063, 0.046, black);
  b.box(mid, y + 3.058, -27.942, 8.637, 0.423, 0.024, white);
  b.box(mid, y + 2.838, -27.939, 8.694, 0.039, 0.051, black);
  for (const dx of [-8.198, -5.176, -2.017, 1.238, 4.471, 7.875]) {
    const x = mid + dx;
    b.box(x, y + 3.658, -22.896, 0.122, 0.057, 9.242, aluminium);
    b.box(x, y + 3.619, -22.896, 0.084, 0.023, 9.181, white, 0, 0, 0, t.lit);
  }
  b.pole(mid, y + 3.491, -22.856, 0.086, 0.432, aluminium);
  b.box(mid, y + 3.261, -22.856, 0.578, 0.166, 0.423, white);
  b.pole(mid - 0.172, y + 3.26, -23.086, 0.105, 0.098, black, 0, PI / 2);
  b.box(mid, y + 2.187, r.rear - 0.035, 18.186, 2.445, 0.049, 0xb5ada0);
  for (const dx of [
    -9.054, -7.045, -5.032, -3.02, -1.008, 1.008, 3.02, 5.032, 7.045, 9.054,
  ])
    b.box(mid + dx, y + 2.184, r.rear - 0.076, 0.027, 2.451, 0.035, 0x6a665a);
  const podium = mid - 4.252;
  b.box(podium, y + 0.513, -27.391, 0.86, 1.01, 0.533, 0x936c47);
  b.box(podium, y + 1.042, -27.391, 1.054, 0.066, 0.711, black);
  b.box(
    podium + 0.067,
    y + 1.224,
    -27.341,
    0.476,
    0.344,
    0.056,
    black,
    0,
    -0.437,
  );
  b.box(
    podium + 0.067,
    y + 1.224,
    -27.31,
    0.439,
    0.304,
    0.014,
    0x56677c,
    0,
    -0.437,
  );
  b.tube(
    [podium + 0.385, y + 1.055, -27.351],
    [podium + 0.419, y + 1.419, -27.59],
    0.022,
    black,
  );
}

export function courses(b) {
  const chair = swivelChair();
  // The full swivel shell faces -Z, while the moulded chair used
  // at distance faces +Z. Keep both aligned with the writing surface.
  chair.userData.furnitureLod = chairShell.userData.furnitureLod
    .clone()
    .rotateY(PI)
    .translate(0, -0.443, 0);
  for (const r of qHalls) {
    const detail = new Build(90);
    terraces(b, r);
    frontWall(b, r);
    for (const bank of arcBanks(r)) writingSurface(detail, bank);
    for (const seat of hallSeats(r)) {
      const [x, y, z, angle] = seat.mount;
      const fit = (d, h, w, r, l, c) =>
        detail.box(
          x + d * Math.sin(angle),
          y + h,
          z + d * Math.cos(angle),
          w,
          r,
          l,
          c,
          angle,
        );
      fit(0.027, 0.369, 0.061, 0.732, 0.118, aluminium);
      fit(0.24, 0.322, 0.062, 0.068, 0.509, 0x292d2e);
      fit(0.472, 0.381, 0.078, 0.126, 0.077, black);
      detail.shape(chair, seat.x, seat.y, seat.z, 1, 1.042, 1, shell, angle);
    }
    nearby(b, detail, r.mid, r.y + 1.324, -22.78, 23, r);
  }
}

// QNC 0101. The removable bank folds towards the landing of 1103.
// The cloth pad curves forward at the shoulders, over a separate hard shell.
function cushion() {
  const section = new T.Shape();
  section.moveTo(-0.178, 0);
  section.quadraticCurveTo(-0.211, 0.002, -0.209, 0.092);
  section.lineTo(-0.227, 0.366);
  section.bezierCurveTo(-0.238, 0.511, -0.198, 0.564, 0, 0.565);
  section.bezierCurveTo(0.198, 0.564, 0.238, 0.511, 0.227, 0.366);
  section.lineTo(0.209, 0.092);
  section.quadraticCurveTo(0.211, 0.002, 0.178, 0);
  section.closePath();
  const shape = new T.ExtrudeGeometry(section, {
    depth: 0.039,
    steps: 1,
    curveSegments: 4,
    bevelSegments: 2,
    bevelThickness: 0.027,
    bevelSize: 0.014,
  });
  const p = shape.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    p.setZ(i, p.getZ(i) + 0.132 * p.getY(i) - 0.795 * p.getX(i) ** 2);
  }
  shape.computeVertexNormals();
  return shape;
}
export function seminar(b) {
  const bank = new Build(90),
    cloth = cushion();
  const { run, steps, low, high } = retractable;
  const stage = -48.849,
    step = (high - low) / steps,
    depth = run / steps;
  const floor = (x, z, u, v, y, m = t.broadloom) =>
    b.floor(
      [
        [x, z],
        [u, z],
        [u, v],
        [x, v],
      ],
      y,
      m,
    );
  floor(-53.946, -54.146, stage, -38.399, low, t.wood);
  floor(stage, -40.749, -42.063, -38.399, low, t.wood);
  b.box(-45.46, -1.504, -40.707, 6.788, 3.199, 0.116, 0x565d66);
  floor(-42.094, -54.162, -41.912, -40.698, g, t.wood);
  floor(-42.113, -40.709, -41.905, -38.38, g, t.terrazzo);
  b.box(-42.148, -1.551, -39.608, 0.126, 3.16, 2.246, 0xd2cfc4);
  for (const [a, c] of [
    [-54.141, -52.652],
    [-48.691, -47.479],
    [-42.077, -40.747],
  ]) {
    for (let i = 0; i < steps; i++) {
      const x = stage + depth * i,
        y = low + (i + 1) * step;
      b.box(
        x + depth * 0.5,
        y - 0.11,
        (a + c) * 0.5,
        depth,
        0.22,
        c - a,
        0x44474a,
      );
      floor(x + 0.038, a, x + depth, c, y + 0.004);
      b.box(
        x + 0.021,
        y + 0.001,
        (a + c) * 0.5,
        0.043,
        0.013,
        c - a - 0.012,
        0xc4c3bd,
      );
    }
  }
  for (const [a, c, n] of [
    [-52.652, -48.691, 8],
    [-47.479, -42.077, 12],
  ]) {
    for (let row = 0; row < 7; row++) {
      const x = stage + depth * row * 3,
        y = low + (row * 3 + 1) * step;
      b.box(
        x + depth * 1.5,
        y - 0.278,
        (a + c) / 2,
        depth * 3,
        0.551,
        c - a,
        0x313945,
      );
      b.box(x + 0.047, y - 0.085, (a + c) / 2, 0.102, 0.166, c - a, aluminium);
      floor(x + 0.083, a, x + depth * 3, c, y + 0.003);
      const spacing = (c - a) / n;
      for (let col = 0; col < n; col++) {
        const z = a + (col + 0.5) * spacing;
        bank.box(x + 0.586, y + 0.178, z, 0.169, 0.361, 0.057, black);
        bank.box(
          x + 0.476,
          y + 0.338,
          z,
          0.494,
          0.11,
          spacing - 0.031,
          0x46494e,
        );
        bank.box(
          x + 0.449,
          y + 0.399,
          z,
          0.456,
          0.101,
          spacing - 0.037,
          0x292e35,
          0,
          0,
          -0.044,
        );
        bank.shape(
          cloth,
          x + 0.611,
          y + 0.357,
          z,
          spacing * 1.899,
          0.977,
          1,
          0x242c37,
          PI / 2,
        );
        bank.box(
          x + 0.512,
          y + 0.575,
          z + spacing * 0.479,
          0.426,
          0.054,
          0.039,
          black,
        );
        bank.box(
          x + 0.552,
          y + 0.482,
          z + spacing * 0.479,
          0.076,
          0.194,
          0.036,
          aluminium,
        );
      }
    }
    b.box(-42.145, -0.073, (a + c) / 2, 0.119, 0.341, c - a, 0x41464d);
    for (const x of [-47.268, -45.337, -43.406]) {
      const y = retractable.surface(x - stage);
      for (const z of [a + 0.011, c - 0.011]) {
        const h = y + 0.94;
        b.tube([x, h, z], [x + 0.631, h + 0.024, z], 0.046, black);
        for (const u of [x, x + 0.631])
          b.pole(u, y + 0.474, z, 0.041, 0.954, black);
      }
    }
  }
  nearby(b, bank, -45.48, -1.306, -47.717, 23);
  // Two acoustic doors and the large projection surface on the low side.
  b.box(-53.556, 1.469, -46.371, 0.211, 4.094, 13.437, black);
  b.box(-53.445, 1.443, -46.371, 0.039, 3.662, 13.044, white);
  for (const z of [-51.721, -40.969]) {
    b.pole(-52.927, low + 0.619, z, 0.048, 1.223, black);
    b.box(-52.927, low + 1.53, z, 0.235, 0.626, 0.344, black);
    b.pole(-52.927, low + 0.029, z, 0.481, 0.063, black);
    b.walls.between(-3.642, -1.291).rect(-52.927, z, 0.356, 0.477);
  }
  b.pole(-50.764, low + 0.572, -45.149, 0.169, 1.123, aluminium);
  b.box(-50.764, low + 0.023, -45.149, 0.432, 0.046, 0.471, black);
  b.box(-50.799, low + 1.132, -45.149, 0.447, 0.051, 0.638, black, 0, 0, 0.112);
  b.walls.between(-3.591, -1.62).rect(-50.764, -45.149, 0.472, 0.672, false);
  b.sign(-31.894, 1.64, -41.179, 0.862, 0.316, PI / 2, "1103A");
  b.sign(
    -31.894,
    1.386,
    -41.18,
    0.863,
    0.166,
    PI / 2,
    "0101   ·   1102   ·   1103",
  );
  b.sign(-38.317, 1.676, -40.579, 0.681, 0.298, 0, "1103");
  b.sign(-40.09, 2.761, -40.801, 0.516, 0.257, PI, "EXIT", "#23764c");
  for (const z of [-52.662, -49.494, -46.331, -43.171, -40.007]) {
    b.box(-45.421, 4.331, z, 16.576, 0.436, 0.191, 0xb7aa93);
    b.box(-45.421, 4.029, z, 14.771, 0.083, 0.117, white, 0, 0, 0, t.lit);
  }
  b.box(-46.681, 4.089, -39.412, 13.802, 0.865, 1.512, white);
}
