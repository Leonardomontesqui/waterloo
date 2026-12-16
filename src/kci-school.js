import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { school } from "./kci-grade.js";
import { approach } from "./kci-stairs.js";

const images = {
  white: [0, 0, 1, 1], bronze: [1, 0, 2, 2], coping: [0, 2, 3, 3], brick: [3, 0, 5, 5],
  limestone: [8, 0, 4, 5], retaining: [12, 0, 5, 5], sill: [17, 0, 5, 3], iron: [17, 3, 2, 2],
  slate: [22, 0, 5, 5], grass: [27, 0, 5, 5], pane0: [0, 5, 3, 12], pane1: [3, 5, 3, 12],
  pane2: [6, 5, 3, 12], pane3: [9, 5, 3, 12], trio: [12, 5, 5, 12], arch: [17, 5, 5, 10],
  base: [22, 5, 4, 7], lit: [26, 5, 4, 7], ironLamp: [30, 5, 2, 3], number: [30, 8, 2, 2],
  vent: [30, 10, 2, 2], darkPane: [22, 12, 5, 5], wing: [27, 12, 5, 5], cornice: [0, 17, 31, 2],
  wall: [0, 19, 16, 4], roof: [16, 19, 5, 4], oldBrick: [21, 19, 5, 4], stoneWall: [26, 19, 6, 4],
  blind: [0, 23, 4, 9], paired: [4, 23, 4, 7], wallEnd: [8, 23, 4, 8], wingEnd: [12, 23, 4, 8],
};

const { point } = school;
const facade = (mesh, z) => mesh.face(point(0, z), point(1, z));
const tones = [0xffffff, 0xece5dd, 0xfafaf8, 0xe9e5df, 0xf3f1eb];
const windows = ["pane0", "pane1", "pane2", "pane0", "pane1", "pane3", "pane0"];
const width = 13.75;
const face = -23.83;

function portico(mesh, trim) {
  const f = facade(mesh, face), close = facade(trim, face);
  f.stop(-width, width);
  for (const side of [-1, 1]) {
    const outer = side === 1 ? 12.05 : -width;
    f.bays(outer, outer + 1.7, -0.16, 6.04, 1, 2, "brick");
    f.bays(outer, outer + 1.7, 6.04, 14.54, 1, 2, "wallEnd");
    f.box(outer, outer + 1.7, 5.98, 6.21, 0, 0.16, "sill");
    for (let i = 0; i < 4; ++i) {
      const x = side * (5.05 + 2 * i);
      f.bays(x - 1, x + 1, -0.1, 2.73, 1, 1, "brick", -0.11);
      f.panel(x - 1, x - 0.68, 2.73, 5.71, "brick", -0.11);
      f.panel(x + 0.68, x + 1, 2.73, 5.71, "brick", -0.11);
      f.panel(x - 0.68, x + 0.68, 2.73, 5.71, i === 1 ? "lit" : "base", -0.11);
      f.panel(x - 1, x + 1, 5.71, 5.98, "brick", -0.11);
      f.panel(x - 1, x + 1, 6.21, 6.66, "brick", -0.11);
      f.panel(x - 1, x + 1, 6.66, 14.54, windows[(i + 2 + side) % 7], -0.11);
      f.box(x - 0.75, x + 0.75, 2.6, 2.73, -0.12, 0.07, "sill");
    }
    const l = side === 1 ? 4.05 : -12.05;
    f.box(l, l + 8, 5.98, 6.21, -0.12, 0.21, "sill");
    for (let i = 1; i <= 4; ++i) {
      const x = side * (4.05 + 2 * i);
      f.box(x - 0.295, x + 0.295, 6.2, 14.55, -0.13, 0.18, "limestone");
    }
    const edge = 4.05 * side;
    f.box(edge - 0.28, edge + 0.28, 3.98, 14.55, -0.52, 0.18, "limestone");
    f.box(edge - 0.37, edge + 0.37, 5.88, 6.32, 0.14, 0.37, "sill");
  }
  f.panel(-13.34, -12.52, 9.1, 9.92, "number", 0.027);

  for (let i = -1; i <= 1; ++i) {
    const x = i * 2.7;
    f.panel(x - 1.35, x + 1.35, 4.235, 9.05, "arch", -0.43);
    f.panel(x - 1.35, x + 1.35, 9.05, 9.25, "limestone", -0.43);
    f.panel(x - 1.35, x + 1.35, 9.25, 14.54, "trio", -0.43);
    f.box(x - 1.11, x + 1.11, 9.12, 9.26, -0.45, 0.02, "sill");
  }
  for (const x of [-1.35, 1.35]) {
    f.box(x - 0.22, x + 0.22, 4.228, 9.05, -0.45, 0.11, "limestone");
    f.box(x - 0.32, x + 0.32, 9.05, 14.55, -0.45, 0.18, "limestone");
  }
  for (const x of [-3.95, -1.35, 1.35, 3.95]) {
    close.panel(x - 0.09, x + 0.09, 7.02, 7.45, "ironLamp", Math.abs(x) > 3 ? 0.207 : 0.136);
  }
  f.deck(-4.08, 4.08, -0.52, 0.65, 4.25, "sill");
  f.box(-13.88, 13.88, 14.54, 14.78, -0.52, 0.44, "sill");
  f.panel(-width, width, 14.78, 15.05, "limestone");
  f.bays(-width, width, 15.05, 16.88, 10, 1, "brick");
  f.panel(-12.21, 12.21, 15.5, 16.36, "cornice", 0.028);
  for (const x of [-13.03, 13.03]) f.panel(x - 0.39, x + 0.39, 15.5, 16.36, "limestone", 0.028);
  f.bays(-width, width, 16.88, 17.44, 8, 1, "limestone");
  f.box(-13.83, 13.83, 17.44, 17.59, -0.035, 0.29, "sill");
  f.bays(-width, width, 17.59, 17.89, 8, 1, "sill");
  f.box(-14.02, 14.02, 17.89, 18.35, -0.11, 0.49, "sill");
  f.box(-14.07, 14.07, 18.35, 18.61, -0.13, 0.55, "bronze");
  f.panel(width, -width, 16.3, 18.61, "limestone", -0.15);
}

