import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";

const office = axes(-356.7, -920.2, 0.4822);
const tower = axes(-303.38, -852.5, -0.1294);
const low = 12.64, high = 21.52;
const images = {
  silver: [0, 0, 7, 4], shade: [7, 0, 7, 4], lobby: [14, 0, 7, 4],
  lobbyB: [21, 0, 7, 4], narrow: [28, 0, 4, 4], glass: [0, 4, 6, 4],
  glassB: [6, 4, 6, 4], low: [12, 4, 6, 4], lowB: [18, 4, 6, 4],
  doors: [24, 4, 8, 4], bridge: [0, 8, 7, 4], exit: [7, 8, 5, 3],
  logo: [7, 11, 5, 1], recess: [12, 8, 7, 4],
  eastDoors: [24, 8, 8, 4], roof: [0, 12, 6, 4], fans: [6, 12, 4, 4],
  louvre: [10, 12, 5, 2], screen: [15, 12, 5, 2], metal: [20, 12, 5, 2],
  soffit: [25, 12, 6, 2], white: [31, 12, 1, 1], column: [31, 13, 1, 3],
  trim: [10, 14, 7, 2], beam: [17, 14, 6, 2], base: [23, 14, 3, 2],
};
for (const rect of Object.values(images)) {
  rect[1] = 2 * rect[1] + 0.0625;
  rect[3] = 2 * rect[3] - 0.125;
}

const tones = [0xf8fbfc, 0xdedfe0, 0xe7e6e1, 0xf3f3f3, 0xe2e4e6, 0xf4f7fa];

function elevation(mesh, a, b, height, floors, bow = 0, skip = false) {
  const f = mesh.face(a, b);
  const n = bow ? 1 : Math.ceil(f.length / 6.55);
  const h = (height - 0.26) / floors;
  if (!skip) {
    f.panel(0, f.length, -0.12, 0.16, "base");
    f.stop(0, f.length);
  }
  for (let i = 0; i < n; i++) {
    const l = f.length * i / n, r = f.length * (i + 1) / n;
    for (let j = skip ? 1 : 0; j < floors; j++) {
      const t = (i * 3 + j * 7 + bow) % 11;
      const skin = bow
        ? j ? (t < 7 ? "glass" : "glassB") : (t < 6 ? "low" : "lowB")
        : j ? (t < 8 ? "silver" : "shade") : (t < 8 ? "lobby" : "lobbyB");
      f.panel(l, r, 0.16 + h * j, 0.16 + h * (j + 1), skin, 0, tones[t % tones.length]);
    }
  }
  f.panel(0, f.length, height - 0.10, height, "beam");
  return f;
}

function nameboard(f, x, y, width) {
  f.panel(x - width / 2, x + width / 2, y - 1.32, y - 0.145, "logo", 0.035);
}

function entrance(mesh, a, b, top, depth, skin) {
  const f = mesh.face(a, b), w = f.length;
  const back = f.point(0, -depth), far = f.point(w, -depth);
  for (const [left, right] of [[a, back], [far, b]]) {
    mesh.wall(left, right, 0, top, "column");
    mesh.collision(left, right);
  }
  f.panel(0, w, 0, 3.025, skin, -depth);
  f.panel(0, w, 3.025, top, "recess", -depth);
  f.stop(0, w, -depth);
  f.deck(0, w, 0, -depth, top, "soffit");
  f.box(-0.68, w + 0.68, 3.105, 3.39, -depth, 2.31, "beam", "soffit");
}

function atrium(mesh, front) {
  const p = office.point;
  const f = mesh.face(p(...front[4]), p(...front[7]));
  const w = f.length, d = -0.86, h = low - 1.57;
  const a = f.point(0, d), b = f.point(w, d);
  for (const [l, r] of [[f.point(0), a], [b, f.point(w)]]) {
    mesh.wall(l, r, -0.09, h, "column");
    mesh.collision(l, r);
  }
  for (let i = 0; i < 3; i++) {
    const l = p(...front[4 + i]), r = p(...front[5 + i]);
    mesh.wall(l, r, h, low - 0.1, "narrow");
    mesh.wall(l, r, low - 0.1, low, "beam");
    mesh.quad(f.point(2.4 * i, d), f.point(2.4 * (i + 1), d), r, l, h, h, "soffit");
  }
  for (const x of [0, w]) {
    f.panel(x - 0.093, x + 0.093, 0, h, "column", 0.055);
    f.panel(x - 0.067, x + 0.067, 0.12, h - 0.14, "narrow", 0.064);
  }
  f.panel(0, w, 0, 3.07, "doors", d);
  f.bays(0, w, 3.07, h, 2, 2, "recess", d);
  f.stop(0, w, d);
  f.box(1.01, w - 1.01, 3.105, 3.4, d, 2.56, "beam", "soffit");
}

