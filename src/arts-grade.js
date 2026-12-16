import { lectureApron, quadY } from "./quad-floor.js";
import { outline as lecture } from "./lecture-plan.js";
import { sections } from "./south-stations.js";
import { columns, rows } from "./arts-stations.js";
import { outline } from "./hagey-plan.js";
import { southGrade } from "./south-grade.js";
import { surveySurface } from "./survey-surface.js";

const surface = surveySurface(
  columns,
  rows.map(([z, ...levels]) => [
    z,
    ...levels.map((y, i) => {
      const x = columns[i];
      if (
        x === 77.64 ||
        (x === -9.37 && z >= 400.36) ||
        (x >= -9.37 && z === 400.36)
      )
        return southGrade(x, z) ?? y;
      return y;
    }),
  ]),
);

export const artsCuts = [
  [[20, 270.63], null, [77.64, 350]],
  [[57.89, 242], null, [77.64, 270.63]],
  [[-26, 350], null, [77.64, 400.36]],
  [[-26, 400.36], null, [-9.37, 446.34]],
];

export function artsGrade(x, z) {
  if (z < 242 || z > 446.34 || x < -26 || x > 77.64) return;
  if (z < 270.63)
    return rise.height(x, z) ?? (z >= 264.618 ? quadY(x, z) : undefined);
  if (z < 310.17) return court.height(x, z);
  if ((z < 350 && x < 20) || (z > 400.36 && x > -9.37)) return;
  // The roof of the Arts 002 stair enclosure sits below the steps.
  if (x > 3.423 && x < 6.898 && z < 355.791) return 1.849;
  return surface.height(x, z);
}

// One continuous opening in the campus lawn. Following the edge of
// Environment 1 prevents a shared hole edge through the basement stair.
export function joinArts(ring, environment, quad) {
  const south = quad.findIndex(([x, z]) => x === 12 && z === 270.63);
  const at = environment.findIndex(([x, z]) => x === -165 && z === 389);
  const end = environment.findIndex(([x, z]) => x === 20 && z === 277);
  return ring.flatMap(([x, z]) => {
    if (x === -169 && z === 389)
      return [
        [x, z],
        ...environment.slice(at),
        ...environment.slice(0, end + 1),
        [20, 270.63],
        ...quad.slice(south),
        ...quad.slice(0, south - 1),
        [57.89, 242],
      ];
    if (z === 400.36 && (x === -9.37 || x === 77.64)) return [];
    return [[x, z]];
  });
}

