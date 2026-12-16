import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import { bays, benches, deckHeight, frederick } from "./frederick-floor.js";

const images = {
  white: [29, 0, 3, 3],
  frederick: [0, 0, 16, 4],
  fascia: [0, 4, 12, 2],
  direction: [0, 6, 12, 2],
  fare: [16, 0, 4, 8],
  map: [20, 0, 6, 8],
  reader: [26, 0, 3, 5],
  inbound: [0, 30, 12, 2],
  timetable: [0, 8, 12, 2],
  stop1088: [12, 4, 4, 6],
  stop1000: [16, 8, 4, 6],
  alu: [12, 10, 4, 4],
  curb: [20, 8, 6, 6],
  canopy: [26, 8, 6, 6],
  pad: [0, 14, 8, 8],
  steel: [8, 14, 4, 4],
  dark: [12, 14, 4, 4],
  pane: [16, 14, 6, 8],
  shelter: [22, 14, 8, 8],
  arch: [0, 22, 8, 8],
  spandrel: [8, 22, 8, 8],
  tactile: [16, 22, 12, 4],
  slats: [16, 26, 12, 4],
  trash: [28, 22, 4, 4],
  lamp: [26, 5, 6, 3],
  ribs: [8, 18, 8, 4],
};

let finish, glazing;
const { point } = frederick;