function arc(start, end, count, sag, corner) {
  const radius = ((end - start) ** 2 / 4 + sag * sag) / (2 * sag);
  return Array.from({ length: count + 1 }, (_, i) => {
    const x = start + (end - start) * i / count;
    const offset = Math.sqrt(radius ** 2 - (x - (end + start) / 2) ** 2);
    return corner(x, offset - radius + sag);
  });
}

function roof(mesh, frame, ring, h, drop) {
  const edge = ring.map(([x, z]) => frame.point(x, z));
  const inner = ring.map(([x, z]) => frame.point(x * 0.989, z * 0.989));
  mesh.cap(inner, h - drop, "roof");
  for (let i = 0; i < edge.length; i++) {
    const j = (i + 1) % edge.length;
    mesh.quad(edge[i], edge[j], inner[j], inner[i], h, h, "beam");
    mesh.wall(inner[j], inner[i], h - drop, h, "screen");
  }
}

function block(mesh, frame, x, z, w, d, y, top, side, lid) {
  const f = mesh.face(frame.point(x, z), frame.point(x + 1, z));
  const a = w / 2, b = d / 2;
  f.panel(-a, a, y, top, side, b);
  f.panel(a, -a, y, top, side, -b);
  mesh.wall(f.point(-a, -b), f.point(-a, b), y, top, side);
  mesh.wall(f.point(a, b), f.point(a, -b), y, top, side);
  if (lid) {
    f.deck(-a, a, -b, b, top, lid);
    return;
  }
  if (side !== "screen") return;
  const edge = [[-a, b], [a, b], [a, -b], [-a, -b]];
  for (let i = 0; i < 4; i++) {
    const l = edge[i], r = edge[(i + 1) % 4];
    const inside = ([u, v]) => f.point(u - 0.13 * Math.sign(u), v - 0.13 * Math.sign(v));
    mesh.wall(inside(r), inside(l), y, top, "louvre");
    mesh.quad(f.point(...l), f.point(...r), inside(r), inside(l), top, top, "beam");
  }
}

function original(mesh) {
  const { point: p } = office;
  const front = arc(-13.2, 13.2, 11, 5.23, (x, s) => [x, 27.85 + s]);
  const west = arc(-17.73, 18.15, 10, 4.86, (z, s) => [-22.96 - s, z]);
  const ring = [
    [-22.96, 27.85], ...front, [22.96, 27.85],
    [22.96, -27.05], [-22.96, -27.05], ...west,
  ];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    if (i >= 5 && i <= 7) continue;
    const curve = (i >= 1 && i <= 11) || (i >= 16 && i < ring.length - 1);
    const f = elevation(mesh, p(...a), p(...b), low, i === 14 ? 4 : 3, curve ? i : 0);
    if (i === 0) nameboard(f, 4.89, low, 7.86);
  }
  atrium(mesh, front);
  roof(mesh, office, ring, low, 0.48);
  block(mesh, office, 0, 1.28, 19.82, 25.19, low - 0.48, 14.92, "screen");
  for (const v of [-7.78, -1.14, 5.67]) {
    block(mesh, office, 2.24, v, 10.17, 3.07, low - 0.48, 15.08, "louvre", "metal");
    block(mesh, office, -4.32, v, 2.95, 3.07, low - 0.48, 14.69, "metal", "fans");
  }
  block(mesh, office, 1.98, 14.29, 6.11, 5.94, low - 0.48, 14.41, "louvre", "roof");
  for (const x of [-2.24, 0, 2.24])
    block(mesh, office, x, 20.49, 1.72, 1.74, low - 0.48, 13.31, "metal", "fans");
}

