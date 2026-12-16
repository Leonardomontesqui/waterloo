import { asphalt, paving, bands, clay, turf, swale } from "./nrb-site.js";
import { surveySurface } from "./survey-surface.js";
import { nrbFrame } from "./nrb-frame.js";
import { southGrade } from "./south-grade.js";

const { local, point } = nrbFrame;
const outer = (x, z) => southGrade(...point(x, z)) ?? 0;
// Grades in the rotated Lot A frame. Stations follow the University
// sidewalk (u) and perpendicular crosswalks (v) in metres.
// prettier-ignore
export const nrbWest=[[245,-2.69],[252,-2.65],[263,-2.42],[270,-2.26],[276,-2.07],[282,-1.95],[286,-1.9],[295.65,-1.9],[302,outer(0,-13.75)]];
// prettier-ignore
export const nrbSouth=[[97.5,-2.69],[104,-3.2],[112,-3.16],[118,-2.88],[125,-2.35],[131,-1.6],[137,-.79],[143,0]];
function interpolate(rows, x) {
  for (let i = 1; i < rows.length; i++) {
    const [u, y] = rows[i],
      [p, a] = rows[i - 1];
    if (x <= u) return a + ((y - a) * (x - p)) / (u - p);
  }
  return rows.at(-1)[1];
}
// The survey stops on the avenue's south walk. The outer four metres
// meet the height of the divided carriageway at each break in the bank.
const west = -4,
  south = 48.25;
function survey(x, z) {
  if (x < 0 || z > 43.25) return outer(x, z);
  if (x === 0) return interpolate(nrbWest, 288.25 - z);
  if (z === 43.25) return interpolate(nrbSouth, 97.5 + x);
  if (
    x === 108.5 ||
    z === -13.75 ||
    (x >= 90.5 && z <= -5.75) ||
    (x >= 90.5 && z >= 18.25) ||
    (x >= 68.5 && z <= -5.75)
  )
    return 0;
  // North walk climbs through the preserved tree stand to the rail trail.
  if (z < -7.4 && x <= 64.208)
    return interpolate(
      [
        [-13.75, outer(x, -13.75)],
        [-11.53, Math.min(-1.18, outer(x, -13.75))],
        [-9.93, -1.85],
        [-7.4, -1.901],
      ],
      z,
    );
  if (x > 64.208 && z < -1.61)
    return interpolate(
      [
        [-10.37, 0],
        [-5.75, x < 90.5 ? -1.17 : 0],
        [-3.64, -1.844],
        [-1.61, -1.901],
      ],
      z,
    );
  if (z <= 11.59) return -1.901;
  // Drop-off slopes towards University; taper to the surviving car park
  // at the south and east ends of this drawing.
  const apr = interpolate(
    [
      [0, -2.136],
      [14.2, -2.275],
      [32, -2.477],
      [46.781, -2.227],
      [65.16, -2.064],
      [79.33, -1.866],
      [90.5, 0],
    ],
    x,
  );
  const tail = interpolate(nrbSouth, 97.5 + x);
  return interpolate(
    [
      [11.59, -1.901],
      [14.23, x > 90.5 ? -1.147 : -1.971],
      [18.25, apr],
      [27.62, apr * 0.96],
      [35.03, apr * 0.681 + tail * 0.319],
      [43.25, tail],
    ],
    z,
  );
}
// The cut stops on the west shoulder of the Laurel Trail. Splitting it into
// convex pieces also lets the old parking and access strips end on the slope.
const strips = [
  [
    [west, -13.75],
    [68.5, -13.75],
    [68.5, 43.25],
    [west, 43.25],
  ],
  [
    [68.5, -13.75],
    [90.5, -5.75],
    [90.5, 43.25],
    [68.5, 43.25],
  ],
  [
    [90.5, -5.75],
    [108.5, -5.75],
    [108.5, 18.25],
    [90.5, 18.25],
  ],
  [
    [west, 43.25],
    [45.5, 43.25],
    [45.5, south],
    [west, south],
  ],
];
export const nrbCuts = strips.map((r) => r.map((p) => point(...p)));

