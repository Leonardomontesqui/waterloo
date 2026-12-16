import { parkGrade } from "./park-grade.js";
import { trailLights } from "./park-trail-lights.js";
import { trailMarkings } from "./park-trail-paint.js";

function landingRail(b, wood, path) {
  const edge = path.map(([x, z]) => [x, parkGrade(x, z), z]);
  const runs = edge.slice(1).map(([x, , z], i) => {
    const [u, , w] = edge[i],
      length = Math.hypot(x - u, z - w);
    return { c: (x - u) / length, s: (z - w) / length, length };
  });

  // Keep the full length of each board on one strip of the timber scan.
  function board(a, c, length, plank, cap = false) {
    const u = (((plank % 9) + 0.5) * wood.userData.scale) / 9;
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      const w = Math.hypot(...a[i].map((v, j) => v - a[k][j])) * 0.42;
      b.face([a[i], a[k], c[k], c[i]], wood, [
        [u - w, 0],
        [u + w, 0],
        [u + w, length],
        [u - w, length],
      ]);
    }
    if (cap)
      b.face(
        a,
        wood,
        [
          [u - 0.07, 0],
          [u + 0.07, 0],
          [u + 0.07, 0.14],
          [u - 0.07, 0.14],
        ],
        [0, 2, 1, 0, 3, 2],
      );
  }
  let plank = 0;
  for (const [i, { c, s, length }] of runs.entries()) {
    const [x, y, z] = edge[i],
      [X, Y, Z] = edge[i + 1],
      count = Math.round(length / 1.49);
    b.walls
      .between(Math.min(y, Y) - 0.28, Math.max(y, Y) + 1.078)
      .add([x, z], [X, Z], 0.097, false);
    for (let j = 0; j < count; j++) {
      const f = j / count;
      const post = (h) =>
        [
          [-0.067, -0.067],
          [-0.067, 0.067],
          [0.067, 0.067],
          [0.067, -0.067],
        ].map(([u, v]) => [
          x + (X - x) * f + c * u - s * v,
          y + (Y - y) * f + h,
          z + (Z - z) * f + s * u + c * v,
        ]);
      board(post(-0.089), post(1.024), 1.113, plank++);
    }
    const joint = (j, lo, hi, bottom, top) => {
      const [u, v, w] = edge[j],
        before = runs[j - 1] ?? runs[0],
        after = runs[j] ?? runs.at(-1);
      const d = 1 + before.c * after.c + before.s * after.s;
      return [
        [lo, bottom],
        [lo, top],
        [hi, top],
        [hi, bottom],
      ].map(([r, h]) => [
        u - ((before.s + after.s) * r) / d,
        v + h,
        w + ((before.c + after.c) * r) / d,
      ]);
    };
    for (const profile of [
      [0.061, 0.112, 0.089, 0.203],
      [0.061, 0.112, 0.492, 0.636],
      [-0.082, 0.124, 1.014, 1.076],
    ]) {
      const a = joint(i, ...profile),
        end = joint(i + 1, ...profile);
      board(a, end, length, plank++, i === 0);
      if (i === runs.length - 1)
        b.face(end, wood, [
          [0, 0],
          [0, 0.14],
          [0.14, 0.14],
          [0.14, 0],
        ]);
    }
  }
}

export function trailApproaches(b, t) {
  const paint = trailMarkings(b, t);
  trailLights(b, paint, t);
  landingRail(b, t.railtop, [
    [757.01, 1041.02],
    [756.56, 1043.43],
    [764.84, 1042.82],
    [768.832, 1051.568],
  ]);
  landingRail(b, t.railtop, [
    [762.87, 1061.79],
    [769.668, 1053.352],
  ]);
}
