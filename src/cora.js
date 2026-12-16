import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { coraSolar } from "./cora-solar.js";

const images = {
  directory: [0, 0, 5, 7],
  agfa: [5, 0, 7, 3],
  glass0: [12, 0, 7, 4],
  glass1: [19, 0, 7, 4],
  fins: [26, 0, 6, 4],
  spandrel: [5, 3, 7, 4],
  silver: [12, 4, 6, 5],
  soffit: [26, 4, 6, 4],
  offices: [18, 4, 8, 4],
  ground: [0, 7, 7, 5],
  doors: [7, 7, 5, 5],
  brick: [12, 9, 6, 5],
  service: [18, 8, 4, 5],
  louvers: [22, 8, 5, 4],
  shade: [27, 8, 5, 4],
  foot: [0, 12, 4, 3],
  concrete: [4, 12, 5, 4],
  roof: [0, 15, 4, 4],
  steel: [9, 12, 3, 4],
  bed: [22, 12, 5, 4],
  fan: [27, 12, 5, 4],
  roofstrip: [12, 14, 10, 2],
  pv: [0, 19, 15, 10],
  rack: [15, 19, 15, 10],
  flag: [4, 16, 4, 3],
  tenant: [8, 16, 5, 3],
  access: [13, 16, 3, 3],
  white: [31, 31, 1, 1],
};

const ground = -0.06, soffit = 4.37, top = 14.51, parapet = 15.06;
const zinc = 0xbcc3c4, bronze = 0x525d64;
const glass = [0xf0f1f3, 0xffffff, 0xd5e0e1, 0xeaebeb, 0xe3e8ee, 0xdfdfda];
const left = 7.96, right = 75.76, width = 74.12, depth = 15.94, overhang = 2.69;

function masonry(f, l, r, skin = "brick", y = ground, h = soffit) {
  f.bays(l, r, y, h, Math.ceil((r - l) / 5), 1, skin);
}

function glazing(f, l, r, count) {
  masonry(f, l, r, "brick", ground, 0.44);
  f.panel(l, r, 0.44, 0.55, "foot");
  f.bays(l, r, 0.55, 3.79, count, 1, "ground", 0, glass);
  f.panel(l, r, 3.79, soffit, "spandrel", 0, 0x757773);
}

function pillar(mesh, center, radius, low, high, skin, sides = 8) {
  const ring = Array.from({ length: sides }, (_, i) => {
    const a = -2 * Math.PI * i / sides;
    return [center[0] + radius * Math.cos(a), center[1] + radius * Math.sin(a)];
  });
  for (let i = 0; i < sides; i++) mesh.wall(ring[i], ring[(i + 1) % sides], low, high, skin);
  mesh.collision(center, center, radius, low, high);
  return ring;
}

function entrance(mesh, f) {
  const l = 27.1, r = 35.68, recess = -1.28;
  masonry(f, 0, 5.17);
  glazing(f, 5.17, 23.11, 3);
  masonry(f, 23.11, l);
  f.bays(l, 29.68, 0, soffit, 1, 1, "ground", recess);
  f.panel(29.68, 33.15, 0, soffit, "doors", recess);
  f.panel(33.15, r, 0, soffit, "ground", recess);
  f.deck(l, r, 0, recess, soffit, "soffit");
  f.stop(0, l);
  f.stop(l, r, recess);
  f.stop(r, width);
  for (const [a, b] of [[f.point(l), f.point(l, recess)], [f.point(r, recess), f.point(r)]]) {
    mesh.wall(a, b, ground, soffit, "silver");
    mesh.collision(a, b);
  }
  for (let i = 0; i < 4; i++) {
    const x = r + 8.15 * i;
    masonry(f, x, x + 0.72);
    glazing(f, x + 0.72, x + 8.15, 2);
  }
  masonry(f, r + 32.6, width);
  for (let i = 0; i < 8; i++) pillar(mesh, f.point(17.94 + i * 7.86, 1.77), 0.31, ground, soffit, "foot");
  for (let i = 0; i < 10; i++) {
    const x = left + (right - left) * i / 10;
    f.deck(x, x + (right - left) / 10, overhang, 0, soffit, "soffit");
  }
  f.deck(width, right, 0, -depth, soffit, "soffit");
}

