import { MeshStandardMaterial } from "three";
import { canvas, PI, textures as t } from "./build";
import { axes } from "./plan";
import { eastPlate, mainLevel, flock, loungeSteps } from "./student-floor";
import { rectangle } from "./student-market";
import { chalk, frame, taskLight, spot, white } from "./student-room";
import { tiledBrick, noticeboard, sortingStation } from "./student-displays";

const side = PI / 2,
  rise = mainLevel - flock;
const ash = 0x986844;
const support = 0x2e2829;
function room(b, l, n, r, s, height, finish) {
  b.box((l + r) / 2, height / 2, (n + s) / 2, r - l, height, s - n, finish);
  b.walls.rect((l + r) / 2, (n + s) / 2, r - l, s - n);
}

// The two entries have a top landing in the Great Hall. A pair of
// varnished folding screens stack to the sides, with the recessed
// handrails, document frames and charcoal brick continuing down.
function passage(b, f) {
  const { width, run, steps } = f,
    [start, v] = f.at(0, 0);
  const d = run / steps,
    fill = 0x967f6e,
    brick = tiledBrick("#444242");
  for (let i = 0; i < steps; i++) {
    const h = f.surface(i * d) - flock,
      [x, z] = f.at((i + 0.5) * d, 0);
    b.box(x, h / 2 - 0.012, z, d, h + 0.024, width, fill);
    b.box(x + d / 2 - 0.034, h + 0.005, z, 0.051, 0.012, width - 0.012, 0xd7d2bc);
  }
  const top = 3.982;
  b.box(
    start + 0.093,
    (top + 4.966) / 2,
    v,
    0.321,
    4.966 - top,
    width + 0.167,
    0x554437,
  );
  b.box(start + 0.138, top - 0.032, v, 0.239, 0.061, width - 0.027, 0xd8d5cb);
  b.box(start - 0.32, 4.093, v, 0.631, 0.119, width + 0.19, 0x664732);
  for (let j = 0; j < 6; j++)
    b.box(
      start - 0.601 + 0.108 * j,
      4.032,
      v,
      0.016,
      0.014,
      width + 0.185,
      0x39251d,
    );
  spot(b, start - 0.354, 3.993, v);
  for (const s of [-1, 1]) {
    const z = v + s * width * 0.5;
    const at = (h) => [start + 0.165, h, z - 0.108 * s];
    const a = [start + 0.031, z],
      c = [start + run + 0.31, z];
    b.wall(s < 0 ? a : c, s < 0 ? c : a, 0, 4.49, brick);
    b.box(start + 0.021, 2.54, z + 0.034 * s, 0.137, 2.857, 0.091, 0x774931);
    for (let i = 0; i < 5; i++)
      b.box(
        start - 0.076 + 0.075 * i,
        2.535,
        z - s * 0.047,
        0.078,
        2.856,
        0.157,
        ash,
        i % 2 ? 0.531 : -0.531,
      );
    for (const h of [rise + 0.146, rise + 1.039, top - 0.416])
      b.box(start - 0.136, h, z - s * 0.071, 0.052, 0.15, 0.052, 0xb5ada1);
    b.tube(
      at(rise + 0.911),
      [start + run + 0.151, 0.926, z - 0.108 * s],
      0.089,
      support,
    );
    for (const i of [0.079, 0.527, 0.94]) {
      const x = start + i * run + 0.126;
      b.box(
        x,
        rise * (1 - i) + 0.924,
        z - s * 0.059,
        0.146,
        0.137,
        0.141,
        frame,
      );
    }
    if (s < 0) {
      for (let i = 0; i < 4; i++) {
        const x = start + 0.502 + i * 0.559,
          y = rise + 1.839 - i * 0.316;
        b.box(x, y, z + 0.023, 0.356, 0.467, 0.035, 0x211f20);
        b.box(x, y, z + 0.047, 0.301, 0.413, 0.016, 0xe0d8c7);
      }
    }
  }
  const labelV = v + 1.128;
  b.box(14.692, rise + 1.391, labelV, 0.584, 2.781, 0.181, 0x915d47);
  b.wall(
    [14.392, labelV - 0.091],
    [14.392, labelV + 0.091],
    rise,
    2.782,
    t.brick,
  );
  b.sign(14.378, rise + 1.571, labelV, 0.29, 0.379, -side, "1123", "#475666");
  b.panel(
    14.781,
    rise + 1.486,
    v - 0.897,
    0.375,
    0.662,
    -side,
    (g, w, h) => {
      g.fillStyle = "#fff1d8";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#ad3527";
      g.textAlign = "center";
      g.font = "900 " + 0.17 * w + "px Arial";
      g.fillText("MENU", w * 0.5, 0.146 * h);
      for (const [i, line] of [
        "SMASH BURGER",
        "WAFFLE FRIES",
        "COMBOS",
        "ORDER & PAY →",
      ].entries()) {
        const y = 0.278 + 0.197 * i;
        g.fillStyle = "#a93525";
        g.font = "900 " + 0.082 * w + "px Arial";
        g.fillText(line, w * 0.489, y * h, 0.93 * w);
        if (i < 3)
          for (let d = 0; d < 3; d++) {
            g.fillStyle = "#3e332d";
            g.fillRect(
              w * 0.177,
              h * (y + 0.034 + 0.029 * d),
              w * (0.63 - 0.1 * (d % 2)),
              h * 0.009,
            );
          }
      }
    },
    160,
  );
}