// The campus and residence surveys cross the boundary at different stations.
// Share those edge vertices before conversion to float32 opens hairline seams.
export function joinResidenceGrass(b, grass) {
  const edges = nrbCuts.flatMap((ring) =>
    ring.map(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return { x, z, dx: u - x, dz: v - z, stations: new Map() };
    }),
  );
  const batches = [];
  for (const batch of b.faces.values()) {
    if (batch.m !== grass) continue;
    const { pos } = batch,
      marks = new Map();
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i],
        z = pos[i + 2];
      if (x < 360 || x > 480 || z < 270 || z > 379) continue;
      for (const edge of edges) {
        const { dx, dz, stations } = edge;
        const u = x - edge.x,
          v = z - edge.z;
        if (Math.abs(u * dz - v * dx) > 1e-6) continue;
        const t = Math.round((1e8 * (dx * u + dz * v)) / (dx * dx + dz * dz));
        if (t < 0 || t > 1e8) continue;
        stations.set(t, [x, z]);
        const list = marks.get(i / 3) ?? [];
        list.push({ edge, t });
        marks.set(i / 3, list);
      }
    }
    if (marks.size) batches.push({ batch, marks });
  }
  for (const edge of edges) edge.order = [...edge.stations.keys()].sort((a, c) => a - c);
  for (const {
    batch: { pos, uv, idx },
    marks,
  } of batches) {
    for (let i = 0; i < idx.length; i += 3) {
      sides: for (let j = 0; j < 3; j++) {
        const a = idx[i + j],
          c = idx[i + ((j + 1) % 3)];
        if (!marks.has(a) || !marks.has(c)) continue;
        for (const { edge, t } of marks.get(a)) {
          const end = marks.get(c).find((m) => m.edge === edge);
          if (!end) continue;
          const step = Math.sign(end.t - t);
          let k = edge.order.indexOf(t) + step;
          if (!step || edge.order[k] === end.t) continue;
          let last = a;
          const third = idx[i + ((j + 2) % 3)];
          for (; edge.order[k] !== end.t; k += step) {
            const p = edge.order[k],
              f = (p - t) / (end.t - t);
            const [x, z] = edge.stations.get(p);
            const v = pos.length / 3;
            pos.push(x, (1 - f) * pos[3 * a + 1] + f * pos[3 * c + 1], z);
            for (let l = 0; l < 2; l++) uv.push((1 - f) * uv[2 * a + l] + f * uv[2 * c + l]);
            idx.push(last, v, third);
            last = v;
          }
          idx[i + j] = last;
          break sides;
        }
      }
    }
  }
}

const xs = [
  0, 3, 6.5, 10.4, 14.5, 20.5, 27.5, 33.5, 39.5, 45.5, 49.93, 57.87, 64.208,
  68.5, 76.87, 83.75, 90.5, 97.46, 103.05, 105.81, 108.5,
];
const zs = [
  -11.53,
  -10.37,
  -9.93,
  -7.4,
  -5.75,
  -3.64,
  -1.61,
  0,
  2.25,
  6.25,
  11.59,
  12.25,
  14.23,
  18.25,
  25.25,
  27.62,
  35.03,
  36.25,
  43.25,
  south,
];
const bank = surveySurface(
  xs,
  zs.map((z) => [z, ...xs.map((x) => survey(x, z))]),
);
// Intersections of the rotated Lot A perimeter with the triangles of
// southGrade. Subdivide the two narrow edge strips alone, leaving the
// residence, swale and drop-off on the original much coarser grid.
// prettier-ignore
const westJoints = [-9.6345,-7.3267,-5.5989,-2.1233,-1.6554,-.0555,2.1762,2.7361,5.3199,6.3077,7.9756,9.1474,11.2952,14.2908,15.0668,17.7425,17.7945,18.3464,18.5144,19.4303,21.474,21.842,24.162,24.91,28.338,31.23,32.102,33.722,34.694,38.2061,38.294,38.918,40.642,40.882,44.778,46.4601];
// prettier-ignore
const northJoints = [-3.72,-3.016,-.892,2.216,4.2,7.256,11.908,11.96,12.048,15.4108,16.6823,18.1658,22.1083];
const street = surveySurface(
  [west, 0],
  [...zs, ...westJoints]
    .sort((a, b) => a - b)
    .map((z) => [z, outer(west, z), bank.height(0, z)]),
);
const across = [west, ...xs, ...northJoints].sort((a, b) => a - b);
const corner = surveySurface(
  across,
  [-13.75, -13.578, -12.7341, -11.53].map((z) => [
    z,
    ...across.map((x) => {
      if (x === west) return outer(x, z);
      const a = outer(x, -13.75);
      const b = (x < 0 ? street : bank).height(x, -11.53);
      return a + ((z + 13.75) * (b - a)) / 2.22;
    }),
  ]),
);

