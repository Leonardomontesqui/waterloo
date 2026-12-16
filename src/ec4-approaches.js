import { eastGrade } from "./east-grade.js";
import { axes, onPlan } from "./plan.js";
import { ec4Frame, ec4Levels } from "./ec4-frame.js";

const { point, angle } = ec4Frame;
const [level] = ec4Levels;
const tau = Math.PI * 2;
const rail = 0x49433c;
const landings = [
  // Chamfered exits of 1818 and 1828. Leave the actual pavement between
  // the stair and the end of the stall in the west row.
  [
    [-1.175, 17.97],
    [-0.3, 17.97],
    [1.04, 19.189],
    [1.04, 19.97],
    [-1.175, 19.97],
  ],
  [
    [76.566, 10.602],
    [78.942, 10.602],
    [78.942, 13.33],
    [77.906, 13.33],
    [76.566, 12.111],
  ],
  [
    [32.038, 33.15],
    [36.453, 33.15],
    [36.453, 37.098],
    [32.038, 37.098],
  ],
  [
    [41.148, 33.15],
    [42.526, 33.15],
    [42.526, 34.638],
    [41.148, 34.638],
  ],
  [
    [36.363, 1.789],
    [41.243, 1.789],
    [41.243, 3.168],
    [36.363, 3.168],
  ],
];

// Approach centre at the upper lip, direction away from the door. A
// single linear foot surface passes exactly through the tread nosings.
function run(u, v, direction, width, length, rises = 0) {
  const frame = axes(u, v, direction);
  const campus = (s, t) => point(...frame.point(s, t));
  const bottom = eastGrade(...campus(0, length)) + 0.067;
  const at = (t) => level + (bottom - level) * (t / length);
  return { ...frame, campus, width, length, rises, at };
}
const approaches = [
  run(-0.0675, 19.97, 0, 2.215, 1.575, 5),
  run(78.942, 11.966, tau / 4, 2.728, 4.987),
  run(32.038, 35.124, -tau / 4, 3.948, 1.951, 6),
  run(41.837, 34.638, 0, 1.378, 1.968, 6),
  run(38.803, 1.789, Math.PI, 4.88, 3.731),
];

export function ec4Approach(u, v) {
  for (const p of landings) if (onPlan(u, v, p)) return level;
  for (const { local, width, length, at } of approaches) {
    const [s, t] = local(u, v);
    if (t < -0.001 || t > length + 0.225 || Math.abs(s) > width / 2 + 0.001)
      continue;
    if (t <= length) return at(t);
    // Ease over the paving lip to the pre-existing court grade.
    const d = (t - length) / 0.225;
    return at(length) * (1 - d) + d * eastGrade(...point(u, v));
  }
}

export function ec4Paving(b, tx) {
  // Low exposed plinths under the recesses and a continuous front edge
  // on the two sloping paths. Stair sides carry their own riser faces.
  const guard = (a, c, y, h) => {
    b.walls.between(Math.min(y, h) - 1.3, level + 1.04).add(a, c, 0.04, false);
    const n = Math.ceil(Math.hypot(a[0] - c[0], a[1] - c[1]) / 1.74);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      b.box(
        a[0] + (c[0] - a[0]) * t,
        y + (h - y) * t + 0.447,
        a[1] + (c[1] - a[1]) * t,
        0.041,
        0.998,
        0.042,
        rail,
      );
    }
    for (const dy of [0.501, 0.944])
      b.tube(
        [a[0], y + dy, a[1]],
        [c[0], h + dy, c[1]],
        dy > 0.6 ? 0.05 : 0.029,
        rail,
      );
  };
  // The stair boxes close their shared landing edge, so omit a
  // second vertical face there even when viewed from below.
  for (const [index, p] of landings.entries()) {
    const curb = p.map(([u, v]) => point(u, v));
    b.floor(curb, level, tx.path);
    for (let i = 0; i < curb.length; i++) {
      if (
        (index === 0 && i === 3) ||
        (index === 2 && i === 3) ||
        (index === 3 && i === 2)
      )
        continue;
      const a = curb[i],
        c = curb[(i + 1) % curb.length];
      const low = Math.min(eastGrade(...a), eastGrade(...c)) - 0.08;
      const verts = [
        [a[0], level, a[1]],
        [c[0], level, c[1]],
        [c[0], low, c[1]],
        [a[0], low, a[1]],
      ];
      b.face(verts, tx.stone, [
        [0, 1],
        [1, 1],
        [1, 0],
        [0, 0],
      ]);
    }
  }
  for (const { campus, angle: yaw, width, length, rises, at } of approaches) {
    const r = width / 2,
      base = at(length) - 0.29;
    if (rises) {
      const d = length / rises;
      for (let i = 0; i < rises; i++) {
        const [x, z] = campus(0, (i + 0.5) * d),
          h = at(i * d);
        b.box(x, (h + base) / 2, z, width - 0.012, h - base, d, 0xb5aea1, angle + yaw);
        const [a, c] = campus(0, (i + 0.902) * d);
        b.box(a, h + 0.003, c, width - 0.073, 0.009, 0.043, rail, angle + yaw);
      }
    } else {
      const up = (s, t) => {
        const [x, z] = campus(s, t);
        return [x, at(t), z];
      };
      const top = [up(-r, 0), up(-r, length), up(r, length), up(r, 0)];
      b.face(
        top,
        tx.path,
        top.map(([x, , z]) => [x, z]),
      );
      for (let i = 0; i < 3; i++) {
        const [x, y, z] = top[i],
          [w, h, v] = top[i + 1];
        b.face(
          [
            [x, y, z],
            [x, base, z],
            [w, base, v],
            [w, h, v],
          ],
          tx.stone,
          [
            [0, 1],
            [0, 0],
            [1, 0],
            [1, 1],
          ],
        );
      }
    }
    for (const s of [-1, 1]) {
      if (!rises && width > 4) continue;
      const offset = r - (rises && width > 2 ? 0.244 : 0.047);
      guard(
        campus(s * offset, 0.018),
        campus(s * offset, length),
        level,
        at(length),
      );
    }
  }
  for (const [u, v, s, t] of [
    [-1.13, 17.995, -1.13, 19.93],
    [-1.13, 18.003, -0.238, 18.003],
    [77.981, 13.297, 78.879, 13.297],
    [76.609, 10.65, 78.882, 10.65],
    [32.092, 37.045, 34.102, 37.045],
    [41.198, 33.36, 41.198, 34.605],
    [42.476, 33.358, 42.476, 34.605],
  ])
    guard(point(u, v), point(s, t), level, level);
}