function historicWing(mesh, l, r, z, n, blind) {
  const f = facade(mesh, z), step = (r - l) / n;
  f.stop(l, r);
  for (let j = 0; j < n; j++) {
    const x = l + j * step, w = x + step;
    f.panel(x, w, -0.1, 2.73, "brick");
    f.panel(x, x + 0.33, 2.73, 5.75, "brick");
    f.panel(w - 0.33, w, 2.73, 5.75, "brick");
    f.panel(x + 0.33, w - 0.33, 2.73, 5.75, blind ? "darkPane" : "base");
    f.panel(x, w, 5.75, 6.06, "brick");
    f.panel(x, w, 6.23, 13.72, blind ? "blind" : windows[(2 * j) % 7]);
    if (j > 0) f.box(x - 0.34, x + 0.34, 6.2, 13.75, -0.035, 0.33, "wallEnd", "brick");
    f.panel(x, w, 13.72, 14.14, "brick");
    f.panel(x, w, 14.44, 16.89, "brick");
  }
  f.box(l, r, 6.06, 6.23, 0, 0.48, "sill");
  f.box(l, r, 14.14, 14.44, 0, 0.42, "sill");
  f.panel(l, r, 16.89, 17.06, "bronze");
  f.panel(r, l, 16.3, 17.06, "sill", -0.09);
}

function frontages(mesh) {
  historicWing(mesh, -35.4, -width, -27.2, 11, false);
  historicWing(mesh, width, 36.9, -27.08, 11, true);
  const right = facade(mesh, -26.1);
  right.stop(36.9, 58.51);
  right.bays(36.9, 58.51, -0.1, 15.41, 7, 5, "brick");
  const g = facade(mesh, -23.07);
  g.bays(38.72, 50.63, 1.8, 15.56, 4, 4, "brick", 0, tones);
  g.stop(38.72, 50.63);
  for (const x of [38.72, 50.63]) {
    const a = right.point(x), b = g.point(x);
    const end = x < 40 ? mesh.face(a, b) : mesh.face(b, a);
    end.bays(0, end.length, 1.8, 15.56, 1, 4, "brick");
    end.stop(0, end.length);
  }
  right.deck(38.72, 50.63, 0, 3.03, 15.56, "coping");
  g.box(39.91, 49.44, 3.13, 5.8, -0.03, 0.16, "wing", "sill");
  for (const x of [39.55, 48.61]) g.box(x, x + 1.23, 6.89, 14.11, -0.01, 0.14, "paired", "sill");
  right.box(36.88, 58.54, 15.41, 15.8, -0.17, 0.13, "sill");
}

