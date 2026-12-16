import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import { shelterGroups } from "./boardwalk-shelter-seats.js";

const images = {
  white: [29, 0, 3, 3], alu: [12, 10, 4, 4], steel: [8, 14, 4, 4],
  dark: [12, 14, 4, 4], pane: [16, 14, 6, 8], arch: [0, 22, 8, 8],
  slats: [16, 26, 12, 4], trash: [28, 22, 4, 4], lamp: [26, 5, 6, 3],
};
let aluminium, glass;

const highBacks = new Set([
  1100, 1102, 1106, 1111, 1115, 2670, 2787, 3392, 3453, 3454, 3456, 3662, 3663, 3890,
  3905, 4017, 4026, 4076, 4082, 4086, 4087, "Cavendish",
]);

function bench(mesh, { id, bench: { point } }) {
  const highBack = highBacks.has(id);
  const f = mesh.face(point(0, 0), point(1, 0));
  const box = (l, r, y, top, back, front, skin) =>
    f.box(l, r, y, top, back, front, skin, skin, true);
  box(-0.92, 0.92, 0.419, 0.474, -0.201, 0.22, "slats");
  const height = highBack ? 1.023 : 0.808;
  box(-0.92, 0.92, highBack ? 0.54 : 0.645, height, -0.244, -0.204, highBack ? "dark" : "steel");
  for (const a of [-0.66, 0.66]) {
    box(a - 0.088, a + 0.088, 0.012, 0.04, -0.177, 0.191, "steel");
    box(a - 0.046, a + 0.046, 0.037, 0.423, -0.107, 0.117, "alu");
    box(a - 0.023, a + 0.023, 0.375, 0.766, -0.23, -0.171, "alu");
  }
  for (const a of highBack ? [-0.901, 0.901] : [-0.901, -0.305, 0.305, 0.901]) {
    box(a - 0.014, a + 0.014, 0.634, 0.662, -0.213, 0.161, "alu");
    box(a - 0.012, a + 0.012, 0.46, 0.647, 0.127, 0.154, "alu");
  }
  f.stop(-0.75, 0.75, 0, 0.222, -0.04, height);
}

function canopy(mesh, f, { bays, half, wide, dark, narrow, tint }, eave, post) {
  const depth = wide ? 1.059 : narrow ? 0.612 : 0.82;
  const rise = wide ? 0.295 : dark ? 0.244 : 0.136;
  const skin = dark ? "dark" : "arch";
  const rim = eave - 0.034;
  f.box(-half, half, eave - 0.119, rim, -depth, -post + 0.066, "alu", "steel", true);
  f.box(-half, half, eave - 0.119, rim, post - 0.066, depth, "alu", "steel", true);
  const ribs = [-half];
  for (let j = 1; j < bays; j++) {
    const u = half * (2 * j / bays - 1);
    ribs.push(u - 0.026, u + 0.026);
  }
  ribs.push(half);
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (2 * i / n - 1) * depth, b = (2 * (i + 1) / n - 1) * depth;
    const y = eave + rise * Math.sin(i * Math.PI / n);
    const h = eave + rise * Math.sin((i + 1) * Math.PI / n);
    const l = f.point(-half, a), r = f.point(half, a);
    const q = f.point(-half, b), p = f.point(half, b);
    for (let j = 1; j < ribs.length; j++) {
      const u = ribs[j - 1], v = ribs[j];
      mesh.quad(f.point(u, a), f.point(u, b), f.point(v, b), f.point(v, a),
        [y, h], [h, y], narrow && j === 1 ? "dark" : j % 2 ? skin : "steel", j % 2 ? tint : undefined);
    }
    mesh.quad(r, p, q, l, [y - 0.035, h - 0.035], [h - 0.035, y - 0.035], skin, tint);
    mesh.wall(l, q, [y - 0.035, h - 0.035], [h, y], "alu");
    mesh.wall(p, r, [h - 0.035, y - 0.035], [y, h], "alu");
  }
  f.panel(-half, half, rim, eave, "alu", depth);
  f.panel(half, -half, rim, eave, "alu", -depth);
}