export function frederickStation(group, edges) {
  if (!finish) {
    const map = texture("art/Frederick");
    map.flipY = false;
    finish = new MeshStandardMaterial({ map, roughness: 0.71, vertexColors: true });
    glazing = new MeshStandardMaterial({
      map, vertexColors: true, roughness: 0.24, side: DoubleSide,
      transparent: true, depthWrite: false, forceSinglePass: true,
    });
  }
  const mesh = frontageMesh(group, edges, { images, material: finish });
  const glass = frontageMesh(group, edges, { images, material: glazing });
  const f = mesh.face(point(0, 0), point(1, 0));
  const box = (l, r, y, top, back, front, skin, trim = skin) =>
    f.box(l, r, y, top, back, front, skin, trim, true);

  function post(u, d, y, top, radius, skin = "steel") {
    box(u - radius, u + radius, y - 0.01, top, d - radius, d + radius, skin);
    f.stop(u, u, d, radius, y - 0.15, top);
  }

  function bench(u, d, dir, y) {
    const back = d - 0.244 * dir;
    box(u - 0.92, u + 0.92, y + 0.389, y + 0.455, d - 0.242, d + 0.242, "slats");
    box(u - 0.91, u + 0.91, y + 0.51, y + 0.853, back - 0.027, back + 0.027, "slats");
    for (const x of [u - 0.78, u + 0.78]) {
      box(x - 0.036, x + 0.036, y - 0.01, y + 0.416, d - 0.12, d + 0.12, "dark");
      box(x - 0.024, x + 0.024, y + 0.414, y + 0.785, back - 0.032, back + 0.032, "steel");
      box(x - 0.023, x + 0.023, y + 0.642, y + 0.672, d - 0.235, d + 0.235, "alu");
      box(x - 0.021, x + 0.021, y + 0.45, y + 0.654, d - 0.018, d + 0.018, "steel");
    }
    f.stop(u - 0.73, u + 0.73, d, 0.225, y - 0.16, y + 0.86);
  }

  for (const b of bays) {
    const { start, end, back, pole, dir } = b;
    const edge = (u) => b.curb + b.slope * u;
    const curb = (u) => point(u, edge(u));
    for (let u = start; u < end; u += 3.5) {
      const v = Math.min(end, u + 3.5);
      const a = point(u, back), c = point(v, back), l = curb(u), r = curb(v);
      const deck = dir > 0 ? [a, l, r, c] : [l, a, c, r];
      mesh.quad(...deck, 0.102, 0.102, "pad", 0xe7eef2);
      mesh.wall(deck[1], deck[2], -0.02, 0.102, "curb");
      mesh.wall(deck[3], deck[0], -0.02, 0.102, "curb");
      const lip = (x) => point(x, edge(x) - 0.152 * dir);
      mesh.quad(...(dir > 0 ? [lip(u), l, r, lip(v)] : [l, lip(u), lip(v), r]), 0.111, 0.111, "alu");
      if (u === start) mesh.wall(deck[0], deck[1], -0.02, 0.102, "curb");
      if (v === end) mesh.wall(deck[2], deck[3], -0.02, 0.102, "curb");
    }
    const d = edge(pole) - dir * 1.12;
    post(pole, d, 0.102, 3.02, 0.041);
    for (const sign of [-1, 1]) {
      const x = pole + sign * 0.047;
      mesh.wall(point(x, d + 0.206 * sign), point(x, d - 0.206 * sign), 2.16, 3.06, "stop" + b.id);
    }
  }

  // The west stop has a curved iXpress shelter. The east bench is open.
  for (const x of [21.8, 24, 26.2]) post(x, -12.65, 0.102, 2.559, 0.052);
  for (const x of [21.8, 24])
    glass.wall(point(x, -12.65), point(x + 2.2, -12.65), 0.23, 2.56, "shelter");
  f.stop(21.8, 26.2, -12.65, 0.044, -0.04, 2.58);
  for (const x of [21.8, 26.2]) {
    glass.wall(point(x, -12.59), point(x, -11.09), 0.23, 2.6, "pane");
    mesh.collision(point(x, -12.59), point(x, -11.09), 0.035, -0.04, 2.6);
    post(x, -11.08, 0.102, 2.566, 0.041);
  }
  const height = (k) => 2.46 + Math.sin(k * Math.PI / 6) * 0.24;
  const segment = (x, k) => point(x, -12.93 + k * 0.36);
  for (let i = 0; i < 6; i++) {
    for (const side of [1, -1]) {
      const a = side > 0 ? i : i + 1, b = a + side;
      const y = [height(a), height(b)].map((h) => h + side * 0.028);
      mesh.quad(segment(21.49, a), segment(21.49, b), segment(26.51, b), segment(26.51, a),
        y, y.toReversed(), "arch");
      const end = side > 0 ? 21.49 : 26.51;
      mesh.wall(segment(end, a), segment(end, b), [height(a) - 0.028, height(b) - 0.028],
        [height(b) + 0.028, height(a) + 0.028], "alu");
    }
  }
  f.panel(21.49, 26.51, 2.432, 2.488, "alu", -10.77);
  f.panel(26.51, 21.49, 2.432, 2.488, "alu", -12.93);
  box(23.09, 24.91, 2.1, 2.39, -11.213, -11.118, "timetable", "dark");
  for (const x of [23.18, 24.82]) box(x - 0.021, x + 0.021, 2.36, 2.61, -11.19, -11.15, "steel");
  box(20.31, 20.87, 0.094, 1.103, -12.12, -11.55, "trash", "dark");
  f.stop(20.51, 20.67, -11.835, 0.278, -0.04, 1.11);

  const top = deckHeight(45);
  for (let u = 13; u < 93; u += 2) {
    const v = u + 2, y = deckHeight(u), h = deckHeight(v);
    mesh.quad(point(u, 1.48), point(u, 4.02), point(v, 4.02), point(v, 1.48), y, h, "pad");
    f.panel(u, v, -0.021, [h, y], "curb", 4.02);
    f.panel(v, u, -0.021, [y, h], "curb", 1.48);
    if (u >= 19 && v <= 87) f.deck(u, v, 1.48, 2.013, top + 0.011, "tactile");
  }
  for (let u = 7; u < 91; u += 4) {
    f.deck(u, u + 4, -0.399, 1.48, 0.026, "curb");
    for (const d of [-0.718, 0.718]) {
      f.deck(u, u + 4, d - 0.098, d + 0.098, 0.036, "dark");
      f.deck(u, u + 4, d - 0.044, d + 0.044, 0.045, "alu");
    }
  }
  for (const x of [10.87, 14.47]) {
    f.deck(x, x + 0.157, -9.09, -1, 0.039, 0xd6d4cd);
    f.deck(x, x + 0.157, 4.29, 13.24, 0.039, 0xd6d4cd);
  }

  // The platform canopy is open to the track, with glazed protection
  // behind the seats and a clear route along the yellow edge.
  box(24.93, 66.07, 3.328, 3.504, 1.029, 4.061, "canopy");
  f.deck(65.94, 25.06, 1.12, 3.947, 3.314, "ribs");
  for (let i = 0; i <= 9; i++) {
    const x = 25.25 + i * 4.5;
    post(x, 3.72, top, 3.424, 0.093);
    box(x - 0.108, x + 0.108, 3.121, 3.361, 0.985, 3.91, "steel");
    f.deck(x + 0.041, x - 0.041, 1.31, 3.15, 3.104, "lamp");
    if (i === 9) continue;
    const l = x + 0.11, r = x + 4.39;
    f.panel(r, l, 2.844, 3.3, i === 0 || i === 8 ? "inbound" : "fascia", 3.605);
    f.panel(l, r, 2.844, 3.3, i === 0 || i === 8 ? "direction" : "fascia", 3.84);
    if (i === 4) {
      box(l, r, top - 0.013, 2.89, 3.74, 3.95, "spandrel");
      box(l, r, 3.491, 4.605, 2.922, 3.04, "frederick", "alu");
      f.panel(r, l, 3.517, 4.598, "frederick", 2.906);
    } else {
      glass.wall(point(r, 3.84), point(l, 3.84), top + 0.068, 2.843, "pane");
      box(l, r, 1.273, 1.317, 3.74, 3.89, "alu");
      box(l, r, top - 0.013, top + 0.101, 3.71, 3.916, "curb");
    }
  }
  f.stop(25.25, 65.75, 3.83, 0.109, 0, 3.5);
  for (const x of [25.8, 85.61]) {
    post(x, 3.351, top, 1.464, 0.062);
    box(x - 0.129, x + 0.129, 1.223, 1.657, 3.22, 3.432, "dark");
    f.panel(x + 0.117, x - 0.117, 1.242, 1.641, "reader", 3.207);
  }
  box(38.974, 39.926, top - 0.012, 2.242, 3.162, 3.711, "alu");
  f.panel(39.891, 39.009, top + 0.09, 2.195, "fare", 3.149);
  f.stop(39.17, 39.73, 3.412, 0.284, 0, 2.24);
  f.panel(47.26, 46.54, 1.289, 2.482, "map", 3.725);
  for (const [u, d, dir] of benches)
    bench(u, d, dir, d > 1.48 && d < 4.02 ? top : 0.102);

  mesh.finish("Frederick Station");
  const panels = glass.finish("Frederick Station glass");
  panels.castShadow = false;
}
