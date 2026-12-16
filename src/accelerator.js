import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";
import { acceleratorApproach } from "./accelerator-approach.js";

const { point } = axes(-51.62, -820.71, -0.00764);
const under = 4.61, coping = 15.29, green = 14.64;
const images = {
  silver: [0, 0, 8, 5], blue: [8, 0, 8, 5], end: [16, 0, 8, 5],
  office: [24, 0, 8, 5], brick: [0, 5, 9, 5], return: [9, 5, 6, 5],
  entry: [15, 5, 7, 5], exit: [22, 5, 4, 5], blind: [26, 5, 6, 5],
  identity: [0, 10, 12, 6], sedum: [12, 10, 5, 3], fans: [17, 10, 3, 3],
  screen: [20, 10, 6, 2], metal: [26, 10, 6, 2], soffit: [12, 13, 5, 2],
  louvre: [17, 13, 3, 2], stone: [20, 12, 6, 3], miller: [26, 12, 6, 1],
  directory: [26, 13, 4, 2], column: [30, 13, 2, 2], silverTrim: [12, 15, 5, 1],
  edge: [17, 15, 4, 1], cap: [21, 15, 5, 1], trim: [26, 15, 5, 1],
  white: [31, 15, 1, 1],
};
for (const rect of Object.values(images)) {
  rect[1] = 2 * rect[1] + 0.0625;
  rect[3] = 2 * rect[3] - 0.125;
}

const tone = [0xf3f4f5, 0xeaecef, 0xf6f3ef, 0xfafbfc, 0xe0e5e6, 0xffffff, 0xebeaea];
const slab = [
  [-38.45, 20.96], [38.88, 20.96], [38.88, 19.63], [40.25, 19.63],
  [40.25, -19.35], [38.88, -19.35], [38.88, -20.73], [-38.45, -20.73],
  [-38.45, -19.35], [-39.73, -19.35], [-39.73, 19.63], [-38.45, 19.63],
];

function circle(x, z, radius, n) {
  return Array.from({ length: n }, (_, i) => {
    const angle = i * Math.PI * 2 / n;
    return point(x + radius * Math.sin(angle), z + radius * Math.cos(angle));
  });
}

function column(mesh, x, z, y, top, r) {
  const ring = circle(x, z, r, 8);
  for (let i = 0; i < ring.length; i++)
    mesh.wall(ring[i], ring[(i + 1) % ring.length], y, top, "column");
  mesh.collision(point(x, z), point(x, z), r, y, top);
}

function soffit(mesh, f, left, right, back, front, y, n) {
  const w = (right - left) / n;
  for (let i = 0; i < n; i++) {
    const a = left + i * w, b = left + (i + 1) * w;
    mesh.quad(f.point(a, back), f.point(b, back), f.point(b, front), f.point(a, front), y, y, "soffit");
  }
}

function entrance(mesh, f, half, canopy, door) {
  const h = 3.28;
  f.panel(-half, half, 0, h, door);
  f.panel(-half, half, h, under, "blind");
  f.panel(-canopy, canopy, 4.03, 4.34, "silverTrim", f.length);
  mesh.wall(f.point(-canopy), f.point(-canopy, f.length), 4.03, 4.34, "silverTrim");
  mesh.wall(f.point(canopy, f.length), f.point(canopy), 4.03, 4.34, "silverTrim");
  for (let i = 0; i < 3; i++)
    soffit(mesh, f, -canopy, canopy, f.length * i / 3, f.length * (i + 1) / 3, 4.03, Math.ceil(canopy / 3));
  f.box(-canopy - 0.095, canopy + 0.095, 4.327, 4.47, 0, f.length + 0.13, "edge", "metal");
  for (let i = -1; i <= 1; i++)
    f.panel(i * 1.16 - 0.028, i * 1.16 + 0.028, 0.04, h, "edge", 0.016);
  for (const sign of [-1, 1])
    f.panel(sign * half - 0.045, sign * half + 0.045, 0, 4.035, "silverTrim", 0.022);
}

