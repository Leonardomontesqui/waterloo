import { Build, textures as t, PI } from "./build";
import { Vector3 } from "three";
import { partitionRun, office } from "./office-doors";
import { insetRun } from "./plan.js";
export { office };

const white = 0xe6e3dd;
export const rect = (a, c, n, s) => [
  [a, n],
  [c, n],
  [c, s],
  [a, s],
];
export function plate(b, p, y, holes = [], depth = 0.264, finish = t.terrazzo, lip = 0) {
  b.floor(p, y, finish, holes);
  if (!depth) return;
  b.floor(p, y - depth, t.painted, holes, true);
  for (const q of [p, ...holes]) {
    for (let i = 0; i < q.length; i++)
      b.line(q[i], q[(i + 1) % q.length], y - (depth - lip) / 2, 0.021, depth + lip, white);
  }
}

// Walls, lintels and their matching camera edges share door schedules.
// The exterior finish is in Blender. A boundary here supplies only the
// walking edge around the clear doorways cut in that finish.
export function partitions(b, doors, y, top) {
  const layer = b.walls.between(y - 0.239, top - 0.013);
  function line(a, c, type = white, width = 0.148) {
    const dx = c[0] - a[0],
      dz = c[1] - a[1],
      w = Math.hypot(dx, dz),
      h = top - y;
    const at = (v) => [a[0] + (dx * v) / w, a[1] + (dz * v) / w];
    const openings = [];
    for (const d of doors) {
      if (Math.abs(d.y - y) > 0.005) continue;
      const u = ((d.x - a[0]) * dx + (d.z - a[1]) * dz) / w;
      if (
        u < 0 ||
        u > w ||
        Math.abs((d.x - a[0]) * dz - (d.z - a[1]) * dx) > 0.007 * w ||
        Math.abs(Math.sin(d.angle) * dx + Math.cos(d.angle) * dz) > 0.005 * w
      )
        continue;
      openings.push({
        start: u - d.width / 2,
        end: u + d.width / 2,
        head:
          d.kind === "lecture" ? 2.521 : d.kind === "passage" ? 2.59 : 2.483,
      });
    }
    const draw = (l, r, head = 0) => {
      if (r - l < 0.001 || h < head + 0.001) return;
      const A = at(l),
        C = at(r);
      if (type === "glass") {
        if (h <= head + 0.04) return;
        b.face(
          [
            [A[0], y + head, A[1]],
            [C[0], y + head, C[1]],
            [C[0], top, C[1]],
            [A[0], top, A[1]],
          ],
          t.insideGlass,
          [
            [0, 0],
            [r - l, 0],
            [r - l, h - head],
            [0, h - head],
          ],
        );
        for (const level of [y + head + 0.052, top - 0.05])
          b.line(A, C, level, width, 0.097, 0xa6acae);
        const n = Math.ceil((r - l) / 1.54);
        for (let j = 0; j <= n; j++) {
          const [x, z] = at(l + ((r - l) * j) / n);
          b.box(x, (y + head + top) / 2, z, 0.076, h - head, 0.081, 0x9ca3a5);
        }
        return;
      }
      b.line(A, C, y + (head + h) / 2, width, h - head, type);
      if (!head)
        b.line(
          ...insetRun(A, C, 0.003),
          y + 0.057,
          width + 0.019,
          0.108,
          0x535554,
        );
    };
    // A fixed leaf blocks movement like the rest of its run. Split only
    // the finish, with the same rule for glazed and opaque partitions.
    const segment = (l, r, head = 0) => {
      if (r - l < 0.002) return;
      if (!head) layer.add(at(l), at(r), width / 2);
      if (type === null) return;
      if (head) draw(l, r, head);
      else partitionRun(b, at(l), at(r), y, width, (a, c, lintel) =>
        draw(l + a, l + c, lintel),
      );
    };
    let start = 0;
    for (const cut of openings.sort((d, e) => d.start - e.start)) {
      segment(start, cut.start);
      segment(cut.start, cut.end, cut.head);
      start = cut.end;
    }
    segment(start, w);
  }
  const x = (x, n, s, ...args) => line([x, n], [x, s], ...args);
  const z = (z, l, r, ...args) => line([l, z], [r, z], ...args);
  return { x, z, line, layer };
}

