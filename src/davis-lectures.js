import { roomFront } from "./interior-jambs";
import * as T from "three";
import { Build, PI, textures as t } from "./build";
import { pane, vinyl } from "./door-joinery";
import { lectureSteps, teachingBanks } from "./davis-lecture-banks";
import {
  theatres,
  axis,
  floor01,
  apron,
  upperSide,
  stage,
  ceiling,
  strips,
  wing,
  ft,
} from "./davis-lecture-floor";

const red = 0x892531,
  navy = 0x182e45,
  grey = 0x898786,
  silver = 0xb7b4aa;
const black = 0x25272b;
const wallFinish = new T.MeshStandardMaterial({
  color: 0xc2beb5,
  side: T.DoubleSide,
});
let face;
function clock() {
  return (face ??= vinyl(128, 128, (g) => {
    g.translate(64, 64);
    g.fillStyle = "#ece9e4";
    g.beginPath();
    g.arc(0, 0, 63, 0, 2 * PI);
    g.fill();
    g.fillStyle = "#171718";
    g.textAlign = "center";
    g.font = "bold 13px Arial";
    for (let k = 1; k <= 12; k++) {
      const a = (k * PI) / 6;
      g.fillText(String(k), 47 * Math.sin(a), -47 * Math.cos(a) + 4);
    }
    g.rotate(-0.75);
    g.fillRect(-2, -31, 4, 35);
    g.rotate(2.746);
    g.fillRect(-1, -43, 2, 45);
  }));
}
const deckFinish = new T.MeshStandardMaterial({
  color: 0x183e3e,
  side: T.DoubleSide,
});

function vestibules(b, h) {
  const back = -h.porch;
  // One recessed entrance at each end of the AV booth. The innermost
  // turn opens directly into the high rear landing of the theatre.
  b.floor(
    [
      [back, -apron],
      [0, -apron],
      [0, apron],
      [back, apron],
    ],
    floor01,
    t.broadloom,
  );
  b.box(back / 2, 2.923, 0, -back, 0.065, apron * 2, 0x494a4c);
  b.box(0.022, 0.66, 0, 0.189, 1.32, 5.976, 0x706b70);
  for (const side of [-1, 1]) {
    b.box(0.062, 2.18, 2.903 * side, 0.11, 1.85, 0.176, 0x6d6b70);
    b.box(-0.417, 1.157, side * 1.147, 0.788, 0.066, 1.161, 0x8f8980);
    b.box(-0.545, 1.404, side * 1.147, 0.248, 0.389, 0.665, 0x29292d);
    b.box(-0.513, 1.379, side * 1.147, 0.276, 0.142, 0.309, 0x6a706f);
  }
  b.box(-1.29, 2.001, 0, 0.185, 1.775, 0.062, 0x697174);
  b.box(back + 0.062, 1.464, 0, 0.126, 2.927, 8.54, 0x244972);
  for (const side of [-1, 1]) {
    const v = side * 7.731;
    b.box(0.026, 1.478, v, 0.171, 2.954, 5.883, grey);
    b.box(
      -upperSide - 0.089,
      1.458,
      side * 5.354,
      0.178,
      2.92,
      4.734,
      0x264a70,
    );
    b.box(
      -upperSide - 0.202,
      1.579,
      side * 7.228,
      0.038,
      0.206,
      0.526,
      0x15181f,
    );
    b.sign(
      -upperSide - 0.228,
      1.579,
      side * 7.228,
      0.495,
      0.18,
      -PI / 2,
      "DC " + h.room,
      "#14171d",
    );
    b.box(-upperSide + 0.011, 1.447, side * 3.862, 0.025, 2.894, 1.745, red);
    b.box(-upperSide / 2, 1.456, side * 2.953, upperSide, 2.912, 0.069, red);
    b.box(
      (back - upperSide) / 2,
      1.44525,
      side * 4.269,
      -back - upperSide,
      2.8905,
      0.128,
      0x39546c,
    );
    b.box(-upperSide / 2, 2.832, side * 3.86575, upperSide, 0.115, 1.7775, red);
    b.box(0.144, 1.434, side * 4.796, 0.087, 2.868, 0.173, red);
    b.box(0.144, 1.434, side * 2.942, 0.087, 2.868, 0.174, red);
    b.box(0.144, 2.843, side * 3.868, 0.087, 0.119, 1.695, red);
    b.box(0.158, 2.613, side * 3.953, 0.113, 0.177, 0.321, 0x12745a);
    b.sign(0.218, 2.613, side * 3.953, 0.28, 0.109, PI / 2, "EXIT", "#08715b");
    b.box(
      -upperSide - 0.191,
      0.107,
      side * 5.354,
      0.025,
      0.111,
      4.723,
      0x263446,
    );
    b.box(back - 0.014, 0.105, side * 2.12, 0.029, 0.115, 4.214, 0x263446);
    // Glazed returns face the garden and service court. The real
    // campus remains visible around the brick-red frame.
    const tel = side * (apron - 0.041);
    pane(b, back / 2, 1.46, tel, -back, 2.814, t.atrium, 0xcbd9e3);
    for (const y of [0.132, 2.155, 2.858])
      b.box(back / 2, y, tel, -back, 0.066, 0.108, 0x44535e);
    for (const x of [back + 0.049, back * 0.5, -0.032])
      b.box(x, 1.472, tel, 0.062, 2.838, 0.137, 0x44535e);
    for (const z of [3.766, 5.796, 8.659]) {
      b.box(-1.04, 2.784, side * z, 1.25, 0.068, 0.167, 0x4e5156);
      b.box(
        -1.04,
        2.744,
        side * z,
        1.196,
        0.027,
        0.106,
        0xd7dbde,
        0,
        0,
        0,
        t.sidelight,
      );
    }
  }
}

