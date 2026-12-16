import * as T from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { parkGrade } from "./park-grade.js";

const images = {
  address: [0, 0, 12, 7], awning: [12, 0, 13, 4], door: [25, 0, 7, 8], clock: [12, 4, 8, 4],
  spire: [20, 4, 5, 4], white: [0, 7, 1, 1], trim: [1, 7, 6, 1], limestone: [7, 7, 5, 1],
  brick: [0, 8, 6, 5], redPair: [6, 8, 7, 5], pale: [13, 8, 6, 5], palePair: [19, 8, 7, 5],
  blankRed: [26, 8, 3, 5], blank: [29, 8, 3, 5], brown: [0, 13, 7, 5], brownLight: [7, 13, 7, 5],
  upper: [14, 13, 7, 5], bay: [21, 13, 6, 5], corner: [27, 13, 5, 5], terrace: [0, 18, 6, 4],
  brownSingle: [6, 18, 5, 4], window: [11, 18, 6, 4], cap: [17, 18, 5, 4], roof: [22, 18, 5, 4],
  paving: [27, 18, 5, 4], canopy: [0, 22, 6, 5], stucco: [6, 22, 6, 5], glass: [12, 22, 5, 5],
  fascia: [17, 22, 7, 2], rail: [17, 24, 7, 3], flat: [24, 22, 8, 8], gable: [0, 27, 9, 5],
  ashlar: [9, 27, 6, 5], brownBlank: [15, 27, 3, 5], vent: [18, 27, 3, 3], stripe: [21, 27, 3, 3],
  copper: [18, 30, 6, 2], band: [24, 30, 8, 2],
};

const ground = ([x, z]) => parkGrade(x, z) ?? 0;
const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const limestone = 0xd5d0c5;
const sill = 0xe0ded8;
let material, screen;

function inset(ring, width) {
  const normals = ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    const length = Math.hypot(u - x, v - z);
    return [(z - v) / length, (u - x) / length];
  });
  return ring.map(([x, z], i) => {
    const [a, b] = normals[(i + ring.length - 1) % ring.length];
    const [u, v] = normals[i];
    const s = width / (1 + a * u + b * v);
    return [x + s * (a + u), z + s * (b + v)];
  });
}

function pitched(m, ring, y, top, insetWidth, skin) {
  const ridge = inset(ring, insetWidth);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    m.quad(ring[j], ring[i], ridge[i], ridge[j], y, top, skin);
  }
  return ridge;
}

function pediment(m, trim, f, y, clock = false) {
  const c = f.length / 2, w = clock ? 4.64 : 3.64, h = clock ? 3.7 : 2.52;
  f.deck(c - w, c + w, 0.16, 0, y, sill);
  trim.face(f.point(c - w), f.point(c + w)).panel(0, 2 * w, y, y + h, clock ? "clock" : "gable", 0.15);
  m.quad(f.point(c - w, 0.19), f.point(c, 0.19), f.point(c, -4), f.point(c - w, -4),
    [y, y + h], [y + h, y], "roof");
  m.quad(f.point(c, 0.19), f.point(c + w, 0.19), f.point(c + w, -4), f.point(c, -4),
    [y + h, y], [y, y + h], "roof");
}

function balconies(trim, f, l, r, base, height) {
  f.bays(l, r, base, base + height * 4, 1, 4, "terrace");
  l += 0.11;
  r -= 0.11;
  for (let i = 0; i < 4; i++) {
    const y = base + i * height, top = y + 1.03;
    f.box(l, r, y - 0.15, y, 0, 1.31, "trim", 0xb7b4af);
    const a = f.point(l, 1.25), b = f.point(r, 1.25);
    trim.wall(a, b, y, top, "rail");
    trim.wall(f.point(l), a, y, top, "rail");
    trim.wall(b, f.point(r), y, top, "rail");
  }
}

function portico(m, f, center, depth, half, y, top) {
  const l = center - half, r = center + half;
  f.box(l, r, top - 0.42, top, 0, depth, "fascia", limestone);
  for (const x of [l + 0.29, r - 0.29]) {
    const d = depth - 0.37, p = f.point(x, d), floor = ground(p);
    f.box(x - 0.18, x + 0.18, floor - 0.18, top - 0.39, d - 0.18, d + 0.18, "stucco", limestone, true);
    m.collision(p, p, 0.21, floor - 0.22, top);
  }
  f.panel(center - 1.08, center + 1.08, y, y + 2.24, "door", 0, 0xdee7ef);
  f.panel(center - 1.08, center + 1.08, y + 2.24, top - 0.42, "glass");
}

