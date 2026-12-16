import { school, stairs, slope, radial } from "./kci-grade.js";
import { kciWalk } from "./kci-walk.js";

const { point } = school;
const { width, centre, inner, outer, steps, landing, top } = stairs;
const metal = 0x363537;
const curb = 0xab9d8b;
const axial = (mesh) => mesh.face(point(0, 0), point(1, 0));

function rail(mesh, a, b, y, end, r = 0.023) {
  const f = mesh.face(a, b);
  const u = f.point(0, r), v = f.point(f.length, r);
  const p = f.point(0, -r), q = f.point(f.length, -r);
  const base = [y - r, end - r], cap = [y + r, end + r];
  mesh.wall(u, v, base, [end + r, y + r], metal);
  mesh.wall(q, p, [end - r, y - r], cap, metal);
  mesh.quad(u, v, q, p, cap, [end + r, y + r], metal);
  mesh.quad(v, u, p, q, [end - r, y - r], base, metal);
}

function post(mesh, x, z, y, h, r = 0.024) {
  const f = axial(mesh);
  f.box(x - r, x + r, y - 0.02, h + 0.009, z - r, z + r, metal, metal, true);
}

function curvedFlight(mesh, fine, side) {
  const edge = (i, radius) => radial(side, i, radius);
  const curve = (i, radius) => point(...edge(i, radius));
  const rise = (landing - 0.019) / steps;
  for (let i = 0; i < steps; i++) {
    const u = curve(i, inner), v = curve(i, outer);
    const p = curve(i + 1, inner), q = curve(i + 1, outer);
    const h = landing - i * rise;
    mesh.cap([u, v, q, p], h, "sill");
    mesh.wall(side > 0 ? p : q, side > 0 ? q : p, h - rise, h, "retaining");
    const a = curve(i, inner - 0.17), b = curve(i + 1, inner - 0.17);
    const from = h + 0.24, to = from - rise;
    if (side > 0) {
      mesh.wall(a, b, -0.04, [to, from], "retaining");
      mesh.wall(p, u, h - 0.025, [from, to], curb);
      mesh.quad(a, b, p, u, [from, to], [to, from], "sill");
      mesh.wall(v, q, h - rise, 3.09, "retaining");
    } else {
      mesh.wall(b, a, -0.04, [from, to], "retaining");
      mesh.wall(u, p, h - 0.025, [to, from], curb);
      mesh.quad(b, a, u, p, [to, from], [from, to], "sill");
      mesh.wall(q, v, h - rise, 3.09, "retaining");
    }
    mesh.collision(u, p, 0.1);
    mesh.collision(v, q, 0.1);
    for (const r of [inner + 0.13, outer - 0.12]) {
      rail(fine, curve(i, r), curve(i + 1, r), h + 0.94, h - rise + 0.94);
      if (i % 3 === 0) post(fine, ...edge(i, r), h, h + 0.94);
      if (i === steps - 1) post(fine, ...edge(steps, r), 0.019, h - rise + 0.94);
    }
  }
  const corner = edge(steps, outer);
  const end = [side * 13, -12.95];
  const wall = (a, b, y, h) => mesh.wall(point(...(side > 0 ? a : b)), point(...(side > 0 ? b : a)), -0.04,
    side > 0 ? [h, y] : [y, h], "retaining");
  wall(corner, end, 3.09, 3.02);
  mesh.collision(point(...corner), point(...end));
  wall(edge(steps, inner - 0.17), edge(steps, inner), 0.26, 0.26);
  const band = [];
  for (let i = 0; i <= steps; i++) band.push(edge(i, outer));
  band.push(end);
  for (let i = 0; i < band.length - 1; i++) {
    const a = band[i], b = band[i + 1];
    const away = ([u, v]) => point(u + 0.17 * side, v - 0.19);
    const p = point(...a), q = point(...b), l = away(a), r = away(b);
    mesh.cap([p, q, r, l], 3.09, "sill");
    mesh.wall(side > 0 ? r : l, side > 0 ? l : r, 2.07, 3.09, "stoneWall");
  }
  return band;
}