function addition(mesh) {
  const { point: p } = tower;
  const east = arc(16.85, -16.45, 9, 2.03, (v, bow) => [18.94 + bow, v]);
  const west = arc(-16.45, 16.85, 9, 2.12, (v, bow) => [-18.81 - bow, v]);
  const ring = [
    [-18.81, 28.89], [18.94, 28.89], ...east,
    [18.94, -28.43], [-18.81, -28.43], ...west,
  ];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const curve = (i >= 2 && i <= 10) || (i >= 14 && i < ring.length - 1);
    const f = elevation(mesh, p(...a), p(...b), high, 5, curve ? i : 0, i === 6);
    if (i === 0) {
      nameboard(f, 5.71, high, 8.72);
      f.panel(17.86, 19.76, 0, 2.59, "exit", 0.027);
    }
    if (i === 12) nameboard(f, 5.67, high, 8.72);
  }
  entrance(mesh, p(...east[4]), p(...east[5]), 0.16 + (high - 0.26) / 5, 0.95, "eastDoors");
  roof(mesh, tower, ring, high, 1.09);
  block(mesh, tower, 0.35, 0.32, 20.86, 48.76, high - 1.09, 23.25, "screen");
  for (const s of [-1, 1]) {
    block(mesh, tower, -4.45, s * 11.92, 3.73, 20.31, high - 1.09, 23.36, "louvre", "metal");
    block(mesh, tower, -4.45, s * 3.12, 3.33, 2.46, 23.36, 23.46, "metal", "fans");
    block(mesh, tower, 2.42, s * 9.08, 3.12, 3.08, high - 1.09, 23.45, "metal", "fans");
    for (const v of [5.48, 17.59])
      block(mesh, tower, 2.18, s * v, 9.31, 2.58, high - 1.09, 23.31, "metal", "trim");
    block(mesh, tower, 5.37, s * 11.53, 1.67, 9.53, high - 1.09, 23.23, "metal", "trim");
  }
}

function link(mesh) {
  const p = office.point;
  const a = p(17.72, 27.85), b = p(17.72, 51.29657);
  const c = p(21.32, 53.82126), d = p(21.32, 27.85);
  for (const [l, r] of [[a, b], [c, d]]) {
    const f = mesh.face(l, r);
    f.bays(0, f.length, 7.39, 12.48, 5, 1, "bridge");
    f.stop(0, f.length, 0, 0.04, 7.39, 12.48);
  }
  mesh.quad(a, b, c, d, 12.48, 12.48, "roof");
  mesh.quad(d, c, b, a, 7.39, 7.39, "soffit");
  for (const v of [30.65, 48.87]) {
    block(mesh, office, 19.52, v, 1.62, 0.85, -0.055, 7.39, "column");
    mesh.collision(p(19.08, v), p(19.96, v), 0.45, -0.06, 7.39);
  }
}

function landings(path) {
  const apron = (frame, points) => path.polygon(points.map(p => frame.point(...p)), 0.023);
  apron(office, [
    [-4.35, 31.3], [-4.35, 37.10981], [-1.0208, 34.84189], [-0.34964, 34.45424],
    [0.37149, 34.17013], [1.12671, 33.99583], [1.8994, 33.93517],
    [4.35, 33.9251], [4.35, 31.3],
  ]);
  apron(tower, [[20.21, -4.2], [20.21, 4.72], [29.47131, 4.72], [29.45131, 4.55521], [28.21719, -4.2]]);
  apron(tower, [[-0.97, 35.6603], [0.97, 35.41707], [0.97, 28.7], [-0.97, 28.7]]);
}

let material;
export function openText(key, data, group, edges, details, road, path) {
  if (key !== "-1_-3") return data;
  if (!material) {
    const map = texture("art/OpenText");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.47 });
  }
  const mesh = frontageMesh(group, edges, { material, images });
  original(mesh);
  addition(mesh);
  link(mesh);
  landings(path);
  mesh.finish("OpenText Waterloo");
  return { ...data, b: data.b.filter((row) => wayID(row) !== 2043107643) };
}