function shell(b) {
  // Staggered inner side walls. The acoustic plaster and the handrail
  // stay horizontal as the lower concrete reveal follows the slope.
  for (const side of [-1, 1]) {
    const back = side * (wing(0) - 0.118),
      end = side * (wing(18.3) - 0.118);
    b.line([0, back], [18.3, end], -0.522, 0.157, 3.372, 0xb9ad98);
    b.wall([0, back], [18.3, end], 1.155, 2.661, wallFinish);
    b.face(
      [
        [0, 3.816, back],
        [0, ceiling(0), back],
        [18.3, ceiling(18.3), end],
        [18.3, 3.816, end],
      ],
      wallFinish,
      [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
      ],
    );
    // Doors C/D are set in the short diagonals, below the return grilles.
    const diagonal = (v) => [1.866 * v, side * (8.728 + 3.034 * v)];
    const da = PI / 2 + side * Math.atan2(1.866, 3.034);
    const [uDoor, vDoor] = diagonal(0.536);
    const span = Math.hypot(1.866, 3.034) * 0.282;
    for (const [a, c] of [
      [0, 0.395],
      [0.677, 1],
    ])
      b.line(diagonal(a), diagonal(c), 1.1025, 0.18, 2.205, grey);
    b.line(diagonal(0), diagonal(1), 3.9365, 0.18, 3.463, grey);
    roomFront(
      b.raised(floor01),
      uDoor + 0.09 * Math.sin(da),
      vDoor + 0.09 * Math.cos(da),
      da,
      { width: span, paint: navy, frame: 0x53565a, hand: side, kick: false },
    );
    b.line(diagonal(0.302), diagonal(0.77), 3.414, 0.228, 1.27, 0x303238);
    b.line(diagonal(0.535), diagonal(0.542), 3.414, 0.239, 1.27, 0x75787c);
    b.box(0.038, 4.327, side * 6.387, 0.162, 2.855, 7.056, grey);
    b.box(0.137, 1.014, side * 7.797, 0.075, 0.933, 0.883, black);
    b.box(0.181, 1.013, side * 7.797, 0.023, 0.819, 0.741, 0x767671);
    const rail = (u, y) => [u, y, side * (wing(u) - 0.307)];
    b.tube(rail(1.529, 1.028), rail(4.459, 1.028), 0.042, black);
    b.tube(rail(4.459, 1.028), rail(15.464, -1.115), 0.042, black);
    b.tube(rail(15.464, -1.115), rail(16.97, -1.115), 0.042, black);
    for (const u of [
      3.227, 5.596, 7.469, 9.326, 11.168, 13.045, 14.941, 16.139,
    ]) {
      const [x, y, z] = rail(
        u,
        1.028 - Math.max(0, Math.min(11.005, u - 4.459)) * 0.19472,
      );
      b.box(x, y - 0.044, z + side * 0.063, 0.038, 0.118, 0.13, black);
    }
  }
  const l = 18.236;
  b.face(
    [
      [0, ceiling(0), -12.165],
      [l, ceiling(l), -wing(l)],
      [l, ceiling(l), wing(l)],
      [0, ceiling(0), 12.165],
    ],
    deckFinish,
    [
      [0, 0],
      [l, 0],
      [l, 18],
      [0, 24],
    ],
  );
  for (const v of strips) {
    b.box(
      9.044,
      ceiling(9.044) - 0.128,
      v,
      18.02,
      0.209,
      0.181,
      0x373534,
      0,
      0,
      -0.10164,
    );
    b.box(
      9.044,
      ceiling(9.044) - 0.242,
      v,
      17.989,
      0.042,
      0.091,
      0xfaf9f6,
      0,
      0,
      -0.10164,
      t.daylight,
    );
  }
  for (const v of [-5.415, 5.415]) {
    b.pole(
      9.122,
      ceiling(9.122) - 0.261,
      v,
      0.552,
      18.267,
      0x767d7f,
      0,
      0,
      PI / 2 - 0.10164,
      t.zinc,
    );
    for (const x of [2.8, 7.16, 11.52, 15.87]) {
      b.box(
        x,
        ceiling(x) - 0.325,
        v - Math.sign(v) * 0.263,
        0.894,
        0.349,
        0.133,
        0x939696,
        0,
        0,
        -0.10164,
      );
      b.box(
        x,
        ceiling(x) - 0.325,
        v - Math.sign(v) * 0.337,
        0.816,
        0.294,
        0.028,
        0x303435,
        0,
        0,
        -0.10164,
      );
    }
  }
  // Projection glazing, a dark room behind the glass, and the sorting
  // station against the wall underneath it.
  b.box(0.0545, 4.439, 0, 0.169, 2.642, 5.721, grey);
  pane(b, 0.178, 2.217, 0, 5.688, 1.778, t.insideGlass, 0xa5afb2, PI / 2);
  for (const y of [1.328, 3.103])
    b.box(0.168, y, 0, 0.077, 0.058, 5.746, black);
  for (const z of [-2.814, -0.949, 0.949, 2.814])
    b.box(0.164, 2.217, z, 0.066, 1.77, 0.048, black);
  for (const z of [-0.837, -0.28, 0.28, 0.837]) {
    b.box(0.378, 0.524, z, 0.473, 0.941, 0.551, 0x272725);
    b.box(
      0.38,
      1.011,
      z,
      0.481,
      0.107,
      0.548,
      Math.abs(z) < 0.45 ? 0x27518a : 0x494744,
    );
    b.box(0.619, 0.883, z, 0.032, 0.096, 0.271, 0x111311);
  }
}

