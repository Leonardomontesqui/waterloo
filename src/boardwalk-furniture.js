import { textures as t } from "./build.js";
import { atBoardwalk as at, platformY } from "./boardwalk-plan.js";
import { stationBenches } from "./boardwalk-seats.js";

function shelter({ b, box, signs, wall }, v, label) {
  const dark = 0x35434a;
  const l = v - 2.394,
    r = v + 2.394;
  for (const z of [l, v, r]) {
    box(12.052, z, platformY, 0.096, 2.507, 0.098, dark);
    if (z !== v) box(10.49, z, platformY, 0.083, 2.51, 0.091, dark);
  }
  const glass = (a, d) => {
    b.wall(at(...a), at(...d), 0.353, 2.177, t.atrium);
    wall(a, d, 0.063, 0, 2.61);
    for (const y of [0.297, 1.33, 2.494]) b.line(at(...a), at(...d), y, 0.054, 0.055, dark);
  };
  glass([12.052, l], [12.052, r]);
  glass([10.49, l], [12.052, l]);
  glass([10.49, r], [12.052, r]);
  box(11.27, v, 2.607, 1.848, 0.118, 4.995, 0x7e8e93);
  box(11.27, v, 2.718, 1.744, 0.064, 4.86, 0xd5dcd6);
  for (const x of [10.416, 11.255, 12.102]) box(x, v, 2.778, 0.056, 0.029, 4.876, dark);
  box(11.958, r - 1.51, 0.966, 0.058, 1.008, 0.987, 0x43525b);
  signs.wall(at(11.912, r - 2), at(11.912, r - 1.02), 0.997, 1.938, "info");
  signs.wall(at(10.337, v - 0.741), at(10.337, v + 0.741), 2.505, 2.786, label);
}

export function boardwalkFurniture(kit) {
  const { box, pole, wall, tube } = kit;
  shelter(kit, 95.71, "shelter4000");
  shelter(kit, 144.82, "shelter4001");
  for (const [u, v] of stationBenches) {
    for (const du of [-0.209, -0.069, 0.071, 0.211])
      box(u + du, v, platformY + 0.398, 0.129, 0.06, 2.411, 0x969d9e);
    for (const dv of [-0.941, 0.941]) {
      box(u, v + dv, platformY, 0.384, 0.06, 0.144, 0x414847);
      box(u, v + dv, platformY + 0.055, 0.093, 0.351, 0.115, 0x444c4e);
    }
    wall([u, v - 1.076], [u, v + 1.076], 0.216, 0, platformY + 0.46);
  }
  for (const [u, v] of [
    [11.52, 99.38],
    [11.41, 148.57],
    [-32.01, 99.38],
    [-32.2, 149.56],
    [-29.91, 128.26],
    [-11.27, 126.88],
  ]) {
    pole(u, v, platformY, 0.57, 0.937, 0x384342);
    pole(u, v, 1.054, 0.62, 0.084, 0x5d6263);
    pole(u, v, 1.125, 0.356, 0.018, 0x1e2523);
    wall([u, v], [u, v], 0.293, 0, 1.146);
  }
  for (const [u, v, sign] of [
    [-9.01, 115.96, 1],
    [9.03, 127.64, -1],
    [-10.13, 45.66, 1],
    [11.69, 81.74, -1],
    [-10.38, 168.79, 1],
    [10.31, 200.13, -1],
    [-10.29, -25.1, 1],
    [10.77, 22.94, -1],
    [-32.89, 81.41, -1],
    [-32.93, 164.31, -1],
  ]) {
    const base = v >= 78 && v < 172 ? platformY : 0.022;
    pole(u, v, base, 0.142, 8.786, 0x424a4f);
    pole(u, v, base, 0.372, 0.259, 0x909393);
    tube([u, 8.23, v], [u + sign * 0.83, 8.78, v], 0.062, 0x454c50);
    tube([u + sign * 0.83, 8.78, v], [u + sign * 2.86, 8.92, v], 0.066, 0x454c50);
    box(u + sign * 2.94, v, 8.827, 0.74, 0.141, 0.283, 0x485359);
    box(u + sign * 2.96, v, 8.786, 0.63, 0.048, 0.237, 0xcfd1c1);
    wall([u, v], [u, v], 0.17, 0, 8.8);
  }
}
