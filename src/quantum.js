import { teachingLabs } from "./quantum-labs";
import { quantumCourt } from "./quantum-court";
import { study } from "./quantum-study";
import { courses, seminar } from "./quantum-lecture";
import { classrooms } from "./quantum-seminars";
import { qHalls, qSeminars } from "./quantum-classrooms.js";
import { Build, textures as t, PI } from "./build";
import { staircase, rail } from "./staircase";
import {
  qLevels,
  qPlan,
  qUpperPlan,
  qBasement,
  qAuditorium,
  lowerWell,
  upperWell,
  oakFlight,
  qStairs,
  quantumWalls,
} from "./quantum-floor.js";

const [conc, g, up] = qLevels;
const white = 0xe7e8e1,
  steel = 0xb0b5b6,
  onyx = 0x17202c,
  champagne = 0xddd2b6,
  oak = 0x925433;
const rect = (x, z, u, v) => [
  [x, z],
  [u, z],
  [u, v],
  [x, v],
];
export function quantum(b, data) {
  quantumWalls(b.walls);
  quantumCourt(b, data);
  courses(b);
  classrooms(b);
  teachingLabs(b);
  seminar(b);
  institute(b);
  study(b);
  const teachingWing = (i) => {
    const h = qHalls[i];
    const carpet = qSeminars
      .filter((r) => r.y === h.y)
      .map(({ frame, half, depth }) => {
        const floor = rect(-half, 0, half, depth).map(([u, v]) =>
          frame.point(u, v),
        );
        b.floor(floor, h.y + 0.006, t.broadloom);
        return floor;
      });
    return [rect(h.left, -28.319, h.right, h.rear), ...carpet];
  };
  b.floor(qPlan, g, t.terrazzo, [lowerWell, qAuditorium, ...teachingWing(0)]);
  b.floor(qBasement, conc, t.terrazzo);
  b.floor(qUpperPlan, up, t.terrazzo, [upperWell, ...teachingWing(1)]);
  const [down, rise] = qStairs;
  staircase(b, down);
  glassStair(b, rise);
  for (const [a, c, y] of [
    [[7.217, -31.133], [16.379, -31.133], g],
    [[16.379, -31.133], [16.379, -33.301], g],
    [[6.982, -31.106], [6.982, -35.224], up],
    [[19.176, -31.159], [19.176, -33.297], up],
  ])
    rail(b, a, c, y);
  b.box(13.076, 5.18, -31.189, 12.123, 0.068, 0.077, steel);
  b.box(13.076, 4.034, -31.15, 12.156, 0.093, 0.094, steel);
  b.box(1.061, -0.14, -23.429, 2.087, 0.254, 11.801, white);
  b.box(1.081, -0.14, -32.178, 2.034, 0.254, 5.799, white);
  b.floor(rect(-26.819, -36.481, -22.109, -31.065), g + 0.011, t.broadloom);
  b.floor(rect(33.423, -43.127, 37.154, -35.615), g + 0.011, t.broadloom);
  b.floor(rect(-25.841, -54.214, -22.132, -51.997), g + 0.011, t.broadloom);
  b.floor(rect(37.286, 5.417, 40.51, 8.004), g + 0.011, t.broadloom);
  b.floor(rect(-7.287, -51.356, 2.707, -35.391), g + 0.014, t.wood);
  b.floor(rect(-41.922, -53.843, -32.167, -40.756), g + 0.012, t.wood);
}
function glassStair(b, f) {
  // The stair treads float above two steel channels. The nosing, strip
  // lighting and rail all turn horizontal across the intermediate landing.
  const { start, landing, at, surface, run, steps, width } = f;
  const pitch = (run - landing) / steps;
  const nose = (up - g) / steps;
  for (let i = 0; i < steps; i++) {
    const u = pitch * (i + 0.5) + (i >= steps / 2 ? landing : 0),
      [x, z] = at(u, 0);
    const h = surface(u) + nose / 2;
    b.box(x, h - 0.035, z, pitch + 0.012, 0.065, width - 0.018, 0x41454c);
    b.box(x - 0.019, h - 0.013, z, pitch + 0.042, 0.027, width, 0xbcbeb9);
    b.box(
      x - pitch * 0.5 + 0.008,
      h + 0.002,
      z,
      0.046,
      0.006,
      width - 0.012,
      0x4b5052,
    );
  }
  const [x, z] = at(run * 0.5, 0);
  b.box(x, surface(start) - 0.064, z, landing, 0.128, width, 0xc0bfba);
  const slope = (u, v, h, d, r, w, mat, m) => {
    const [x, z] = at((u + v) / 2, d),
      dy = surface(v) - surface(u);
    b.box(
      x,
      surface(u) + dy * 0.5 + h,
      z,
      Math.hypot(v - u, dy) + 0.008,
      r,
      w,
      mat,
      0,
      0,
      Math.atan2(dy, v - u),
      m,
    );
  };
  for (const [u, v] of [
    [0, start],
    [start, start + landing],
    [start + landing, run],
  ]) {
    for (const side of [-0.887, 0.887]) {
      slope(u, v, -0.076, side, 0.226, 0.083, onyx);
      slope(u, v, 0.908, side, 0.052, 0.067, steel);
      slope(u, v, 0.901, side, 0.016, 0.074, white);
      for (let j = u; j < v - 0.01; j += 1.35) {
        const [a, c] = at(j, side);
        b.box(a, surface(j) + 0.891, c, 0.051, 0.052, 0.135, steel);
      }
    }
    slope(u, v, 0.108, -0.916, 0.084, 0.056, white, t.lit);
    slope(u, v, 0.163, -0.922, 0.022, 0.063, onyx);
  }
  // Front edge of the blue laminated screen, independent of the lower stair.
  const glass = t.insideGlass.clone();
  glass.opacity = 0.51;
  glass.color.set(0x356481);
  glass.roughness = 0.114;
  glass.metalness = 0.43;
  const seams = [
    7.508, 8.604, 9.719, 10.856, 11.992, 13.128, 14.265, 15.394, 16.544, 17.687,
    18.815,
  ];
  for (let i = 1; i < seams.length; i++) {
    const a = seams[i - 1],
      c = seams[i];
    b.wall([a, -33.32], [c, -33.32], g, 5.131, glass);
    b.box(a, 2.62, -33.317, 0.038, 5.127, 0.046, 0x193044);
    b.wall([a - 0.059, -33.353], [a + 0.059, -33.353], g, 5.114, glass);
    for (const h of [0.157, 4.968])
      b.pole(a, h, -33.291, 0.063, 0.04, steel, 0, PI * 0.5);
  }
  b.box(18.816, 2.628, -33.32, 0.034, 5.106, 0.054, 0x193044);
  b.box(13.159, 5.166, -33.326, 11.361, 0.042, 0.064, steel);
  b.box(13.166, 0.093, -33.332, 11.357, 0.062, 0.066, onyx);
}
function institute(b) {
  const h = (up + g) / 2;
  for (const f of oakFlight) {
    const { at, run, angle, surface, width, steps, low, high } = f;
    const d = run / steps,
      dy = high - low,
      r = dy / steps;
    for (let j = 0; j < steps; j++) {
      const [x, z] = at(d * (j + 0.5), 0),
        y = low + r * (j + 1);
      b.box(x, y - r / 2 - 0.031, z, width, r + 0.055, d + 0.001, oak);
      b.floor(
        rect(x - width / 2, z - d / 2, x + width / 2, z + d / 2),
        y + 0.006,
        t.wood,
      );
    }
    const incline = (v, rise, w, depth, c, m) => {
      const [x, z] = at(run / 2, v);
      b.box(
        x,
        (high + low) * 0.5 + rise,
        z,
        Math.hypot(run, dy),
        depth,
        w,
        c,
        angle,
        0,
        Math.atan2(dy, run),
        m,
      );
    };
    incline(0, -0.146, width, 0.274, oak);
    for (const side of [-1, 1]) {
      incline(side * 0.884, 0.392, 0.108, 1.371, 0x834526);
      incline(side * 0.822, 0.92, 0.033, 0.051, 0xffffff, t.lit);
      incline(side * 0.806, 0.972, 0.078, 0.066, 0xb98655);
    }
  }
  b.box(-4.106, h - 0.131, -45.397, 3.769, 0.253, 1.78, oak);
  b.floor(rect(-5.99, -46.278, -2.22, -44.506), h, t.wood);
  b.box(-4.107, h + 0.425, -46.31, 3.796, 1.335, 0.144, 0x80472f);
  for (const x of [-5.947, -2.271]) {
    b.box(x, h + 0.419, -45.375, 0.112, 1.352, 1.786, 0x834526);
    b.box(
      x + (x < -4 ? 0.067 : -0.067),
      h + 0.969,
      -45.366,
      0.035,
      0.043,
      1.756,
      white,
      0,
      0,
      0,
      t.lit,
    );
  }
  b.box(-4.098, 2.105, -42.489, 0.124, 3.951, 4.017, 0x804329);
  b.sign(
    2.375,
    2.572,
    -37.423,
    2.608,
    0.226,
    -PI / 2,
    "Institute for Quantum Computing",
    "#e6dfd1",
    "#222",
  );
  b.sign(
    2.371,
    2.234,
    -37.819,
    1.814,
    0.15,
    -PI / 2,
    "1212    |    Reception",
    "#e6dfd1",
    "#222",
  );
  b.sign(
    -1.067,
    2.815,
    -35.203,
    2.449,
    0.247,
    0,
    "Institute for Quantum Computing",
  );
  b.sign(-1.12, 2.811, -35.514, 0.453, 0.218, PI, "EXIT", "#256449");
}
