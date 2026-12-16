import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { medicalGrounds } from "./boardwalk-medical-grounds.js";
import { firstCentre, medicalSite } from "./boardwalk-medical-city.js";

const images = {
  first: [0, 0, 20, 12], second: [0, 12, 20, 14],
  lobby: [0, 26, 7, 6], store: [7, 26, 7, 6], service: [14, 26, 6, 6],
  canopy1: [20, 0, 12, 2], canopy2: [20, 2, 12, 2],
  precast: [20, 4, 5, 4], punch: [25, 4, 4, 4], stone: [29, 4, 3, 4],
  glass: [20, 8, 9, 6], metal: [29, 8, 3, 3], blank: [29, 11, 3, 3],
  low: [20, 14, 8, 3], ac: [28, 14, 4, 4], soffit: [20, 17, 5, 3],
  mullion: [25, 17, 3, 3], white: [31, 18, 1, 1],
  charcoal: [31, 19, 1, 1], roof: [20, 20, 6, 6], vent: [26, 20, 3, 2],
  sign1: [26, 22, 3, 4], sign2: [29, 22, 3, 4], siding: [29, 20, 3, 2],
  wood: [20, 26, 4, 2], steel: [24, 26, 2, 2], accent: [26, 26, 6, 2],
};

const arcCount = 24, half = 16.45, depth = 14.4, soffit = 3.58;
const wing = 28.55, step = 23.6, end = 32.15, side = 9.65;
const centres = [
  { frame: firstCentre, top: 19.51, roof: 17.68, number: 1, colour: 0xf17a3b },
  { frame: axes(...medicalSite.point(-64.25, -3.2), medicalSite.angle), top: 23.55, roof: 21.78, number: 2, colour: 0xbada47 },
];
let material;

// Sample a continuous reflection and lettering across the curved glazing.
// Adjacent strips share the same texel boundary, including at the crest.
function slices(name, count) {
  const [x, y, w, h] = images[name];
  const width = (w - 0.125) / count;
  for (let i = 0; i < count; i++) images[name + i] = [x + i * width, y, width + 0.125, h];
}
slices("first", arcCount);
slices("second", arcCount);
slices("canopy1", 8);
slices("canopy2", 8);

function column(m, face, u, v, radius, top, bollard = false) {
  const n = bollard ? 6 : 12;
  const ring = [];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    ring.push(face.point(u + radius * Math.sin(a), v + radius * Math.cos(a)));
  }
  for (let i = 0; i < n; i++) m.wall(ring[i], ring[(i + 1) % n], 0, top, bollard ? "charcoal" : "steel");
  if (bollard) m.cap(ring, top, 0x454949);
  const p = face.point(u, v);
  m.collision(p, p, radius, 0, top);
}

function vestibule(m, face, rear, number) {
  const recess = rear ? half / 4 : half, door = rear ? 17.04 : depth;
  face.panel(-2.15, 2.15, 0, soffit, "lobby", door);
  face.stop(-recess, recess, door);
  for (const s of [-1, 1]) {
    const x = s * 2.15, far = s * recess;
    face.bays(Math.min(x, far), Math.max(x, far), 0, soffit, rear ? 1 : 3, 1, "store", door);
    if (rear) {
      const a = face.point(far, door), b = face.point(far, bow(far));
      m.wall(...(s > 0 ? [a, b] : [b, a]), 0, soffit, "mullion");
      m.collision(a, b);
    } else {
      for (const pos of [4.8, 14.38]) column(m, face, s * pos, bow(pos) - 0.93, 0.51, soffit);
    }
  }
  if (!rear) {
    for (const u of [-7.2, -3.37, -1.68, 1.68, 3.37, 7.2])
      column(m, face, u, bow(u) + 0.23, 0.095, 0.98, true);
    face.box(10.75, 12.12, 0, 2.05, door, door + 0.13, "sign" + number, "charcoal");
    face.stop(10.75, 12.12, door + 0.13);
  }
}

function bow(u) {
  return 19.87 - 4.22 * (u / half) ** 2;
}