function groundFloor(mesh) {
  const north = mesh.face(point(0, -17.9), point(-8.8, -17.9));
  const west = mesh.face(point(-34.95, 0.15), point(-34.95, 10.95));
  const south = mesh.face(point(0, 17.94), point(1, 17.94));
  function wall(f, a, b, skin) {
    const panes = Math.ceil((b - a) / (skin === "brick" ? 7.65 : 8.32));
    f.bays(a, b, -0.07, under, panes, 1, skin, 0, tone);
  }
  for (const [a, b, skin] of [
    [-34.98, -29.91, "brick"], [-29.91, -14.2, "office"],
    [-14.2, -9.45, "brick"], [-9.45, -2.32, "return"],
    [2.32, 10.69, "return"], [10.69, 15.03, "brick"],
    [15.03, 31.64, "office"], [31.64, 34.95, "brick"],
  ]) wall(north, a, b, skin);
  north.stop(-34.98, 34.95);
  entrance(mesh, north, 2.32, 8.5, "entry");
  for (const [a, b, skin] of [
    [-34.95, -18.72, "office"], [-18.72, -15.86, "brick"], [-15.86, -9.94, "office"],
    [-9.94, -6.85, "brick"], [-6.85, 10.46, "return"], [10.46, 15.09, "brick"],
    [15.09, 30.86, "office"], [30.86, 34.98, "brick"],
  ]) wall(south, a, b, skin);
  south.stop(-34.95, 34.98);
  wall(west, -18.05, -12.66, "office");
  wall(west, -12.66, -1.54, "brick");
  wall(west, 1.54, 11.72, "brick");
  wall(west, 11.72, 17.79, "return");
  west.stop(-18.05, 17.79);
  entrance(mesh, west, 1.54, 3.11, "exit");
  for (const z of [-8.37, 8.04]) {
    west.panel(z - 2.36, z + 2.36, 1.36, 1.97, "blind", 0.027);
    west.panel(z - 2.4, z + 2.4, 1.315, 1.367, "trim", 0.048);
  }
  const end = mesh.face(point(34.98, 17.94), point(34.98, -17.9));
  wall(end, 0, 4.17, "office");
  wall(end, 31.39, 35.84, "office");
  end.stop(0, 4.17);
  end.stop(31.39, 35.84);
  for (const u of [-37.9, -30.2, -22.5, -14.8, -7.1, 0.6, 8.3, 16, 23.7, 31.4, 38.25]) {
    column(mesh, u, 19.38, -0.07, under, 0.355);
    if (Math.abs(u) > 10) column(mesh, u, -19.15, -0.07, under, 0.355);
  }
  for (const sign of [-1, 1]) {
    column(mesh, -38.05, 0.13 + sign * 10.13, -0.05, under, 0.324);
    column(mesh, -44.72, 0.15 + sign * 2.43, 0.019, 4.03, 0.225);
    column(mesh, 0.13 + sign * 7.63, -25.83, 0.019, 4.03, 0.278);
  }
}

function hageyFront(mesh) {
  const east = mesh.face(point(41.53, 0.16), point(41.53, -0.84));
  const top = 11.03;
  east.panel(-9.96, 9.96, -0.14, top, "identity");
  east.stop(-9.96, 9.96, 0, 0.04, -0.16, top);
  for (const s of [-1, 1]) {
    const l = s === 1 ? 9.96 : -13.61, r = l + 3.65;
    east.panel(l, r, -0.07, under, "return");
    east.panel(l, r, under, 9.83, "blind");
    east.panel(l, r, 9.83, top, "metal");
    east.stop(l, r);
    const rim = s * 13.61;
    const side = mesh.face(east.point(rim, s > 0 ? 0 : -6.55), east.point(rim, s > 0 ? -6.55 : 0));
    side.panel(0, side.length, -0.07, under, "return");
    side.stop(0, side.length);
    side.panel(s === 1 ? 0 : 5.27, s === 1 ? 1.28 : 6.55, under, top, "blind");
  }
  east.deck(-13.61, 13.61, -1.28, 0, top, "metal");
}

function shades(mesh, f) {
  const n = 17, width = f.length;
  for (const y of [8.93, 13.18]) {
    f.box(0.124, width - 0.124, y - 0.078, y, 0, 1.51, "trim", "silverTrim");
    for (let i = 0; i <= n; i++) {
      const u = 0.35 + (width - 0.7) * i / n;
      mesh.quad(f.point(u - 0.036, 1.38), f.point(u + 0.036, 1.38),
        f.point(u + 0.036), f.point(u - 0.036), y, y + 0.84, 0x747d83);
    }
  }
  f.panel(width - 11.76, width - 1.18, 13.62, 15.175, "miller", 0.034);
}

