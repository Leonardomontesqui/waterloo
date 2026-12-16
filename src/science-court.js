import { PI, textures as t } from "./build";
import { axes } from "./plan.js";
import { site } from "./site";
import {
  rampFrame,
  porch,
  drive,
  stairEnd,
  stoneEdge,
  stairDepth,
  sidewalk,
  eastWalk,
  westWalk,
  heightAt,
  driveStations,
  approach,
  plazaOutline,
  bikeLawn,
  treeBed,
} from "./science-court-floor.js";

const curb = 0xb5b2a9,
  ivory = 0xe6e1d6,
  black = 0x202428,
  grey = 0x9aa5a8,
  yellow = 0xf9c929;
const { point, angle } = rampFrame;

function serviceDrive(b) {
  const { box, pole, quad } = site(b, rampFrame);
  const flat = (u, v, y) => {
    const [x, z] = point(u, v);
    return [x, y, z];
  };
  const build = (
    left,
    right,
    north,
    south,
    mat,
    y1,
    y2 = y1,
    y3 = y2,
    y4 = y1,
  ) => {
    const uv = quad(left, right, north, south);
    b.face(
      uv.map(([u, v], i) => flat(u, v, [y1, y2, y3, y4][i])),
      mat,
      mat === t.road || mat === t.herring || mat === t.grass
        ? uv.map((q) => point(...q))
        : uv,
      [0, 2, 1, 0, 3, 2],
    );
  };
  // The driveway falls towards the ticket island. Knit the stone plinth,
  // lawns, dropped curbs and both sidewalks onto the same cross sections.
  const breaks = driveStations;
  for (let j = 1; j < breaks.length; j++) {
    const l = breaks[j - 1],
      r = breaks[j],
      dl = approach(l) * drive,
      dr = approach(r) * drive;
    const wl = approach(l) * sidewalk,
      wr = approach(r) * sidewalk;
    if (l !== stoneEdge)
      build(l, r, 0, stairDepth, t.grass, porch, porch, wr, wl);
    if (l !== stoneEdge) build(l, r, stairDepth, 2.691, t.grass, wl, wr);
    else build(l, r, stairDepth, 2.691, t.path, wl, wr);
    build(l, r, 2.691, eastWalk - 0.066, t.herring, wl, wr);
    build(l, r, eastWalk - 0.075, westWalk + 0.073, t.road, dl, dr);
    build(l, r, westWalk + 0.072, 16.84, t.herring, wl, wr, porch, porch);
    for (const v of [eastWalk, westWalk]) {
      build(l, r, v - 0.091, v + 0.091, t.stone, wl + 0.009, wr + 0.009);
      for (const sign of [-1, 1]) {
        const z = v + sign * 0.091;
        b.face(
          [
            flat(l, z, dl - 0.031),
            flat(r, z, dr - 0.031),
            flat(r, z, wr + 0.009),
            flat(l, z, wl + 0.009),
          ],
          t.stone,
          [
            [l, 0],
            [r, 0],
            [r, 0.137],
            [l, 0.137],
          ],
        );
      }
    }
    if (l < -6.25)
      for (const d of [9.341, 10.75])
        build(l, r, d, d + 0.091, t.line, dl + 0.014, dr + 0.014);
  }
  for (const u of [
    -15.611, -14.586, -13.561, -12.536, -11.511, -10.486, -9.461, -8.436,
    -7.411,
  ]) {
    const low = drive * approach(u),
      high = drive * approach(u + 0.673);
    b.face(
      [
        flat(u, 9.434, low + 0.014),
        flat(u + 0.091, 9.434, low + 0.015),
        flat(u + 0.765, 10.742, high + 0.011),
        flat(u + 0.674, 10.742, high + 0.012),
      ],
      t.line,
      [
        [0, 0],
        [0.08, 0],
        [0.08, 1.39],
        [0, 1.39],
      ],
      [0, 2, 1, 0, 3, 2],
    );
  }
  // Four broad risers. Stanchions terminate at the lower landing.
  const breadth = stairEnd - stoneEdge,
    rise = (porch - sidewalk) / 4;
  for (let i = 0; i < 4; i++) {
    const v = (stairDepth * (i + 0.5)) / 4,
      h = porch - (i + 0.5) * rise;
    box(-0.109, h - 0.032, v, breadth, rise + 0.062, stairDepth * 0.25, curb);
    box(
      -0.109,
      h + rise * 0.5,
      v + 0.162,
      breadth - 0.018,
      0.014,
      0.042,
      ivory,
    );
  }
  for (const u of [stoneEdge + 0.09, -0.109, stairEnd - 0.09]) {
    const start = flat(u, -0.305, porch + 0.941),
      end = flat(u, stairDepth + 0.349, sidewalk + 0.941);
    for (const [v, y] of [
      [-0.277, porch],
      [stairDepth + 0.323, sidewalk],
    ]) {
      pole(u, y + 0.47, v, 0.044, 0.944, grey);
      pole(u, y + 0.045, v, 0.101, 0.089, black);
    }
    b.tube(start, flat(u, 0, porch + 0.941), 0.048, grey);
    b.tube(
      flat(u, 0, porch + 0.941),
      flat(u, stairDepth, sidewalk + 0.941),
      0.048,
      grey,
    );
    b.tube(flat(u, stairDepth, sidewalk + 0.941), end, 0.048, grey);
    b.walls.add(point(u, -0.312), point(u, stairDepth + 0.348), 0.047, false);
  }
  for (const u of [-2.477, 1.96]) {
    pole(u, sidewalk + 0.453, 4.273, 0.149, 0.934, black);
    pole(u, sidewalk + 0.923, 4.273, 0.175, 0.046, black);
    pole(u, sidewalk + 0.746, 4.273, 0.155, 0.038, ivory);
    b.walls.add(point(u, 4.273), point(u, 4.273), 0.078, false);
  }
  // Two lanes and the small raised median at D Lot.
  const modal = drive + 0.143;
  const end = -3.15;
  box(0.124, drive + 0.049, 10.046, 6.459, 0.191, 1.324, curb);
  for (const u of [end, 3.36])
    pole(u, drive + 0.043, 10.046, 1.323, 0.197, curb);
  b.walls.add(point(end, 10.046), point(3.36, 10.046), 0.708, false);
  for (const u of [-2.682, 2.947]) {
    for (const v of [9.648, 10.431]) {
      pole(u, modal + 0.53, v, 0.166, 1.076, yellow);
      pole(u, modal + 0.042, v, 0.233, 0.079, black);
      pole(u, modal + 1.058, v, 0.173, 0.084, yellow);
    }
  }
  for (const [u, v, col] of [
    [-0.807, 9.809, 0x5a7268],
    [0.442, 10.258, 0x989d97],
    [2.174, 9.832, 0xb4bbc1],
    [-1.933, 10.184, 0x646d74],
  ]) {
    box(u, modal + 0.639, v, 0.559, 1.267, 0.462, col);
    box(u, modal + 1.282, v, 0.589, 0.076, 0.483, grey);
    box(u, modal + 0.863, v + 0.238, 0.435, 0.429, 0.028, black);
    box(u, modal + 0.942, v + 0.257, 0.302, 0.111, 0.013, 0x7c9e9c);
    box(u, modal + 0.771, v + 0.269, 0.161, 0.051, 0.039, grey);
  }
  pole(-2.253, modal + 1.603, 10.081, 0.082, 3.21, black);
  box(-2.253, modal + 2.512, 10.081, 0.086, 1.242, 0.743, black);
  const [sx, sz] = point(-2.313, 10.081);
  b.panel(
    sx,
    modal + 2.521,
    sz,
    0.713,
    1.209,
    angle - PI / 2,
    (ctx, w, h) => {
      ctx.fillStyle = "#1f2222";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#f9f6ef";
      ctx.fillRect(8, h * 0.291, w - 16, h * 0.7);
      ctx.font = "bold 72px Arial";
      ctx.fillStyle = "#f1d243";
      ctx.fillText("D Lot", 117, 165);
      ctx.fillStyle = "#2c3032";
      ctx.font = "bold 39px Arial";
      for (const [j, l] of [
        "Visitor parking",
        "Pay at the kiosk",
        "Display your permit",
      ].entries())
        ctx.fillText(l, 48, 351 + j * 155, w - 88);
    },
    412,
  );
  // Pair of dark gratings at the corners of the access lane.
  for (const u of [-14.891, -6.954]) {
    const h = drive * approach(u);
    box(u, h + 0.017, 14.184, 0.68, 0.029, 0.559, 0x673d2e);
    for (const z of [14.081, 14.309])
      for (let i = -4; i <= 4; i++)
        box(u + i * 0.068, h + 0.038, z, 0.04, 0.027, 0.181, 0x231f1a);
  }
  // Tie the walk and carriageway into the corners, leaving the clear
  // path under the glass bridge and around the north wall of Needles Hall.
  const low = (v) => point(-16, v),
    high = (v) => point(11.6, v);
  b.floor(
    [
      high(5.183),
      [-18.671, 63.239],
      [-8.149, 74.997],
      [-4.322, 78.156],
      [6.932, 86.708],
      [8.092, 88.542],
      [2.515, 95.172],
      [-7.061, 84.176],
      [-14.032, 77.636],
      [-18.312, 75.632],
      high(14.643),
    ],
    0.018,
    t.road,
  );
  b.floor(
    [
      high(2.638),
      high(5.24),
      [-18.689, 63.631],
      [-5.784, 75.773],
      [-4.53, 72.446],
      [-17.811, 62.017],
      [-18.401, 60.411],
    ],
    0.028,
    t.herring,
  );
  b.floor(
    [
      high(14.49),
      high(16.84),
      [-19.149, 77.737],
      [-15.631, 80.634],
      [-11.526, 78.421],
      [-15.459, 75.919],
    ],
    0.034,
    t.herring,
  );
  b.floor(
    [
      low(16.84),
      high(16.84),
      [-27.347, 74.949],
      [-37.792, 68.543],
      [-40.435, 67.638],
      [-46.65, 66.917],
      [-49.819, 67.493],
      [-55.31, 71.212],
      [-54.52, 68.96],
      [-53.29, 66.54],
      [-52.17, 64.69],
    ],
    0.035,
    t.herring,
  );
}
function bikeHoop(b, u, v) {
  const path = [
    [-0.351, 0.01],
    [-0.351, 0.706],
    [-0.33, 0.787],
    [-0.259, 0.846],
    [-0.184, 0.861],
    [0.209, 0.861],
    [0.288, 0.836],
    [0.331, 0.784],
    [0.351, 0.706],
    [0.351, 0.01],
  ];
  let prev;
  for (const [du, h] of path) {
    const [x, z] = point(u + du, v),
      p = [x, h + porch, z];
    if (prev) b.tube(prev, p, 0.049, grey);
    prev = p;
  }
  for (const d of [-0.351, 0.351]) {
    const [x, z] = point(u + d, v);
    b.pole(x, porch + 0.026, z, 0.123, 0.043, black);
  }
  b.walls.add(point(u - 0.35, v), point(u + 0.35, v), 0.04, false);
}
function poleSigns(b) {
  const x = -42.927,
    z = 35.219,
    a = -1.021;
  b.box(x, 1.764, z, 0.968, 3.484, 0.217, 0x171918, a);
  const labels = [
    ["B1", "Biology 1"],
    ["B2", "Biology 2"],
    ["STC", "Science Teaching Complex"],
  ];
  for (const r of [a, a + PI]) {
    b.panel(
      x + 0.123 * Math.sin(r),
      1.816,
      z + 0.123 * Math.cos(r),
      0.932,
      3.311,
      r,
      (ctx, w, h) => {
        ctx.scale(w / 512, h / 1820);
        ctx.fillStyle = "#16171a";
        ctx.fillRect(0, 0, 512, 1820);
        ctx.fillStyle = "#f6f3e9";
        ctx.font = "bold 37px Arial";
        ctx.fillText("UNIVERSITY OF", 27, 55);
        ctx.fillText("WATERLOO", 27, 97);
        for (const [j, c] of [
          "#fff791",
          "#ffeb64",
          "#ffdf34",
          "#ffcc03",
        ].entries()) {
          ctx.fillStyle = c;
          ctx.fillRect(j * 128, 119, 128, 17);
        }
        for (const [i, [id, label]] of labels.entries()) {
          const y = 364 + i * 246;
          ctx.fillStyle = "#ffe35c";
          ctx.font = "bold 165px 'Barlow Condensed',sans-serif";
          ctx.fillText(id, 39, y);
          ctx.fillStyle = "#f7f5ef";
          ctx.font = "33px 'Manrope Variable',sans-serif";
          ctx.fillText(label, 41, y + 63, 424);
        }
        for (let y = 1082; y < 1791; y += 16) {
          ctx.fillStyle = "#f6d146";
          ctx.fillRect(0, y, 512, 1.65 + (y - 1082) * 0.017);
        }
      },
      384,
    );
  }
  b.contact(x, z, 2.393, 1.588, 0.071, a);
  b.walls.add([x, z], [x, z], 0.363);
}
export function scienceCourt(b, data) {
  b.floor(plazaOutline, porch, t.herring, [bikeLawn, treeBed]);
  b.floor(bikeLawn, 0.055, t.grass);
  b.floor(treeBed, 0.056, t.grass);
  for (const [i, p] of treeBed.entries())
    b.line(p, treeBed[(i + 1) % treeBed.length], 0.055, 0.093, 0.072, curb);
  for (const [x, z, k, a] of [
    [-41.293, 33.976, 0, 0.427],
    [-32.289, 39.793, 0, 0.398],
    [-37.813, 22.319, 0, 0.472],
    // The mature canopy clears both the service room and the diagonal windows.
    [-25.385, 53.932, 0, 0.21],
    [9.797, 86.436, 0, 0.433],
    [6.631, 105.431, 1, 0.95],
    [-43.193, 76.525, 1, 0.561],
  ]) {
    data.trees.push([x, z, k, a]);
    b.contact(x, z, 4.839, 4.462, 0.071);
  }
  for (const u of [
    -14.947, -13.913, -12.849, -11.769, -10.737, -9.668, -8.606, -7.539, -6.469,
    -5.378, -4.318, -3.241, -2.192,
  ]) {
    bikeHoop(b, u, -1.638);
    b.contact(...point(u, -1.578), 1.954, 3.173, 0.067, angle);
  }
  for (const [a, c] of [
    [-18.87, stoneEdge],
    [stairEnd, 10.946],
  ]) {
    b.walls.add(point(a, -0.12), point(c, -0.12), 0.339, false);
  }
  for (const [x, z, w, d] of [
    [-28.89, 46.899, 5.917, 8.06],
    [-28.721, 28.482, 4.902, 6.981],
    [-29.479, 35.266, 3.087, 3.118],
  ])
    b.contact(x, z, w, d, 0.069);
  poleSigns(b);
  serviceDrive(b);
  details(b);
}