// The Wing 1123 photo shows ebonized slat backs and broad square tops.
// A stool needs open space below the seat, including between the rungs.
function highSeat(b, x, z, a) {
  const { point } = axes(x, z, a);
  const slat = (u, y, v, w, h, d, c) => {
    const [X, Z] = point(u, v);
    b.box(X, y, Z, w, h, d, c, a);
  };
  slat(0, 0.745, 0, 0.446, 0.053, 0.443, 0x71412a);
  for (const s of [-1, 1]) {
    slat(0.194 * s, 0.362, 0.186, 0.038, 0.724, 0.041, support);
    slat(0.194 * s, 0.586, -0.185, 0.038, 1.172, 0.041, support);
    slat(0.194 * s, 0.281, 0, 0.026, 0.032, 0.349, support);
    slat(0, 0.233, s * 0.186, 0.364, 0.034, 0.029, support);
  }
  slat(0, 1.147, -0.185, 0.449, 0.068, 0.045, support);
  for (const u of [-0.097, 0, 0.097])
    slat(u, 0.949, -0.185, 0.024, 0.359, 0.025, support);
}
function highTable(b, x, z, count) {
  const span = count * 0.686,
    top = 1.029;
  b.box(x, top - 0.052, z, span + 0.023, 0.097, 1.121, ash);
  b.box(x, top, z, span, 0.04, 1.101, 0x403d37);
  for (const s of [-1, 1]) {
    for (const d of [-0.39, 0.39])
      b.box(
        x + s * (span / 2 - 0.138),
        0.477,
        z + d,
        0.07,
        0.954,
        0.067,
        support,
      );
    for (let j = 0; j < count; j++)
      highSeat(
        b,
        x + (j + 0.5 - count * 0.5) * 0.686,
        z + s * 0.768,
        s === 1 ? PI : 0,
      );
    b.box(x, 0.209, z + s * 0.517, span - 0.246, 0.026, 0.035, 0xaba39a);
  }
  b.walls.rect(x, z, span, 1.96, false);
  b.contact(x, z, span + 1.227, 3.803, 0.041);
}
// Closed service entries are opaque artwork flush to their walls. The
// dedicated sheet includes the frames, room numbers, levers and plates.
function serviceDoors(b) {
  const doors = [
    [14.978, -9.176, 1.044, -side, "1529", rise],
    [14.978, 10.138, 1.037, -side, "1533", rise],
    [20.634, -2.713, 1.027, side, "1812"],
    [20.634, 3.543, 1.027, side, "1813"],
    [18.833, 11.759, 1.031, side, "1817"],
    [18.709, -14.35, 0.948, side, "1816"],
    [22.889, 8.462, 1.031, -side, "1127"],
    [21.696, 10.429, 1.171, PI, "1126"],
    [32.693, 3.068, 1.081, PI, "1123B"],
    [17.243, 24.614, 1.093, PI, "1124B"],
  ];
  const map = canvas(640, 512, (g) => {
    g.fillStyle = "#353337";
    g.fillRect(0, 0, 640, 512);
    for (const [i, d] of doors.entries()) {
      g.save();
      g.translate((i % 5) * 128, i < 5 ? 0 : 256);
      g.fillStyle =
        i === 6 || i === 7 ? "#bcb3a6" : i === 8 ? "#644e3f" : "#976444";
      g.fillRect(7, 9, 114, 240);
      g.fillStyle = "#3c3834";
      g.fillRect(7, 10, 114, 2);
      g.fillStyle = "#323337";
      g.fillRect(40, 69, 49, 22);
      g.fillStyle = "#fff7df";
      g.font = "bold 13px Arial";
      g.textAlign = "center";
      g.fillText(d[4], 64, 84, 46);
      if (i === 2 || i === 3) {
        g.fillStyle = "#20415f";
        g.fillRect(48, 98, 32, 29);
        g.fillStyle = "#fff";
        g.fillText("WC", 64, 117);
      }
      g.fillStyle = "#888782";
      g.fillRect(9, 218, 110, 26);
      g.fillRect(102, 132, 11, 22);
      g.fillStyle = "#d5d2c9";
      g.fillRect(87, 141, 24, 4);
      g.restore();
    }
  });
  const finish = new MeshStandardMaterial({
    map,
    roughness: 0.81,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -6,
  });
  for (const [i, [x, z, w, a, , y = 0]] of doors.entries()) {
    const { point } = axes(x, z, a),
      [l, n] = point(-w / 2, 0),
      [r, s] = point(w / 2, 0);
    const u = (i % 5) * 0.2,
      v = i < 5 ? 0.5 : 0;
    b.face(
      [
        [l, y, n],
        [r, y, s],
        [r, y + 2.299, s],
        [l, y + 2.299, n],
      ],
      finish,
      [
        [u + 0.002, v + 0.002],
        [u + 0.198, v + 0.002],
        [u + 0.198, v + 0.498],
        [u + 0.002, v + 0.498],
      ],
    );
  }
}

