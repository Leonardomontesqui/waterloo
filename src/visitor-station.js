import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { platform, stationFrame } from "./visitor-station-grade.js";

const { point } = stationFrame;
const floor = platform - 0.018;
const soffit = floor + 2.98, eave = floor + 3.14;
const west = -9.59, east = 11.24, north = -2.08, south = 6.72;
const bay = -1.34;
const images = {
  loft: [1, 0.05, 3.65, 2.65], cedar: [0, 0, 10, 5], roof: [0, 5, 10, 5], doors: [10, 0, 6, 5],
  sash: [10, 5, 2, 5], curtain: [12, 5, 2, 5], ticket: [14, 5, 2, 5],
  pair: [0, 10, 5, 3], bay: [5, 10, 5, 3], transom: [10, 10, 4, 2],
  side: [14, 10, 2, 2], name: [10, 12, 6, 1], ginger: [0, 13, 5, 3],
  visitor: [5, 13, 4, 2], plank: [9, 13, 3, 2], beam: [12, 13, 3, 2],
  white: [15, 13, 1, 1], post: [15, 14, 1, 2], soffit: [5, 15, 4, 1],
  edge: [9, 15, 5, 1], brace: [14, 15, 1, 1],
};
for (const [id, [x, y, w, h]] of Object.entries(images))
  images[id] = [x * 2 + 0.0625, y * 2 + 0.0625, w * 2 - 0.125, h * 2 - 0.125];

function wall(mesh, a, b) {
  const f = mesh.face(a, b);
  const n = Math.ceil(f.length / 5.84);
  for (let i = 0; i < n; i++)
    f.panel(i * f.length / n, (i + 1) * f.length / n, floor - 0.57, soffit, "cedar");
  f.panel(0, f.length, floor - 1.17, floor - 0.57, 0x514d43);
  f.stop(0, f.length, 0, 0.046, floor - 1.2, soffit);
  return f;
}

function brace(mesh, f, at) {
  mesh.wall(f.point(at), f.point(at, 0.59), soffit - 0.57, soffit, "brace");
}

function glazing(f, at, width, bottom, top, image, depth = 0.025) {
  f.panel(at - width / 2, at + width / 2, floor + bottom, floor + top, image, depth);
}

function elevation(mesh, trackside) {
  const sign = trackside ? -1 : 1;
  const left = trackside ? -11.38 : -7.23, right = trackside ? 7.23 : 11.38;
  const p = (u, d = 0) => point(bay + u * sign, 2.32 + sign * (3.37 + d));
  const f = mesh.face(p(0), p(1));
  wall(mesh, p(left), p(-1.65));
  wall(mesh, p(1.65), p(right));
  for (const i of [-1, 1]) {
    const ends = [p(0.99 * i, 0.68), p(1.65 * i)];
    if (i < 0) ends.reverse();
    const cheek = wall(mesh, ...ends);
    glazing(cheek, cheek.length / 2, 0.804, 0.82, 2.13, trackside ? "ticket" : "side");
  }
  const ticket = wall(mesh, p(-0.99, 0.68), p(0.99, 0.68));
  glazing(ticket, 0.99, 1.8, 0.8, 2.1, trackside ? "pair" : "bay");
  glazing(ticket, 0.99, 1.92, 2.22, 2.65, "name");

  if (trackside) {
    for (const x of [-10, -7.98]) glazing(f, x, 1.46, 2.12, 2.83, "transom");
    for (const x of [-6.09, 5.81]) glazing(f, x, 1.04, 0.61, 2.82, "sash");
    for (const x of [-3.73, 2.97]) glazing(f, x, 2.01, 0, 2.83, "doors");
    for (const x of [-11.3, -9.04, -6.99, -5.35, -2.19, 2.14, 4.67, 7.12])
      brace(mesh, f, x);
  } else {
    for (const x of [-5.89, 4.89]) glazing(f, x, 1.028, 0.63, 2.82, "curtain");
    for (const x of [-3.56, 2.8, 7.45, 9.93])
      glazing(f, x, 1.55, 2.12, 2.82, "transom");
    glazing(f, 7.45, 1.92, 1.19, 2.01, "visitor");
    for (const x of [-7.1, -4.91, -2.2, 2.09, 4, 6.18, 8.73, 11.23])
      brace(mesh, f, x);
  }
}