const eave = 12.97, link = 3.45;
const corners = new Set([58, 78]);
const bays = new Set([0, 2, 54, 55, 57, 59, 61, 67, 68, 76, 77, 79]);

function atriumFace(m, trim, a, b, id) {
  const f = m.face(a, b), w = f.length, c = w / 2;
  const floor = ground(middle(a, b));
  const foot = Math.min(ground(a), ground(b), floor) - 0.37;
  const main = id === 72, rear = id === 6;
  const entry = main || rear;
  const y = Math.max(-5, floor), first = y + (entry ? 3.32 : 2.95);
  const rise = (eave - 0.34 - first) / 4;
  if (id === 11) {
    f.bays(0, w, link, eave - 0.34, 5, 3, "brown");
  } else {
    f.stop(0, w, 0, 0.04, foot, eave);
    if (entry) {
      f.panel(0, w, foot, floor, "ashlar");
      f.bays(0, c - 1.08, floor, first - 0.2, 2, 1, "window");
      f.bays(c + 1.08, w, floor, first - 0.2, 2, 1, "window");
      portico(m, f, c, main ? 3.85 : 3.15, main ? 4.14 : 4.33, floor, first - 0.2);
      f.panel(c - 1.08, c + 1.08, first - 0.62, first - 0.2, "fascia");
    } else {
      f.panel(0, w, foot, y + 0.5, "ashlar");
      f.bays(0, w, y + 0.5, first - 0.2, Math.max(1, Math.round(w / 4.1)), 1, w < 2.2 ? "blank" : "upper");
    }
    f.panel(0, w, first - 0.2, first, "trim");
    function bay(l, r, skin) {
      const a = f.point(l), b = f.point(r), x = f.point(l + 0.59, 0.59), z = f.point(r - 0.59, 0.59);
      const top = eave - 0.34;
      if (r - l < 2.36 || !(main || corners.has(id))) {
        f.bays(l, r, first, top, 1, 4, skin, 0, [0xf5f6fa, 0xffffff, 0xe0ebec]);
        return;
      }
      m.quad(a, b, z, x, first, first, limestone);
      m.quad(a, x, z, b, top, top, sill);
      for (const [start, end] of [[a, x], [x, z], [z, b]]) {
        const glass = m.face(start, end);
        glass.bays(0, glass.length, first, top, 1, 4, end === z ? skin : "corner");
      }
    }
    function pair(l, r, variant) {
      const single = r - l < 3.92;
      for (let i = 0; i < 3; i++) {
        const skin = single ? "brownSingle" : (i + variant) % 3 === 1 ? "brownLight" : "brown";
        f.panel(l, r, first + i * rise, first + (i + 1) * rise, skin);
      }
      f.panel(l, r, first + rise * 3, eave - 0.34, single ? "pale" : "upper");
    }
    if (corners.has(id) || main) {
      const half = main ? 4.44 : 3.01, outer = main ? 1.94 : 2.37;
      bay(0, outer, "bay");
      balconies(trim, f, outer, c - half, first, rise);
      pair(c - half, c + half, 1);
      balconies(trim, f, c + half, w - outer, first, rise);
      bay(w - outer, w, "bay");
    } else if (w < 1.5) {
      f.panel(0, w, first, eave - 0.34, "blank");
    } else if (w < 4) {
      bay(0, w, "corner");
    } else if (bays.has(id)) {
      const n = Math.max(1, Math.round(w / 5.1));
      for (let j = 0; j < n; j++) {
        const l = w * j / n, r = w * (j + 1) / n;
        if ((j + 2 * id) % 5 === 1) balconies(trim, f, l, r, first, rise);
        else if ((j + id) % 4 === 0) bay(l, r, "bay");
        else pair(l, r, j);
      }
    } else {
      const n = Math.max(1, Math.round(w / 4.8));
      f.bays(0, w, first, first + rise * 3, n, 3, "brown");
      f.bays(0, w, first + rise * 3, eave - 0.34, n, 1, "upper");
    }
  }
  f.panel(0, w, eave - 0.34, eave, "trim");
  if (main || corners.has(id)) pediment(m, trim, f, eave, main);
}

