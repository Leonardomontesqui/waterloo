import { frame, shell, charcoal, canopy, equipment, glazing, service, storefront } from "./king-bridge-fronts-shell.js";

function pickup(f, x) {
  f.box(x - 1.31, x + 1.31, 0.93, 2.48, 0.01, 0.31, "collect", charcoal);
  f.box(x - 1.54, x + 1.54, 2.61, 2.84, 0, 1.1, charcoal);
  f.stop(x - 1.31, x + 1.31, 0.31);
}

export function starbucks(mesh) {
  const p = frame(2394.4, -2397.1, 0.979046, -0.203642);
  const [back, east, patio, king] = shell(mesh, p, [
    [-8.73, -6.94], [8.75, -6.92], [8.75, 7.02], [-8.74, 7.01],
  ], 4.76, 5.2, "smooth");
  for (const f of [king, patio, east, back]) {
    f.bays(0, f.length, 3.32, 5.07, 3, 1, "cedar", 0.037, 0xcaa897);
    f.panel(0, f.length, 0.02, 0.29, "concrete", 0.031);
  }
  for (const [f, a, b] of [[king, 7.41, 12.97], [patio, 1, 14.88], [east, 0.7, 4.06]]) {
    f.box(a, b, 3.05, 3.32, 0.01, 1.1, charcoal);
  }
  storefront(patio, 1.19, 14.72, 10.05, "javaDoor", "dining");
  storefront(east, 0.83, 9.2, 2.55, "door", "window", 2.87);
  glazing(king, 7.55, 12.82, 0.46, 2.97, "dining");
  king.panel(1.18, 5.6, 0.01, 5.07, charcoal, 0.086);
  king.panel(1.92, 4.86, 1.58, 4.53, "bucks", 0.155);
  patio.panel(3.99, 10.57, 3.72, 4.65, "coffee", 0.103);
  east.panel(1.37, 7.63, 3.73, 4.62, "coffee", 0.103);
  service(east, 11.45);
  pickup(back, 11.15);
  equipment(mesh, p, 4.76, [[1.28, -2.4, 3.08, 3.1, 1.72], [5.39, -3.6, 0.92, 1.25, 0.66]]);
}

export function wendys(mesh) {
  const p = frame(2402.5, -2352, 0.892994, -0.450069);
  const [east, south, side, , king, rear, kitchen, , door] = shell(mesh, p, [
    [6.06, 1.46], [6.07, 13.43], [-4.25, 13.43], [-4.26, 6.95], [-6.27, 6.95],
    [-6.28, -12.66], [6.06, -12.66], [6.06, -1.05], [4.3, -1.05], [4.29, 1.46],
  ], 4.53, 5.06, "brick");
  const red = 0xae1b29;
  south.box(0.08, 4.47, 0.015, 6.58, -1.15, 0.21, red, red, true);
  south.panel(0.36, 4.19, 4.18, 5.47, "wendys", 0.28);
  south.stop(0.08, 4.47, 0.21);
  king.box(10.41, 15.13, 2.69, 5.76, -0.42, 0.18, red, red, true);
  king.panel(10.64, 14.9, 3.44, 4.86, "wendys", 0.251);
  for (const [f, l, r] of [[east, 0.78, 11.19], [side, 0.42, 5.28], [south, 4.71, 9.69]]) {
    glazing(f, l, r, 0.43, 2.85, "dining");
    f.box(l - 0.18, r + 0.18, 2.95, 3.2, 0, 0.91, charcoal);
    f.panel(l, r, 3.31, 4.91, "rib", 0.04, 0x848281);
  }
  east.panel(3.16, 7.44, 3.38, 4.8, "wendys", 0.112);
  door.panel(0.13, 2.38, 0.01, 2.89, "fastDoor", 0.066);
  door.box(-0.29, 2.8, 2.98, 3.27, 0, 2.31, red);
  glazing(kitchen, 0.36, 3.36, 0.44, 2.8, "dark");
  service(kitchen, 8.9);
  service(rear, 2.7);
  rear.panel(6.7, 9.15, 3.21, 4.11, "louvre", 0.059);
  pickup(king, 4.71);
  pickup(king, 12.79);
  equipment(mesh, p, 4.53, [
    [0.84, 6.82, 2.81, 3.5, 1.95], [1.13, -4.72, 2.55, 2.83, 1.66], [1.22, -9.31, 1.15, 3.3, 0.86],
  ]);
}

