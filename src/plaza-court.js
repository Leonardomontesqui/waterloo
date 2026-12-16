// The two parking courts flanking the uphill arcade and the southwest
// pedestrian islands. The surfaces below all use the same grade triangles
// as the vehicles. Only the rolled noses stand proud of the concrete.
import { canvas, textures as t } from "./build.js";
import { offsetLine, interpolate } from "./ring-paving.js";
import { curbRun } from "./curb-joins.js";
import { eastGrade } from "./east-grade.js";
import { diagonal, plazaRows } from "./plaza-lot.js";
import { courtAccess } from "./court-parking.js";
import { pizzaStair } from "./court-floor.js";
import { plazaFixtures } from "./plaza-fixtures.js";

// The path tops already run to the surveyed edge. Wrap a raised concrete
// rim over them with a vertical face on either side. A sloping gutter
// through the deck would cut into the walkway on every grade change.
function rim(b, edge, side = -1, closed = false) {
  const submit = curbRun(b, side < 0);
  const path = closed ? [edge.at(-1), ...edge, edge[0], edge[1]] : edge;
  const backs = offsetLine(path, side * 0.159);
  const lift = (p, h) => [p[0], eastGrade(...p) + h, p[1]];
  function panel(a, c, u, v, start, end) {
    const length = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const mid = interpolate(a, c, 0.5);
    // Minimise the vertex count on straight grades.
    if (
      length > 0.35 &&
      Math.abs(eastGrade(...a) + eastGrade(...c) - 2 * eastGrade(...mid)) >
        0.009
    ) {
      const back = interpolate(u, v, 0.5),
        half = (start + end) * 0.5;
      panel(a, mid, u, back, start, half);
      panel(mid, c, back, v, half, end);
      return;
    }
    const section = (p, q, h) => [
      lift(p, 0.004),
      lift(p, h),
      lift(q, h),
      lift(q, 0.004),
    ];
    const l = section(a, u, start),
      r = section(c, v, end);
    const uv = [
      [0, 0],
      [0.159, 0],
      [0.159, length],
      [0, length],
    ];
    const faces = [];
    for (let k = 0; k < 3; k++)
      faces.push([[l[k], l[k + 1], r[k + 1], r[k]], uv]);
    submit(faces);
  }
  for (let i = closed ? 2 : 1; i < path.length - (closed ? 1 : 0); i++) {
    const a = path[i - 1],
      c = path[i];
    panel(a, c, backs[i - 1], backs[i], a[2] ?? 0.128, c[2] ?? 0.128);
  }
}

function walk(b, p, edge) {
  p.slab(edge, t.path, 0.075);
  rim(b, edge);
}

