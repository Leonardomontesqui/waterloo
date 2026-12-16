import { PI, textures as t } from "./build.js";
import { finish, graphite, nickel, quarter } from "./icon-interior.js";
import { chair, television } from "./icon-furniture.js";
import { print } from "./icon-amenity-finishes.js";

function billiards(f) {
  f.block(0, 0, 1.58, 2.852);
  f.contact(0, 0, 2.532, 3.579);
  const { oak, fabric } = finish();
  f.box(0, 0.656, 0, 1.503, 0.198, 2.782, 0x282729, oak);
  f.box(0, 0.767, 0, 1.292, 0.024, 2.564, 0x434449, fabric);
  for (const s of [-1, 1]) {
    f.box(s * 0.718, 0.787, 0, 0.144, 0.064, 2.852, graphite, oak);
    f.box(0, 0.787, s * 1.354, 1.292, 0.064, 0.144, graphite, oak);
    for (const t of [-1, 1])
      f.box(s * 0.532, 0.279, t * 1.082, 0.207, 0.558, 0.279, 0x272425, oak);
    for (const v of [-1.289, 0, 1.289])
      f.pole(s * 0.658, 0.813, v, 0.139, 0.026, 0x0a0a0a);
    for (const v of [-0.939, -0.63, -0.314, 0.314, 0.63, 0.939])
      f.pole(s * 0.718, 0.821, v, 0.018, 0.004, 0xd8d5d2);
  }
  const colors = [
    0x195282, 0xce2f25, 0xe8cb3b, 0x5a354f, 0xe9772a, 0x237661, 0x771f29,
  ];
  let i = 0;
  for (let row = 0; row < 5; row++)
    for (let j = 0; j <= row; j++) {
      const u = (j - row / 2) * 0.063,
        v = -0.54 - row * 0.055;
      f.oval(
        u,
        0.81,
        v,
        0.062,
        0.062,
        0.062,
        i === 4 ? 0x100e0d : colors[i % 7],
        t.painted,
      );
      if (i % 2) f.pole(u, 0.81, v, 0.063, 0.013, 0xe6dbcb);
      i++;
    }
  f.oval(0.134, 0.81, 0.548, 0.062, 0.062, 0.062, 0xe8e3cd, t.painted);
  f.tube([-0.277, 0.792, -0.517], [-0.514, 0.792, 0.832], 0.023, 0xaf844c);
}

function pingPong(f) {
  f.block(0, 0, 2.742, 1.526);
  f.contact(0, 0, 3.5, 2.51);
  f.box(0, 0.734, 0, 2.742, 0.052, 1.526, 0x293943, t.painted);
  for (const s of [-1, 1]) {
    f.box(1.358 * s, 0.762, 0, 0.022, 0.004, 1.52, 0xe8e8e3);
    f.pole(0, 0.815, 0.797 * s, 0.021, 0.211, graphite);
    for (const v of [-0.722, 0.722]) {
      f.box(1.054 * s, 0.354, v, 0.034, 0.708, 0.034, graphite);
      f.box(0.39 * s, 0.414, v, 0.033, 0.588, 0.035, graphite);
      f.box(s * 0.686, 0.192, v, 0.71, 0.031, 0.024, graphite);
      f.pole(s * 0.39, 0.068, v, 0.132, 0.054, graphite, t.painted, quarter);
    }
    f.box(s * 0.39, 0.163, 0, 0.033, 0.036, 1.465, graphite);
    f.tube(
      [s * 0.397, 0.275, -0.724],
      [s * 1.053, 0.707, -0.724],
      0.024,
      graphite,
    );
    f.tube(
      [s * 0.397, 0.275, 0.724],
      [s * 1.053, 0.707, 0.724],
      0.024,
      graphite,
    );
  }
  for (const v of [-0.751, 0, 0.751])
    f.box(0, 0.762, v, 2.694, 0.004, 0.017, 0xe8e8e3);
  f.box(0, 0.836, 0, 0.009, 0.144, 1.59, 0x262832, finish().fabric);
  f.box(0, 0.914, 0, 0.012, 0.012, 1.59, 0xf2f0eb);
  for (const s of [-1, 1]) {
    f.oval(
      s * 0.826,
      0.772,
      0.209,
      0.19,
      0.023,
      0.165,
      s < 0 ? 0x1f2020 : 0xa52925,
    );
    f.box(s * 0.95, 0.774, 0.209, 0.126, 0.019, 0.037, 0xb98253, finish().oak);
  }
  f.oval(1.064, 0.782, 0.382, 0.042, 0.042, 0.042, 0xf8ebcf);
}