function atrium(m, trim, p) {
  const ids = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 54, 55, 56, 57, 58, 59, 60, 61,
    66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79];
  const ring = ids.map(i => p[i]);
  for (let i = 0; i < ring.length; i++) {
    if (ids[i] === 61) {
      for (let j = 61; j < 66; j++) atriumFace(m, trim, p[j + 1], p[j], j);
      m.cap(p.slice(62, 66), eave, "roof");
    } else atriumFace(m, trim, ring[(i + 1) % ring.length], ring[i], ids[i]);
  }
  const ridge = pitched(m, ring, eave, 16.35, 4, "roof");
  for (let i = 0; i < ridge.length; i++)
    m.wall(ridge[i], ridge[(i + 1) % ridge.length], 12.72, 16.35, "blank");
  m.cap(ridge, 12.72, "flat");
  const skylight = m.face([267.81, 1019.15], [268.21, 1025.28]);
  for (const [a, b] of [[0, 2.53], [3.63, 6.13]]) {
    skylight.panel(a, b, 12.72, 14.06, "fascia");
    skylight.panel(b, a, 12.72, 14.06, "fascia", -10.92);
    m.wall(skylight.point(a, -10.92), skylight.point(a), 12.72, 14.06, "fascia");
    m.wall(skylight.point(b), skylight.point(b, -10.92), 12.72, 14.06, "fascia");
    for (let k = 0; k < 5; k++) skylight.deck(a, b, -(k + 1) * 2.184, -k * 2.184, 14.06, "glass", 0x9fbacc);
  }
}

function sunshine(m, p) {
  const ring = p.slice(17, 41);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[(i + 1) % ring.length], b = ring[i];
    const f = m.face(a, b), w = f.length;
    const shared = i === ring.length - 1, y = ground(middle(a, b));
    const floor = shared ? link : Math.min(y, ground(a), ground(b)) - 0.28;
    const bays = Math.max(1, Math.round(w / 3.3));
    const trim = w < 2.46;
    if (!shared) {
      f.stop(0, w, 0, 0.04, floor, 14.96);
      f.bays(0, w, floor, y + 2.98, bays, 1, trim ? "blank" : "pale");
      f.panel(0, w, y + 2.98, y + 3.26, "fascia");
    }
    const first = shared ? link : y + 3.26;
    const stride = (11.61 - first) / 3;
    for (let j = 0; j < bays; j++) {
      const l = w * j / bays, r = w * (j + 1) / bays;
      const pair = j % 4 === 1 && r - l > 3.3;
      f.bays(l, r, first, first + stride * 3, 1, 3, trim ? "blankRed" : pair ? "redPair" : "brick");
      f.panel(l, r, 11.89, 14.62, trim ? "blank" : pair ? "palePair" : "pale");
    }
    f.panel(0, w, 11.61, 11.89, "trim");
    f.panel(0, w, 14.62, 14.96, "fascia");
  }
  m.cap(ring, 14.96, "flat");
  const hall = [[326.1, 1035.9], [350.21, 1035], [350.92, 1049.67], [326.28, 1051.1]];
  const peak = pitched(m, hall, 14.96, 18.52, 3.63, "cap");
  m.cap(peak, 18.52, "flat");
  const plant = m.face([334.25, 1012.3], [334.62, 1017.51]);
  plant.box(0, plant.length, 14.91, 17.72, -4.7, 0, "vent", limestone, true);
}

function octagon(x, z, rx, rz) {
  const a = Math.SQRT2 - 1;
  return [[-1, -a], [-a, -1], [a, -1], [1, -a], [1, a], [a, 1], [-a, 1], [-1, a]]
    .map(([s, t]) => [x + rx * s, z + rz * t]);
}

