import { texture } from "./build.js";
import { parkGrade } from "./park-grade.js";

// Spring ortho footing, trail heading, Art Walk print number, route signs.
// prettier-ignore
const median = [
  [652.41, 665.76, 0.301], [656.37, 679.52, 0.284, 6, true],
  [660.9, 694.11, 0.296], [665.2, 708.17, 0.293, 3],
  [668.92, 721.92, 0.207], [672.4, 736.58, 0.228, 2, true],
  [675.92, 751.65, 0.228], [679.43, 766.36, 0.23, 8],
  [682.78, 780.98, 0.231], [686.18, 795.4, 0.231, 5],
  [689.89, 811.3, 0.228], [692.31, 821.77, 0.226, 7],
  [695.42, 835.34, 0.225], [698.52, 848.85, 0.226, 4, true],
  [700.81, 858.79, 0.226], [704.14, 873.29, 0.225, 10],
  [707.3, 887.2, 0.22], [709.91, 901.46, 0.181, 18],
  [712.78, 916.12, 0.209], [715.73, 930.08, 0.212, 12],
  [718.85, 944.37, 0.22], [722.08, 958.18, 0.237, 9],
  [725.18, 970.47, 0.258], [728, 980.71, 0.28, 14, true],
  [733.04, 994.67, 0.324], [737.52, 1006.28, 0.376, 1],
  [752.24, 1045.53, 0.39, 0, true],
];
// prettier-ignore
const shoulder = [
  [752.07, 1056.14, 0.493], [760.02, 1069.95, 0.549],
  [767.81, 1081.08, 0.646], [776.65, 1093.69, 0.679, 15],
  [785.71, 1104.35, 0.691], [795.28, 1115.05, 0.716, 11],
  [805.51, 1126.38, 0.726], [815.41, 1137.31, 0.776, 20],
  [826.49, 1147.44, 0.865], [837.61, 1157.4, 0.922, 17],
  [850.28, 1166.89, 0.836], [860.29, 1176.24, 0.841, 16],
  [871.37, 1185.84, 0.847], [882.64, 1195.74, 0.847, 22],
  [894.17, 1206.47, 0.816], [904.83, 1216.78, 0.773, 19],
  [915.12, 1227.66, 0.782], [925.62, 1238.41, 0.769, 21],
  [936.39, 1249.68, 0.746], [946.35, 1260.96, 0.759, 24],
  [957.12, 1271.32, 0.777], [964.75, 1278.62, 0.8, 23],
  [975.9, 1288.89, 0.882], [987.75, 1297.19, 1.021, 13],
  [998.48, 1307.06, 0.621], [1008.48, 1318.08, 0.951],
];

const corners = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
];
const panels = [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7];

export function trailLights(b, paint, t) {
  const vinyl = t.painted.clone();
  vinyl.map = texture("art/park-art-walk");
  vinyl.name = "Waterloo Park Art Walk";
  vinyl.metalness = 0;
  vinyl.roughness = 0.68;
  const black = 0x242629,
    grey = 0x383a3b;
  function lamp([x, z, a, art, sign], twin) {
    const y = parkGrade(x, z),
      c = Math.cos(a),
      s = Math.sin(a);
    function box(u, h, w, k, d, color) {
      b.box(x + c * u, y + h, z - s * u, w, k, d, color, a);
    }
    function panel(material, offset, height, halfWidth, halfHeight, depth, uv) {
      b.face(
        corners.map(([r, h, face]) => {
          const u = offset + r * face * halfWidth,
            v = depth * face;
          return [
            x + c * u + s * v,
            y + height + h * halfHeight,
            z - s * u + c * v,
          ];
        }),
        material,
        corners.map(([u, v, face]) => uv(u, v, face)),
        panels,
      );
    }
    b.pole(x, y + 0.084, z, 0.49, 0.44, 0xa7a499);
    box(0, 0.329, 0.27, 0.071, 0.27, black);
    box(0, 2.464, 0.124, 4.259, 0.121, black);
    box(twin ? 0 : 0.22, 4.503, twin ? 0.93 : 0.45, 0.084, 0.085, grey);
    for (const side of twin ? [-1, 1] : [1]) {
      const u = side * 0.52;
      box(u, 4.51, 0.273, 0.102, 0.417, black);
      box(u, 4.452, 0.32, 0.052, 0.476, grey);
      box(u, 4.421, 0.23, 0.016, 0.39, 0xd8d7c9);
    }
    if (art) {
      const col = (art - 1) % 6,
        row = Math.floor((art - 1) / 6);
      for (const h of [2.96, 3.832])
        box(0.394, h, 0.737, 0.027, 0.026, 0xb2b4b1);
      panel(vinyl, 0.401, 3.396, 0.303, 0.436, 0.008, (u, v) => [
        (col + 0.5 + 0.486 * u) / 6,
        1 - (row + 0.5 - 0.491 * v) / 4,
      ]);
    }
    if (sign) {
      box(0, 2.458, 0.7, 0.126, 0.023, 0xc6c8c4);
      for (const side of [-1, 1])
        panel(paint, side * 0.322, 2.458, 0.162, 0.162, 0.024, (u, v, face) => {
          const tile = (side > 0 ? 2 : 0) + (side * face > 0 ? 1 : 0);
          return [(tile + 0.5 + 0.48 * u) / 4, 0.25 + 0.24 * v];
        });
    }
    b.walls.between(y - 0.29, y + 4.59).add([x, z], [x, z], 0.242, false);
  }
  for (const p of median) lamp(p, true);
  for (const p of shoulder) lamp(p, false);
}