function foosball(f) {
  f.block(0, 0, 1.449, 1.214);
  f.contact(0, 0, 2.326, 1.606);
  f.box(0, 0.707, 0, 1.35, 0.118, 0.737, 0x365c73);
  for (const side of [-1, 1]) {
    f.box(side * 0.698, 0.784, 0, 0.046, 0.232, 0.737, 0x5779bd, t.painted);
    f.box(0, 0.784, side * 0.388, 1.441, 0.232, 0.039, 0x5779bd, t.painted);
    f.box(0, 0.906, side * 0.388, 1.441, 0.012, 0.047, nickel, t.zinc);
    for (const end of [-1, 1]) {
      f.box(
        side * 0.548,
        0.322,
        end * 0.269,
        0.084,
        0.659,
        0.093,
        0x424449,
        t.painted,
        end * 0.135,
      );
      f.box(
        side * 0.596,
        0.764,
        end * 0.412,
        0.074,
        0.075,
        0.01,
        nickel,
        t.zinc,
      );
    }
  }
  for (let i = 0; i < 8; i++) {
    const u = (i - 3.5) * 0.166;
    const team = [-1, -1, 1, -1, 1, -1, 1, 1][i];
    f.pole(u, 0.832, 0, 0.012, 1.036, nickel, t.zinc, quarter);
    f.pole(u, 0.832, team * 0.565, 0.035, 0.136, graphite, t.painted, quarter);
    const n = [1, 2, 3, 5, 5, 3, 2, 1][i];
    for (let j = 0; j < n; j++) {
      const v = ((j + 0.5) / n - 0.5) * 0.651;
      const c = team > 0 ? 0xd7bb7f : 0x373538;
      f.box(u, 0.814, v, 0.028, 0.089, 0.036, c, t.painted);
      f.oval(u, 0.87, v, 0.03, 0.031, 0.03, c, t.painted);
    }
  }
}

function vending(f) {
  f.block(0, 0.458, 1.036, 0.916, true);
  f.box(0, 1.01, 0.446, 1.024, 2.02, 0.892, 0xf1f0ec, t.painted);
  f.box(0, 0.034, 0.899, 0.963, 0.068, 0.014, 0x608946, t.painted);
  f.box(-0.118, 1.027, 0.898, 0.718, 1.331, 0.012, 0x151514);
  for (let row = 0; row < 5; row++) {
    const y = 0.401 + row * 0.257;
    f.box(-0.119, y, 0.982, 0.68, 0.034, 0.157, nickel, t.zinc);
    for (let j = 0; j < 6; j++) {
      const c = [0x983d25, 0x49547c, 0x608742, 0xb87835, 0x468b91][
        (j + row * 2) % 5
      ];
      f.pole(
        (j - 2.5) * 0.105 - 0.12,
        y + 0.101,
        0.973,
        0.084,
        0.167,
        c,
        t.painted,
      );
      f.box(
        (j - 2.5) * 0.105 - 0.12,
        y + 0.11,
        1.014,
        0.037,
        0.025,
        0.017,
        0xe4e0d7,
      );
    }
  }
  f.glass(-0.118, 1.027, 1.066, 0.718, 1.33);
  f.box(0.369, 1.11, 0.925, 0.198, 0.861, 0.066, graphite, t.painted);
  f.box(0.369, 1.377, 0.963, 0.141, 0.085, 0.01, 0x578896, t.glass);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++)
      f.box(
        0.369 + (i - 1) * 0.046,
        1.201 - j * 0.056,
        0.962,
        0.032,
        0.034,
        0.008,
        nickel,
        t.zinc,
      );
  f.box(-0.118, 0.217, 0.91, 0.674, 0.162, 0.036, 0x707672, t.zinc);
}

export function games(b) {
  const { oak } = finish();
  billiards(b.frame(9.62, 0.257, quarter));
  pingPong(b.frame(10.192, -5.11));
  foosball(b.frame(12.784, -3.473, -quarter));
  for (const z of [-5.865, -4.698]) vending(b.frame(15.126, z, -quarter));
  print(b, b.frame(14.681, -4.186), "bands", 0, 1.101, 0.009, 0.814, 1.473);
  const tv = b.frame(6.055, -5.75, quarter);
  for (let i = 0; i < 13; i++) {
    const w = 4.01 + Math.sin(i * 2.23) * 0.596;
    tv.box(
      0,
      (i + 0.5) * 0.235,
      0.043,
      w,
      0.191,
      0.086,
      [0x9b6a47, 0x76482f, 0x895931][i % 3],
      oak,
    );
  }
  television(tv, 0, 1.592, 0.086, 1.536);
  tv.box(0, 0.502, 0.241, 3.325, 0.048, 0.31, 0x9c653d, oak);
  tv.block(0, 0.225, 3.326, 0.401);
  const bar = b.frame(10.548, -8.818);
  bar.box(0, 1.067, 0.274, 8.558, 0.053, 0.548, graphite, oak);
  bar.block(0, 0.28, 8.558, 0.56);
  for (const u of [-4.182, -1.417, 1.417, 4.182])
    bar.box(u, 0.52, 0.238, 0.167, 1.04, 0.467, graphite, oak);
  for (let i = 0; i < 8; i++) chair(b, 10.548 + (i - 3.5) * 1.064, -7.929, PI, true);
  for (let i = 0; i < 30; i++) {
    const x = 6.239 + i * 0.299;
    const d = 2.309 + Math.sin(1.024 * i + 0.87) * 0.767;
    for (const z of [-8.818 + d / 2, 2.18 - d / 2])
      b.box(
        x,
        3.119,
        z,
        0.249,
        0.062,
        d,
        i % 2 ? 0xab7555 : 0x936344,
        0,
        0,
        0,
        oak,
      );
  }
}
