import { PI, textures as t } from "./build.js";
import { callPanel, elevator, table } from "./icon-furniture.js";
import { finish, graphite, nickel, quarter } from "./icon-interior.js";
import { center, depth, passage, terraces as ends } from "./icon-amenity-floor.js";
import { print } from "./icon-amenity-finishes.js";

function returnRail(b, x, length) {
  const f = b.frame(x, -11.664 + length / 2, quarter);
  f.box(0, 0.03, 0, length, 0.06, 0.05, graphite);
  f.box(0, 1.029, 0, length, 0.051, 0.052, graphite);
  f.glass(0, 0.532, 0, length, 0.933, t.atrium);
  for (const i of [-1, 0, 1])
    f.box(i * (length / 2 - 0.02), 0.524, 0, 0.035, 1.048, 0.039, graphite);
}

function entrance(b, x, side) {
  const f = b.frame(x, depth - passage, -side * quarter);
  for (const [a, c] of [[-8.938, -2.89], [-0.89, 9.291]]) {
    b.box(x - side * 0.072, 1.603, (a + c) / 2, 0.114, 3.206, c - a, 0x534f4c);
    b.rails.add([x, a], [x, c], 0.114);
  }
  f.box(0, 2.853, 0.076, 1.999, 0.715, 0.122, 0x544f4a);
  f.box(0, 2.488, -0.019, 2.137, 0.106, 0.302, graphite);
  print(b, f, "exit", 0, 2.794, 0.151, 0.481, 0.24);
  f.box(0, 0.011, 0.005, 1.928, 0.022, 0.219, nickel, t.zinc);
  for (const s of [-1, 1]) {
    f.box(s * 0.997, 1.224, 0, 0.071, 2.42, 0.293, graphite);
    f.box(s * 0.897, 1.217, -0.124, 0.047, 2.434, 0.053, nickel, t.zinc);
    f.glass(s * 1.377, 1.224, -0.124, 0.908, 2.386);
    for (const y of [0.075, 1.033, 2.384])
      f.box(s * 1.385, y, -0.125, 0.927, 0.061, 0.068, nickel, t.zinc);
    f.box(s * 0.961, 1.087, -0.196, 0.029, 0.495, 0.041, graphite);
    f.block(s * 0.952, -0.042, 0.157, 0.341, true);
  }
}

function lift(b, x, side, tower) {
  const z = depth - passage, angle = -side * quarter;
  const f = b.frame(x - side * 0.243, z, angle);
  f.box(0, 1.433, -0.117, 2.094, 2.866, 0.234, 0x383739);
  f.box(0, 2.931, 0.536, 2.25, 0.13, 1.54, 0x464348, t.zinc);
  for (const s of [-1, 1]) {
    f.box(s * 1.009, 1.431, 0.026, 0.06, 2.838, 0.106, nickel, t.zinc);
    f.box(s * 0.679, 2.85, 0.733, 0.133, 0.023, 0.109, 0xfff0d7, t.lit);
  }
  elevator(b, x - side * 0.247, z, angle, "8");
  callPanel(b, x - side * 0.258, z + side * 0.842, angle);
  f.block(0, 0, 2.124, 0.246, true);
  b.actions.push({
    kind: "lift", tower, name: "Use elevator", reach: 1.663,
    x: x - side * 0.983, z,
  });
}

function bench(b, x, z, angle) {
  const f = b.frame(x, z, angle), { fabric } = finish();
  f.block(0, 0, 1.744, 0.776);
  f.contact(0, 0, 2.343, 1.338, 0.04);
  for (const s of [-1, 1]) {
    for (const v of [-0.339, 0.339])
      f.box(s * 0.829, 0.293, v, 0.053, 0.534, 0.053, graphite);
    f.box(s * 0.829, 0.59, 0, 0.074, 0.06, 0.773, 0x74543c, t.wood);
    f.pad(s * 0.391, 0.405, 0.054, 0.769, 0.142, 0.667, 0xb7b8ae, fabric);
    f.pad(s * 0.391, 0.638, -0.278, 0.767, 0.463, 0.134, 0x656767, fabric, -0.143);
    f.seat(s * 0.391, 0.476, 0.058, 0.878);
    b.seats.at(-1).approach[2] = 0.034;
  }
  f.box(0, 0.301, 0, 1.59, 0.066, 0.714, graphite);
  for (let i = 0; i < 6; i++)
    f.box(0, 0.425 + 0.07 * i, -0.381, 1.647, 0.051, 0.036, 0x845537, t.wood);
}

function patio(b, m) {
  b.block(m, -4.624, 2.994, 0.792, true);
  const hearth = b.frame(m, -5.017, PI);
  hearth.box(0, 1.191, 0.008, 1.98, 0.734, 0.016, 0x231e1a, t.glass);
  print(b, hearth, "fire", 0, 1.191, 0.026, 1.93, 0.668);
  for (const s of [-1, 1]) {
    bench(b, m + s * 2.263, -6.78, -s * quarter);
    bench(b, m + s * 4.711, -5.812, PI);
  }
  bench(b, m, -8.671, 0);
  const tile = b.raised(0.034 - b.datum);
  table(tile, m, -6.78, 0, 1.079, 0.816, true);
}

export function terraces(b) {
  for (const { wall, door, side, rail, jamb, tower } of ends) {
    const x = center - wall, r = center - door;
    const m = center - (rail + jamb) / 2;
    entrance(b, r, side);
    lift(b, x, side, tower);
    b.rails.add([r, -11.678], [x, -11.678], 0.046);
    b.rails.add([r, -0.777], [x, -0.777], 0.046);
    b.rails.add([r, -8.93], [r, -11.678], 0.046);
    b.rails.add([x, -0.777], [x, -11.678], 0.062);
    returnRail(b, r, 2.729);
    returnRail(b, x, 1.71);
    for (const u of [rail + side * 0.913, jamb - side * 0.913])
      b.block(center - u, -5.876, 0.63, 5.774, true);
    patio(b, m);
  }
}