function shelter(mesh, panels, stop) {
  const { point, roof } = stop;
  const { bays, half, wide } = roof;
  const f = mesh.face(point(0, 0), point(1, 0));
  const end = half - 0.131, d = wide ? 0.705 : roof.narrow ? 0.48 : 0.624;
  const eave = wide ? 2.249 : 2.235;
  const top = eave - 0.107;
  for (const u of [-end, end]) {
    for (const v of [-d, d]) {
      f.box(u - 0.039, u + 0.039, 0.013, top, v - 0.039, v + 0.039, "alu", "alu", true);
      f.box(u - 0.081, u + 0.081, 0.012, 0.04, v - 0.081, v + 0.081, "steel", "steel", true);
    }
    const a = point(u, -d), b = point(u, d);
    panels.wall(a, b, 0.156, top, "pane");
    mesh.collision(a, b, 0.049, -0.04, top);
    f.box(u - 0.007, u + 0.007, 1.127, 1.152, -d + 0.032, d - 0.032, 0xdcbc49, 0xdcbc49, true);
    f.box(u - 0.028, u + 0.028, top - 0.035, top + 0.031, -d + 0.012, d - 0.012, "alu", "alu", true);
  }
  for (let j = 1; j < bays; j++) {
    const u = end * (2 * j / bays - 1);
    f.box(u - 0.017, u + 0.017, 0.146, top, -d - 0.022, -d + 0.022, "alu", "alu", true);
  }
  panels.wall(point(-end, -d), point(end, -d), 0.156, top, "pane");
  f.box(-end + 0.037, end - 0.037, 1.127, 1.152, -d - 0.007, -d + 0.007, 0xdcbc49, 0xdcbc49, true);
  f.stop(-end, end, -d, 0.044, -0.04, top);
  canopy(mesh, f, roof, eave, d);
  if (stop.id === 3901) {
    f.box(-0.872, 0.872, top - 0.038, top - 0.008, -d - 0.249, -d - 0.081, "steel", "lamp", true);
  }
}

function bin(mesh, { point, bin: [u, v] }) {
  const f = mesh.face(point(u, v), point(u + 1, v));
  f.box(-0.263, 0.263, 0.013, 0.971, -0.253, 0.253, "trash", "dark", true);
  f.box(-0.281, 0.281, 0.967, 1.008, -0.269, 0.269, "steel", "steel", true);
  f.stop(-0.076, 0.076, 0, 0.275, -0.04, 1.01);
}

function cluster(group, edges, details, name, stops) {
  const mesh = frontageMesh(group, edges, { images, material: aluminium });
  const panels = frontageMesh(group, edges, { images, material: glass });
  for (const stop of stops) {
    if (stop.roof) shelter(mesh, panels, stop);
    if (stop.bench) bench(mesh, stop);
    if (stop.bin) bin(mesh, stop);
  }
  const body = mesh.finish(name);
  const panes = panels.finish(name + " glazing");
  if (panes) panes.castShadow = false;
  const a = stops[0], b = stops.at(-1);
  const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2;
  const radius = Math.hypot(a.x - b.x, a.z - b.z) / 2;
  details.push((p, phone) => {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    body.visible = d < (radius + (phone ? 120 : 220)) ** 2;
    if (panes) panes.visible = d < (radius + (phone ? 65 : 130)) ** 2;
  });
}

export function boardwalkShelters(key, group, edges, details) {
  const groups = shelterGroups[key];
  if (!groups) return;
  if (!aluminium) {
    const map = texture("art/Frederick");
    map.flipY = false;
    aluminium = new MeshStandardMaterial({ map, roughness: 0.53, metalness: 0.21, vertexColors: true });
    glass = new MeshStandardMaterial({
      map, roughness: 0.23, transparent: true, depthWrite: false, side: DoubleSide, forceSinglePass: true,
    });
  }
  for (const [name, stops] of groups) cluster(group, edges, details, name, stops);
}