function southApron(b, p) {
  p.slab(
    [
      [479.09, 97.248],
      [481.34, 99.84],
      [481.88, 109.72],
      [487.84, 109.72],
      [487.84, 102.791],
      [488.296, 102.791],
      [488.296, 115.932],
      [534.638, 115.98],
      [535.45, 117.18],
      [557.48, 117.18],
      [557.48, 118.57],
      [541.9, 118.63],
      [541.94, 152.03],
      [535.36, 152.03],
      [535.21, 157.78],
      [487.72, 158.36],
      [487.72, 154.02],
      [482.6, 153.78],
      [474.8, 152.39],
      [469.8, 152.39],
      [476.36, 146.25],
      [479.21, 146.25],
    ],
    t.road,
    0.018,
  );
  // The aisle stops at the concrete nose of the restaurant walk.
  walk(b, p, [
    [539.04, 118.665, 0.092],
    [536.14, 118.665],
    [535.62, 118.45],
    [535.43, 118.08],
    [535.48, 117.654],
    [535.74, 117.33],
    [536.13, 117.18],
    [555.77, 117.18],
    [557.46, 117.18, 0.092],
    [557.46, 118.675],
  ]);
  // Keep the ramp and the hatched part of the Roosters approach open.
  walk(b, p, [
    [535.36, 157.84],
    [535.36, 152.52],
    [535.58, 152.19],
    [535.98, 152.03],
    [538.53, 152.03, 0.092],
    [540.38, 152.03],
    [540.38, 160.38],
    [535.79, 160.38],
  ]);
  for (let i = 0; i < 5; i++)
    p.line(
      [534.14, 153.6 + 1.04 * i],
      [535.04, 153.11 + 1.04 * i],
      0.093,
      p.yellow,
      0.048,
    );
  // The south entrance turns along the low shrub bed. The apron of the
  // University driveway meets the angled edge at 482.60,153.78.
  const curb = [
    [482.6, 153.78],
    [485.34, 153.92],
    [487.02, 153.99],
    [487.49, 154.14],
    [487.72, 154.55],
    [487.72, 158.36],
    [501.12, 158.197],
    [518, 157.992],
    [535.21, 157.78],
  ];
  rim(b, [[485.6, 160.38], ...curb]);
  p.slab([...curb, [535.79, 160.38], [485.6, 160.38]], t.grass, 0.068);
  rim(
    b,
    [
      [470.9, 160.38],
      [469.8, 152.39],
      [465.41, 153.76],
      [464.74, 154.23],
      [464.74, 158.78],
      [455.77, 158.78],
      [455.77, 156.967],
    ],
    1,
  );
}

// Five concrete treads between the conifers. The terrain falls away on
// either side, so both the steps and the landing have exposed end faces.
function westernStair(b, p) {
  const { foot, top, low, high, north, south, end, steps } = pizzaStair;
  p.slab(
    [
      [foot, north],
      [foot, south],
      [472.68, 100.26],
      diagonal.point(11.48, -1.03),
      diagonal.point(9.26, -0.95),
      [472.48, 98.24],
    ],
    t.path,
    0.081,
  );
  for (let i = 0; i < steps; i++) {
    const x = foot + ((top - foot) * i) / steps;
    const u = i === steps - 1 ? end : foot + ((top - foot) * (i + 1)) / steps;
    const y = low + ((high - low) * (i + 1)) / steps;
    const h = i === 0 ? 3.36 : y - (high - low) / steps;
    b.floor(
      [
        [x, north],
        [u, north],
        [u, south],
        [x, south],
      ],
      y,
      t.path,
    );
    b.wall([x, north], [x, south], h, y - h, t.stone);
    b.wall([x, south], [u, south], 3.35, y - 3.35, t.stone);
    b.wall([u, north], [x, north], 3.35, y - 3.35, t.stone);
  }
  b.wall([end, south], [end, north], 4.108, high - 4.108, t.stone);
  for (const z of [north, south]) {
    b.walls.add([foot, z], [478.46, z], 0.063, false);
  }
}

