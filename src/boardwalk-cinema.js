import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { atBoardwalk, boardwalkAngle } from "./boardwalk-plan.js";
import { cinemaCourt } from "./boardwalk-cinema-paving.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";

const { point } = axes(...atBoardwalk(-158, -482), boardwalkAngle + Math.PI / 2);
const plane = (mesh, z = 0) => mesh.face(point(0, z), point(1, z));
const images = {
  logo: [0, 0, 22, 4], concrete: [22, 0, 5, 4], zinc: [27, 0, 5, 4], sky0: [0, 4, 7, 8],
  sky1: [7, 4, 7, 8], sky2: [14, 4, 7, 8], sky3: [21, 4, 4, 8], entry: [0, 12, 9, 5],
  lobby: [9, 12, 7, 5], lobby2: [16, 12, 7, 5], side: [23, 12, 4, 5], soffit: [25, 4, 7, 4],
  charcoal: [25, 8, 4, 4], white: [29, 8, 1, 1], lamp: [30, 8, 2, 2], metal: [29, 10, 3, 2],
  can: [27, 12, 5, 5], cinemas: [0, 17, 5, 5], imax: [5, 17, 5, 9], laser: [10, 17, 5, 9],
  film0: [15, 17, 4, 6], film1: [19, 17, 4, 6], film2: [23, 17, 4, 6], film3: [27, 17, 4, 6],
  door: [0, 22, 5, 7], stone: [15, 23, 4, 4], solar: [19, 23, 6, 4], vent: [25, 23, 3, 3],
  roof: [25, 26, 6, 5], roofUnit: [28, 23, 3, 3], shrub: [5, 26, 5, 4],
};

const concrete = [0xf7f7f5, 0xfefdfc, 0xf5f4f3, 0xfdfdfd, 0xf2f3f4];
const lower = 11.06, upper = 12.29;
const ring = [
  [-31.64, 22.06], [-31.64, 18.12], [-43.15, 18.12], [-43.15, 6.19], [-45.89, 6.19],
  [-45.89, -3.61], [-43.15, -3.61], [-43.15, -18.92], [-31.64, -18.92], [-31.64, -23.42],
  [-18.74, -23.42], [-18.74, -28.72], [16.67, -28.72], [16.67, -23.55], [29.92, -23.55],
  [29.92, -18.98], [41.94, -18.98], [41.94, -4.51], [44.54, -4.51], [44.54, 6.4],
  [41.94, 6.4], [41.94, 18.12], [29.92, 18.12], [29.92, 22.06],
];

function envelope(mesh) {
  for (let i = 1; i < ring.length; i++) {
    const f = mesh.face(point(...ring[i]), point(...ring[i - 1]));
    const h = i >= 11 && i <= 13 ? upper : lower;
    const w = f.length, count = Math.ceil(w / 5.7);
    f.stop(0, w);
    f.bays(0, w, -0.09, 0.6, count, 1, "stone");
    f.bays(0, w, 0.6, 5.82, count, 1, "concrete", 0, concrete);
    f.panel(0, w, 5.82, 6.52, "stone");
    f.bays(0, w, 6.52, h + 0.53, count, 1, "concrete", 0, concrete);
    f.panel(0, w, h + 0.53, h + 0.63, 0x73757a);
    f.panel(w, 0, h, h + 0.63, "metal", -0.055);
    if (i === 5 || i === 7 || i === 12 || i === 16 || i === 19) {
      f.panel(w / 2 - 1.18, w / 2 + 1.18, 0, 2.79, "door", 0.044);
      f.panel(w / 2 - 0.21, w / 2 + 0.21, 3.17, 3.51, "lamp", 0.045);
    }
  }
  const cap = (ring, y) => mesh.cap(ring.map((p) => point(...p)), y);
  cap([...ring.slice(0, 11), [-18.74, 22.06]], lower);
  cap([[16.67, 22.06], ...ring.slice(13)], lower);
  cap([[-18.74, -28.72], [16.67, -28.72], [16.67, 20.36], [-18.74, 20.36]], upper);
  const left = mesh.face(point(-18.74, -23.42), point(-18.74, 20.36));
  const right = mesh.face(point(16.67, 20.36), point(16.67, -23.55));
  for (const f of [left, right]) f.bays(0, f.length, lower, upper, 6, 1, "metal");
}

