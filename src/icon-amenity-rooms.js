import { PI, textures as t } from "./build.js";
import { finish, graphite, nickel, plaster, quarter } from "./icon-interior.js";
import { chair, lobbySeat, magazine, pendant, sofa, table, television } from "./icon-furniture.js";
import { print } from "./icon-amenity-finishes.js";

const low = 3.15;

function screen(f, w) {
  const n = Math.ceil(w / 1.309);
  f.block(0, 0, w, 0.109, true);
  f.box(0, 0.053, 0, w, 0.106, 0.111, nickel, t.zinc);
  f.box(0, low - 0.053, 0, w, 0.106, 0.111, nickel, t.zinc);
  f.glass(0, low / 2, 0, w, low - 0.212);
  for (let i = 0; i <= n; i++)
    f.box(
      (w - 0.046) * (i / n - 0.5),
      low / 2,
      0,
      0.046,
      low - 0.212,
      0.086,
      nickel,
      t.zinc,
    );
}

function hearth(b) {
  const f = b.frame(-31.03, -5.019, quarter),
    { stone } = finish();
  f.block(0, 0.261, 3.492, 0.522, true);
  f.box(0, low / 2, 0.165, 3.47, low, 0.33, 0x3e3934);
  const rock = [
    0x858074, 0x595552, 0x766c5d, 0xa79b84, 0xab9f8a, 0x514b47, 0xa49b8d,
  ];
  for (let i = 0; i < 22; i++) {
    const n = 6 + ((i * 3) % 4);
    for (let j = 0; j < n; j++) {
      const d = 0.087 + ((i * 3 + j * 7) % 5) * 0.006;
      f.box(
        ((j + 0.5 - n / 2) * 3.465) / n,
        0.0715 + i * 0.143,
        0.33 + d / 2,
        3.465 / n - 0.007,
        0.14,
        d,
        rock[(i * 5 + j * 3) % 7],
        stone,
      );
    }
  }
  television(f, 0, 2.425, 0.448, 1.566);
  f.box(0, 1.03, 0.47, 1.476, 0.534, 0.06, graphite, t.painted);
  print(b, f, "fire", 0, 1.03, 0.509, 1.379, 0.451);
  f.glass(0, 1.03, 0.517, 1.383, 0.455);
  const back = b.frame(-31.03, -5.019, -quarter);
  for (const x of [-0.863, 0.863])
    for (let i = 0; i < 3; i++) print(b, back, "stone", x, 0.525 + i * 1.05, 0.009, 1.726, 1.05);
  sofa(b, -26.499, -5.019, -quarter);
  for (const s of [-1, 1])
    lobbySeat(b, -28.42, -5.019 + 1.709 * s, s > 0 ? PI : 0);
  table(b, -28.42, -5.019, quarter, 0.953, 1.147);
}

function boardroom(b) {
  screen(b.frame(-26.992, 4.141), 4.978);
  screen(b.frame(-31.297, 4.739, quarter), 1.17);
  screen(b.frame(-31.297, 8.122, quarter), 2.316);
  const f = b.frame(-27.962, 6.432);
  const { oak, leather } = finish();
  f.block(0, 0, 3.52, 1.224);
  f.contact(0, 0, 4.699, 2.086);
  f.box(0, 0.736, 0, 3.52, 0.061, 1.224, 0xefe9de, t.painted);
  for (const s of [-1, 1]) {
    f.box(1.255 * s, 0.353, 0, 0.146, 0.706, 0.893, 0x675249, oak);
    pendant(f, s * 0.82, 0, low, 2.119);
    for (const u of [-1.024, 0, 1.024]) {
      const x = -27.962 + u,
        z = 6.432 + s * 0.976;
      const a = s > 0 ? PI : 0;
      chair(b, x, z, a);
      const c = b.frame(x, z, a);
      for (let j = 0; j < 6; j++)
        c.pad(
          0,
          0.542 + j * 0.061,
          -0.137 - j * 0.012,
          0.431,
          0.062,
          0.065,
          0x282728,
          leather,
          -0.17,
        );
    }
    b.actions.push({
      kind: "study",
      name: "Study in the study room",
      x: -27.962 + s * 2.344,
      z: 6.432,
      reach: 1.378,
    });
  }
  magazine(f, 0.463, 0.767, 0.298, 0x643929);
  magazine(f, -0.873, 0.767, -0.235, 0x435559);
  b.box(-27.865, 1.574, 9.226, 5.996, low - 0.002, 0.098, 0x956342, 0, 0, 0, oak);
  television(b.frame(-27.865, 9.177, PI), 0, 1.539, 0, 1.614);
}