function envelope(mesh) {
  const outer = slab.map(p => point(...p));
  const inner = slab.map(([u, v]) => point(u - Math.sign(u) * 0.246, v - Math.sign(v) * 0.246));
  for (let i = 0; i < slab.length; i++) {
    const j = (i + 1) % slab.length, f = mesh.face(outer[i], outer[j]);
    const n = i === 0 || i === 6 ? 10 : 5;
    if (i % 3 === 0) {
      const skin = i === 6 ? "silver" : i === 0 ? "blue" : "end";
      f.bays(0, f.length, under, 8.975, n, 1, skin, 0, tone);
      f.bays(0, f.length, 8.975, 13.315, n, 1, skin, 0, tone.slice().reverse());
      f.bays(0, f.length, 13.315, coping, n, 1, i === 6 ? "metal" : "trim");
      f.stop(0, f.length, 0, 0.036, under, coping);
      if (i === 0) shades(mesh, f);
    } else f.bays(0, f.length, under, coping, 1, 6, "metal");
    mesh.quad(outer[i], outer[j], inner[j], inner[i], coping, coping, "trim");
    mesh.wall(inner[j], inner[i], green, coping, "edge");
  }
  mesh.cap(inner, green, "sedum");
  const f = mesh.face(point(0, 0), point(1, 0));
  soffit(mesh, f, -34.95, 34.98, -20.73, -17.9, under, 9);
  soffit(mesh, f, -34.95, 34.98, 17.94, 20.96, under, 9);
  const side = mesh.face(point(0, 0), point(0, 1));
  soffit(mesh, side, -17.9, 17.94, 34.95, 39.73, under, 5);
  soffit(mesh, side, -17.9, -13.45, -40.25, -34.98, under, 1);
  soffit(mesh, side, 13.77, 17.94, -40.25, -34.98, under, 1);
  for (const [x, z, i] of [[-34.95, 17.94, 11], [34.98, 17.94, 2], [34.98, -17.9, 5], [-34.95, -17.9, 8]]) {
    const k = point(x, z), j = (i + 1) % slab.length;
    const a = i % 2 ? point(slab[i - 1][0], z) : point(x, slab[i - 1][1]);
    const b = i % 2 ? point(x, slab[j][1]) : point(slab[j][0], z);
    mesh.quad(k, outer[i], outer[i - 1], a, under, under, "metal");
    mesh.quad(k, b, outer[j], outer[i], under, under, "metal");
  }
}

function mechanical(mesh) {
  const f = mesh.face(point(0, 0), point(1, 0));
  for (const u of [-22.89, 0.15, 23.18]) {
    const outer = circle(u, 0.08, 8.72, 22), inner = circle(u, 0.08, 8.57, 22);
    for (let i = 0; i < outer.length; i++) {
      const j = (i + 1) % outer.length;
      mesh.wall(outer[i], outer[j], green, 17.145, "screen");
      mesh.wall(inner[j], inner[i], green, 17.145, "edge");
      mesh.quad(outer[i], outer[j], inner[j], inner[i], 17.145, 17.145, "trim");
    }
    mesh.cap(circle(u, 0.08, 8.56, 22), green + 0.029, "stone");
    for (const v of [-2.54, 2.69])
      f.box(u - 0.47, u + 4.24, green + 0.013, 16.51, v - 2, v + 2, "louvre", "fans", true);
  }
  f.box(-5.38, -2.04, green + 0.012, 18.04, -3.52, 3.92, "metal", "edge", true);
}

function foreground(mesh) {
  const f = mesh.face(point(0, 26.55), point(1, 26.55));
  f.box(14.84, 27.13, -0.065, 0.555, -0.37, 0.08, "cap", "brick", true);
  f.box(20.92, 27.1, 0.49, 2.74, -0.334, 0.031, "directory", "cap", true);
  f.stop(14.84, 27.13, -0.155, 0.26);
  for (const patch of [
    [[41.52, -12], [41.52, 12.4], [42.75, 13.45], [44.28, 6.31],
      [43.8, 0.41], [44.04, -4.85], [43.21, -10.29]],
    [[-37.88, 21.32], [-34.47, 26.41], [-25.1, 27.93], [-17.91, 25.68],
      [-15.88, 23.21], [-10.75, 22.81], [-10.95, 21.14]],
    [[-10.6, 25.92], [-4.11, 28.44], [0.79, 27.86], [4.7, 24.3],
      [9.2, 24.13], [10.31, 21.45], [-5.02, 21.33]],
    [[34.23, 21.12], [29.19, 24.78], [33.02, 25.31], [38.87, 23.14],
      [40.7, 19.13], [38.09, 17.97]],
  ]) mesh.cap(patch.map(p => point(...p)), 0.015, "stone");
}

let material;
export function accelerator(key, data, group, edges, details, road, path) {
  if (key !== "-1_-3") return data;
  if (!material) {
    const map = texture("art/Accelerator");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.54 });
  }
  const mesh = frontageMesh(group, edges, { images, material });
  acceleratorApproach(road, path);
  groundFloor(mesh);
  hageyFront(mesh);
  envelope(mesh);
  mechanical(mesh);
  foreground(mesh);
  mesh.finish("Accelerator Centre");
  return { ...data, b: data.b.filter(row => wayID(row) !== 2451081665) };
}
