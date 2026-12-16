import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { deck, rampLevel } from "./open-text-parking-grade.js";
import { parkingAprons } from "./open-text-parking-aprons.js";

const { point: p, north, south, left, right, returnX, returnZ, rampLeft, rampRight, base, top, toe, crest } = deck;
const crown = top + 1.18, beam = 2.63, roof = 2.97;
const images = {
  row: [0, 0, 8, 4], aisle: [8, 0, 8, 4], bays: [0, 4, 4, 3], underside: [4, 4, 8, 3],
  mulch: [12, 4, 4, 3], spandrel: [0, 7, 8, 2], concrete: [8, 7, 8, 2], pilot: [0, 9, 2, 5],
  stair: [2, 9, 5, 5], door: [7, 9, 3, 5], ramp: [10, 9, 6, 5], cap: [0, 14, 6, 2],
  roof: [6, 14, 4, 2], beam: [10, 14, 5, 2], white: [15, 14, 1, 2],
};
for (const rect of Object.values(images))
  for (let i = 0; i < 4; i++) rect[i] = 2 * rect[i] + (i < 2 ? 0.0625 : -0.125);

function surfaces(mesh) {
  const spans = [left, returnX, rampLeft, rampRight, 25.96, right];
  const runs = [north, -46.54, toe, -30.91, -22.59, -14.28, -5.95, 2.41,
    10.82, crest, returnZ, 25.57, 33.93, 39.54, 46.07, south];
  const tones = [0xf3f4f3, 0xf5f2ef, 0xffffff, 0xf2f2f2];
  for (let i = 0; i + 1 < spans.length; i++) {
    const l = spans[i], r = spans[i + 1];
    for (let j = 0; j + 1 < runs.length; j++) {
      const a = runs[j], b = runs[j + 1];
      if (!i && a >= returnZ) break;
      const ramp = i === 2 && a >= toe && b <= crest;
      const end = a === north || b === south;
      const aisle = a < toe || b > 39.54 || a === crest;
      const tile = end ? "bays" : aisle ? "aisle" : ramp ? "ramp" : "row";
      const color = tones[(i * 3 + j) % tones.length];
      const h = ramp ? rampLevel(a) : top, k = ramp ? rampLevel(b) : top;
      const A = p(l, b), B = p(r, b), C = p(r, a), D = p(l, a);
      mesh.quad(A, B, C, D, k, h, tile, color);
      if (ramp) continue;
      mesh.quad(A, B, C, D, base, base, a === north ? "aisle" : tile, 0x958f89);
      mesh.quad(D, C, B, A, roof, roof, "underside", 0xb6b5b3);
    }
  }
}

function rim(mesh) {
  const w = 0.265;
  const outline = [
    [returnX, south, w, -w], [right, south, -w, -w], [right, north, -w, w],
    [left, north, w, w], [left, returnZ, w, -w], [returnX, returnZ, w, -w],
  ];
  const outer = outline.map(([x, z]) => p(x, z));
  const inner = outline.map(([x, z, dx, dz]) => p(x + dx, z + dz));
  for (let i = 0; i < outline.length; i++) {
    const j = (i + 1) % outline.length;
    const f = mesh.face(outer[i], outer[j]), back = mesh.face(inner[j], inner[i]);
    const n = Math.round(f.length / 11.5);
    f.bays(0, f.length, beam, crown, n, 1, "spandrel");
    back.bays(0, back.length, beam, crown, n, 1, "concrete");
    mesh.quad(outer[i], outer[j], inner[j], inner[i], crown, crown, "cap");
    mesh.quad(inner[i], inner[j], outer[j], outer[i], beam, beam, "beam");
    f.stop(0, f.length, -w / 2, w / 2, beam, crown);
  }
}

function ramp(mesh, f) {
  const thick = 0.32;
  for (const x of [rampLeft, rampRight]) {
    const a = x - thick / 2, b = x + thick / 2;
    const l = mesh.face(p(a, toe), p(a, crest)), r = mesh.face(p(b, crest), p(b, toe));
    for (const side of [l, r]) side.bays(0, side.length, base - 0.01, crown, 6, 2, "concrete");
    f.deck(a, b, toe, crest, crown, "cap");
    f.panel(a, b, base - 0.01, crown, "pilot", crest);
    f.panel(b, a, base - 0.01, crown, "pilot", toe);
    mesh.collision(p(x, toe), p(x, crest), thick / 2, base - 0.01, crown);
  }
  const a = rampLeft + thick / 2, b = rampRight - thick / 2;
  f.box(a, b, beam, crown, toe - 0.274, toe, "spandrel", "concrete", true);
  f.stop(a, b, toe - 0.137, 0.137, beam, crown);
  f.panel(a, b, -0.04, roof, "concrete", crest);
  f.stop(a, b, crest - 0.11, 0.11, -0.04, roof);
}

