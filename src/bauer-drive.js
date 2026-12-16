import { memorial } from "./memorial-complex-grade.js";
import { frontageMesh } from "./king-student-mesh.js";
import { parkGrade } from "./park-grade.js";

const { point } = memorial;
const graphite = 0x313335;

function rim(x, z, radius, n, angle = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = angle - 2 * Math.PI * i / n;
    return [x + Math.cos(a) * radius, z + Math.sin(a) * radius];
  });
}

function jacket(mesh, a, b, y, top, skin, tint) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    mesh.quad(a[i], a[j], b[j], b[i], y, top, skin, tint);
  }
}

function island(mesh) {
  const p = point(95.96, 45.33);
  const y = parkGrade(...p);
  const outer = rim(...p, 4.52, 48, -0.0719);
  const inner = rim(...p, 4.29, 48, -0.0719);
  jacket(mesh, outer, outer, y - 0.06, y + 0.1, "concrete");
  jacket(mesh, outer, inner, y + 0.1, y + 0.1, 0xc3bdb0);
  jacket(mesh, inner, inner, y + 0.1, y - 0.05, 0x84817a);
  mesh.collision(p, p, 4.39, y - 0.2, y + 0.53);

  for (const [u, v, r, h, tint] of [
    [0.24, -0.22, 1.07, 1.66, 0xb9bcbc],
    [1.24, 0.78, 0.68, 0.63, 0x939697],
    [-1.12, 1.79, 0.71, 0.54, 0xbcaaa5],
    [1.08, 2.52, 0.52, 0.37, 0xa1a4a1],
    [-0.4, -2.14, 0.77, 0.58, 0xb7b2ac],
    [-2.1, -0.61, 0.57, 0.64, 0x938e87],
    [2.3, -0.71, 0.66, 0.43, 0x8a8580],
    [2.84, 0.55, 0.53, 0.38, 0xb6b1b1],
    [-2.71, 1.41, 0.6, 0.49, 0xa8a397],
  ]) {
    const b = point(95.96 + u, 45.33 + v);
    const base = rim(...b, r, 7, v);
    const side = base.map(([x, z], i) => [
      x + r * 0.21 * Math.cos(i * 8.1 + u),
      z + r * 0.18 * Math.sin(i * 4.7 + v),
    ]);
    const peak = rim(b[0] - r * 0.2, b[1] + r * 0.11, r * 0.48, 7, v + 0.29);
    jacket(mesh, base, side, y - 0.08, y + h * 0.54, "concrete", tint);
    jacket(mesh, side, peak, y + h * 0.54, y + h, "concrete", tint);
    mesh.cap(peak, y + h, "concrete", tint);
  }
}

function bollard(mesh, u, v, lamp) {
  const p = point(u, v), y = parkGrade(...p);
  const r = lamp ? 0.113 : 0.075;
  const body = rim(...p, r, 8);
  const band = y + (lamp ? 0.82 : 0.73);
  jacket(mesh, body, body, y - 0.05, y + 0.68, graphite);
  jacket(mesh, body, body, y + 0.68, band, lamp ? 0xf2e7d0 : 0xc5c8c4);
  jacket(mesh, body, body, band, y + 0.9, graphite);
  mesh.cap(body, y + 0.9, 0x454644);
  mesh.collision(p, p, r, y - 0.15, y + 0.9);
}

function lamp(mesh, u, v, height, cross) {
  const p = point(u, v), y = parkGrade(...p), top = y + height;
  const base = rim(...p, 0.26, 10);
  jacket(mesh, base, base, y - 0.12, y + 0.42, "concrete");
  mesh.cap(base, y + 0.42, "concrete");
  const side = mesh.face(p, cross ? point(u, v + 1) : point(u + 1, v));
  side.box(-0.073, 0.073, y + 0.4, top, -0.073, 0.073, graphite, graphite, true);
  side.box(-0.51, 0.51, top - 0.19, top - 0.11, -0.042, 0.042, graphite, graphite, true);
  for (const dir of [-1, 1]) {
    const m = dir * 0.718;
    side.box(m - 0.3, m + 0.3, top - 0.212, top - 0.065, -0.18, 0.18, graphite, graphite, true);
    side.box(m - 0.23, m + 0.23, top - 0.24, top - 0.2, -0.134, 0.134, 0xdacfb7, 0xc3c1ab, true);
  }
  mesh.collision(p, p, 0.26, y - 0.2, top);
}

export function bauerDrive(group, edges) {
  const mesh = frontageMesh(group, edges);
  island(mesh);
  for (const [i, u] of [-57.02, -54.26, -51.56, -48.94, -45.08, -42.44, -39.76, -37.06, -34.36].entries())
    bollard(mesh, u, 63.48, i % 4 === 0);
  for (const [i, a] of [0.55, 0.735, 0.92, 1.106, 1.29, 1.475, 1.66, 1.845, 2.03].entries())
    bollard(mesh, 95.96 - 13.82 * Math.cos(a), 45.33 + 13.82 * Math.sin(a), i % 3 === 0);
  for (const v of [10.44, 23.88, 33.97]) {
    const p = point(84.62, v), y = parkGrade(...p);
    const foot = rim(...p, 0.57, 4, Math.PI / 4 - 0.0719);
    const top = rim(...p, 0.73, 4, Math.PI / 4 - 0.0719);
    jacket(mesh, foot, top, y - 0.05, y + 0.84, 0x43403e);
    mesh.cap(top, y + 0.84, "soil");
    mesh.collision(p, p, 0.51, y - 0.17, y + 0.92);
  }
  for (const v of [74.26, 99.17, 121.13, 143.42])
    for (const u of [-68.06, -40.86]) lamp(mesh, u, v, 8.45, false);
  for (const [u, v] of [[83.08, 121.11], [100.22, 121.11], [119.86, 35.89], [119.86, 53.53]])
    lamp(mesh, u, v, 8.74, true);
  mesh.finish("Father David Bauer Drive");
}