function cupola(m, trim) {
  const ring = (u, v = u) => octagon(313.21, 1044.73, u, v);
  const base = ring(8.12, 5.91), lantern = ring(1.8), brim = ring(2.02);
  const neck = ring(0.94), finial = ring(0.073);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    m.wall(base[j], base[i], link, 6.17, "stucco");
    m.wall(base[j], base[i], 6.17, 6.38, "trim");
    m.quad(base[j], base[i], lantern[i], lantern[j], 6.38, 8.93, "copper");
    trim.wall(lantern[j], lantern[i], 8.93, 11.36, "spire");
    m.quad(lantern[j], lantern[i], brim[i], brim[j], 11.36, 11.52, "trim");
    m.quad(brim[j], brim[i], neck[i], neck[j], 11.52, 12.46, "roof", 0xb4b2b0);
    m.quad(neck[j], neck[i], finial[i], finial[j], 12.46, 13.94, "roof", 0x9c9b98);
  }
  m.cap(lantern, 8.93, 0x57555a);
  m.cap(finial, 13.94, 0x303337);
}

function awning(m, trim, f, c, y) {
  const metal = 0x333334, w = 2.06, d = 5.64;
  const height = y + 3.2;
  const a = f.point(c - w, d), b = f.point(c + w, d);
  trim.wall(a, b, height, height + 1.12, "awning");
  for (const x of [c - 2.03, c + 2.03]) {
    for (const k of [0.45, d - 0.21]) {
      const p = f.point(x, k), bottom = ground(p);
      f.box(x - 0.055, x + 0.055, bottom - 0.1, height + 0.3, k - 0.055, k + 0.055, metal, metal, true);
      m.collision(p, p, 0.09, bottom - 0.12, height);
    }
  }
  const arch = t => height + 1.12 * (1 - 2.83 * (t - 0.5) ** 2);
  for (let i = 0; i < 10; i++) {
    const l = c - w + 2 * w * i / 10, r = l + w / 5;
    const z = arch(i / 10), h = arch((i + 1) / 10);
    trim.quad(f.point(l, d), f.point(r, d), f.point(r), f.point(l), [z, h], [h, z], 0x383739);
  }
  m.wall(f.point(c - w), a, height, arch(0), metal);
  m.wall(b, f.point(c + w), height, arch(1), metal);
}

function centre(m, trim, p) {
  const ids = [11, 12, 13, 14, 15, 16, 17, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54];
  const ring = ids.map(k => p[k]);
  m.cap(ring, link, "flat");
  for (let i = 0; i < ids.length - 1; i++) {
    if (ids[i] === 17) continue;
    const a = ring[i + 1], b = ring[i], f = m.face(a, b), w = f.length;
    const y = ground(middle(a, b)), foot = Math.min(ground(a), ground(b), y) - 0.28;
    f.stop(0, w, 0, 0.04, foot, link);
    const door = ids[i] === 15 || ids[i] === 47 || ids[i] === 42;
    if (door) {
      const c = ids[i] === 15 ? 13.76 : w / 2;
      const level = ground(f.point(c));
      f.panel(0, w, foot, level, "ashlar");
      f.panel(c - 1, c + 1, level, level + 2.41, "door");
      f.panel(c - 1, c + 1, level + 2.41, link - 0.36, "stucco");
      f.panel(c - 1.7, c - 1, level, link - 0.36, "canopy");
      f.panel(c + 1, c + 1.7, level, link - 0.36, "stucco");
      if (ids[i] === 15) awning(m, trim, f, c, level);
      for (const [l, r] of [[0, c - 1.7], [c + 1.7, w]]) {
        if (l >= r) continue;
        const n = Math.ceil((r - l) / 5);
        for (let k = 0; k < n; k++) {
          const x = l + k * (r - l) / n, end = x + (r - l) / n;
          f.panel(x, end, level, level + 0.55, "stucco");
          f.panel(x, end, level + 0.55, level + 2.69, end - x < 1 ? "stucco" : "glass");
          f.panel(x, end, level + 2.69, link - 0.36, "stucco");
        }
      }
    } else {
      const n = Math.max(1, Math.round(w / 3.7));
      for (let k = 0; k < n; k++) {
        const l = w * k / n, r = w * (k + 1) / n;
        if (k % 2 || w < 3) f.panel(l, r, foot, link - 0.36, "stucco");
        else {
          f.panel(l, r, foot, y + 0.5, "stucco");
          f.panel(l, r, y + 0.5, y + 2.72, "window");
          f.panel(l, r, y + 2.72, link - 0.36, "stucco");
        }
      }
    }
    f.panel(0, w, link - 0.36, link, "band");
  }
  const hall = [[293.54, 1062.27], [309.51, 1061.33], [310.34, 1077.58], [294.43, 1078.49]];
  const inner = pitched(m, hall, link, 5.95, 3.52, "cap");
  m.cap(inner, 5.95, "flat");
  const plant = m.face(inner[0], inner[3]);
  for (const l of [1.8, 4.2, 6.6]) plant.box(l, l + 1.4, 5.9, 6.68, -5.18, -1.83, "vent", limestone, true);
  cupola(m, trim);
}