function structure(mesh, f) {
  for (const x of [left + 0.48, returnX + 0.47, rampLeft, rampRight, 25.96, right - 0.48]) {
    const middle = x === rampLeft || x === rampRight;
    const short = x < returnX, end = short ? returnZ : south;
    for (const z of [north + 0.45, -39.65, -28.39, -17.11, -5.82, 5.43, 16.73, 27.97, 39.21, south - 0.46]) {
      if (z > end || (middle && z > -40 && z < 17)) continue;
      const r = 0.32;
      f.box(x - r, x + r, 0.003, 2.94, z - r, z + r, "pilot", "pilot", true);
      mesh.collision(p(x, z), p(x, z), 0.378, -0.055, 2.94);
    }
    const pieces = middle ? [[north + 0.29, toe - 0.29], [crest + 0.03, south - 0.29]]
      : [[north + 0.29, end - 0.29]];
    for (const [a, b] of pieces) {
      const n = Math.ceil((b - a) / 12);
      const side = mesh.face(p(x - 0.25, a), p(x - 0.25, b));
      const back = mesh.face(p(x + 0.25, b), p(x + 0.25, a));
      for (const face of [side, back]) face.bays(0, face.length, 2.66, 3, n, 1, "beam");
      f.deck(x - 0.25, x + 0.25, b, a, 2.66, "beam");
      side.stop(0, side.length, -0.25, 0.25, 2.66, 3);
    }
  }
}

function stairs(mesh, f, l, r, a, b, door) {
  const bounds = [p(l, b), p(r, b), p(r, a), p(l, a)];
  for (let i = 0; i < 4; i++) {
    const face = mesh.face(bounds[i], bounds[(i + 1) % 4]);
    face.panel(0, face.length, 0.002, 7.14, "stair");
    face.stop(0, face.length, 0, 0.03, -0.04, 7.14);
    if (door !== i) continue;
    const u = face.length / 2;
    for (const y of [base, top]) face.panel(u - 0.63, u + 0.63, y, y + 2.228, "door", 0.023);
  }
  f.deck(l, r, a, b, 7.14, "roof");
}

function equipment(mesh, f) {
  stairs(mesh, f, 7.78, 11.61, -51.91, -45.47, 0);
  stairs(mesh, f, -43.4, -37.08, 13.49, 16.92, 2);
  stairs(mesh, f, 36.86, 43.18, 48.04, 51.43, 2);
  for (const [x, z, w, d] of [
    [-26.26, -18.45, 10.94, 2.45], [25.89, -18.45, 10.94, 2.45], [25.89, 15.17, 10.94, 2.45],
    [-40.34, -48.73, 5.87, 6.06], [40.17, -48.73, 5.92, 6.06], [-22.86, 48.41, 5.89, 5.84],
  ]) {
    const l = x - w / 2, r = x + w / 2, a = z - d / 2, b = z + d / 2;
    f.box(l, r, top - 0.04, 4.38, a, b, "concrete", "cap", true);
    f.deck(l + 0.137, r - 0.137, a + 0.137, b - 0.137, 4.399, "mulch");
    const points = [p(l, a), p(l, b), p(r, b), p(r, a)];
    points.forEach((q, i) => mesh.collision(q, points[(i + 1) % 4], 0.03, top - 0.04, 4.4));
  }
  for (const [x, z] of [[-26.26, -28.35], [25.91, -28.35], [-26.26, 5.56], [25.91, 5.56],
    [-8.92, 28.13], [25.91, 28.13]]) {
    f.box(x - 0.18, x + 0.18, top - 0.034, 4.21, z - 0.18, z + 0.18, "pilot", "cap", true);
    f.box(x - 0.069, x + 0.069, 4.18, 13.06, z - 0.069, z + 0.069, 0x696762, 0x514f49, true);
    f.box(x - 0.29, x + 0.29, 12.87, 13.15, z - 0.79, z + 0.79, 0x575a5c, 0x757875, true);
    mesh.collision(p(x, z), p(x, z), 0.2, top - 0.034, 4.21);
    mesh.collision(p(x, z), p(x, z), 0.082, 4.21, 12.87);
    mesh.collision(p(x, z - 0.5), p(x, z + 0.5), 0.29, 12.87, 13.15);
  }
}

let material;
export function openTextParking(key, data, group, edges, details, road, path) {
  if (key !== "-1_-3") return data;
  if (!material) {
    const map = texture("art/OpenTextDeck");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.82 });
  }
  const mesh = frontageMesh(group, edges, { material, images });
  const f = mesh.face(p(0, 0), p(1, 0));
  surfaces(mesh);
  rim(mesh);
  ramp(mesh, f);
  structure(mesh, f);
  equipment(mesh, f);
  parkingAprons(mesh, f, road, path);
  mesh.finish("OpenText parking deck");
  return { ...data, b: data.b.filter(row => wayID(row) !== 3426015411) };
}
