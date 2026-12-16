import { plate, partitions, detail, sign } from "./health-detail";
import { chairSled, chairShell } from "./student-chair";
import { textures as t } from "./build";
import { house, houseStairWells, modernDoors } from "./modern-floor.js";
import {
  deckRows,
  radial,
  houseAxes,
  theatreEntry,
  houseBottom,
  theatreChairs,
  first,
  second,
} from "./modern-theatre-floor.js";

const theatreWall = 0x563526,
  black = 0x242428;
const half = Math.PI / 2;
function arc(r, l, h, n = 18) {
  return Array.from({ length: n + 1 }, (_, i) =>
    radial(r, l + ((h - l) * i) / n),
  );
}
function drape(b, a, c, y, h, shade) {
  b.line(a, c, (y + h) / 2, 0.12, h - y, shade);
  b.walls.between(y - 0.12, h - 0.015).add(a, c, 0.06);
}
function rake(b) {
  // Curved treads run out to the timber-lined side walls. A single
  // smooth walking surface follows the stepped seat supports.
  const shade = 0x654a3d,
    stone = 0x978b7a;
  for (const [i, row] of deckRows.entries()) {
    const { y, l, h, limit } = row,
      next = deckRows[i + 1];
    const a = arc(l, -limit, limit, 34),
      c = arc(h, -limit, limit, 34);
    b.floor([...a, ...[...c].reverse()], y, t.broadloom);
    b.floor([...a, ...[...c].reverse()], y - 0.149, t.painted, [], true);
    for (let j = 1; j < c.length; j++) {
      if (next)
        b.line(
          c[j - 1],
          c[j],
          (y + next.y) * 0.5 - 0.062,
          0.026,
          next.y - y + 0.134,
          shade,
        );
    }
    for (const axis of houseAxes) {
      if (!next) continue;
      const [x, z] = radial(h - 0.135, axis);
      b.box(
        x,
        (y + next.y) * 0.5 - 0.084,
        z,
        0.275,
        (next.y - y) * 0.5 + 0.023,
        1.022,
        stone,
        -axis,
      );
      b.box(
        x - 0.104 * Math.cos(axis),
        0.5 * (y + next.y) + 0.006,
        z - 0.104 * Math.sin(axis),
        0.063,
        0.012,
        1.024,
        0xe5b448,
        -axis,
      );
    }
    for (const side of [-1, 1]) {
      const a = radial(l, side * limit),
        c = radial(h, side * limit);
      drape(b, a, c, y - 0.346, 5.407, theatreWall);
      if (next)
        drape(
          b,
          c,
          radial(h, side * next.limit),
          y - 0.325,
          5.407,
          theatreWall,
        );
    }
  }
  const front = arc(4.092, -1.796, 1.796, 34);
  const q = [
    [-56.199, 239.51],
    [-54.43, 239.51],
    ...front,
    [-54.43, 250.054],
    [-56.199, 250.054],
  ];
  b.floor(q, houseBottom, t.broadloom);
  for (const s of [-1, 1]) {
    drape(
      b,
      radial(4.092, s * 1.796),
      [-56.213, 244.781 + s * 4.533],
      houseBottom - 0.22,
      5.48,
      black,
    );
  }
  // The 19 ft thrust has a chamfered apron and a dark proscenium.
  const stage = [
    [-56.154, 239.661],
    [-54.976, 239.661],
    [-54.976, 241.127],
    [-51.267, 242.613],
    [-50.351, 244.781],
    [-51.267, 246.949],
    [-54.976, 248.435],
    [-54.976, 249.901],
    [-56.154, 249.901],
  ];
  b.floor(stage, houseBottom + 0.094, t.road);
  for (let i = 1; i < stage.length; i++)
    b.line(stage[i - 1], stage[i], houseBottom + 0.045, 0.039, 0.101, black);
  drape(
    b,
    [-56.119, 239.412],
    [-56.119, 250.158],
    houseBottom - 0.94,
    5.52,
    black,
  );
  b.box(-56.027, 0.429, 244.781, 0.096, 4.257, 4.897, 0x251519);
  for (const z of [241.541, 248.021]) {
    for (let i = 0; i < 10; i++)
      b.box(
        -55.93 + 0.031 * (i % 2),
        0.826,
        z + (i - 4.5) * 0.179,
        0.231,
        i % 2 ? 5.307 : 5.319,
        0.181,
        i % 2 ? 0x69222e : 0x7a2c37,
        -0.233 + (i % 2) * 0.39,
      );
  }
  for (let j = 0; j < 6; j++) {
    const x = -55.67 + j * 0.986;
    b.box(x, 3.08, 244.781, 0.067, 0.108, 10.761, black);
    b.box(-53.159, 3.011, 239.719 + 2.024 * j, 5.708, 0.069, 0.061, black);
  }
}
function outer(b) {
  const wall = partitions(b, modernDoors, second, 5.516);
  const halfOpening = Math.asin(0.9575 / theatreEntry);
  const knots = [
    -1.421,
    ...houseAxes.flatMap((a) => [a - halfOpening, a + halfOpening]),
    1.421,
  ].sort((a, c) => a - c);
  const inside = [];
  for (let i = 1; i < knots.length; i++) {
    const l = knots[i - 1],
      r = knots[i],
      door = i % 2 === 0;
    const q = arc(theatreEntry, l, r, door ? 1 : Math.ceil((r - l) / 0.174));
    for (let j = 1; j < q.length; j++) {
      const a = q[j - 1],
        c = q[j];
      if (door) {
        const axis = (l + r) / 2;
        // Chord placed at the centre of the jamb return.
        const d = theatreEntry / Math.cos(halfOpening);
        const u = radial(d, l),
          v = radial(d, r);
        wall.line(u, v, theatreWall, 0.21);
        const [x, z] = radial(d + 0.151, axis);
        sign(
          b,
          x,
          second + 2.715,
          z,
          half - axis,
          "259   ·   Theatre of the Arts",
          2.248,
        );
      } else wall.line(a, c, theatreWall, 0.172);
      inside.push(a);
    }
  }
  inside.push(radial(theatreEntry, 1.421));
  const east = house.slice(12, -12);
  const shell = [
    ...east,
    [-53.478, 259.956],
    ...inside.reverse(),
    [-53.478, 229.612],
  ];
  plate(b, shell, second, houseStairWells, 0.231, t.broadloom);
  for (const [side, Z] of [
    [-1, 228.336],
    [1, 261.232],
  ]) {
    const z = 244.784 + side * 14.261;
    wall.x(-46.65, z - 1.177, z + 1.199);
    const a = radial(theatreEntry, side * 1.421);
    wall.line(a, [-46.65, z - side * 1.171], theatreWall);
    wall.line(a, [-53.478, 244.784 + side * 15.172], theatreWall);
    wall.line([-53.478, Z - 1.336], [-53.478, Z + 1.348], null);
  }
  // Glazed projection booth and accessible positions beside it.
  wall.x(-40.779, 243.818, 245.737, "glass");
  wall.z(243.818, -40.779, -38.336);
  wall.z(245.737, -40.779, -38.336);
  b.box(-40.309, second + 0.889, 244.767, 0.774, 0.102, 1.822, black);
  for (const z of [244.298, 245.218]) {
    b.box(-40.458, second + 1.106, z, 0.157, 0.288, 0.397, black);
  }
}
function seats(b) {
  for (const seat of theatreChairs) {
    const { x, z, floor: y, angle: a } = seat;
    b.shape(chairShell, x, y + 0.008, z, 1, 1, 1, 0x76313c, a);
    b.shape(chairSled, x, y + 0.008, z, 1, 1, 1, 0x313036, a);
    b.walls.between(y - 0.147, y + 0.776).add([x, z], [x, z], 0.188, false);
  }
  for (const s of [-1, 1]) {
    for (const a of [0.26, 0.51, 0.776, 1.03, 1.299]) {
      const [x, z] = radial(10.021, s * a);
      b.box(x, 4.371, z, 13.106, 0.237, 0.181, black, -s * a);
      for (let j = 0; j < 4; j++) {
        const [u, v] = radial(6.297 + j * 2.345, s * a);
        b.box(u, 4.101, v, 0.284, 0.331, 0.258, black, -s * a);
        b.box(
          u,
          3.923,
          v,
          0.171,
          0.032,
          0.156,
          0xffdcb2,
          -s * a,
          0,
          0,
          t.sidelight,
        );
      }
    }
  }
}
export function theatre(b) {
  const walls = partitions(b, modernDoors, first, 5.521);
  for (let i = 0; i < house.length; i++) {
    const a = house[i],
      c = house[(i + 1) % house.length];
    if (a[0] === -33.849 && c[0] === -33.849) {
      walls.x(-33.849, a[1], 240.174, null);
      walls.x(-33.849, 249.352, c[1], null);
    } else walls.line(a, c, null);
  }
  const lower = partitions(b, modernDoors, first, second - 0.229);
  lower.x(-34.071, 243.126, 249.387);
  lower.z(243.126, -38.291, -34.073);
  for (const side of [-1, 1]) {
    const v = 244.784 + side * 14.375;
    const run = [
      [-53.478, 244.784 + side * 14.895],
      [-51.531, 244.784 + side * 14.828],
      [-46.686, v - side * 1.708],
      [-42.608, 244.784 + side * 9.717],
      [-39.199, 244.784 + side * 5.216],
      [-38.611, 244.784 + side * 1.504],
      [-38.611, 244.784],
    ];
    for (let j = 1; j < run.length; j++)
      lower.line(run[j - 1], run[j], 0xb1a698);
    lower.x(
      -53.478,
      Math.min(v, side < 0 ? 226.999 : 262.569),
      Math.max(v, side < 0 ? 226.999 : 262.569),
    );
  }
  plate(b, house, first, [], 0.142, t.stone);
  rake(b);
  outer(b);
  detail(b, "ML 259 · Theatre of the Arts", -45.65, 1.617, 244.784, 36, seats);
}
