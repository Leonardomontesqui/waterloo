import { needlesCut, yardFace } from "./needles-grade.js";
import { nhPlates, nhRamps, nhLandings, nhStairs } from "./needles-floor.js";
import { textures as t } from "./build";
import { plate } from "./health-detail";
import { staircase } from "./staircase";
import { stairEdges } from "./levels.js";

function gradeRail(b, a, c, y, h) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const n = Math.ceil(l / 1.72);
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    b.pole(
      a[0] + (c[0] - a[0]) * f,
      y + (h - y) * f + 0.493,
      a[1] + (c[1] - a[1]) * f,
      0.038,
      1.013,
      0xdad9cf,
    );
  }
  for (const k of [0.293, 0.965])
    b.tube([a[0], y + k, a[1]], [c[0], h + k, c[1]], 0.049, 0xdedfd8);
  b.walls
    .between(Math.min(y, h) - 0.077, Math.max(y, h) + 0.997)
    .add(a, c, 0.036, false);
}
function abutment(b, a, c, y, h) {
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
  b.face(
    [
      [a[0], y - 0.042, a[1]],
      [c[0], h - 0.042, c[1]],
      [c[0], -3.56, c[1]],
      [a[0], -3.56, a[1]],
    ],
    t.stone,
    [
      [0, 0],
      [l, 0],
      [l, h + 3.56],
      [0, y + 3.56],
    ],
  );
  b.walls.between(-3.56, Math.max(y, h) - 0.18).add(a, c, 0.038);
}
function outside(b) {
  for (const { q, y, t: top, l, r } of nhRamps) {
    b.face(
      q.map(([x, z]) => [x, x === l ? y : top, z]),
      t.path,
      q,
      [0, 2, 1, 0, 3, 2],
    );
    for (const [i, j] of [
      [0, 1],
      [3, 2],
    ]) {
      gradeRail(b, q[i], q[j], y, top);
      abutment(b, q[i], q[j], y, top);
    }
  }
  for (const { q, y, outer } of nhLandings) {
    if (!outer) continue;
    plate(b, q, y, [], 0.163, q[0][0] < -40 ? t.herring : t.path);
    if (q[0][1] === 157.1) {
      for (const [i, j] of [
        [0, 1],
        [3, 2],
      ]) {
        gradeRail(b, q[i], q[j], y, y);
        if (q[0][0] >= 0) abutment(b, q[i], q[j], y, y);
      }
    }
  }
  for (const f of nhStairs) {
    if (!f.outer) continue;
    staircase(b, f, 0.009);
    stairEdges(b.walls, f, false);
    const [x, z] = f.at(0, 0);
    if (z < 109 || Math.abs(z - 145.428) < 0.02) {
      const rail = z < 109 ? 0.861 : -0.774;
      gradeRail(
        b,
        f.at(0, rail),
        f.at(f.run, rail),
        f.surface(0),
        f.surface(f.run),
      );
    }
    const half = f.width / 2 - (Math.abs(z - 145.428) < 0.02 ? 0.02 : 0);
    for (const s of [-half, half]) {
      if (x > -2 && z < 163 && x < 1) continue;
      abutment(b, f.at(0, s), f.at(f.run, s), f.surface(0), f.surface(f.run));
    }
  }
  for (const [a, c, y] of [
    [[-52.123, 112.966], [-52.123, 116.433], 0.722],
    [[-52.123, 112.966], [-50.124, 112.966], 0.722],
    [[-52.123, 116.433], [-50.124, 116.433], 0.722],
    [[-41.273, 115.661], [-37.54, 115.661], 1.677],
    [[-41.273, 114.172], [-41.273, 115.661], 1.677],
    [[-41.273, 112.453], [-39.275, 111.865], 1.677],
    [[-55.26, 144.654], [-53.588, 144.654], 0.839],
    [[-55.26, 143.06], [-53.588, 143.06], 0.839],
    [[-55.26, 147.796], [-53.588, 147.796], 0.839],
    [[-0.009, 166.835], [1.639, 166.835], 1.677],
    [[1.639, 166.84], [1.639, 163.443], 1.677],
  ]) {
    gradeRail(b, a, c, y, y);
    const inset = y === 0.839 ? Math.sign(145.428 - a[1]) * 0.02 : 0;
    abutment(b, [a[0], a[1] + inset], [c[0], c[1] + inset], y, y);
  }
}
// The parking slab is drawn as part of B1. Exclude it from the field
// and run the last triangle of the driveway to the column centre line.
export function needlesGround(b, data) {
  const foundation = nhPlates[0].q;
  const at = (a, c, z = 95.803) => [
    a[0] + ((c[0] - a[0]) * (z - a[1])) / (c[1] - a[1]),
    z,
  ];
  const notch = [
    at(foundation[1], foundation[2]),
    ...foundation.slice(2, -2),
    at(foundation.at(-2), foundation.at(-3)),
  ];
  yardFace(b, needlesCut, t.grass, [notch], -0.019);
  yardFace(
    b,
    [
      [-58, 96.01],
      [-55.899, 96.01],
      [-54.121, 99.369],
      [-51.112, 99.756],
      [-48.864, 104.309],
      [-50.743, 111.522],
      [-52.193, 116.61],
      [-51.177, 117.5],
      [-51.112, 142.341],
      [-52.182, 147.8],
      [-55.038, 151.902],
      [-58, 151.905],
    ],
    t.herring,
    [],
    0.011,
  );
  yardFace(
    b,
    [
      [-57.478, 151.852],
      [-55.038, 151.852],
      [-55.196, 165.607],
      [-55.817, 174.353],
      [-56.056, 186],
      [-58, 186],
    ],
    t.path,
    [],
    0.009,
  );
  yardFace(
    b,
    [
      [-3.61, 163.464],
      [1.86, 163.464],
      [1.86, 170.547],
      [-1.821, 170.981],
      [-1.125, 186],
      [-3.051, 186],
      [-3.174, 176.104],
      [-4.627, 172.047],
      [-3.587, 167.178],
    ],
    t.path,
    [],
    0.013,
  );
  yardFace(
    b,
    [
      [-4.203, 95.8],
      [1.86, 95.8],
      [1.86, 100.806],
      [-3.901, 103.019],
      [-12.748, 113.473],
      [-13.677, 122.419],
      [-11.938, 139.948],
      [-13.137, 142.021],
      [-31.433, 123.688],
      [-34.965, 123.688],
      [-34.971, 112.243],
      [-31.661, 111.968],
      [-31.624, 107.937],
      [-20.661, 107.859],
      [-16.772, 102.411],
      [-8.482, 102.603],
    ],
    t.road,
    [],
    0.016,
  );
  // Ochre treads run along the exposed edge of each outdoor step.
  const yellow = 0xeac748;
  for (const f of nhStairs) {
    if (!f.outer) continue;
    for (let j = 0; j < f.steps; j++) {
      const descending = f.surface(0) > f.surface(f.run);
      const u = (f.run * (j + (descending ? 0.879 : 0.121))) / f.steps,
        [x, z] = f.at(u, 0);
      b.box(
        x,
        f.surface((f.run * (j + (descending ? 0 : 1))) / f.steps) + 0.014,
        z,
        0.062,
        0.008,
        f.width - 0.038,
        yellow,
        f.angle,
      );
    }
  }
  // Keep the original bank, but remove the mapped tree trunks from
  // the lower landing and the four flights beside the library.
  data.trees = data.trees.filter(
    ([x, z]) => !(x >= 1.86 && x < 17.43 && z >= 156.55 && z < 160.34),
  );
  for (const [x, z] of [
    [-52.31, 129.56],
    [-55.66, 159.594],
    [-48.6, 179.84],
    [-25.71, 181.872],
    [-4.161, 114.126],
    [-5.884, 128.133],
  ])
    data.trees.push([x, z]);
  outside(b);
}