// Both drives are part of the sloped park mesh. Meet its coordinates
// at the kerbs and take each corner height from the same triangles.
function landings(m, p) {
  function apron(a, b, c, d, nx, nz) {
    const lerp = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
    const at = (i, j) => lerp(lerp(a, b, i / nx), lerp(c, d, i / nx), j / nz);
    const y = pt => ground(pt) + 0.022;
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        const l = at(i, j), u = at(i, j + 1), v = at(i + 1, j + 1), r = at(i + 1, j);
        m.quad(l, u, v, r, [y(l), y(u)], [y(v), y(r)], "paving");
      }
    }
  }
  const west = m.face(p[73], p[72]), x = west.length / 2;
  apron(west.point(x - 5.14), west.point(x + 5.14), [251.52, 1017.64], [252.07, 1027.9], 5, 3);
  const sun = m.face(p[16], p[15]);
  const tip = [310.72, 1020.26];
  apron(sun.point(8.76), sun.point(13.76), [316.46, 1022.69], tip, 3, 5);
  apron(sun.point(13.76), sun.point(18.76), tip, [304.91, 1022.78], 3, 5);
  const east = m.face(p[7], p[6]), z = east.length / 2;
  apron(east.point(z - 4.72), east.point(z + 4.72),
    east.point(z - 4.72, 4.19), east.point(z + 4.72, 4.5), 5, 3);
}

function marker(m) {
  const a = [209.73, 949.6], b = [206.5, 951.32], f = m.face(a, b);
  const y = ground(middle(a, b)), w = f.length;
  f.box(-0.09, w + 0.09, y - 0.29, y + 0.49, -0.91, 0.09, "limestone", limestone, true);
  f.panel(0, w, y + 0.49, y + 2.25, "address");
  m.wall(f.point(0, -0.8), a, y + 0.49, y + 2.25, "ashlar");
  m.wall(b, f.point(w, -0.8), y + 0.49, y + 2.25, "ashlar");
  f.panel(w, 0, y + 0.49, y + 2.25, "ashlar", -0.8);
  f.box(-0.1, w + 0.1, y + 2.25, y + 2.52, -0.91, 0.11, "trim", limestone, true);
  f.stop(0, w, -0.4, 0.52, y - 0.27, y + 2.55);
}

export function lutherVillage(key, data, group, edges, details, road, path) {
  if (key !== "0_2") return data;
  const block = data.b.find(row => wayID(row) === 3386885717);
  if (!block) return data;
  if (!material) {
    const map = texture("art/LutherVillage");
    map.flipY = false;
    material = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.74 });
    screen = new T.MeshStandardMaterial({
      map, vertexColors: true, roughness: 0.65, side: T.DoubleSide, alphaTest: 0.48,
    });
  }
  const m = frontageMesh(group, edges, { images, material });
  const trim = frontageMesh(group, edges, { images, material: screen });
  const p = Array.from({ length: (block.length - 1) / 2 }, (_, i) =>
    [block[2 * i + 1] / 10, 800 + block[2 * i + 2] / 10]);
  // The curved drop-off clips the two corners of the mapped low wing.
  p[13] = [294.78, 1032.75];
  p[14] = [297.12, 1030.55];
  p[16] = [324.39, 1029.54];
  p[62] = [235.35414, 1054.41025];
  p[65] = [240.9648, 1053.05434];
  atrium(m, trim, p);
  sunshine(m, p);
  centre(m, trim, p);
  marker(m);
  landings(m, p);
  m.finish("Luther Village");
  trim.finish("Luther Village metalwork");
  return { ...data, b: data.b.filter(row => row !== block) };
}