export function artsGround(b, t, data) {
  const floor = outline[0][1];
  const west = floor.findIndex(([x, z]) => x === -21.34 && z === 419.305);
  const east = floor.findIndex(([x, z]) => x === 53.244 && z === 385.671);
  const passage = floor.findIndex(([x, z]) => x === 9.33 && z === 355.791);
  const edge = [
    [20, 310.17],
    [77.64, 310.17],
    [77.64, 400.36],
    [53.244, 400.36],
    ...floor.slice(east, -1),
    ...floor.slice(0, passage + 1),
    [6.898, 355.791],
    [6.898, 350],
    [20, 350],
  ];
  const westWalk = [
    [-26, 350],
    [3.423, 350],
    [3.423, 355.791],
    ...floor.slice(passage + 1, west + 1),
    [-9.37, 419.305],
    [-9.37, 446.34],
    [-26, 446.34],
  ];
  const patch = (points, m = t.path, lift = 0.018) =>
    surface.draw(b, points, m, [], lift);
  const fill = (x, z, u, v, m = t.path, h) =>
    patch(
      [
        [x, z],
        [u, z],
        [u, v],
        [x, v],
      ],
      m,
      h,
    );
  patch(edge, t.grass, -0.018);
  patch(westWalk, t.grass, -0.018);
  // The west walk meets the EV1 garden steps opposite 270. The paths
  // belong to different contours either side of the stair wall.
  patch([
    [-21.985, 350],
    [-19.333, 350],
    [-19.361, 353.224],
    [3.423, 353.317],
    [3.423, 355.791],
    [-17.548, 355.791],
    [-17.548, 357.799],
    [-21.713, 357.799],
    [-23.079, 359.844],
    [-23.222, 386.743],
    [-22.212, 386.947],
    [-21.341, 386.947],
    [-21.341, 389.186],
    [-22.391, 389.186],
    [-22.457, 419.607],
    [-24.867, 421.027],
    [-24.838, 390.011],
    [-25.293, 385.358],
    [-25.3, 361.295],
    [-24.312, 357.279],
    [-22.105, 354.321],
  ]);
  patch([
    [-22.457, 419.607],
    [-21.34, 419.305],
    [-15.387, 419.305],
    [-15.204, 422.279],
    [-10.132, 427.246],
    [-9.37, 427.982],
    [-9.37, 430.268],
    [-13.416, 427.783],
    [-17.302, 423.301],
    [-22.017, 421.998],
    [-24.867, 421.027],
  ]);
  // The broad brick course from AL runs into a curved landing at the Hub.
  patch(
    [
      [21.937, 310.17],
      [25.168, 310.17],
      [25.316, 315.164],
      [26.143, 317.516],
      [27.926, 318.693],
      [31.77, 319.42],
      [47.207, 319.432],
      [47.322, 310.17],
      [54.017, 310.17],
      [54.017, 319.352],
      [77.64, 319.768],
      [77.64, 324.737],
      [70.795, 324.229],
      [64.436, 324.589],
      [51.242, 324.941],
      [51.242, 326.45],
      [45.105, 326.45],
      [45.105, 325.258],
      [35.824, 325.258],
      [33.9, 324.203],
      [30.918, 324.017],
      [28.863, 324.876],
      [27.489, 326.809],
      [27.14, 331.343],
      [27.177, 346.43],
      [29.532, 349.345],
      [32.926, 351.326],
      [36.677, 351.326],
      [36.677, 354.917],
      [35.586, 354.917],
      [35.586, 363.224],
      [35.704, 363.224],
      [35.704, 365.091],
      [26.404, 365.091],
      [26.404, 364.748],
      [26.097, 362.956],
      [24.904, 361.674],
      [23.05, 360.53],
      [21.03, 359.472],
      [19.39, 358.26],
      [18.5, 357.036],
      [18.5, 353.646],
      [13.245, 353.646],
      [13.245, 356.574],
      [9.33, 356.574],
      [9.33, 355.791],
      [6.898, 355.791],
      [6.898, 353.197],
      [10.936, 352.974],
      [11.95, 350],
      [13.781, 350],
      [14.223, 350.981],
      [17.272, 350.537],
      [20, 348.036],
      [20, 345.612],
      [22.106, 343.791],
      [22.001, 332.042],
    ],
    t.pavers,
  );
  fill(75.522, 351.155, 77.64, 355.236, t.path);
  // The service court ends at a raised apron with a narrow side ramp.
  patch(
    [
      [54.401, 400.36],
      [54.423, 395.361],
      [55.856, 392.976],
      [55.942, 385.698],
      [64.878, 385.698],
      [68.054, 387.046],
      [69.828, 389.845],
      [70.346, 393.528],
      [70.445, 400.36],
    ],
    t.road,
    0.012,
  );
  patch([
    [53.244, 400.36],
    [53.244, 385.671],
    [45.161, 385.671],
    [45.161, 365.979],
    [50.973, 365.979],
    [50.973, 366.475],
    [51.899, 367.416],
    [51.836, 378.096],
    [60.854, 378.071],
    [60.851, 381.724],
    [51.859, 381.675],
    [51.859, 384.963],
    [55.954, 384.968],
    [55.856, 392.976],
    [54.423, 395.361],
    [54.401, 400.36],
  ]);
  fill(60.854, 378.071, 69.537, 384.582, t.pavers);
  patch([
    [69.537, 380.818],
    [77.64, 380.467],
    [77.64, 384.594],
    [69.537, 384.563],
  ]);
  for (let i = 0; i < 8; i++)
    for (let j = i % 2; j < 6; j += 2)
      fill(
        60.854 + i * 1.085,
        378.071 + j * 1.085,
        61.939 + i * 1.085,
        379.156 + j * 1.085,
        t.path,
        0.031,
      );
  for (const x of [56.061, 58.736, 61.391, 64.084])
    fill(x, 386.132, x + 0.087, 391.563, t.path, 0.037);
  fill(56.061, 386.132, 64.172, 386.225, t.path, 0.037);
  // The three slim roof lights behind the raised court.
  for (let i = 0; i < 3; i++) {
    const z = 371.164 + i * 1.977,
      y = artsGrade(61.838, z);
    b.box(61.838, y + 0.184, z, 4.467, 0.406, 1.909, 0x888680);
    b.box(61.838, y + 0.42, z, 4.248, 0.117, 1.687, 0x667a81);
    b.walls
      .between(y - 0.49, y + 0.581)
      .add([60.614, z], [63.062, z], 0.947, false);
  }
  drawLectureCourt(b, t);
  data.trees = data.trees.filter(
    ([x, z]) => z < 270.63 || artsGrade(x, z) === undefined,
  );
  for (const [x, z, size, angle] of [
    [29.789, 330.622, 6.13, 0.46],
    [29.873, 338.618, 6.44, 0.15],
    [29.342, 345.896, 5.796, 0.619],
    [69.957, 390.853, 7.292, 0.28],
    [73.217, 397.161, 7.891, 0.49],
    [72.443, 386.581, 6.461, 0.658],
    [-17.661, 428.149, 7.118, 0.199],
    [-13.431, 432.732, 5.376, 0.343],
  ])
    data.trees.push([x, z, 1, size / 10, angle]);
}