function islands(b, p) {
  const d = diagonal.point;
  // The short paired bays break at a wedge of trees above the west walk.
  const north = [
    d(3.78, -0.16),
    d(3.78, -4.92),
    d(4.09, -5.38),
    d(4.56, -5.5),
    d(9.02, -5.5),
    d(9.02, -1.04),
    d(7.3, -1.01),
  ];
  p.slab(north, t.humus, 0.067);
  rim(b, north, -1, true);
  p.slab(
    [
      [479.226, 99.77],
      [481.308, 99.892],
      [481.86, 110.5],
      [481.71, 146.3],
      [479.21, 146.25],
    ],
    t.path,
    0.078,
  );
  rim(
    b,
    [
      [481.86, 110.5, 0.092],
      [481.85, 112.12],
      [481.82, 117.62],
      [481.81, 119.13, 0.092],
      [481.81, 121, 0.092],
      [481.8, 122.18],
      [481.78, 128.5],
      [481.77, 129.8, 0.092],
      [481.77, 131.5, 0.092],
      [481.76, 132.69],
      [481.71, 145],
      [481.71, 146.28, 0.092],
    ],
    -1,
  );
  p.slab(
    [
      [481.32, 99.91],
      [488.3, 99.91],
      [488.29, 109.75],
      [481.85, 109.75],
    ],
    t.path,
    0.076,
  );
  westernStair(b, p);
  const conifers = [
    [472.03, 77.01],
    [475.096, 81.29],
    [479.53, 78.064],
    [479.32, 82.079],
    [472.302, 82.017],
    [470.48, 80.09],
    [470.16, 78.08],
    [470.43, 77.33],
    [471.18, 76.92],
  ];
  p.slab(conifers, t.humus, 0.063);
  rim(b, [...conifers.slice(4), ...conifers.slice(0, 3)]);
  // The mast stands on a wide concrete nose behind the shops.
  walk(b, p, [
    [479.73, 77.98],
    [476.69, 73.55],
    [476.91, 72.77],
    [477.41, 72.44],
    [478.16, 72.29],
    [481.58, 72.29],
    [481.85, 72.84],
    [481.97, 75.19],
    [481.02, 75.22],
    [480.954, 77.98],
  ]);
  // The relative grade is flat by Williams, then rises to the first lease.
  p.slab(
    [
      [483.97, 47.28],
      [486.7, 47.28],
      [486.75, 59.07],
      [484.19, 61.53],
    ],
    t.road,
    0.021,
  );
  walk(b, p, [
    [486.159, 56.119],
    [486.291, 59.78],
    [486.01, 60.368],
    [485.39, 60.56],
    [484.711, 60.31],
    [484.399, 59.76],
    [484.293, 55.931],
  ]);
  p.line([486.67, 56.743], [486.93, 62.83], 0.089, p.yellow, 0.045);
  p.slab(
    [
      d(11.58, -1.1),
      [472.6, 100.43],
      [474.38, 100.92],
      [473.8, 109.19],
      [479.2, 109.42],
      [479.16, 118.73],
      [477.98, 118.98],
      d(22.01, -2.75),
      d(22.01, -1.51),
    ],
    t.humus,
    0.053,
  );
  p.slab(
    [
      d(22.16, -1.5),
      [468.62, 113.65],
      [479.24, 119.22],
      [479.23, 121.78],
      [468.66, 116.13],
      d(23.96, -1.49),
    ],
    t.path,
    0.079,
  );
  const centre = [
    d(24.08, -1.5),
    [468.86, 116.61],
    [473.46, 119.24],
    [476.54, 123.65],
    [477.58, 126.41],
    [476.28, 129.68],
    d(40.49, -2.02),
  ];
  const last = [
    d(42.6, -2),
    [479.11, 132.28],
    [479.11, 146.25],
    [474.86, 146.25],
    [473.92, 145.73],
    [473.03, 144.65],
    [472.85, 143.4],
    d(50.03, -2.08),
  ];
  for (const bed of [centre, last]) {
    p.slab(bed, t.humus, 0.066);
    rim(b, bed, -1, true);
  }
  p.slab(
    [
      d(40.68, -2.02),
      [476.58, 130.11],
      [479.19, 128.99],
      [479.17, 131.87],
      d(42.44, -2.07),
    ],
    t.path,
    0.077,
  );
  rim(
    b,
    [
      [479.21, 146.25, 0.092],
      [476.36, 146.25],
      [474.67, 146.13],
      [473.55, 145.69],
      [472.39, 144.29],
    ],
    1,
  );
  // Kismet's uphill end and the pedestrian link to the east drive.
  p.slab(
    [
      [565.13, 65.69],
      [578.19, 65.69],
      [578.26, 80.26],
      [565.13, 80.26],
    ],
    t.road,
    0.013,
  );
  walk(b, p, [
    [573.06, 77.77],
    [573.19, 68.57],
    [573.63, 67.66],
    [574.4, 67.18],
    [578.19, 66.66],
    [578.26, 77.77],
  ]);
  p.slab(
    [
      [565.16, 77.77],
      [578.26, 77.77],
      [578.26, 80.25],
      [565.16, 80.25],
    ],
    t.path,
    0.045,
  );
  walk(b, p, [
    [583.26, 107.43],
    [583.75, 107.63],
    [584.02, 108.2],
    [583.99, 108.86],
    [583.73, 109.41],
    [583.03, 109.645],
    [578.26, 109.645],
    [578.26, 107.43],
  ]);
  walk(b, p, [
    [578.18, 78.52],
    [582.92, 78.52],
    [583.5, 78.82],
    [583.65, 79.4],
    [583.45, 79.93],
    [582.92, 80.18],
    [578.18, 80.18],
  ]);
}

