import { boardwalkShops } from "./boardwalk-shops.js";
import { boardwalkSigns, boardwalkFlags } from "./boardwalk-signs.js";
import { boardwalkFurniture } from "./boardwalk-furniture.js";
import { Build, textures as t } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import {
  atBoardwalk as at,
  boardwalkAngle,
  beds,
  eastWalk,
  forecourt,
  platformY,
  shops,
} from "./boardwalk-plan.js";

const ice = 0xf6f4e7,
  yellow = 0xf0ba4d;
const points = (ring) => ring.map(([u, v]) => at(u, v));
const rect = (x, z, r, b) => [
  [x, z],
  [r, z],
  [r, b],
  [x, b],
];

function paving(b, m) {
  const { outside, islands } = forecourt();
  const cap = (p, y, skin, tint) => m.cap(points(p), y, skin, tint);
  const slab = (p, y, skin) => b.floor(points(p), y, skin);
  const kerb = (p, h, bottom = 0.016) => {
    const ring = points(p);
    const area = ring.reduce((a, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return a + x * v - z * u;
    }, 0);
    if (area > 0) ring.reverse();
    for (let j = 0; j < ring.length; j++)
      b.wall(ring[j], ring[(j + 1) % ring.length], bottom, h - bottom, t.stone);
  };

  // The cream concrete pads, median refuges and both planters share one
  // outline with the asphalt. Keep the tiled passage open between shops.
  const pads = [
    rect(-38.64, 80.5, -35.32, 170.24),
    ...[
      [-8.75, -5.32],
      [5.49, 9.07],
    ].flatMap(([l, r]) => [rect(l, 92, r, 105.42), rect(l, 136.41, r, 150.87)]),
  ];
  b.floor(points(outside), 0.028, t.road, [shops, ...islands, ...pads].map(points));
  for (const p of pads) slab(p, 0.028, t.stone);
  slab(shops, platformY, t.path);
  for (let i = 1; i < eastWalk.length - 2; i++) {
    const a = eastWalk[i - 1],
      q = eastWalk[i];
    slab([a, q, [12.34, q[1]], [12.34, a[1]]], platformY, t.path);
  }
  kerb(shops, platformY);
  kerb(eastWalk, platformY);
  for (const [i, p] of islands.entries()) {
    if (i < 2) {
      const bed = beds[i];
      b.floor(points(p), 0.097, t.herring, [points(bed)]);
      kerb(p, 0.097);
      kerb(bed, 0.27, 0.097);
      slab(bed, 0.27, t.humus);
    } else {
      kerb(p, 0.119);
      cap(p, 0.119, "paving", 0xedb8a0);
    }
  }
  // The outer sidewalks continue to the shopping lanes and parking aisles.
  const tie = (start, end, more) => slab([...outside.slice(start, end + 1), ...more], 0.038, t.path);
  tie(3, 17, [
    [-11.58, 57.88],
    [-11.36, 21.44],
    [-14.44, 16.04],
    [-18.44, 13.26],
    [-21.31, 6.25],
    [-21.99, -1.07],
    [-20.38, -9.81],
    [-15.04, -15.36],
    [-11.72, -21.01],
    [-10.97, -27.4],
  ]);
  tie(26, 35, [
    [-27.77, 230.67],
    [-10.73, 214.31],
    [-10.72, 195.02],
    [-11.87, 194.13],
  ]);
  tie(38, 43, [
    [-9.77, 268.51],
    [-27.79, 252.71],
  ]);
  tie(46, 51, [
    [27.15, 252.42],
    [10.15, 268.44],
  ]);
  tie(56, 65, [
    [11.79, 194.08],
    [11.45, 214.4],
    [27.72, 230.46],
  ]);
  tie(68, 70, [
    [12.34, 177.3],
    [12.34, 180.12],
  ]);
  tie(82, 85, [
    [12.34, 70.06],
    [12.34, 78],
  ]);
  tie(88, 97, [
    [27.1, 10.25],
    [18.62, 14.34],
    [10.74, 23.65],
    [10.85, 56.11],
    [11.88, 57.61],
  ]);
  tie(102, 107, [
    [10.21, -27.22],
    [12.26, -21.22],
    [17.68, -15.02],
    [26.84, -10.18],
  ]);

  const stripe = (a, q, w, tint = ice, height = 0.043) => {
    const f = m.face(at(...a), at(...q));
    f.deck(0, f.length, -w / 2, w / 2, height, tint);
  };
  const zebra = (u, v, count, pitch, width, across = false) => {
    const point = (a, b) => (across ? [u + b, v + a] : [u + a, v + b]);
    const half = (count * pitch) / 2;
    slab(
      [
        point(-half, -width / 2),
        point(half, -width / 2),
        point(half, width / 2),
        point(-half, width / 2),
      ],
      0.037,
      t.herring,
    );
    for (let i = 0; i < count; i++) {
      const a = pitch * (i + 0.5) - half;
      stripe(point(a, -width * 0.415), point(a, width * 0.415), pitch * 0.52);
    }
  };
  for (const v of [-26.61, 26.61, 121.45, 214.49, 267.94]) zebra(0, v, 10, 1.14, 4.19);
  for (const [u, v] of [
    [27.31, 0],
    [27.23, 241.75],
    [-26.25, 241.66],
  ])
    zebra(u, v, 10, 1.2, 3.46, true);
  for (const [u, v, l] of [
    [-10.2, 67.19, 11.17],
    [10.7, 65.53, 8.03],
    [-10.24, 185.67, 10.42],
    [10.93, 184.51, 8.21],
  ])
    slab(rect(u - 1.34, v - l / 2, u + 1.34, v + l / 2), 0.038, t.herring);
  for (const [u, v, z] of [
    [0, -82, -40],
    [1.79, 40, 59],
    [-1.71, 74, 105],
    [1.65, 138, 175],
    [-1.71, 192, 201],
    [0, 269, 279],
  ])
    stripe([u, v], [u, z], 0.109, yellow);
  for (const [u, v, z] of [
    [-5.55, 90.6, 105.8],
    [5.69, 90.8, 105.7],
    [-5.55, 136.13, 151],
    [5.69, 133.82, 156.31],
    [-38.79, 81.16, 170.69],
  ])
    for (let i = v; i < z - 1.5; i += 3.8) stripe([u, i], [u, i + 1.43], 0.102, yellow);
  for (const [u, v, z] of [
    [-34.98, 84, 110],
    [-34.98, 128, 156],
    [9.42, 135, 154],
    [9.42, 93, 104],
    [-9.1, 94, 104],
    [-9.1, 137, 150],
  ])
    stripe([u, v], [u, z], 0.092, 0xe7b955, platformY + 0.007);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const u = s * (2.23 + 0.93 * i),
        v = 121.45 + s * 3.15;
      cap(
        [
          [u - 0.28, v + s * 0.41],
          [u + 0.28, v + s * 0.41],
          [u, v - s * 0.41],
        ],
        0.045,
        ice,
      );
    }
    for (const v of [51, 79, 164, 198]) {
      const u = 3.76 * s;
      stripe([u, v + 1.5 * s], [u, v - 0.68 * s], 0.24);
      cap(
        [
          [u - 0.82, v - 0.65 * s],
          [u + 0.82, v - 0.65 * s],
          [u, v - 2.09 * s],
        ],
        0.045,
        ice,
      );
    }
  }
}