function teachingWall(b) {
  const m = -PI / 2;
  const light = 0xbab6a9;
  const y = stage;
  // The three sliding boards and the broad projection screen span the
  // central straight section. Two angled wings return to the side walls.
  b.box(18.086, 0.904, 0, 0.152, 6.064, 4.166, light);
  b.box(17.279, 1.764, 0, 0.163, 3.888, 8.84, 0xd6d6d4);
  b.box(17.151, -0.17, 0, 0.113, 0.076, 8.92, 0x94918d);
  for (const [v, width] of [
    [-3.206, 2.373],
    [0, 3.416],
    [3.206, 2.373],
  ]) {
    b.box(17.303, y + 1.329, v, 0.139, 1.176, width, 0x3c4141);
    for (const k of [-1, 1]) {
      b.box(
        17.238,
        y + 1.329,
        v + k * (width / 2 + 0.019),
        0.097,
        1.215,
        0.042,
        silver,
        0,
        0,
        0,
        t.zinc,
      );
      b.box(
        17.218,
        y + 1.329 + k * 0.6,
        v,
        0.132,
        0.036,
        width + 0.064,
        silver,
        0,
        0,
        0,
        t.zinc,
      );
    }
    b.box(17.124, y + 0.729, v, 0.139, 0.043, width + 0.012, 0x99948c);
  }
  for (const side of [-1, 1]) {
    const x = 18.036,
      dz = side * 2.06;
    const w = (a) => [x - 0.19 * a, dz + side * a];
    b.line(w(0), w(6.566), 1.9735, 0.128, 3.849, light);
    for (const [a, c] of [
      [0, 2.851],
      [3.963, 6.566],
    ])
      b.line(w(a), w(c), y + 1.0805, 0.128, 2.161, light);
    b.line(w(2.382), w(6.353), y + 3.364, 0.165, 1.242, 0x364565);
    const [xd, zd] = w(3.407);
    const direction = m - Math.atan(0.19) * side;
    roomFront(
      b.raised(y),
      xd + 0.064 * Math.sin(direction),
      zd + 0.064 * Math.cos(direction),
      direction,
      {
        width: 1.112 * Math.hypot(1, 0.19),
        height: 2.161,
        exit: true,
        inset: 0.261,
        paint: 0x272d34,
        frame: 0x565555,
        metal: 0x89898c,
      },
    );
    b.line(w(2.861), w(3.948), y + 2.179, 0.253, 0.06, 0x948e80);
    const [door, place] = w(3.402);
    b.sign(
      door - 0.145,
      y + 2.325,
      place,
      0.332,
      0.143,
      direction,
      "EXIT",
      "#08715b",
    );
    for (const a of [3.063, 3.744])
      b.box(door - 0.18, y + 0.012, w(a)[1], 0.322, 0.016, 0.071, 0x7b7671);
    const z = side * 7.734;
    b.tube([14.598, y, z], [14.598, y + 1.186, z], 0.046, 0xecac1e);
    b.tube([14.598, y + 1.186, z], [15.809, y + 1.186, z], 0.046, 0xecac1e);
    b.tube([15.809, y + 1.186, z], [15.809, y, z], 0.046, 0xecac1e);
    const u = 10.214;
    const zClock = side * (wing(u) - 0.202);
    const angle = (side === 1 ? PI : 0) + side * 0.206;
    b.pole(u, 1.757, zClock, 0.428, 0.076, black, angle, PI / 2);
    pane(
      b,
      u - 0.011,
      1.757,
      zClock - side * 0.051,
      0.395,
      0.395,
      clock(),
      0xffffff,
      angle,
    );
  }
  b.box(16.237, y + 0.482, -2.012, 0.73, 0.944, 2.466, 0x756e61);
  b.box(16.237, y + 0.977, -2.012, 0.771, 0.064, 2.567, 0xc7beb0);
  b.box(16.237, y + 0.083, -2.012, 0.751, 0.076, 2.502, 0x3b3834);
  b.box(16.434, y + 1.139, -1.145, 0.073, 0.257, 0.415, 0x2a2929, 0, 0, 0.216);
  b.box(16.268, y + 1.036, -1.145, 0.271, 0.057, 0.424, 0x303337);
  b.box(16.097, y + 1.029, -1.711, 0.148, 0.036, 0.286, 0x191916);
  b.box(16.221, y + 1.037, -2.552, 0.245, 0.042, 0.395, 0xb2aea6);
}

function add(world, b, h, range, label) {
  const group = b.finish();
  group.name = "DC " + h.room + label;
  group.position.set(h.x, 0, axis);
  group.rotation.y = h.s === 1 ? 0 : PI;
  group.userData.range = range;
  const [x, z] = ft(h, 8.9, 0);
  group.userData.center = new T.Vector3(x, 0, z);
  group.updateMatrixWorld(true);
  group.traverse((o) => {
    if (o !== group && o.userData.center)
      o.userData.center = o.getWorldPosition(new T.Vector3());
  });
  world.group.add(group);
}
export function lectureHalls(world) {
  for (const h of theatres) {
    const b = new Build(Infinity);
    vestibules(b, h);
    shell(b);
    lectureSteps(b);
    teachingWall(b);
    add(world, b, h, 69, "");
    const rows = new Build(Infinity);
    teachingBanks(rows);
    add(world, rows, h, 23, " · seating");
  }
}
