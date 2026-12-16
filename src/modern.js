import { plate, partitions, office, stepGuard, sign } from "./health-detail";
import { textures as t } from "./build";
import { insetRun } from "./plan.js";
import { staircase } from "./staircase";
import { stairEdges } from "./levels.js";
import {
  modernDoors,
  modernLevels,
  mLow,
  mHigh,
  mCore,
  mStairs,
  mLanding,
  mVoids,
  theatreFront,
  galleries,
  artsTunnel,
} from "./modern-floor.js";
import { theatre } from "./modern-theatre";
import { modernFurniture } from "./modern-furniture";

const [one, two, three] = modernLevels;
const N = Math.PI,
  E = N / 2,
  W = -E,
  S = 0;
function staff(b, y, a, x, z, n) {
  office(
    b,
    x + 0.08 * Math.sin(a),
    y,
    z + 0.08 * Math.cos(a),
    a,
    String(n),
    0.938,
    0xb18767,
  );
}
function lower(b) {
  plate(b, mLow, one, [], 0.213);
  plate(b, theatreFront, one, [], 0.213);
  const { x, z, line } = partitions(b, modernDoors, one, two - 0.254);
  for (let i = 0; i < mLow.length; i++) {
    const a = mLow[i],
      c = mLow[(i + 1) % mLow.length];
    if (i === 13) continue;
    if (i === 2) {
      z(273.908, -14.235, 0.005, null);
      z(273.908, 1.967, 2.422, null);
      continue;
    }
    line(a, c, null);
  }
  z(240.174, -33.849, -15.56, null);
  z(249.352, -33.849, -15.577, null);
  // 120 passes the lower washrooms and opens under the stair to 203.
  z(243.101, -33.817, -18.28);
  x(-18.301, 243.109, 249.358);
  for (const [i, n] of [119, 119, 119, 118].entries())
    staff(b, one, N, -29.633 + i * 3.242, 243.101, n);
  x(-7.231, 215.716, 224.477);
  z(224.468, -12.351, -7.221);
  z(226.774, -14.214, -7.221);
  x(-7.231, 226.764, 238.079);
  z(239.584, -15.49, -7.238);
  x(-4.49, 229.477, 241.872);
  z(229.477, -4.483, 2.202);
  z(239.364, -4.49, 2.232);
  z(243.565, -4.494, 2.162);
  x(-4.49, 243.567, 262.683);
  z(254.221, -4.49, 2.147);
  z(262.628, -4.49, 2.167);
  z(252.071, -4.479, 2.157);
  staff(b, one, W, -4.49, 245.181, "110A");
  staff(b, one, W, -4.49, 248.132, 110);
  z(243.735, -12.24, -7.231);
  x(-7.231, 242.124, 255.522);
  z(246.925, -12.242, -8.454);
  z(249.277, -9.741, -7.231);
  line([-10.466, 249.884], [-9.741, 249.277]);
  z(249.884, -14.188, -10.466);
  z(254.323, -14.12, -7.246);
  x(-10.476, 249.814, 254.367);
  z(256.468, -11.806, -7.231);
  x(-7.231, 256.429, 262.576);
  x(-11.806, 256.412, 262.613);
  staff(b, one, E, -7.231, 259.363, 105);
  x(-7.231, 265.064, 270.361);
  z(265.064, -12.195, -7.21);
  z(270.356, -14.159, -7.142);
  staff(b, one, E, -7.231, 269.068, "108C");
  // Central vestibules. The upper return is tucked behind the elevator.
  x(-12.269, 219.384, 224.489);
  z(219.413, -15.54, -12.214);
  x(-12.243, 243.127, 249.855);
  z(249.262, -15.558, -12.224);
  x(-12.228, 265.132, 270.332);
  z(270.271, -15.484, -12.223);
  z(237.506, -15.49, -12.207);
  x(-12.207, 237.418, 239.566);
  staff(b, one, S, -13.816, 239.498, "LIFT");
}
function upper(b, i, y, h) {
  const top = i === 3;
  const { x, z, line } = partitions(b, modernDoors, y, h);
  plate(b, mHigh, y, top ? [...mCore, mVoids] : mCore, 0.254);
  z(213.984, -15.667, 3.966, null);
  z(275.584, -15.667, 3.966, null);
  if (top) {
    x(3.968, 213.986, 275.581, null);
    x(-15.668, 213.98, 275.585, null);
    for (let j = 0; j < 4; j++)
      stepGuard(b, mVoids[j], mVoids[(j + 1) % 4], y, y, true);
  } else {
    x(-15.668, 213.984, 240.174, null);
    x(-15.668, 249.352, 275.584, null);
    x(3.968, 213.984, 240.162, null);
    x(3.968, 249.426, 275.584, null);
    // Nested glazed 201 entrance beside two pairs of stone pillars.
    x(2.512, 240.485, 249.07, null);
    x(0.596, 240.476, 249.076, "glass");
    z(240.474, 0.603, 3.966);
    z(249.074, 0.604, 3.966);
    for (const X of [-9.829, -1.824])
      for (const Z of [242.218, 247.392]) {
        b.box(X, y + 3.649, Z, 0.359, 7.311, 0.359, 0xbcb5aa);
        b.walls.between(y - 0.16, 8.1).add([X, Z], [X, Z], 0.192);
      }
    plate(b, galleries, two, [], 0.253);
    z(240.174, -33.849, -15.667, null);
    z(249.352, -33.849, -15.667, null);
    z(243.75, -33.736, -15.671);
    for (const [j, n] of [257, 257, 256, 254, 253].entries())
      staff(b, y, N, -31.852 + j * 3.49, 243.751, n);
  }
  // Office corridors wrap the west and east edges of both upper plans.
  z(219.621, -15.462, 3.839);
  z(269.954, -15.492, 3.79);
  const left = top
    ? [
        -49, 340, 341, 342, 343, 344, 346, 347, 304, 305, 306, 307, 308, 309,
        310,
      ]
    : [-49, 238, 239, 240, 241, 243, 205, 206, 207, 208, 209, 210];
  for (const [a, c] of [
    [219.618, 223.217],
    [224.835, 237.535],
    [237.539, 239.608],
    [245.317, 249.917],
    [249.934, 264.714],
    [266.351, 269.956],
  ])
    x(-12.098, a, c);
  z(237.552, -15.591, -12.071);
  z(239.594, -15.587, -12.117);
  z(249.926, -15.55, -12.084);
  z(264.658, -15.503, -12.105);
  if (top) x(-12.091, 241.32, 244.719);
  for (const j of [0, 1, 2, 3, 4])
    staff(b, y, E, -12.098, 225.421 + j * 2.685, left[j + 1]);
  for (let j = 0; j < (top ? 7 : 6); j++)
    staff(
      b,
      y,
      E,
      -12.098,
      250.883 + j * (top ? 2.134 : 2.493),
      j + (top ? 304 : 205),
    );
  // The north and south offices close off the two lengthwise
  // corridors. 231 and 333 open on the east return, below.
  for (const [j, x] of [-11.451, -8.978, -6.294, -3.923, -0.954].entries())
    staff(b, y, S, x, 219.621, (top ? 338 : 236) - j);
  for (const [j, x] of [-11.159, -9.029, -6.392, -2.873, -0.375].entries())
    staff(b, y, N, x, 269.954, (top ? 311 : 212) + j);
  for (const [a, c] of [
    [219.63, 240.091],
    [249.565, 269.916],
  ])
    x(0.326, a, c);
  if (top) x(0.326, 240.1, 249.565);
  for (let j = 0; j < 8; j++) {
    staff(b, y, W, 0.326, 221.796 + j * 2.337, (top ? 333 : 231) - j);
    if (top || j < 6)
      staff(
        b,
        y,
        W,
        0.326,
        250.684 + j * (top ? 2.392 : 3.382),
        (top ? 323 : 222) - j,
      );
  }
  if (top) staff(b, y, W, 0.326, 244.33, 325);
  z(221.635, -10.157, -1.699);
  z(229.741, -10.15, -1.683);
  x(-10.15, 221.634, 239.913);
  x(-1.689, 221.627, 239.928);
  z(240.018, -10.161, -1.658);
  z(249.601, -10.151, -1.692);
  x(-10.15, 249.576, 267.928);
  x(-1.689, 249.576, 267.914);
  z(267.945, -10.142, -1.679);
  if (top) {
    z(260.208, -10.137, -1.661);
    staff(b, y, E, -1.689, 253.092, "303A");
    staff(b, y, E, -1.689, 263.16, 353);
  } else {
    z(257.926, -10.147, -1.718);
    z(262.834, -10.15, -6.286);
    x(-6.296, 262.812, 267.971);
    staff(b, y, W, -10.15, 265.446, "245B");
  }
  staff(b, y, E, -1.681, 223.45, top ? 356 : 249);
  staff(b, y, S, -13.799, 239.595, "LIFT");
}
function tunnel(b) {
  // Keep each mouth open. The short bend aligns the lower floor of ML
  // with 149 at EV1. Arts Lecture Hall owns 002 eastward from x=28.
  const ceiling = one + 2.446;
  plate(b, artsTunnel, one, [], 0.159);
  b.floor(artsTunnel, ceiling, t.painted, [], true);
  b.floor(artsTunnel, ceiling + 0.129, t.stone);
  for (let i = 0; i < artsTunnel.length; i++) {
    if (i === 0 || i === 4 || i === 7) continue;
    const a = artsTunnel[i],
      d = artsTunnel[(i + 1) % artsTunnel.length];
    b.line(a, d, one + 1.26, 0.13, 2.52, 0xe3dfd6);
    b.line(...insetRun(a, d, 0.003), one + 0.113, 0.164, 0.199, 0x554536);
    b.line(...insetRun(a, d, 0.004), one + 1.11, 0.159, 0.041, 0x966c43);
    b.walls.between(one - 0.17, ceiling - 0.36).add(a, d, 0.071);
  }
  for (const [x, z, a] of [
    [1.101, 276.176, 0],
    [2.52, 282.463, 0],
    [2.812, 287.716, 0],
    [2.812, 293.561, 0],
    [2.812, 298.516, 0],
    [2.812, 303.389, 0],
    [7.616, 290.558, E],
    [13.041, 290.558, E],
    [18.381, 290.558, E],
    [23.64, 290.558, E],
  ]) {
    b.box(
      x,
      ceiling - 0.076,
      z,
      0.316,
      0.101,
      1.713,
      0xf3f1dc,
      a,
      0,
      0,
      t.sidelight,
    );
  }
  sign(b, 1.942, one + 1.758, 290.558, E, "ML   ·   EV1", 1.19);
  sign(b, 4.916, one + 1.828, 289.617, S, "Arts Lecture Hall   →", 1.67);
  sign(b, 2.81, one + 2.578, 305.887, N, "EV1  ·  149", 1.091);
}
export function modernLanguages(b) {
  lower(b);
  upper(b, 2, two, three - 0.254);
  upper(b, 3, three, 8.128);
  tunnel(b);
  theatre(b);
  for (const f of mStairs) {
    staircase(b, f);
    stairEdges(b.walls, f, false);
  }
  for (const l of mLanding) plate(b, l.q, l.y, [], 0.184);
  modernFurniture(b);
}