export function boardwalkStation(group, edges, details) {
  const b = new Build(4096);
  const m = frontageMesh(group, edges);
  paving(b, m);
  const near = new Build(4096);
  const signs = boardwalkSigns(group, edges);
  const kit = {
    b: near,
    m,
    signs,
    wall: (a, q, r, lo, hi) => edges.push([...at(...a), ...at(...q), r, lo, hi]),
    pole: (u, v, y, d, h, c) => {
      const [x, z] = at(u, v);
      near.pole(x, y + h / 2, z, d, h, c);
    },
    box: (u, v, y, w, h, d, c) => {
      const [x, z] = at(u, v);
      near.box(x, y + h / 2, z, w, h, d, c, boardwalkAngle);
    },
    tube: (a, q, d, c) => {
      const point = ([u, y, v]) => {
        const [x, z] = at(u, v);
        return [x, y, z];
      };
      near.tube(point(a), point(q), d, c);
    },
  };
  boardwalkShops(kit);
  boardwalkFlags(kit);
  boardwalkFurniture(kit);
  m.finish("The Boardwalk");
  const art = signs.finish("The Boardwalk Station signs");
  const furniture = near.finish();
  group.add(furniture);
  const [x, z] = at(-16, 123);
  details.push((p, mobile) => {
    const distance = (p.x - x) ** 2 + (p.z - z) ** 2;
    art.visible = distance < (mobile ? 149 : 218) ** 2;
    furniture.visible = distance < (mobile ? 207 : 316) ** 2;
  });
  group.add(b.finish());
}