function equipment(mesh) {
  const f = plane(mesh);
  for (const [l, r, b, d, y, rows] of [
    [-36.78, -18.84, 3.91, 17.31, lower, 9], [18.46, 39.03, 5.35, 14.53, lower, 10],
    [22.69, 31.24, -14.88, -6.28, lower, 4], [22.73, 27.26, -17.71, -14.94, lower, 2],
    [-12.16, 12.64, -27.51, -6.29, upper, 12],
  ]) {
    const w = (r - l) / rows;
    for (let j = 0; j < rows; j++) {
      const a = l + j * w, c = a + w - 0.1;
      const p = f.point(a, b), q = f.point(a, d), u = f.point(c, d), v = f.point(c, b);
      mesh.quad(p, q, u, v, y + 0.12, y + 0.36, "solar");
      mesh.wall(q, u, y, [y + 0.36, y + 0.12], 0x939799);
      mesh.wall(v, p, y, [y + 0.12, y + 0.36], 0x7e8387);
      mesh.wall(u, v, y, y + 0.36, 0x565a60);
      mesh.wall(p, q, y, y + 0.12, 0x85898a);
    }
  }
  for (const [x, z, w, d, y, h] of [
    [34.61, -3.1, 3.69, 3.77, lower, 1.39], [25.39, -3.45, 2.4, 2.6, lower, 1.1],
    [-38.22, -2.74, 2.71, 2.95, lower, 1.15], [-25.62, -3.34, 2.65, 3.19, lower, 1.08],
    [4.2, 0.18, 5.45, 3.22, upper, 1.51], [-9.75, -1.26, 2.86, 3.14, upper, 1.55],
    [-4.5, 2.1, 4.48, 3.4, upper, 1.44],
  ]) {
    f.box(x, x + w, y - 0.05, y + h, z, z + d, "vent", "metal", true);
    f.deck(x + 0.12, x + w - 0.12, z + 0.1, z + d - 0.1, y + h + 0.031, "roofUnit");
  }
  f.box(-7.19, 6.22, upper - 0.04, upper + 0.71, 7.08, 8.13, "metal", "metal", true);
  f.box(-7.34, -6.28, upper - 0.035, upper + 0.72, 0.45, 7.2, "metal", "metal", true);
}