// The quad has a low west court, a stepped centre and a high promenade.
// Use the same outer edge for both the apron mesh and the walking surface.
const eastRows = sections.map(([z]) => z).filter((z) => z >= 242 && z < 310.17);
export const rise = surveySurface(
  [57.89, 63.02, 68.477, 73.462, 77.64],
  [...eastRows.filter((z) => z < 270.63), 264.618, 270.63]
    .sort((a, b) => a - b)
    .map((z) => {
      const edge = southGrade(77.64, z),
        h = quadY(57.89, z);
      return [
        z,
        h,
        h * 0.84 + edge * 0.16,
        h * 0.46 + edge * 0.54,
        h * 0.123 + edge * 0.877,
        edge,
      ];
    }),
);
const stations = [
  ...new Set([
    ...columns.filter((x) => x >= 20),
    30.82,
    31.685,
    33.209,
    46.313,
    48.656,
    53.528,
    57.89,
    63.02,
    68.477,
    73.462,
  ]),
].sort((a, b) => a - b);
const court = surveySurface(
  stations,
  [
    270.63,
    ...eastRows.filter((z) => z > 270.63),
    273.187,
    283.594,
    297.507,
    307.914,
    308.868,
    310.17,
  ]
    .sort((a, b) => a - b)
    .map((z) => [
      z,
      ...stations.map((x) => {
        if (z === 310.17) return surface.height(x, z);
        if (x === 77.64) return southGrade(x, z);
        if (z === 270.63)
          return x <= 57.89 ? lectureApron(x) : rise.height(x, z);
        if (x === 20) return 0;
        if (x < 25) return z < 298 ? 0.417 : 0.452;
        if (x < 30) return z < 282 ? 0.461 : 0.535;
        if (x < 35) return z < 282 ? 0.698 : z < 299 ? 0.772 : 0.838;
        if (x < 46) return 0.816 + 0.061 * (x - 35);
        if (x <= 56.04) return 1.639;
        if (x <= 62) return 1.748;
        return z < 286 ? 1.856 : 1.806;
      }),
    ]),
);
function drawLectureCourt(b, t) {
  rise.draw(b, rise.cut, t.path);
  court.draw(b, court.cut, t.grass, [lecture[1][1]], -0.018);
  function walk(x, z, u, v, finish = t.path) {
    court.draw(
      b,
      [
        [x, z],
        [u, z],
        [u, v],
        [x, v],
      ],
      finish,
      [],
      0.018,
    );
  }
  walk(21.937, 270.63, 25.168, 310.17, t.pavers);
  walk(25.168, 286.823, 33.209, 294.216);
  walk(30.882, 283.594, 33.209, 286.823);
  walk(30.882, 294.216, 33.209, 297.507);
  walk(47.322, 270.63, 54.017, 272.233);
  walk(48.656, 272.233, 53.528, 273.187);
  walk(48.656, 307.914, 53.528, 308.868);
  walk(47.322, 308.868, 54.017, 310.17);
  walk(74.799, 270.63, 77.64, 310.17);
}