function lowerSpine(b) {
  // 1812 / 1813 back onto the hall bulletin wall. Both remain closed.
  // Their plinth drops to the same floor as the passage to 1535.
  b.box(17.806, rise * 0.5, -0.233, 5.656, rise, 13.844, 0xb9ad9b);
  room(b, 14.978, -10.807, 18.662, -7.155, 4.86, 0x62534d);
  room(b, 14.978, -18.217, 18.709, -12.836, 4.87, 0x75695f);
  room(b, 14.978, -23.192, 15.173, -18.217, 4.888, 0x8e6c5c);
  room(b, 14.978, 8.898, 18.833, 12.836, 4.89, 0x745a47);
  room(b, 15.472, 12.836, 18.832, 17.395, 4.669, 0x79644e);
  for (const f of loungeSteps) passage(b, f);
  serviceDoors(b);
  // The remote side of 1535 is lined by locked back-of-house space.
  room(b, 22.889, 6.034, 34.696, 17.475, 4.211, 0xbaa891);
  room(b, 18.829, 10.429, 22.889, 17.475, 4.217, 0xc0a584);
  room(b, 18.831, 8.903, 20.617, 10.429, 4.216, 0xc0a584);
  b.sign(21.667, 2.594, 10.395, 1.692, 0.24, PI, "←  Student Lounge");
  b.panel(
    21.744,
    1.503,
    17.49,
    3.173,
    1.334,
    0,
    (g, w, h) => noticeboard(g, w, h, 7, 3),
    416,
  );
  b.walls.add([14.971, -18.204], [14.971, -12.769]);
  b.walls.add([14.971, -10.874], [14.971, -7.148]);
  b.walls.add([14.971, 8.967], [14.971, 12.832]);
}