function service(b, p) {
  p.slab(
    [
      [557.48, 117.18],
      [564.62, 117.18],
      [564.62, 127.19],
      [557.48, 127.19],
    ],
    t.road,
    0.019,
  );
  const bankWalk = [
    [564.41, 118.68, 0.092],
    [564.41, 117.93, 0.092],
    [564.67, 117.41],
    [565.25, 117.18],
    [590.25, 117.18],
  ];
  p.slab([...bankWalk, [590.25, 118.68]], t.path, 0.075);
  rim(b, bankWalk);
  // The raised corner lot is separated from the service lane by a bank,
  // not by another driveway.
  p.slab(
    [
      [564.62, 118.68],
      [590.25, 118.68],
      [590.25, 121.91],
      [569.15, 122.01],
      [568.21, 122.31],
      [567.88, 123.1],
      [568.04, 142.73],
      [566.83, 151.03],
      [563.31, 151.36],
      [563.26, 126.23],
      [564.62, 126.23],
    ],
    t.humus,
    0.052,
  );
}

// Project the grates and accessible stencils onto the pavement. The two
// symbols by D Spot used to be level quads crossing the grade.
function pavementAtlas(p) {
  const cover = t.painted.clone();
  cover.alphaTest = 0.5;
  cover.roughness = 0.87;
  cover.map = canvas(256, 256, (g) => {
    g.fillStyle = "#7e7567";
    g.fillRect(3, 3, 122, 122);
    g.fillStyle = "#443f38";
    g.fillRect(8, 8, 112, 112);
    g.fillStyle = "#746a58";
    for (let i = 0; i < 9; i++) g.fillRect(16 + i * 11, 9, 4, 110);
    for (const y of [20, 57, 96]) g.fillRect(9, y, 110, 5);
    for (const [r, c] of [
      [60, "#807867"],
      [54, "#423f37"],
      [50, "#72695b"],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(192, 64, r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "#474137";
    for (let i = -4; i <= 4; i++)
      for (let j = -4; j <= 4; j++)
        if (i * i + j * j <= 19) g.fillRect(189 + i * 10, 61 + j * 10, 6, 6);
    g.translate(4, 132);
    g.fillStyle = "#daa543";
    g.fillRect(0, 0, 120, 120);
    g.fillStyle = "#365382";
    g.fillRect(5, 5, 110, 110);
    courtAccess(g, "#edbb5c");
  });
  for (const [x, z, a] of [
    [530.809, 106.212, 0],
    [534.058, 106.212, 0],
    [476.823, 54.581, Math.PI / 2],
    [488.869, 62.427, 0.0461],
  ])
    p.decal(x, z, a + Math.PI, 1.507, 1.515, 2, 0.054, cover);
  cover.map.anisotropy = 4;
  for (const [x, z, a, k] of [
    [492.95, 116.65, 0.021, 0],
    [496.65, 154.78, 0.012, 0],
    [544.82, 113.72, 0, 0],
    [536.3, 119.67, 0, 1],
  ]) {
    const w = k ? 0.76 : 0.654;
    p.decal(x, z, a, w, w, k, 0.043, cover);
  }
}
export function shopLot(b, p) {
  southApron(b, p);
  islands(b, p);
  service(b, p);
  plazaRows(p);
  pavementAtlas(p);
  plazaFixtures(b);
}