export function nrbGrade(x, z) {
  if (x < 360 || x > 480 || z < 270 || z > 379) return;
  const [a, d] = local(x, z);
  const u = Math.round(a * 1e8) / 1e8,
    v = Math.round(d * 1e8) / 1e8;
  if (
    (u > 45.5 && v > 43.25) ||
    (u > 90.5 && v > 18.25) ||
    v < Math.min(-5.75, -13.75 + (Math.max(0, u - 68.5) * 8) / 22)
  )
    return;
  if (v < -11.53) return corner.height(u, v);
  return (u < 0 ? street : bank).height(u, v);
}
export function nrbGround(b, t, data) {
  const rotated = {
    face(p, m, uv, index) {
      b.face(
        p.map(([x, y, z]) => {
          const [u, v] = point(x, z);
          return [u, y, v];
        }),
        m,
        uv,
        index,
      );
    },
  };
  function draw(edge, m, holes, lift) {
    bank.draw(rotated, edge, m, holes, lift);
    if (edge.some(([x]) => x < 0)) street.draw(rotated, edge, m, holes, lift);
    if (edge.some(([, z]) => z < -11.53))
      corner.draw(rotated, edge, m, holes, lift);
  }
  for (const cut of strips) draw(cut, t.grass, [], -0.018);
  // Continue the public walk under the span, with a flush apron at
  // the entrance to the stair. The old map path stops at the cut.
  draw(
    [
      [west, -13.75],
      [-1.682, -13.75],
      [-1.844, -8.22],
      [-1.894, -3.683],
      [0, -3.168],
      [0, 3.154],
      [-1.952, 3.801],
      [-2.603, 27.62],
      [-3.157, south],
      [west, south],
    ],
    t.path,
    [],
    0.023,
  );
  const hardscape = [
    [asphalt, t.road, 0.006],
    [paving, t.path, 0.017],
    [clay, t.ballast, 0.018],
    [bands, t.tile, 0.028],
    [turf, t.grass, 0.014],
    [swale, t.grass, 0.021],
  ];
  for (const [rings, m, lift] of hardscape) {
    for (const [edge, ...holes] of rings) draw(edge, m, holes, lift);
  }
  const { angle } = nrbFrame;
  data.trees = data.trees.filter(([x, z]) => nrbGrade(x, z) === undefined);
  // Gardens on the two sides of the drop-off. Keep the pedestrian
  // crossing and the alignment to the existing Lot A walk clear.
  for (const [u, v, k, s] of [
    [8.85, 19.48, 1, 0.518],
    [10.77, 26.27, 0, 0.582],
    [11.315, 33.22, 1, 0.531],
    [12.43, 40.39, 0, 0.607],
    [21.339, 14.04, 0, 0.593],
    [22.377, 37.071, 0, 0.679],
    [22.412, 29.696, 1, 0.653],
    [25.891, 23.868, 1, 0.544],
    [31.56, 20.229, 0, 0.472],
    [36.721, 31.487, 1, 0.621],
    [40.602, 38.289, 0, 0.593],
    [43.874, 31.475, 1, 0.553],
    [54.755, 31.461, 0, 0.593],
    [59.748, 36.3, 1, 0.498],
    [99.217, 32.541, 0, 0.652],
    [23.321, -12.821, 0, 0.419],
    [57.387, -12.601, 1, 0.391],
    [66.662, -6.946, 0, 0.438],
    [70.927, -4.219, 1, 0.341],
    [80.229, -5.911, 1, 0.499],
    [94.416, -4.667, 0, 0.382],
  ]) {
    const [x, z] = point(u, v),
      y = nrbGrade(x, z);
    if (y !== undefined) data.trees.push([x, z, k, s, u + v, y]);
  }
  for (const u of [
    35.28, 37.06, 38.87, 40.67, 42.485, 44.286, 46.013, 47.865, 49.62, 51.487,
    53.26, 55.017, 56.817, 58.602, 60.422, 62.173, 63.963, 65.77,
  ]) {
    const [x, z] = point(u, 19.82),
      y = bank.height(u, 19.82);
    b.pole(x, y + 0.461, z, 0.143, 0.934, 0x505258);
    b.pole(x, y + 0.837, z, 0.148, 0.068, 0xded7bd);
    b.walls.add([x, z], [x, z], 0.081);
  }
  // Timber benches shelter under the entrance canopy and face the garden.
  for (const [u, v, a, w] of [
    [34.98, 6.33, 0, 2.9],
    [38.02, 6.33, 0, 2.9],
    [41.06, 6.33, 0, 2.9],
    [44.1, 6.33, 0, 2.9],
    [22.875, 19.863, -0.522, 2.817],
    [19.24, 30.165, Math.PI / 2, 2.512],
    [19.67, 36.02, Math.PI / 2, 2.514],
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a);
    const [x, z] = point(u, v),
      y = bank.height(u, v);
    const offset = (d) => point(u + c * d, v - s * d);
    b.box(x, y + 0.49, z, w, 0.108, 0.489, 0xb68c5d, angle + a);
    for (const k of [-1, 1]) {
      const [l, r] = offset(k * (w / 2 - 0.342));
      b.box(l, y + 0.173, r, 0.165, 0.536, 0.392, 0x565657, angle + a);
    }
    b.walls
      .between(y - 0.481, y + 0.488)
      .add(offset(-w / 2), offset(w / 2), 0.24, false);
  }
  for (const [u, v, a, n] of [
    [3.017, -8.722, 0, 3],
    [44.075, -8.514, 0, 4],
    [99.441, -3.084, Math.PI / 2, 3],
  ]) {
    for (let i = 0; i < n; i++) {
      const c = Math.cos(a),
        s = Math.sin(a);
      const [x, z] = point(u + c * i * 0.796, v - s * i * 0.796),
        y = bank.height(u + c * i * 0.796, v - s * i * 0.796);
      for (const k of [-1, 1]) {
        const [l, r] = point(
          u + c * i * 0.796 + s * k * 0.408,
          v - s * i * 0.796 + c * k * 0.408,
        );
        b.pole(l, y + 0.393, r, 0.046, 0.825, 0x404247);
      }
      b.box(x, y + 0.792, z, 0.05, 0.05, 0.852, 0x404247, angle + a);
    }
  }
}