export function dollarama(mesh) {
  const p = frame(2461.6, -2362.4, 0.974342, -0.225073);
  const faces = shell(mesh, p, [
    [13.1, -17.34], [13.1, 2.28], [17.34, 2.28], [17.34, 6.11], [13.1, 6.11],
    [13.1, 16.44], [4.49, 16.44], [4.49, 18.24], [-4.72, 18.24], [-4.72, 16.38],
    [-13.01, 16.37], [-13.02, 7.86], [-14.96, 7.86], [-14.96, -1.61], [-12.99, -1.61], [-13, -17.34],
  ], 5.74, 6.51, "concrete", 0x676359);
  for (const f of faces) {
    f.bays(0, f.length, 0.12, 1.11, Math.ceil(f.length / 3), 1, "buff", 0.024);
    f.panel(0, f.length, 4.13, 4.32, 0x887562, 0.027);
  }
  for (const f of [faces[7], faces[12]]) {
    f.box(0.016, f.length - 0.016, 3.9, 7.24, -0.67, 0.16, "panels", "concrete", true);
    f.panel(0.51, f.length - 0.51, 4.65, 6.27, "dollar", 0.239);
    f.box(0.27, f.length - 0.27, 3.44, 3.78, 0, 1.12, 0x24583e);
  }
  storefront(faces[12], 0.56, 8.89, 4.71, "entry", "market", 3.32);
  glazing(faces[7], 0.45, 8.77, 0.47, 3.36, "market");
  glazing(faces[10], 0.76, 7.99, 0.52, 3.36, "market");
  glazing(faces[14], 0.67, 11.88, 0.52, 3.36, "market");
  faces[2].panel(0.29, 3.54, 0.02, 3.78, "bay", 0.08);
  service(faces[4], 7.18);
  service(faces[15], 2.86);
  equipment(mesh, p, 5.74, [[-4, -7.58, 3.1, 2.87, 1.5], [4.23, 5.72, 3.12, 2.87, 1.49]]);
}

export function northgate(mesh) {
  const p = frame(2450.9, -2408.1, 0.971944, -0.235211);
  const [corner, , strip, north, back, , , south] = shell(mesh, p, [
    [-11.87, 18.31], [-11.87, 8.05], [-10.02, 8.05], [-10.03, -18.32],
    [10.93, -18.32], [10.94, 14.85], [7.21, 14.85], [7.22, 18.31],
  ], 6.48, 7.23, "smooth", 0xa49685);
  for (const f of [strip, corner, north, south]) {
    f.bays(0, f.length, 0.01, 1.2, Math.round(f.length / 3), 1, "buff", 0.023);
    f.panel(0, f.length, 1.21, 1.35, 0xb09273, 0.035);
    f.panel(0, f.length, 6.63, 7.1, 0xafa392, 0.03);
  }
  corner.box(0.03, 10.21, 4.01, 8.45, -1.32, 0.09, "panels", "concrete", true);
  south.box(1.43, 10.83, 4.04, 8.44, -1.17, 0.088, "panels", "concrete", true);
  for (const [f, l, r, door, sign, glass] of [
    [strip, 0.72, 9.74, 3.52, "halibut", "dining"],
    [strip, 9.99, 16.91, 12.51, "voila", "dark"],
    [strip, 17.15, 25.56, 20.9, "chicken", "window"],
    [corner, 0.45, 9.71, 6.82, "mad", "dining"],
  ]) {
    storefront(f, l + 0.1, r - 0.1, door, "door", glass, 3.12);
    canopy(mesh, f, l, r, 3.34, 4.19, 1.36, "blueFabric", 0x243e83);
    const x = (l + r) / 2, h = sign === "chicken" ? 0.81 : 0.58;
    f.panel(x - 2.25, x + 2.25, 5.35 - h, 5.35 + h, sign, 0.18);
  }
  glazing(north, 0.86, 9.48, 0.5, 3.15, "dark");
  for (const x of [4.46, 15.85, 26.32]) service(back, x);
  equipment(mesh, p, 6.48, [
    [0.63, -13.4, 3.12, 2.43, 1.07], [0.65, -7.22, 2.42, 2.33, 1.01],
    [2.24, 0.78, 3.29, 2.65, 1.31], [0.67, 10.5, 2.81, 2.38, 1.04],
  ]);
}