function lounge(b) {
  // Long tables sit to one side of the direct route out to the patio.
  // The east service island returns along the short leg in 1123C.
  const floor = t.wood.clone();
  floor.color.set(0xaf7754);
  floor.roughness = 0.309;
  b.floor(rectangle(15.172, -22.903, 29.81, -12.81), 0.012, floor);
  b.floor(rectangle(29.81, -22.903, 33.952, -13.212), 0.012, floor);
  b.floor(rectangle(18.691, -12.81, 29.81, -7.043), 0.012, floor);
  b.floor(rectangle(20.633, -7.043, 33.942, 6.041), 0.012, floor);
  b.box(24.479, 2.488, -23.083, 19.126, 4.976, 0.235, 0xbca986);
  b.walls.add([15.027, -23.083], [33.933, -23.083]);
  // The pair of structural bays carries contrasting teal returns and
  // a continuous light cove, with downlights in the lower soffit.
  b.box(23.991, 3.815, -17.824, 17.87, 0.16, 10.411, 0xd6cec1);
  b.box(24.223, 4.489, -9.85, 10.978, 0.152, 5.671, 0xd9d0bf);
  b.box(27.161, 3.687, -0.446, 13.213, 0.157, 13.482, 0xd9d1c2);
  b.box(21.581, 3.597, 7.983, 2.422, 0.231, 4.842, 0xebe4d2);
  b.box(19.764, 3.425, 8.039, 1.732, 0.13, 2.988, 0xc3bda5);
  for (const z of [-19.297, -7.954]) {
    b.box(23.02, 3.278, z, 14.372, 0.951, 0.381, 0xcde0d9);
    b.box(23.02, 3.759, z, 14.413, 0.104, 0.499, 0x428281);
    b.box(
      23.02,
      3.613,
      z + 0.198,
      14.281,
      0.059,
      0.037,
      0xa4f8ff,
      0,
      0,
      0,
      t.lit,
    );
    for (const x of [18.017, 21.067, 24.078]) {
      b.box(x, 1.629, z, 0.381, 3.231, 1.14, 0x449e9b);
      b.walls.rect(x, z, 0.394, 1.148);
    }
  }
  for (const u of [17.296, 20.421, 23.54, 26.66, 29.774]) {
    for (const v of [-21.633, -16.538, -13.411]) spot(b, u, 3.714, v);
    if (u > 20.54) for (const v of [-5.588, -2.61, 1.044]) spot(b, u, 3.584, v);
  }
  for (const x of [20.223, 23.245, 26.27, 29.304]) spot(b, x, 4.389, -10.451);
  spot(b, 21.561, 3.467, 7.796);
  for (const x of [20.463, 24.166, 27.853]) highTable(b, x, -17.016, 4);
  for (const x of [20.968, 25.363]) highTable(b, x, -21.047, 4);
  highTable(b, 23.868, -4.511, 4);
  highTable(b, 28.133, -4.511, 4);
  for (const x of [24.731, 28.256]) {
    b.box(x, 1.467, -22.934, 1.831, 1.536, 0.092, x < 26 ? 0x4d825d : 0x954331);
    b.box(x, 1.467, -22.877, 1.559, 1.297, 0.036, 0xe5d7ac);
  }
  // Servery counter and open shelves along 1123C. Brass foot rails match
  // those on the high tables. Keep a clear aisle straight out of 1535.
  b.box(31.781, 0.554, -2.613, 1.04, 1.108, 6.342, 0x855f43);
  b.box(31.78, 1.146, -2.613, 1.264, 0.085, 6.491, 0x3c3931);
  b.box(31.176, 0.228, -2.613, 0.097, 0.064, 6.151, 0xbb9d6b);
  b.walls.rect(31.74, -2.613, 1.169, 6.483);
  b.box(33.545, 0.449, -2.53, 0.673, 0.89, 6.654, 0x9f6943);
  b.box(33.519, 0.936, -2.534, 0.756, 0.084, 6.684, 0xa7a39f);
  b.box(33.746, 1.837, -2.532, 0.092, 1.307, 5.312, 0x44443b);
  for (const h of [1.317, 1.723, 2.129])
    b.box(33.625, h, -2.557, 0.364, 0.036, 5.286, 0xa1724d);
  b.walls.add([33.343, -6.171], [33.343, 0.933]);
  for (let i = 0; i < 5; i++) {
    const z = -5.322 + 1.093 * i;
    highSeat(b, 30.79, z, side);
    b.walls.add([30.787, z], [30.787, z], 0.281, false);
  }
  b.box(29.288, 3.465, 4.58, 11.148, 1.763, 3.059, 0x8a755d);
  room(b, 30.151, 3.068, 34.876, 6.034, 3.514, 0x80583a);
  for (const s of [-1, 1]) {
    const p = [24.841, s < 0 ? -2.389 : 1.026];
    b.box(p[0], 1.863, p[1], 1.062, 3.717, 0.38, 0x76afa8);
    b.walls.rect(p[0], p[1], 1.066, 0.38);
  }
  b.sign(33.765, 1.927, -14.821, 0.698, 0.208, -side, "EXIT", "#a32921");
}