function curtain(f, side) {
  const n = side ? 4 : 11, l = side ? 0 : left, r = side ? f.length : right;
  const d = side ? 0 : overhang;
  function row(y, h, skin) {
    f.bays(l, r, y, h, n, 1, skin, d, skin === "spandrel" ? 0xffffff : glass);
  }
  row(soffit, 5.95, "spandrel");
  row(5.95, 8.57, side ? "fins" : "glass0");
  row(8.57, 10.14, "spandrel");
  row(10.14, 13.05, side ? "fins" : "glass1");
  row(13.05, top, "spandrel");
  if (side) {
    for (let i = 1; i < 13; i++) {
      const x = i * r / 13;
      f.box(x - 0.047, x + 0.047, 5.93, 13.09, -0.018, 0.34, bronze, 0x768189);
    }
    return;
  }
  for (const y of [8.55, 13.01]) {
    const front = d + 1.42;
    for (let i = 0; i < 22; i++) {
      const a = l + i * (r - l) / 22, b = l + (i + 1) * (r - l) / 22;
      f.deck(a, b, d, front, y, "shade");
      f.deck(a, b, front, d, y - 0.092, "shade");
      f.box(a + 0.018, a + 0.075, y - 0.126, y - 0.08, d, front - 0.012, bronze, 0x858c91);
    }
    f.panel(l, r, y - 0.092, y, "steel", front);
    f.box(l - 0.045, l, y - 0.11, y + 0.018, d, front, zinc);
    f.box(r, r + 0.045, y - 0.11, y + 0.018, d, front, zinc);
  }
}

function ribbons(f, start, end, y = soffit) {
  if (end - start < 4.35) return masonry(f, start, end, "silver", y, parapet);
  const n = Math.ceil((end - start) / 8.9);
  if (y < 5.87) {
    f.bays(start, end, y, 5.87, n, 1, "silver");
    f.bays(start, end, 5.87, 8.62, n, 1, "offices", 0, glass);
    y = 8.62;
  }
  f.bays(start, end, y, 10.32, n, 1, "silver");
  f.bays(start, end, 10.32, 12.98, n, 1, "offices", 0, glass);
  f.bays(start, end, 12.98, parapet, n, 1, "silver");
}

function wings(mesh, front) {
  const east = mesh.face(front.point(width), front.point(width, -23.94));
  const a = east.point(east.length), b = [-14.36, -1048.93], c = [-23.42, -1054.95];
  const d = [-33.93, -1065.75], e = [-53.08, -1059.67], f = [-55.95, -1053.36];
  const g = [-86.49, -1043.51], h = [-89.28, -1035.99], i = [-84.09, -1020.19];
  const sw = front.point(0), se = front.point(width);
  masonry(east, 0, 3.63);
  glazing(east, 3.63, 14.99, 3);
  masonry(east, 14.99, 18.92);
  east.panel(18.92, 20.73, ground, soffit, "ground");
  east.panel(20.73, 23.55, ground, soffit, "doors");
  masonry(east, 23.55, east.length);
  east.stop(0, east.length);
  east.panel(0, depth, top, parapet, "roofstrip");
  ribbons(east, depth, east.length);
  for (const [p, q] of [[a, b], [b, c], [c, d], [d, e]]) {
    const side = mesh.face(p, q);
    side.stop(0, side.length);
    masonry(side, 0, 1.26);
    glazing(side, 1.26, side.length - 1.26, Math.ceil(side.length / 6));
    masonry(side, side.length - 1.26, side.length);
    ribbons(side, 0, side.length);
  }

  const back = mesh.face(f, g), dock = mesh.face(h, i);
  const w = back.point(15.08), step = back.point(15.08, 5.19), junction = dock.point(8.46);
  const annex = [-99.44, -1044.46], service = [-94.16, -1028.06];
  const terrace = 5.84, middle = 9.49;
  mesh.wall(e, f, middle, parapet, "silver");
  ribbons(back, 0, 15.08, middle);
  masonry(back, 15.08, back.length, "silver", terrace, 6.02);
  back.bays(15.08, back.length, 6.02, 8.62, 3, 1, "offices");
  ribbons(back, 15.08, back.length, 8.62);
  const corner = mesh.face(g, h);
  ribbons(corner, 0, corner.length, terrace);
  ribbons(dock, 0, dock.length, terrace);
  masonry(dock, 8.46, dock.length, "brick", ground, terrace);
  dock.stop(8.46, dock.length);

  const north = mesh.face(e, step);
  north.bays(0, north.length, ground, 4.2, 3, 1, "ground");
  north.bays(0, north.length, 4.2, middle, 4, 1, "silver");
  north.stop(0, north.length);
  mesh.wall(step, w, terrace, middle, "silver");
  const west = mesh.face(step, annex);
  west.bays(0, west.length, ground, 3.77, 5, 1, "ground");
  west.bays(0, west.length, 3.77, terrace, 5, 1, "brick");
  west.stop(0, west.length);
  const patio = mesh.face(annex, service);
  masonry(patio, 0, 2.48, "brick", ground, terrace);
  patio.panel(2.48, 6.52, ground, 3.75, "ground");
  patio.panel(6.52, 9.4, ground, 3.75, "doors");
  patio.panel(9.4, 14.22, ground, 3.75, "ground");
  masonry(patio, 2.48, 14.22, "brick", 3.75, terrace);
  masonry(patio, 14.22, patio.length, "brick", ground, terrace);
  patio.stop(0, patio.length);
  mesh.wall(service, junction, ground, terrace, "brick");
  mesh.collision(service, junction);
  mesh.cap([step, annex, service, junction, h, g, w], terrace, "roof");
  mesh.cap([e, step, w, f], middle, "roof");

  const delivery = mesh.face(i, sw);
  masonry(delivery, 0, 2.65);
  delivery.panel(2.65, 5.90, ground, 3.74, "service");
  delivery.panel(2.65, 5.90, 3.74, soffit, "brick");
  masonry(delivery, 5.90, delivery.length);
  ribbons(delivery, 0, delivery.length);
  delivery.stop(0, delivery.length);
  front.bays(0, left, soffit, 11.35, 2, 1, "silver");
  front.panel(0, left, 11.35, parapet, "agfa");
  front.bays(left, width, top, parapet, 8, 1, "roofstrip");
  roof(mesh, [sw, se, a, b, c, d, e, f, g, h, i], top, parapet, 0.32);
}