function theatre(b) {
  const { leather, oak } = finish();
  const back = b.frame(9.544, 9.282, PI);
  back.box(
    0,
    (low - 0.166) / 2,
    0.052,
    6.962,
    low - 0.166,
    0.104,
    0x945737,
    oak,
  );
  b.box(9.544, low - 0.083, 5.814, 6.962, 0.166, 6.944, graphite);
  for (const y of [1.431, 2.024])
    back.box(0, y, 0.117, 6.962, 0.042, 0.026, plaster);
  b.box(9.544, 1.481, 2.409, 6.962, 2.962, 0.138, 0x693d2e, 0, 0, 0, oak);
  b.box(9.779, 1.639, 2.525, 3.784, 2.214, 0.094, graphite);
  b.box(9.779, 1.639, 2.585, 3.674, 2.104, 0.026, 0xded8cf);
  b.box(9.544, 2.789, 8.962, 0.391, 0.188, 0.431, plaster);
  b.box(9.544, 2.931, 8.962, 0.127, 0.096, 0.126, nickel);
  for (let i = 0; i < 3; i++) {
    const f = b.frame(9.71, 4.529 + i * 1.743, PI);
    const rise = i * 0.052;
    f.block(0, 0, 3.355, 0.912);
    f.contact(0, 0, 4.411, 1.764);
    f.box(0, 0.107 + rise / 2, 0, 3.316, 0.214 + rise, 0.885, 0x332b2b);
    for (const u of [-1.176, -0.392, 0.392, 1.176]) {
      f.pad(u, 0.342 + rise, 0.098, 0.622, 0.28, 0.728, 0x2b2426, leather);
      f.pad(
        u,
        0.802 + rise,
        -0.304,
        0.718,
        0.939,
        0.217,
        0x342e30,
        leather,
        -0.171,
      );
      f.pad(
        u,
        1.113 + rise,
        -0.236,
        0.497,
        0.222,
        0.183,
        0x382e30,
        leather,
        -0.171,
      );
      f.seat(u, 0.482 + rise, 0.082, 0.872);
    }
    for (const u of [-1.568, -0.784, 0, 0.784, 1.568])
      f.pad(u, 0.427 + rise, 0.064, 0.164, 0.528, 0.82, 0x241d1d, leather);
    for (const u of [-2.242, 2.242])
      b.downlight(9.71 + u, 4.529 + i * 1.743, low - 0.166);
  }
}

function worktop(b, x, z, count, tall) {
  const { oak } = finish(), w = count * 1.071;
  const f = b.frame(x, z), h = tall ? 1.03 : 0.746;
  f.box(0, h, 0.342, w, 0.063, 0.684, 0x85634c, oak);
  f.block(0, 0.341, w, 0.682);
  for (const u of [0.126, w / 2, w - 0.126])
    f.box(u - w / 2, (h - 0.032) / 2, 0.316, 0.086, h - 0.032, 0.62, graphite);
  for (let i = 0; i < count; i++) {
    const u = x + 1.071 * (i + (1 - count) / 2);
    chair(b, u, z + 0.961, PI, tall);
    if (i % 2 === 1) magazine(f, u - x + 0.298, h + 0.032, 0.337, 0x4c585e);
  }
  b.actions.push({ kind: "study", name: "Study in the lounge", x, z: z + 1.637, reach: 1.954 });
}

export function study(b) {
  const { oak } = finish();
  hearth(b);
  worktop(b, -30.041, -8.816, 10, true);
  worktop(b, -29.171, -0.112, 6, false);
  b.partition(-32.534, -0.259, -25.742, -0.113, 0x87614a, low, oak);
  boardroom(b);
  screen(b.frame(-34.392, 4.141), 3.052);
  screen(b.frame(-24.449, 6.721, quarter), 5.102);
  b.box(-33.662, 1.569, 9.191, 4.193, 3.138, 0.163, 0x8e6247, 0, 0, 0, oak);
  const f = b.frame(-33.812, 6.644, quarter);
  f.box(0, 0.742, 0, 2.357, 0.068, 1.078, 0xe3e1d8);
  f.block(0, 0, 2.357, 1.078);
  for (const side of [-1, 1]) {
    f.box(0.989 * side, 0.354, 0, 0.106, 0.708, 0.761, 0x694836, oak);
    for (const dz of [-0.566, 0.566])
      chair(b, -33.812 + side * 0.853, 6.644 + dz, -side * quarter);
  }
  pendant(f, 0, 0, low, 2.178);
  b.actions.push({ kind: "study", name: "Study in the boardroom", x: -33.812, z: 5.023, reach: 1.342 });
  for (const x of [-34.72, -32.704, -30.677, -28.631, -26.671, -24.782]) {
    for (const z of [-6.985, -2.065, 2.932, 7.396]) b.downlight(x, z);
    if (x < -25) b.box(x - 0.859, 3.042, -4.194, 0.203, 0.213, 9.364, plaster);
  }
}

function yoga(b) {
  const { oak } = finish();
  screen(b.frame(-3.406, 4.342), 4.901);
  screen(b.frame(3.406, 4.342), 4.901);
  const back = b.frame(0, 9.268, PI);
  back.box(0, 1.557, 0.057, 11.772, 3.114, 0.114, 0xad8059, oak);
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.266;
    back.glass(x, 1.413, 0.128, 2.222, 2.548, t.glass, 0xa1b3b7);
    for (const z of [5.903, 7.943]) {
      b.box(x, 0.008, z, 1.796, 0.016, 0.684, i % 2 ? 0x54837f : 0x374450);
      b.box(x + 0.626, 0.018, z, 0.023, 0.004, 0.646, 0xb4b193);
    }
    b.downlight(x, 7.201);
  }
}

export function leisure(b) {
  const { oak } = finish();
  b.partition(6.0512, 2.18, 13.304, 2.34, 0x825a3f, low, oak);
  b.partition(14.704, 2.18, 15.119, 2.34, 0x493f38, low, oak);
  b.box(14.004, 2.781, 2.26, 1.4, 0.738, 0.16, 0x48372b);
  for (const x of [13.296, 14.721])
    b.box(x, 1.228, 2.259, 0.073, 2.412, 0.202, graphite);
  const wall = b.frame(9.604, 2.18, PI);
  wall.box(0, 1.691, 0.047, 5.185, 2.282, 0.094, 0x946644, oak);
  print(b, wall, "mural", 0, 1.691, 0.104, 4.781, 2.034);
  for (const s of [-1, 1])
    print(b, wall, "wall", 0, 1.691 + s * 1.072, 0.106, 5.121, 0.106);
  print(b, b.frame(14.004, 2.34), "exit", 0, 2.653, 0.013, 0.397, 0.198);
  for (const x of [13.54, 14.504])
    b.downlight(x, 4.317);
  theatre(b);
  yoga(b);
}