function ends(mesh) {
  const end = wall(mesh, point(10.04, 5.69), point(10.04, -1.05));
  for (const x of [1.37, 5.37]) glazing(end, x, 1.55, 2.02, 2.76, "transom");
  glazing(end, 3.37, 1.92, 2.28, 2.71, "name");
  for (const x of [0.15, 2.34, 4.4, 6.59]) brace(mesh, end, x);
  const store = wall(mesh, point(-8.57, -1.05), point(-8.57, 5.69));
  glazing(store, 1.32, 2.035, 0, 2.84, "doors");
  glazing(store, 4.61, 1.24, 0.64, 2.78, "curtain");
  for (const x of [0.1, 2.7, 5.44, 6.61]) brace(mesh, store, x);
}

function hip(mesh, f, start, end) {
  const reach = Math.min(4.4, (end - start) / 2 - 0.016);
  const count = end - start < 10 ? 2 : 4;
  const span = (end - start) / count;
  const trim = (u) => start + reach + (u - start) * (1 - 2 * reach / (end - start));
  for (let i = 0; i < count; i++) {
    const l = start + span * i, r = start + span * (i + 1);
    mesh.quad(
      f.point(l), f.point(r), f.point(trim(r), -reach), f.point(trim(l), -reach),
      eave, eave + reach * 0.8, "roof",
    );
  }
}

function gable(mesh, f, half, rise, front, run) {
  const peak = eave + rise;
  for (const s of [-1, 1]) {
    const end = s * half;
    const pieces = front > 4 ? 3 : 1;
    for (let j = 0; j < pieces; j++) {
      const v = (a) => front * (1 - a / pieces);
      const apex = (a) => v(a) - run * a / pieces;
      mesh.quad(
        f.point(end, v(j)), f.point(end, v(j + 1)),
        f.point(0, apex(j + 1)), f.point(0, apex(j)), eave, peak, "roof",
      );
    }
    const recess = front - 0.251;
    mesh.wall(f.point(end, recess), f.point(0, recess),
      soffit, [peak - 0.139, soffit + 0.021], "loft");
    mesh.wall(f.point(end, front), f.point(0, front),
      [soffit, peak - 0.16], [peak, eave], "beam");
    mesh.quad(
      f.point(end, front), f.point(end, front - 0.26),
      f.point(0, front - 0.26), f.point(0, front),
      soffit, peak - 0.16, "soffit",
    );
  }
  f.panel(-1.11, 1.11, peak - 1.63, peak - 0.121, "ginger", front - 0.022);
  f.box(-0.019, 0.019, peak - 0.17, peak + 0.237, front - 0.08, front - 0.044, 0x48534c, 0x354041, true);
}