export function sign(b, x, y, z, angle, label, w = 0.94, ink = 0x25353b) {
  const at = (d) => [x + d * Math.sin(angle), y, z + d * Math.cos(angle)];
  b.box(...at(0.02), w, 0.264, 0.05, ink, angle);
  b.sign(...at(0.051), w - 0.009, 0.247, angle, label, "#f6f6ef", "#27363d");
}

export function detail(b, name, x, y, z, r, fn, low, high) {
  const batch = new Build(Infinity);
  batch.walls = b.walls;
  fn(batch);
  const group = batch.finish();
  group.userData.center = new Vector3(x, y, z);
  group.userData.range = r;
  if (low !== undefined) group.userData.eyeMin = low;
  if (high !== undefined) group.userData.eyeMax = high;
  group.name = name;
  for (const mesh of group.children) mesh.castShadow = false;
  b.group.add(group);
}

export function stepGuard(b, a, c, low, high = low, glass = false) {
  const h = high - low;
  const p = (u, y) => [
    a[0] + (c[0] - a[0]) * u,
    low + h * u + y,
    a[1] + (c[1] - a[1]) * u,
  ];
  const n = Math.ceil(Math.hypot(a[0] - c[0], a[1] - c[1]) / 1.241);
  if (glass)
    b.face(
      [p(0, 0.041), p(1, 0.041), p(1, 1.023), p(0, 1.023)],
      t.insideGlass,
      [
        [0, 0],
        [n, 0],
        [n, 1],
        [0, 1],
      ],
    );
  for (let i = 0; i <= n; i++) {
    b.pole(...p(i / n, 0.526), glass ? 0.041 : 0.047, 1.05, 0xa9aaa6);
    if (i)
      b.walls
        .between(
          low + (h * (i - 1)) / n - 0.13 - Math.abs(h / n),
          low + (h * i) / n + 1.079 + Math.abs(h / n),
        )
        .add(
          [p((i - 1) / n, 0)[0], p((i - 1) / n, 0)[2]],
          [p(i / n, 0)[0], p(i / n, 0)[2]],
          0.027,
        );
  }
  b.tube(
    p(0, 1.044),
    p(1, 1.044),
    glass ? 0.082 : 0.055,
    glass ? 0xb68855 : 0x919596,
  );
  if (!glass) b.tube(p(0, 0.472), p(1, 0.472), 0.036, 0xa7aaa6);
}
export function ramp(b, f) {
  const { at, surface, run, width, angle } = f;
  const dy = surface(run) - surface(0),
    [x, z] = at(run / 2, 0);
  b.box(
    x,
    surface(run / 2) - 0.097,
    z,
    Math.hypot(dy, run),
    0.192,
    width,
    0xc5c2be,
    angle,
    0,
    Math.atan2(dy, run),
  );
  for (const side of [-width / 2, width / 2])
    stepGuard(b, at(0, side), at(run, side), surface(0), surface(run));
}

export function liftDoor(b, x, y, z, a) {
  office(b, x, y, z, a, "LIFT", 1.539);
}
export function fountain(b, x, y, z, a = PI / 2) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const box = (u, h, d, w, H, D, m) =>
    b.box(
      x + c * u + s * d,
      y + h,
      z - s * u + c * d,
      w,
      H,
      D,
      m,
      a,
      0,
      0,
      t.zinc,
    );
  box(0, 0.882, 0.047, 0.761, 1.655, 0.113, 0x858684);
  box(0, 1.373, 0.132, 0.578, 0.571, 0.1, 0x484b4a);
  box(0, 0.774, 0.267, 0.758, 0.191, 0.439, 0xb8bdbc);
  box(0, 0.872, 0.269, 0.534, 0.029, 0.311, 0x636c6d);
  box(0.221, 0.93, 0.361, 0.038, 0.12, 0.044, 0x9b9d9d);
  b.walls
    .between(y - 0.152, y + 1.225)
    .add([x, z], [x + s * 0.23, z + c * 0.23], 0.293, false);
}