function auditorium(mesh, fine, l, r, left) {
  const f = plane(mesh, 22.06), trim = plane(fine, 22.06);
  const n = Math.ceil((r - l) / 5);
  f.stop(l, r);
  f.bays(l, r, -0.08, 0.5, n, 1, "stone");
  f.bays(l, r, 0.5, 5.8, n, 1, "concrete", 0, concrete);
  f.panel(l, r, 5.8, 6.49, "stone");
  f.bays(l, r, 6.49, 11.58, n, 1, "concrete", 0, concrete);
  f.panel(l, r, 11.58, 11.69, 0x818488);
  f.panel(r, l, lower, 11.69, "metal", -0.064);
  if (left) {
    f.box(r - 5.14, r - 0.35, 5.81, 10.21, 0, 0.18, "cinemas", 0x26282c);
    f.box(r - 5.28, r - 0.19, 5.73, 5.86, 0.02, 0.51, 0x4d4e51);
    f.box(r - 5.28, r - 0.19, 10.19, 10.34, 0.015, 0.5, 0x4d4e51);
  } else {
    for (const [x, title] of [[17.88, "laser"], [24.96, "imax"]]) {
      f.panel(x - 2.74, x + 2.74, 3.57, 11.07, title, 0.041);
      for (const a of [x - 1.93, x + 1.93]) trim.box(a - 0.128, a + 0.128, 11.24, 11.36, 0, 0.51, 0x323239, "metal");
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = l + 1.65 + i * 2.13;
    trim.panel(x - 0.56, x + 0.56, 0.91, 2.62, "film" + ((i + (left ? 0 : 2)) % 4), 0.036);
    trim.box(x - 0.64, x + 0.64, 2.63, 2.69, 0, 0.26, 0x25282d);
  }
}

function entrance(mesh) {
  const glass = plane(mesh, 20.36), silver = plane(mesh, 21.66);
  const left = -15.78, right = 14.03;
  silver.stop(left, -11.23);
  glass.stop(-11.23, right);
  const ends = [
    [point(left, 22.06), point(left, 21.66), 11.69],
    [point(-11.23, 21.66), point(-11.23, 20.36), 12.18],
    [point(right, 20.36), point(right, 22.06), 11.69],
  ];
  for (const [a, b, y] of ends) {
    mesh.wall(a, b, -0.04, y, "zinc");
    mesh.collision(a, b);
  }
  silver.bays(left, -11.23, -0.09, 12.18, 1, 3, "zinc");
  const panes = [
    [-11.23, -8.43, "side", "sky3"],
    [-8.43, -1.49, "entry", "sky1"],
    [-1.49, 5.91, "lobby", "sky0"],
    [5.91, right, "lobby2", "sky2"],
  ];
  for (const [a, b, ground, sky] of panes) {
    glass.panel(a, b, -0.02, 4.53, ground);
    glass.panel(a, b, 4.53, 5.21, "charcoal");
    glass.panel(a, b, 5.21, 12.18, sky);
    if (a !== -11.23) {
      glass.box(a - 0.15, a + 0.15, 5.19, 12.19, -0.03, 1.25, "metal", "zinc");
      glass.box(a - 0.11, a + 0.11, -0.01, 4.54, -0.035, 0.13, "metal");
    }
  }
  const fasciaEnd = 29.67;
  silver.bays(left, fasciaEnd, 12.18, 15.17, 10, 1, "zinc");
  silver.panel(fasciaEnd, left, 12.18, 15.17, "metal", -2.58);
  silver.deck(left, fasciaEnd, -2.58, 0, 15.17, "metal");
  silver.deck(-11.23, right, 0, -2.58, 12.18, "soffit");
  silver.deck(right, fasciaEnd, 0, -2.58, 12.18, "metal");
  mesh.wall(silver.point(left, -2.58), silver.point(left), 12.18, 15.17, "metal");
  mesh.wall(silver.point(fasciaEnd), silver.point(fasciaEnd, -2.58), 12.18, 15.17, "metal");
  silver.panel(-7.37, 7.92, 12.24, 15.09, "logo", 0.061);
  for (const [l, r] of [[-18.74, left], [right, 16.67]]) {
    glass.deck(l, r, 0, 1.7, lower, "roof");
    glass.panel(l, r, lower, upper, "metal");
  }
  mesh.wall(glass.point(left), silver.point(left), lower, 12.18, "zinc");
  for (const x of [14.66, 21.76, 28.83])
    glass.box(x - 0.26, x + 0.26, lower - 0.04, 12.22, -0.45, 0.84, "zinc", "metal", true);
  glass.panel(-11.21, 14.18, 4.55, 5.2, "metal", 3.94);
  glass.deck(-11.21, 14.18, 0, 3.94, 5.2, "metal");
  glass.deck(-11.21, 14.18, 3.94, 0, 4.55, "soffit");
  mesh.wall(glass.point(-11.21), glass.point(-11.21, 3.94), 4.55, 5.2, "metal");
  mesh.wall(glass.point(14.18, 3.94), glass.point(14.18), 4.55, 5.2, "metal");
  for (const x of [-8.43, -1.49, 5.91]) {
    glass.box(x - 0.21, x + 0.21, 0.014, 4.56, 2.74, 3.16, "metal", "metal", true);
    glass.stop(x - 0.04, x + 0.04, 2.95, 0.24);
  }
}

function bollard(mesh, x, z) {
  const n = 8, circle = (r) => Array.from({ length: n }, (_, j) =>
    point(x + Math.cos(j * Math.PI / 4) * r, z - Math.sin(j * Math.PI / 4) * r));
  const base = circle(0.165), foot = circle(0.109), cap = circle(0.092);
  for (let j = 0; j < n; ++j) {
    const k = (j + 1) % n;
    mesh.wall(base[j], base[k], 0.013, 0.125, 0x22262c);
    mesh.quad(base[j], base[k], foot[k], foot[j], 0.125, 0.23, 0x343538);
    mesh.quad(foot[j], foot[k], cap[k], cap[j], 0.23, 0.95, 0x24282e);
  }
  mesh.cap(cap, 0.95, 0x383b3e);
  const p = point(x, z);
  mesh.collision(p, p, 0.15, -0.1, 0.96);
}

function approach(mesh) {
  const f = plane(mesh);
  for (let i = 0; i < 11; ++i) bollard(mesh, -11.19 + 2.31 * i, 26.1);
  for (const x of [3.83, 8.39, 11.92]) {
    for (const j of [-0.93, 0.93]) {
      f.box(x + j - 0.065, x + j + 0.065, 0.015, 0.46, 21.12, 21.6, 0x272628, 0x373439, true);
      f.box(x + j - 0.04, x + j + 0.04, 0.45, 0.895, 21.09, 21.16, 0x282b2c, 0x373439, true);
    }
    for (let i = 0; i < 4; i++) {
      const z = 21.14 + i * 0.132, y = 0.55 + i * 0.1;
      f.box(x - 1.15, x + 1.15, 0.452, 0.504, z, z + 0.116, 0x3d3935, 0x554840, true);
      f.box(x - 1.15, x + 1.15, y, y + 0.078, 21.055, 21.115, 0x54473f, 0x3b3530, true);
    }
    f.stop(x - 0.93, x + 0.93, 21.38, 0.29, -0.1, 0.86);
  }
  for (const x of [-8.43, -1.49, 5.91]) {
    f.box(x - 0.31, x + 0.31, 0.01, 1.05, 23.58, 24.18, "can", "can", true);
    f.box(x - 0.33, x + 0.33, 1.04, 1.1, 23.56, 24.2, 0x202126, 0x36373a, true);
    f.deck(x - 0.19, x + 0.19, 23.75, 24.01, 1.113, 0x111217);
    f.stop(x - 0.06, x + 0.06, 23.86, 0.33, -0.06, 1.08);
  }
  for (const [x, z] of [[-11.17, 29.66], [-23.44, 29.6]]) {
    const bed = (w, d) => [f.point(x - w, z - d), f.point(x - w, z + d), f.point(x + w, z + d), f.point(x + w, z - d)];
    const outer = bed(1.03, 0.67), inner = bed(0.79, 0.46);
    mesh.cap(inner, 0.15, "shrub");
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      mesh.quad(outer[i], outer[j], inner[j], inner[i], -0.006, 0.15, "shrub", 0xc9c7bd);
    }
  }
}

let material;
export function boardwalkCinema(key, data, group, edges, details, road, path) {
  if (key !== "-9_5") return data;
  if (!material) {
    const map = texture("art/BoardwalkCinema");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.62 });
  }
  const shell = frontageMesh(group, edges, { material, images });
  const fine = frontageMesh(group, edges, { material, images });
  cinemaCourt(path, road);
  envelope(shell);
  entrance(shell);
  auditorium(shell, fine, -31.64, -15.78, true);
  auditorium(shell, fine, 14.03, 29.92, false);
  equipment(shell);
  approach(fine);
  shell.finish("Landmark Cinemas Waterloo");
  const close = fine.finish("Landmark poster cases and forecourt");
  const [x, z] = point(0, 22.6);
  details.push((p, phone) => {
    close.visible = (p.x - x) ** 2 + (p.z - z) ** 2 < (phone ? 83 : 143) ** 2;
  });
  return { ...data, b: data.b.filter((row) => wayID(row) !== 1857913711) };
}