function roof(mesh) {
  const southFace = mesh.face(point(bay, south), point(bay + 1, south));
  const northFace = mesh.face(point(bay, north), point(bay - 1, north));
  const eastFace = mesh.face(point(east, 2.32), point(east, 1.32));
  const westFace = mesh.face(point(west, 0.04), point(west, 1.04));
  for (const [f, l, r] of [
    [southFace, west - bay, east - bay],
    [northFace, bay - east, bay - west],
    [eastFace, -4.4, 4.4],
    [westFace, -2.12, 6.68],
  ]) {
    hip(mesh, f, l, r);
    if (f === westFace) {
      f.panel(2.12, r, soffit, eave, "beam");
      gable(mesh, f, 2.12, 1.696, 11.25, 2.12);
    } else {
      f.panel(l, -1.91, soffit, eave, "beam");
      f.panel(1.91, r, soffit, eave, "beam");
      gable(mesh, f, 1.91, 1.845, 0.24, 1.845 / 0.8);
    }
  }
  const beam = mesh.face(point(0, 0), point(1, 0));
  for (let i = 0; i < 5; i++) {
    const l = west + i * (east - west) / 5, r = west + (i + 1) * (east - west) / 5;
    beam.deck(l, r, north, 2.16, soffit, "soffit");
    beam.deck(l, r, 2.16, south, soffit, "soffit");
  }
  for (const v of [north, 2.16]) beam.panel(-20.84, west, soffit, eave, "beam", v);
  for (let u = -20.84; u < west; u += 3.75)
    beam.deck(u, u + 3.75, north, 2.16, soffit, "soffit");
  beam.box(-5.28, 6.93, eave + 3.436, eave + 3.552, 2.244, 2.396, "edge", "edge", true);
  for (const u of [-4.67, -2.88, -1.09, 0.7, 2.49, 4.28, 6.07])
    beam.box(u - 0.194, u + 0.194, eave + 3.02, eave + 3.324, 1.752, 1.997, 0x252928, 0x323636, true);

  for (const u of [-19.78, -14.18]) {
    beam.box(u - 0.13, u + 0.13, floor - 0.04, soffit - 0.18, -0.09, 0.17, "post", "post", true);
    beam.box(u - 0.195, u + 0.195, soffit - 0.208, soffit + 0.027, -0.149, 0.229, "plank", "plank", true);
    for (const side of [-1, 1]) {
      mesh.wall(point(u + side * 0.13, 0.04), point(u + side * 0.88, 0.04),
        soffit - 0.72, soffit - 0.012, "brace");
      mesh.wall(point(u, 0.04 + side * 0.13), point(u, 0.04 + side * 0.88),
        soffit - 0.72, soffit - 0.012, "brace");
    }
    beam.stop(u - 0.04, u + 0.04, 0.04, 0.156, floor, soffit);
  }
}

// Project the shingles along each eave. Stretching rectangular UVs to a
// hip would pull every row to a point at the ridge.
function shingles(geometry) {
  const { position, uv } = geometry.attributes;
  const [x, y, w, h] = images.roof;
  const left = (x + 0.0625) / 32, bottom = (y + h - 0.0625) / 32;
  for (let k = 0; k < position.count; k += 4) {
    if (uv.getX(k) !== left || uv.getY(k) !== bottom) continue;
    const dx = position.getX(k + 1) - position.getX(k);
    const dz = position.getZ(k + 1) - position.getZ(k);
    const length = Math.hypot(dx, dz);
    const along = (j) => (
      (position.getX(k + j) - position.getX(k)) * dx +
      (position.getZ(k + j) - position.getZ(k)) * dz
    ) / length;
    const l = Math.min(0, along(2), along(3)), r = Math.max(length, along(2), along(3));
    const u = Math.min(0.114, (w - 0.125) / (32 * (r - l)));
    for (let j = 0; j < 4; j++)
      uv.setXY(k + j, left + u * (along(j) - l),
        bottom - (position.getY(k + j) - position.getY(k)) * 0.086);
  }
}

let material;
export function visitorStation(key, data, group, edges) {
  if (key !== "2_3") return data;
  if (!material) {
    const map = texture("art/VisitorStation");
    map.flipY = false;
    material = new MeshStandardMaterial({
      map, vertexColors: true, roughness: 0.8, alphaTest: 0.48, side: DoubleSide,
    });
  }
  const mesh = frontageMesh(group, edges, { images, material });
  elevation(mesh, false);
  elevation(mesh, true);
  ends(mesh);
  roof(mesh);
  shingles(mesh.finish("Waterloo Visitor Information Centre").geometry);
  return { ...data, b: data.b.filter((row) => wayID(row) !== 2601637721) };
}