function shell(mesh) {
  const wall = (a, b, h, skin = "brick", side = false, bottom = -0.18) => {
    const f = mesh.face(point(...a), point(...b));
    const n = Math.ceil(f.length / 3.5);
    if (bottom < 0) f.stop(0, f.length);
    if (!side) {
      f.bays(0, f.length, bottom, h, n, Math.ceil((h - bottom) / 3.7), skin, 0, tones);
      return;
    }
    f.bays(0, f.length, bottom, 2.87, n, 1, skin);
    for (let j = 0; j < 3; ++j) {
      const y = 2.87 + j * 4.12;
      f.bays(0, f.length, y, y + 2.69, n, 1, j === 0 ? "darkPane" : "wing", 0, tones);
      f.bays(0, f.length, y + 2.69, y + 4.12, n, 1, skin);
      for (let i = 0; i <= n; i++) {
        const x = f.length * i / n;
        f.panel(Math.max(0, x - 0.19), Math.min(x + 0.19, f.length), y, y + 2.69, skin, 0.09);
      }
    }
    f.bays(0, f.length, 15.23, h, n, 1, "sill");
  };
  const roof = (ring, h, skin = "roof") => mesh.cap(ring.map((p) => point(...p)), h, skin);
  for (const side of [-1, 1]) {
    const a = [width * side, face], b = [width * side, side < 0 ? -27.2 : -27.08];
    wall(side < 0 ? b : a, side < 0 ? a : b, 18.6);
    wall(side < 0 ? [a[0], -44.65] : b, side < 0 ? b : [a[0], -44.65], 18.6, "brick", false, 16.3);
  }
  wall([-35.4, -82.55], [-35.4, -27.2], 16.37, "brick", true);
  wall([-13.6, -82.55], [-35.4, -82.55], 16.37);
  wall([-13.6, -44.65], [-13.6, -82.55], 16.37);
  wall([-1.05, -44.65], [-13.6, -44.65], 16.3);
  roof([[-35.4, -82.55], [-13.6, -82.55], [-13.6, -44.65], [-35.4, -44.65]], 16.37);
  roof([[-35.4, -44.65], [-width, -44.65], [-width, -27.2], [-35.4, -27.2]], 16.3);
  roof([[-width, -44.65], [width, -44.65], [width, -27.08], [width, face], [-width, face], [-width, -27.2]], 16.3, "coping");
  roof([[width, -44.65], [36.9, -44.65], [36.9, -27.08], [width, -27.08]], 16.3);
  wall([36.9, -27.08], [36.9, -26.1], 15.8);
  wall([58.51, -26.1], [58.51, -124.7], 15.44, "brick", true);
  wall([58.51, -124.7], [17.72, -124.7], 15.44);
  wall([17.72, -124.7], [17.72, -94.73], 7.48);
  wall([17.72, -94.73], [20.96, -94.73], 7.48);
  wall([20.96, -94.73], [20.96, -88.21], 7.48);
  wall([20.96, -88.21], [9.24, -88.21], 10.97);
  wall([9.24, -88.21], [-7.77, -106.05], 10.97);
  wall([-7.77, -106.05], [-16.34, -96.92], 10.97);
  wall([-16.34, -96.92], [-1.05, -79.96], 10.97);
  wall([-1.05, -79.96], [-1.05, -44.65], 10.97);
  wall([36.9, -124.7], [36.9, -44.65], 15.44, "brick", false, 7.48);
  wall([15.1, -88.21], [15.1, -44.65], 11.12, "oldBrick", false, 7.48);
  wall([36.9, -44.65], [15.1, -44.65], 16.3, "brick", false, 7.48);
  wall([15.1, -44.65], [-1.05, -44.65], 16.3, "brick", false, 10.97);
  roof([[36.9, -26.1], [58.51, -26.1], [58.51, -124.7], [36.9, -124.7]], 15.44, "sill");
  roof([[36.9, -44.65], [36.9, -124.7], [17.72, -124.7], [17.72, -94.73],
    [20.96, -94.73], [20.96, -88.21], [15.1, -88.21], [15.1, -44.65]], 7.48);
  roof([[9.24, -88.21], [-7.77, -106.05], [-16.34, -96.92], [-1.05, -79.96],
    [-1.05, -44.65], [15.1, -44.65], [15.1, -88.21]], 10.97);
  const ridge = [point(7.4, -52.2), point(7.4, -68.5)];
  for (const x of [-1.9, 16.3]) {
    const a = point(x, -44.86), b = point(x, -76.1);
    if (x > 0) mesh.quad(a, b, ridge[1], ridge[0], 10.91, 15.37, "slate");
    else mesh.quad(b, a, ridge[0], ridge[1], 10.91, 15.37, "slate");
  }
  for (const [v, peak, sign] of [[-44.86, -52.2, 1], [-76.1, -68.5, -1]]) {
    mesh.quad(point(7.2 - sign * 9.1, v), point(7.2 + sign * 9.1, v),
      point(7.4 + sign * 0.09, peak), point(7.4 - sign * 0.09, peak), 10.91, 15.37, "slate");
  }
  const top = facade(mesh, 0);
  for (const [u, v, x, z, y] of [[-31.2, -62.8, 5.1, 4.8, 16.37], [39.14, -40.48, 4.3, 4.7, 15.44],
    [44.21, -81.9, 4.9, 4, 15.44], [44.21, -72.14, 5.3, 4.1, 15.44], [21.16, -115.44, 6.3, 4.8, 7.48]]) {
    top.box(u, u + x, y - 0.03, y + 1.23, v, v + z, "vent", "coping", true);
  }
}

let material;
export function kciSchool(key, data, group, edges, details, road, path) {
  if (key !== "4_7") return data;
  if (!material) {
    const map = texture("art/Kci");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.78 });
  }
  const mesh = frontageMesh(group, edges, { images, material });
  const fine = frontageMesh(group, edges, { images, material });
  shell(mesh);
  frontages(mesh);
  portico(mesh, fine);
  approach(mesh, fine, path);
  mesh.finish("Kitchener-Waterloo Collegiate");
  const close = fine.finish("KCI entrance metalwork");
  details.push((p, mobile) => {
    close.visible = (p.x - 1817) ** 2 + (p.z - 2781) ** 2 < (mobile ? 91 : 170) ** 2;
  });
  return { ...data, b: data.b.filter((row) => wayID(row) !== 381229207) };
}