function cafe(b) {
  // The counter on 01 runs across 1124A. Keep both ends of the room
  // connected below it, from the service passage to the east door.
  b.floor(rectangle(18.903, 17.497, 34.836, 28.403), 0.009, t.terrazzo);
  b.box(25.063, 4.386, 22.922, 19.221, 0.142, 10.862, 0xe8e2da);
  b.box(17.061, 4.347, 18.352, 3.149, 0.121, 1.956, chalk);
  b.box(23.64, 4.169, 18.864, 10.937, 0.297, 2.799, 0x734530);
  b.box(25.502, 4.011, 20.501, 11.319, 0.089, 0.193, 0x895d48);
  for (const z of [18.347, 19.128, 19.909])
    b.box(25.502, 3.923, z, 11.321, 0.079, 0.067, 0x573d2f);
  const timber = 0x744631,
    maple = 0xb58960;
  for (const u of [18.187, 21.536, 24.685, 27.991, 31.296]) {
    b.pole(u, 3.657, 24.41, 0.019, 1.424, frame);
    b.pole(u, 2.917, 24.41, 0.347, 0.377, 0x8a3429);
    b.pole(u, 2.717, 24.41, 0.306, 0.034, white, 0, 0, 0, t.lit);
    taskLight(b, u, 4.243, 26.101, 1.86);
    taskLight(b, u, 4.235, 21.867, 1.73);
  }
  for (const u of [18.224, 21.48, 24.713, 31.197]) {
    b.box(u, 2.185, 24.389, 0.328, 4.364, 0.751, 0x937f6c);
    b.box(u, 1.164, 24.39, 0.363, 2.305, 0.789, timber);
    b.walls.rect(u, 24.389, 0.371, 0.79);
  }
  // Waiting line stays behind the aisle to the service corridor.
  for (const z of [21.881, 22.938]) {
    for (const x of [20.025, 23.422]) {
      b.pole(x, 0.533, z, 0.05, 0.923, frame);
      b.pole(x, 0.074, z, 0.342, 0.097, frame);
    }
    b.box(21.722, 0.951, z, 3.396, 0.086, 0.029, 0x9a2821);
    b.walls.add([20.025, z], [23.422, z], 0.064, false);
  }
  b.box(25.597, 3.775, 19.076, 10.613, 0.767, 3.112, 0x754936);
  b.box(25.597, 3.444, 20.683, 10.677, 0.162, 0.156, 0x613923);
  b.box(15.713, 1.284, 22.186, 0.623, 2.553, 1.068, 0x7d5e43);
  b.walls.rect(15.713, 22.186, 0.623, 1.068);
  // Low banquette, condiment stand and coat hooks. The clear bit at the
  // west window is the 1124B return, behind a full-height wall.
  room(b, 15.575, 24.614, 18.747, 28.31, 4.381, 0xa78c70);
  sortingStation(b, 16.121, 23.654, side);
  b.box(32.962, 0.469, 17.998, 2.968, 0.939, 0.884, 0x6a3e2f);
  b.box(32.962, 0.951, 17.994, 3.152, 0.063, 0.896, 0x3f3633);
  b.walls.rect(32.962, 18.024, 3.058, 0.863);
  for (const x of [32.21, 32.681, 33.162]) {
    b.box(x, 1.259, 17.987, 0.374, 0.539, 0.348, 0xaca79d);
    b.box(x, 1.239, 18.162, 0.305, 0.342, 0.049, 0x302a29);
  }
  b.panel(
    33.254,
    2.199,
    17.499,
    1.162,
    1.013,
    0,
    (g, w, h) => {
      g.fillStyle = "#f3eee4";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#a92528";
      g.beginPath();
      g.moveTo(w * 0.404, h * 0.711);
      g.lineTo(w * 0.359, h * 0.303);
      g.lineTo(w * 0.641, h * 0.303);
      g.lineTo(w * 0.596, h * 0.711);
      g.fill();
      g.fillStyle = "#633d2c";
      g.fillRect(0.341 * w, 0.231 * h, 0.318 * w, 0.087 * h);
      g.textAlign = "center";
      g.fillStyle = "#fff9e5";
      g.font = "italic bold " + h * 0.091 + "px Georgia";
      g.fillText("Tims", 0.5 * w, 0.534 * h);
      g.fillStyle = "#932227";
      g.font = "900 " + h * 0.107 + "px Arial";
      g.fillText("ALWAYS FRESH", 0.5 * w, 0.892 * h, 0.94 * w);
    },
    180,
  );
  // Low stools set back from the outer panes on the ring-road side.
  b.box(26.472, 0.931, 27.803, 13.776, 0.101, 0.695, maple);
  b.box(26.472, 0.854, 28.108, 13.771, 0.213, 0.069, timber);
  b.walls.add([19.717, 27.674], [33.239, 27.674], 0.247, false);
  for (let i = 0; i < 14; i++) {
    const x = 20.284 + i * 0.957;
    b.pole(x, 0.311, 27.117, 0.088, 0.601, frame);
    b.pole(x, 0.651, 27.117, 0.369, 0.102, timber);
    b.pole(x, 0.064, 27.117, 0.303, 0.062, frame);
  }
  for (const x of [19.862, 23.115, 26.349, 29.575, 32.789])
    b.box(x, 0.463, 27.766, 0.063, 0.917, 0.393, timber);
  b.walls.add([20.164, 27.119], [32.813, 27.119], 0.187, false);
  b.sign(34.715, 2.308, 20.326, 0.602, 0.243, -side, "EXIT", "#a32921");
}

export function dining(hall) {
  const b = hall.raised(flock - mainLevel);
  b.floor(eastPlate, 0, t.quartz);
  lowerSpine(b);
  lounge(b);
  cafe(b);
}