function upperStairs(mesh, fine) {
  const f = axial(mesh), rise = (top - landing) / 10;
  f.deck(-width, width, -18.5, centre - inner, landing, "sill");
  f.panel(-width, width, -0.04, landing + 0.24, "retaining", centre - inner + 0.17);
  f.panel(-3.62, 3.62, 0.79, 2.51, "wall", centre - inner + 0.197);
  f.stop(-width, width, centre - inner + 0.06, 0.11);
  f.deck(-width, width, centre - inner, centre - inner + 0.17, landing + 0.24, "sill");
  f.panel(width, -width, landing, landing + 0.24, "sill", centre - inner);
  for (let i = 0; i < 10; ++i) {
    const y = landing + i * rise;
    const z = -18.5 - i * 0.32;
    f.panel(-4.23, 4.23, y, y + rise, "retaining", z);
    f.deck(-4.23, 4.23, z - 0.32, z, y + rise, "sill");
  }
  f.deck(-4.23, 4.23, -23.18, -21.7, top, "sill");
  for (const side of [-1, 1]) {
    const l = side > 0 ? 4.23 : -width;
    f.deck(l, l + width - 4.23, side > 0 ? -27.12 : -27.2, -18.5, 2.1, "grass");
    f.panel(l + width - 4.23, l, 2.07, landing, "retaining", -18.5);
    const outerEdge = side * 4.23;
    const a = point(outerEdge, -18.5), b = point(outerEdge, -23.83);
    mesh.collision(a, b, 0.085);
    const cheek = mesh.face(side > 0 ? a : b, side > 0 ? b : a);
    const bottom = [landing + 0.33, top + 0.33];
    const low = side > 0 ? 0 : 2.13;
    const end = side > 0 ? 3.2 : 5.33;
    const y = side > 0 ? bottom : [...bottom].reverse();
    mesh.wall(cheek.point(low), cheek.point(end), 2.09, [y[1], y[0]], "limestone");
    mesh.wall(cheek.point(end, -0.23), cheek.point(low, -0.23), 2.19, y, "limestone");
    mesh.quad(cheek.point(low), cheek.point(end), cheek.point(end, -0.23),
      cheek.point(low, -0.23), y, [y[1], y[0]], "sill");
    cheek.box(side > 0 ? 3.2 : 0, side > 0 ? 5.33 : 2.13, 2.08, top + 0.33, -0.23, 0, "limestone");
    for (const x of [1.35 * side, 4.08 * side]) {
      rail(fine, point(x, -18.5), point(x, -21.7), landing + 1, top + 1, 0.029);
      rail(fine, point(x, -21.7), point(x, -22.42), top + 1, top + 1);
      for (const i of [0, 5, 10]) post(fine, x, -18.5 - 0.32 * i, landing + i * rise, landing + i * rise + 1);
      post(fine, x, -22.42, top, top + 1);
      if (Math.abs(x) < 2) mesh.collision(point(x, -18.5), point(x, -22.42), 0.035);
    }
  }
  for (const y of [landing + 0.36, landing + 1.03]) {
    const z = centre - inner + 0.085;
    rail(fine, point(-width, z), point(width, z), y, y, 0.029);
  }
  for (let i = 0; i <= 64; ++i)
    post(fine, -width + i * width / 32, centre - inner + 0.085, landing + 0.24, landing + 1.03, i % 8 ? 0.011 : 0.034);
}

function garden(mesh, fine, side) {
  const band = curvedFlight(mesh, fine, side);
  const edge = side > 0 ? 58.51 : -31.95;
  const back = side > 0 ? -27.12 : -27.2;
  const outer = side > 0 ? [[edge, -12.95]] : [[-22.28, -12.95], [-22.28, -15.29], [edge, -15.29]];
  const lawn = [...band, ...outer, [edge, back], [side * width, back]];
  mesh.cap(lawn.map((p) => point(...p)), 2.1, "grass");
  const segments = [band.at(-1), ...outer];
  if (side > 0) segments.push([edge, -26.1]);
  for (let i = 0; i < segments.length - 1; ++i) {
    const a = point(...segments[i]), b = point(...segments[i + 1]);
    const f = mesh.face(side > 0 ? a : b, side > 0 ? b : a);
    const n = Math.ceil(f.length / 3.6);
    f.bays(0, f.length, -0.08, 2.31, n, 1, "stoneWall");
    const inset = i === 1 ? 0.24 : 0;
    f.box(side > 0 ? inset : (i === 1 ? 0.026 : 0), f.length - (side < 0 ? inset : 0), 2.31, 2.39, -0.24, 0.026, "sill");
    f.panel(f.length, 0, 2.09, 2.31, "coping", -0.19);
    f.stop(0, f.length, -0.07, 0.12);
    if (i === 0) {
      for (const y of [2.68, 3.1]) rail(fine, f.point(0, -0.1), f.point(f.length, -0.1), y, y);
      for (let j = 0; j < n; ++j) {
        const [u, v] = school.local(...f.point((j + 0.3) * f.length / n, -0.1));
        post(fine, u, v, 2.38, 3.1, 0.036);
      }
    }
  }
}

function ramp(mesh, fine) {
  for (const [l, r, a, b, y, end] of slope) {
    mesh.quad(point(l, a), point(l, b), point(r, b), point(r, a), [y, end], [end, y], "sill");
  }
  for (const [u, start, end, y, h] of [[-37.35, -28.8, -24.8, 0.019, 0.96], [-37.35, -24.8, -23.05, 0.96, 0.96],
    [-37.35, -23.05, -14.38, 0.96, 0.019], [-35.55, -23.05, -14.38, 0.96, 1.95],
    [-33.75, -24.8, -14.38, 2.08, 1.95], [-31.95, -15.29, -12.84, 2.1, 2.1]]) {
    const a = point(u, start), b = point(u, end);
    mesh.wall(a, b, -0.06, [h, y], "retaining");
    mesh.collision(a, b, 0.065);
    rail(fine, a, b, y + 0.98, h + 0.98);
    for (let k = 0; k < 4; ++k) {
      const height = y + (h - y) * k / 4;
      post(fine, u, start + (end - start) * k / 4, height, height + 0.98);
    }
  }
  const f = axial(mesh);
  f.box(-35.55, -31.95, -0.02, 2.32, -12.98, -12.84, "retaining");
  f.stop(-35.55, -31.95, -12.9, 0.08);
  f.deck(-33.75, -31.95, -27.22, -26.98, 2.1, "sill");
  f.panel(-31.95, -33.75, -0.04, 2.1, "retaining", -26.98);
  mesh.wall(point(-33.75, -26.98), point(-33.75, -24.8), -0.06, 2.1, "retaining");
  mesh.collision(point(-33.75, -26.98), point(-33.75, -24.8));
  mesh.wall(point(-31.95, -26.98), point(-31.95, -15.29), 1.94, 2.1, "retaining");
  f.panel(-33.75, -35.55, 0, 0.96, "retaining", -24.8);
  f.stop(-35.55, -33.75, -24.8, 0.05);
}

export function approach(mesh, fine, path) {
  kciWalk(path);
  garden(mesh, fine, -1);
  garden(mesh, fine, 1);
  upperStairs(mesh, fine);
  ramp(mesh, fine);
}