function roof(mesh, ring, y, high, thickness) {
  const normals = ring.map(([x, z], i) => {
    const [a, b] = ring[(i + 1) % ring.length], d = Math.hypot(a - x, b - z);
    return [(b - z) / d, (x - a) / d];
  });
  const inner = ring.map(([x, z], i) => {
    const [a, b] = normals[i], [u, v] = normals[(i + ring.length - 1) % ring.length];
    const k = thickness / (1 + a * u + b * v);
    return [x + (a + u) * k, z + (b + v) * k];
  });
  mesh.cap(inner, y, "roof");
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    mesh.wall(inner[j], inner[i], y, high, "foot");
    mesh.quad(ring[i], ring[j], inner[j], inner[i], high, high, zinc);
  }
}

function equipment(mesh) {
  const ring = [
    [-75.43, -1042.3], [-75.48, -1031.93], [-71.59, -1021.74], [-25.26, -1021.43],
    [-25.09, -1041.7], [-31.11, -1046.45], [-61.09, -1046.66],
  ];
  for (let i = 0; i < ring.length; i++) {
    const f = mesh.face(ring[i], ring[(i + 1) % ring.length]);
    f.bays(0, f.length, top, 17.06, Math.ceil(f.length / 4.8), 1, "louvers");
    f.panel(0, f.length, 17.06, 17.26, zinc);
  }
  roof(mesh, ring, 15.53, 17.26, 0.16);
  for (const x of [-65.76, -37.4]) {
    const f = mesh.face([x - 6.37, -1032.63], [x + 6.37, -1032.63]);
    f.box(0, 12.74, 15.51, 17.12, -8.28, -5.16, "steel", "roofstrip", true);
    for (const l of [0, 10.32]) {
      f.box(l, l + 2.42, 15.51, 17.04, -4.89, 5.32, "steel", "roofstrip", true);
      f.deck(l, l + 2.42, -4.89, -2.87, 17.06, "fan");
    }
    f.box(4.14, 8.61, 15.51, 17.64, -1.07, 3.7, "louvers", "fan", true);
  }
  mesh.face([-52.15, -1033.8], [-46.96, -1033.8]).box(0, 5.19, 15.51, 17.41, -3.4, 4.2, "silver", "roof", true);
}