function curtain(m, face, rear, site) {
  const { top, roof, number } = site;
  const name = number === 1 ? "first" : "second";
  const sill = roof - 0.63;
  for (let i = 0; i < arcCount; i++) {
    const l = half * ((2 * i) / arcCount - 1), r = half * ((2 * i + 2) / arcCount - 1);
    const a = face.point(l, bow(l)), b = face.point(r, bow(r));
    const c = face.point(l, bow(l) - 0.46), d = face.point(r, bow(r) - 0.46);
    m.wall(a, b, soffit, top, name + i);
    m.quad(c, a, b, d, top, top, "metal", 0x858d97);
    m.wall(d, c, sill, top, "metal", 0x747982);
    m.quad(face.point(l, 0), c, d, face.point(r, 0), sill, sill, "roof");
    if (rear && (i < 9 || i >= 15)) {
      m.wall(a, b, 0, 0.67, "stone");
      m.wall(a, b, 0.67, soffit, "mullion");
      m.collision(a, b);
    } else {
      const v = rear ? 17.04 : depth;
      m.quad(a, face.point(l, v), face.point(r, v), b, soffit, soffit, "soffit");
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * half;
    const p = face.point(x, 0), a = face.point(x, bow(x)), b = face.point(x, depth);
    m.wall(...(sign > 0 ? [a, b] : [b, a]), rear ? 0 : soffit, top, "mullion");
    if (rear) m.collision(a, b);
    m.wall(...(sign > 0 ? [b, p] : [p, b]), sill, top, "glass");
  }
  vestibule(m, face, rear, number);
}

function porteCochere(m, face, { number, colour }) {
  const top = 5.48, base = 4.08, inner = 19.24;
  const width = 6.08;
  for (let i = 0; i < 8; i++) {
    const x = width * (i / 4 - 1), u = width * ((i + 1) / 4 - 1);
    const back = face.point(x, inner), next = face.point(u, inner);
    const a = face.point(x, 34.18 - x * x * 0.013);
    const b = face.point(u, 34.18 - u * u * 0.013);
    m.wall(a, b, base, top, "canopy" + number + i);
    m.quad(back, a, b, next, top, top, "roof");
    m.quad(a, back, next, b, base, base, "soffit");
    if (i === 0) m.wall(back, a, base, top, "accent", colour);
    if (i === 7) m.wall(b, next, base, top, "accent", colour);
  }
  for (const s of [-1, 1]) {
    column(m, face, s * 4.77, 32.61, 0.52, base);
    for (const x of [1.21, 3.32]) column(m, face, s * x, 22.15, 0.095, 0.98, true);
  }
}

// The white stair-step bays sit in front of the aluminium and glass wings.
function wingBays(m, f, { number, colour, roof }) {
  for (const sign of [-1, 1]) {
    const offset = (a, b) => sign === 1 ? [a, b] : [-b, -a];
    const corner = (x, rear, fore, bottom, top, skin, rows, tint) => {
      const a = f.point(sign * x, fore), b = f.point(sign * x, rear);
      const face = sign > 0 ? m.face(a, b) : m.face(b, a);
      face.bays(0, face.length, bottom, top, 1, rows, skin, 0, tint);
      if (bottom === 0) m.collision(a, b);
    };
    f.bays(...offset(half, wing), 0, 9.44, 2, 2, "precast", depth);
    f.bays(...offset(half, step), 9.44, 17.68, 1, 2, "precast", depth);
    f.stop(...offset(half, wing), depth);
    corner(wing, side, depth, 0, 9.44, "punch", 2);
    corner(step, side, depth, 9.44, 17.68, "punch", 2);
    f.deck(...offset(step, wing), side, depth, 9.44, "roof");
    f.deck(...offset(half, step), side, depth, 17.68, "roof");

    const low = number === 2 ? 5.02 : 0;
    f.panel(...offset(wing, end), low, 13.42, "glass", side);
    f.panel(...offset(step, wing), 9.44, 13.42, "low", side);
    f.panel(...offset(step, end), 13.42, 13.66, "blank", side);
    f.deck(...offset(wing, end), 0, side, 13.66, "roof");
    f.panel(...offset(step, wing), 13.66, roof - 1.49, "low", side);
    if (number === 2) f.panel(...offset(half, step), 17.68, roof - 1.49, "low", side);
    f.panel(...offset(number === 2 ? half : step, wing), roof - 1.49, roof, "accent", side, colour);
    f.deck(...offset(half, wing), 0, side, roof, "roof");
    if (number === 2) {
      f.panel(...offset(wing, 38.05), 0, 3.22, "store", side);
      f.panel(...offset(wing, 38.05), 3.22, low, "blank", side);
      f.deck(...offset(end, 38.05), 0, side, low, "roof");
    }
    f.stop(...offset(wing, number === 2 ? 38.05 : end), side);
  }
}

function endWall(face, { number, roof, colour }, west) {
  const taller = number === 2;
  const wall = taller ? 38.05 : end;
  const base = taller ? 5.02 : 3.33;
  face.stop(-side, side, wall);
  face.panel(-side, -3.2, 0, 3.33, "store", wall);
  face.panel(-3.2, 3.2, 0, 3.33, west ? "store" : "service", wall);
  face.panel(3.2, side, 0, 3.33, "store", wall);
  if (taller) face.panel(-side, side, 3.33, base, "blank", wall);
  for (const s of [-1, 1]) {
    const a = s * side, b = s * (side - 1.07);
    face.panel(Math.min(a, b), Math.max(a, b), base, 13.66, "blank", end);
    face.panel(Math.min(a, b), Math.max(a, b), 13.66, roof, "metal", wing, colour);
  }
  const w = side - 1.07;
  face.panel(-w, w, base, base + 1.16, "blank", end);
  face.panel(-w, w, base + 1.16, 12.27, "glass", end);
  face.panel(-w, w, 12.27, 13.66, "blank", end);
  face.panel(-w, w, 13.66, roof - 1.68, "low", wing);
  face.panel(-w, w, roof - 1.68, roof, "accent", wing, colour);
}

function mechanical(m, face, { roof, number }) {
  const base = roof - 0.63;
  const width = number === 1 ? 14.1 : 11.61, back = number === 1 ? -10.86 : -8.2;
  const top = base + (number === 1 ? 4.99 : 4.45);
  face.box(-width, width, base, top, back, 8.87, "siding", "metal", true);
  for (const x of [-2.44, 0, 2.44]) {
    const plenum = [
      face.point(x - 1.09, 0.32), face.point(x - 1.09, 3.18),
      face.point(x + 1.09, 3.18), face.point(x + 1.09, 0.32),
    ];
    for (let i = 0; i < 4; i++) m.wall(plenum[i], plenum[(i + 1) % 4], top, top + 0.64, "vent");
    face.deck(x - 1.09, x + 1.09, 0.32, 3.18, top + 0.64, "ac");
  }
  if (number === 2) {
    for (const x of [-6.58, 6.58])
      face.box(x - 3.21, x + 3.21, base, base + 2.14, 10.43, 14.21, "vent", "metal", true);
  }
}

function centre(m, site) {
  const { point } = site.frame;
  const front = m.face(point(0, 0), point(1, 0));
  const back = m.face(point(0, 0), point(-1, 0));
  curtain(m, front, false, site);
  curtain(m, back, true, site);
  porteCochere(m, back, site);
  wingBays(m, front, site);
  wingBays(m, back, site);
  endWall(m.face(point(0, 0), point(0, 1)), site, true);
  endWall(m.face(point(0, 0), point(0, -1)), site, false);
  mechanical(m, front, site);
}

export function boardwalkMedical(key, data, group, edges, details, road, path) {
  if (key !== "-8_5") return data;
  if (!material) {
    const map = texture("art/BoardwalkMedical");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.52, vertexColors: true });
  }
  const m = frontageMesh(group, edges, { images, material });
  for (const c of centres) {
    centre(m, c);
    medicalGrounds(m, path, c);
  }
  m.finish("Boardwalk Medical Centres");
  const b = data.b.filter((row) => {
    const id = wayID(row);
    return id !== 472213711 && id !== 3544114903;
  });
  return { ...data, b };
}