// West verge of Ring Road and the two approaches to the D lot crossing.
function details(b) {
  for (const [x, z, heading] of [
    [-64.159, 48.369, -0.114],
    [-68.821, 91.178, -0.141],
    [-62.162, 15.218, -0.127],
  ]) {
    const { point } = axes(x, z, heading);
    const at = (u, y) => {
      const [a, c] = point(u, 0);
      return [a, y, c];
    };
    const elbow = [
      [0, 0.12],
      [0, 7.585],
      [0.028, 7.915],
      [0.112, 8.142],
      [0.262, 8.387],
      [0.517, 8.534],
      [0.758, 8.607],
      [1.512, 8.714],
      [2.856, 8.814],
    ];
    for (let i = 1; i < elbow.length; i++)
      b.tube(at(...elbow[i - 1]), at(...elbow[i]), 0.152 - 0.007 * i, grey);
    b.pole(x, 0.085, z, 0.538, 0.201, curb);
    b.pole(x, 0.23, z, 0.27, 0.162, grey);
    const [a, c] = point(3.019, 0);
    b.box(a, 8.817, c, 0.747, 0.093, 0.302, grey, heading);
    b.box(a, 8.753, c, 0.518, 0.058, 0.21, ivory, heading);
    b.walls.add([x, z], [x, z], 0.127, false);
  }
  for (const [x, z, a] of [
    [-63.254, 46.931, -3.004],
    [-50.435, 47.086, 1.959],
    [-55.62, 69.89, 0.134],
  ]) {
    b.pole(x, 1.628, z, 0.053, 3.214, grey);
    b.pole(x, 0.132, z, 0.09, 0.199, black);
    b.panel(
      x + 0.039 * Math.sin(a),
      2.833,
      z + 0.039 * Math.cos(a),
      0.786,
      0.786,
      a,
      (g, w, h) => {
        g.scale(w / 300, h / 300);
        for (const [r, c] of [
          [161, "#aaaead"],
          [157, "#a71522"],
          [150, "#f9f6f3"],
          [142, "#a51621"],
        ]) {
          g.beginPath();
          for (let i = 0; i < 8; i++) {
            const ang = PI * (0.125 + i * 0.25);
            g.lineTo(150 + Math.cos(ang) * r, 150 + Math.sin(ang) * r);
          }
          g.closePath();
          g.fillStyle = c;
          g.fill();
        }
        g.textAlign = "center";
        g.fillStyle = "#fff7ed";
        g.font = "bold 99px 'Barlow Condensed',Arial,sans-serif";
        g.fillText("STOP", 150, 184, 243);
      },
      256,
    );
    b.sign(
      x + 0.043 * Math.sin(a),
      2.309,
      z + 0.043 * Math.cos(a),
      0.388,
      0.19,
      a,
      "ALL WAY",
      "#a51820",
    );
    b.walls.add([x, z], [x, z], 0.039, false);
  }
  const angle = -1.705;
  b.box(-54.01, 1.675, 78.879, 1.08, 3.408, 0.247, black, angle);
  b.panel(
    -54.147,
    1.701,
    78.849,
    1.013,
    3.31,
    angle,
    (g, w, h) => {
      g.scale(w / 400, h / 1308);
      g.fillStyle = "#16181a";
      g.fillRect(0, 0, 400, 1308);
      g.fillStyle = "#fff";
      g.font = "bold 35px Arial";
      g.fillText("UNIVERSITY OF", 27, 61);
      g.fillText("WATERLOO", 27, 102);
      g.fillStyle = "#f7cf27";
      g.fillRect(0, 124, 400, 19);
      g.fillStyle = "#fff";
      g.font = "bold 212px Arial";
      g.fillText("D", 41, 405);
      g.fillStyle = "#168152";
      g.beginPath();
      g.arc(200, 613, 156, 0, PI * 2);
      g.fill();
      g.fillStyle = "#fff";
      g.font = "bold 245px Arial";
      g.fillText("P", 116, 694);
      g.font = "bold 48px Arial";
      g.fillText("Visitor", 26, 949);
      g.fillText("parking", 26, 1006);
      g.fillStyle = "#f4d042";
      g.font = "bold 180px Arial";
      g.fillText("→", 42, 1215);
    },
    288,
  );
  b.walls.add([-54.013, 78.879], [-54.013, 78.879], 0.466);
  b.contact(-54.013, 78.879, 2.473, 1.807, 0.04, angle);

  // Keep the bridge pinch point paved right up to the two buildings.
  const service = [
    [-22.675, 69.592],
    [-18.122, 61.238],
    [14.731, 83.91],
    [19.052, 83.873],
    [19.315, 86.872],
    [23.682, 86.831],
    [23.669, 89.512],
    [34.461, 89.574],
    [34.355, 96.418],
    [41.082, 96.536],
    [41.122, 119.321],
    [27.884, 116.642],
    [21.784, 107.731],
    [16.335, 102.371],
    [13.885, 100.131],
    [10.859, 99.573],
    [6.206, 99.172],
    [-4.166, 93.731],
    [-7.553, 89.172],
    [-22.14, 78.989],
  ];
  b.floor(service, 0.016, t.road);
  b.floor(
    [
      [-29.211, 74.045],
      [-24.586, 70.375],
      [-21.942, 72.451],
      [-14.257, 77.136],
      [-14.876, 84.711],
      [-27.495, 75.746],
    ],
    0.032,
    t.herring,
  );
  b.floor(
    [
      [-18.678, 61.991],
      [-18.244, 54.319],
      [-23.481, 54.305],
      point(11.6, 0),
      point(11.6, 5.21),
    ],
    0.027,
    t.grass,
  );
  b.floor(
    [
      [-14.087, 77.135],
      [-5.896, 84.094],
      [-6.61, 87.503],
      [-7.597, 89.229],
      [-22.104, 79.249],
      [-26.966, 74.871],
      [-24.771, 72.942],
    ],
    0.027,
    t.herring,
  );
  b.floor(
    [
      [-17.394, 61.837],
      [14.625, 83.798],
      [13.539, 86.923],
      [4.347, 82.16],
      [-10.906, 71.723],
      [-17.237, 65.793],
    ],
    0.031,
    t.herring,
  );
  const tail = [
    [0.34, 74.93],
    [14.524, 83.916],
    [18.94, 83.99],
    [19.125, 87],
    [21.39, 87.19],
    [21.159, 89.4],
    [20.225, 90.521],
    [18.761, 91.023],
    [15.458, 90.496],
    [10.234, 87.917],
    [4.392, 83.129],
    [3.489, 80.176],
    [-0.987, 77.021],
  ];
  b.floor(tail, 0.046, t.grass);
  for (let i = 5; i <= 12; i++)
    b.line(tail[i - 1], tail[i], 0.079, 0.137, 0.142, curb);
  for (const [x, z] of [
    [17.807, 88.012],
    [12.765, 85.299],
    [7.752, 82.353],
  ])
    b.contact(x, z, 6.662, 4.724, 0.061, -0.57);
  // West-facing D stalls behind the Biology greenhouses.
  for (let j = 0; j <= 6; j++)
    b.line(
      [35.426, 101.266 + j * 2.733],
      [41.185, 101.209 + j * 2.733],
      0.035,
      0.091,
      0.009,
      ivory,
    );
  for (let j = 0; j < 6; j++)
    b.box(40.712, 0.093, 102.516 + j * 2.733, 0.188, 0.134, 1.567, curb);
}