function arrival(mesh, f, path, road) {
  path.polygon([[-7, -1037.03], [-10.21, -1037.03], [-10.21, -1034.83], [-7, -1034.83]], 0.019);
  path.polygon([
    [-7, -1005.83], [-38.94, -1005.83], [-44.83, -1008.63], f.point(40.1, -0.12),
    f.point(35.68, -0.12), f.point(35.68, -1.36), f.point(27.1, -1.36), f.point(27.1, -0.12),
    f.point(10.36, -0.12), [-73.78, -1009.12], [-60.4, -1008.91], [-56.64, -1007.61],
    [-53.11, -1004.43], [-48.41, -1001.6], [-45.72, -1003.51], [-7, -1003.51],
  ], 0.019);
  road.polygon([
    [-71.15, -1002.7], [-71.25, -999.17], [-68.4, -995.95], [-68.48, -992],
    [-68.43592, -986.82111], [-59.18269, -986.74993], [-59.15323, -985.59901],
    [-49.75323, -985.19901], [-49.2, -985.22],
    [-48.76, -992.34], [-58.91023, -992.55002], [-58.88977, -997.04998],
    [-48.49545, -997.00273], [-46.5, -998.2],
    [-46.5, -1002.93], [-48.41, -1001.6], [-53.11, -1004.43], [-56.64, -1007.61],
    [-60.4, -1008.91], [-73.78, -1009.12], [-84.2, -1010.24], [-87.4, -1012.63],
    [-87.4, -1018.24], [-92.46, -1018.24], [-96.7, -1016.72], [-102.02, -1013.87],
    [-102.48, -1002.88],
  ], 0.022);
  road.polygon([
    [-51.09, -982.2], [-50.92196, -982.45784], [-50.91412, -983.04641],
    [-59.20847, -983.39936], [-59.21625, -982.38778],
  ], 0.022);
  const walk = mesh.face([-109.2, -1046.9], [-102.8, -1026.4]);
  path.polygon([walk.point(7.4, -1.1), walk.point(15.1, -1.1), [-94.61, -1031.61], [-97, -1039.04]], 0.019);
  const bollard = (x, z) => mesh.cap(pillar(mesh, [x, z], 0.105, 0.006, 1.08, 0x3c4444, 6), 1.08, 0x4a5456);
  bollard(-57.51, -1008.54);
  bollard(-48.35, -1007.49);

  const bays = mesh.face([-46.39, -1003.35], [-12.75, -1003.16]);
  const stripes = [0, 4.07, 7.94, 11.86, 15.74, 19.56, 23.14, 25.82, 28.5, 31.14, 33.64];
  for (const x of stripes) bays.deck(x - 0.045, x + 0.045, 0.08, 5.33, 0.031, 0xe7e7da);
  for (let i = 1; i <= 4; i++) {
    const x = (stripes[i] + stripes[i + 1]) / 2;
    bays.deck(x - 0.88, x + 0.88, 3.02, 4.78, 0.031, "access");
  }
  const sign = mesh.face([-6.32, -997.86], [-4.67, -997.80]);
  sign.box(0, sign.length, -0.05, 0.54, -0.24, 0.12, "foot", "concrete", true);
  sign.box(0.023, sign.length - 0.023, 0.53, 2.5, -0.22, 0.096, "directory", 0x727778, true);
  sign.stop(0, sign.length, 0, 0.18, -0.1, 2.51);
  for (const [x, z, skin] of [[-9.87, -997.78, "flag"], [-7.05, -997.9, "tenant"]]) {
    mesh.cap(pillar(mesh, [x, z], 0.27, -0.05, 0.39, "foot"), 0.39, "steel");
    mesh.cap(pillar(mesh, [x, z], 0.065, 0.38, 9.84, "steel", 6), 9.84, zinc);
    mesh.wall([x + 0.052, z], [x + 1.97, z + 0.44], [8.42, 8.04], [9.13, 9.63], skin);
    mesh.wall([x + 1.97, z + 0.424], [x + 0.052, z - 0.016], [8.04, 8.42], [9.63, 9.13], skin);
  }
}

let material;
export function cora(key, data, group, edges, details, road, path) {
  if (key !== "-1_-3") return data;
  if (!material) {
    const map = texture("art/CoraHagey");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.65, vertexColors: true });
  }
  const mesh = frontageMesh(group, edges, { images, material });
  const front = mesh.face([-84.13, -1012.92], [-10.01, -1012.49]);
  wings(mesh, front);
  entrance(mesh, front);
  const east = mesh.face(front.point(right, overhang), front.point(right, -depth));
  curtain(front, false);
  curtain(east, true);
  for (const [a, b] of [
    [front.point(left), front.point(left, overhang)],
    [front.point(right, -depth), front.point(width, -depth)],
  ]) {
    const side = mesh.face(a, b);
    side.panel(0, side.length, soffit, 5.95, "spandrel");
    side.panel(0, side.length, 5.95, 8.57, "glass0");
    side.panel(0, side.length, 8.57, 10.14, "spandrel");
    side.panel(0, side.length, 10.14, 13.05, "glass1");
    side.panel(0, side.length, 13.05, top, "spandrel");
  }
  front.deck(left, right, 0, overhang, top, "roof");
  front.deck(width, right, -depth, 0, top, "roof");
  equipment(mesh);
  arrival(mesh, front, path, road);
  coraSolar(mesh);
  mesh.finish("The Cora Building, 375 Hagey Boulevard");
  return { ...data, b: data.b.filter(row => wayID(row) !== 1395571127) };
}
