import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { wesSite } from "./wes-graham-city.js";
import { wesGrounds } from "./wes-graham-grounds.js";

const images = {
  glass: [0, 0, 24, 14], concrete: [24, 0, 8, 8], sap: [24, 8, 8, 4], canopy: [24, 12, 8, 2],
  vestibule: [0, 14, 8, 8], entry: [8, 14, 5, 8], service: [13, 14, 4, 8],
  pier: [17, 14, 4, 8], grille: [21, 14, 6, 4], fan: [21, 18, 6, 4],
  steel: [27, 14, 5, 4], soffit: [27, 18, 5, 4], roof: [0, 22, 6, 5],
  cap: [6, 22, 5, 5], plaza: [11, 22, 7, 5], walk: [18, 22, 6, 5], soil: [24, 22, 5, 5],
  bollard: [29, 22, 2, 5], white: [31, 22, 1, 1], loading: [0, 27, 12, 5],
  lounge: [12, 27, 12, 5], slats: [24, 27, 8, 5],
};
for (let i = 0; i < 8; i++) {
  images["bay" + i] = [i * 3, 0, 3, 14];
  images["tall" + i] = [i * 3, 2, 3, 12];
  images["header" + i] = [i * 3, 0, 3, 7];
  images["upper" + i] = [i * 3, 0, 3, 10];
}

const { point } = wesSite;
const west = -37.82, east = 34.76, back = -38.08, front = -1.49;
const ridge = 15.26, glass = 14.52, roof = 14.2;
const metal = 0xafb8bb, charcoal = 0x253034;
let material;

function cylinder(m, x, z, radius, top) {
  const ring = [];
  for (let i = 0; i < 12; i++) {
    const a = -i * Math.PI / 6;
    ring.push(point(x + radius * Math.cos(a), z + radius * Math.sin(a)));
  }
  for (let i = 0; i < ring.length; i++)
    m.wall(ring[i], ring[(i + 1) % ring.length], 0, top, "pier");
  m.collision(point(x, z), point(x, z), radius, -0.2, top);
}

function ribbon(m, a, b, n, name = "bay", y = 0, h = glass) {
  const f = m.face(a, b);
  for (let i = 0; i < n; i++)
    f.panel(f.length * i / n, f.length * (i + 1) / n, y, h, name + (i % 8));
  f.stop(0, f.length);
}

function lobby(m, f, l, r, recess, h, parking) {
  const mid = (l + r) / 2;
  for (const [a, b] of [[l, mid - 1.45], [mid + 1.45, r]])
    f.bays(a, b, 0, 4.14, Math.ceil((b - a) / 4.5), 1, "vestibule", recess);
  f.panel(mid - 1.45, mid + 1.45, 0, 4.14, "entry", recess);
  f.stop(l, r, recess);
  if (parking) {
    f.bays(l, r, 4.14, h, 3, 1, "lounge", recess);
    f.box(mid - 3.1, mid + 3.1, 4.02, 5.1, recess, 4.56, "canopy", "cap");
    f.box(mid - 4.29, mid - 3.1, 4.52, 4.78, recess, 1.12, "steel");
    f.box(mid + 3.1, mid + 4.29, 4.52, 4.78, recess, 1.12, "steel");
  }
  for (const sign of [-1, 1]) {
    const p = f.point(mid + sign * (parking ? 4.27 : 4.03), parking ? 1.56 : -3.73);
    cylinder(m, ...wesSite.local(...p), 0.34, h);
  }
}

function curtain(m, parking) {
  const l = parking ? -19.42 : 22.86, r = parking ? 24.86 : -16.46;
  const v = parking ? front : -45.44;
  const f = m.face(point(l, v), point(r, v));
  const n = parking ? 16 : 14, step = f.length / n;
  const first = n / 2 - (parking ? 2 : 3), last = n - first;
  const recess = parking ? -1.06 : -5.22;
  const h = parking ? 7.26 : 4.14;
  const arc = [];
  for (let i = 0; i <= n; i++) {
    const u = i * step, offset = (parking ? 2.32 : -2.84) * 4 * (i / n) * (1 - i / n);
    arc.push(f.point(u, offset));
  }
  for (let i = 0; i < n; i++) {
    const a = arc[i], b = arc[i + 1];
    const k = (i + (parking ? 0 : 3)) % 8;
    if (i < first || i >= last) {
      if (parking && i === 3) {
        m.wall(a, b, 0, 4.14, "service");
        m.wall(a, b, 4.14, glass, "upper" + k);
      } else m.wall(a, b, 0, glass, "bay" + k);
      m.collision(a, b);
    } else {
      m.wall(a, b, h, glass, (parking ? "header" : "upper") + k);
      m.quad(b, a, f.point(i * step, recess), f.point((i + 1) * step, recess), h, h, "soffit");
    }
  }
  for (const i of [first, last]) {
    const a = arc[i], b = f.point(i * step, recess);
    m.wall(i === first ? a : b, i === first ? b : a, 0, h, "vestibule");
    m.collision(a, b);
  }
  lobby(m, f, first * step, last * step, recess, h, parking);
  if (parking) {
    m.cap(arc, glass, "roof");
    f.panel(0, f.length, glass, ridge, "concrete");
  } else {
    const a = point(30.22, back), b = point(-23.82, back);
    ribbon(m, a, arc[0], 4);
    ribbon(m, arc[n], b, 4);
    m.cap([a, ...arc, b], glass, "roof");
    m.wall(a, b, glass, ridge, "concrete");
  }
}

function face(m) {
  const f = m.face(point(0, front), point(1, front));
  for (const [l, r] of [[west, -19.42], [24.86, east]]) {
    if (l === west) {
      f.panel(l, -36.06, 12.44, ridge, "concrete");
      f.panel(-36.06, -32.07, 12.44, ridge, "sap");
      f.bays(-32.07, r, 12.44, ridge, 3, 1, "concrete");
    } else f.bays(l, r, 12.44, ridge, 2, 1, "concrete");
  }
  for (const [l, r] of [[west, -36.06], [-29.39, -27.81], [-21.14, -19.42], [24.86, 26.58], [32.96, east]]) {
    f.bays(l, r, 0, 12.44, 1, 3, "concrete");
    f.stop(l, r);
  }
  for (const [l, r] of [[-36.06, -29.39], [-27.81, -21.14], [26.58, 32.96]])
    ribbon(m, f.point(l), f.point(r), 2, "tall", 0, 12.44);

  curtain(m, true);
  curtain(m, false);
}

function wings(m) {
  for (const [x, dir, end, neck, nose, tail] of [
    [east, 1, 30.22, 37.58, 49.88, 39.66], [west, -1, -23.82, -41.38, -53.04, -42.22],
  ]) {
    const a = point(x, front), b = point(x, -10.32), c = point(x, -33.65), d = point(x, back);
    const ring = [b, point(neck, -10.32), point(nose, dir > 0 ? -23.06 : -22.17), point(tail, -33.65), c];
    if (dir < 0) ring.reverse();
    for (let i = 0; i < 4; i++) {
      const l = ring[i], r = ring[i + 1];
      const f = m.face(l, r);
      if (dir < 0 && i === 2) {
        f.bays(0, f.length, 0, 4.14, 2, 1, "loading");
        ribbon(m, l, r, 6, "upper", 4.14);
      } else if (dir > 0 && !i) {
        f.panel(0, f.length, 0, 4.14, "service");
        ribbon(m, l, r, 1, "upper", 4.14);
      } else ribbon(m, l, r, Math.max(1, Math.round(f.length / 2.84)));
    }
    m.cap(ring, glass, "roof");
    m.wall(dir > 0 ? b : c, dir > 0 ? c : b, glass, ridge, "concrete");
    const side = m.face(dir > 0 ? a : b, dir > 0 ? b : a);
    const l = dir > 0 ? 1.89 : 0.68, r = dir > 0 ? 8.13 : 6.87;
    side.bays(0, l, 0, 12.44, 1, 3, "concrete");
    side.bays(r, side.length, 0, 12.44, 1, 3, "concrete");
    side.bays(l, r, 0, 12.44, 2, 1, "tall2");
    side.bays(0, side.length, 12.44, ridge, 2, 1, "concrete");
    side.stop(0, side.length);
    const rear = m.face(dir > 0 ? c : d, dir > 0 ? d : c);
    rear.bays(0, rear.length, 0, ridge, 1, 4, "concrete");
    rear.stop(0, rear.length);
    const g = m.face(dir > 0 ? d : point(end, back), dir > 0 ? point(end, back) : d);
    const right = g.length;
    g.bays(0, 1.61, 0, 12.18, 1, 3, "concrete");
    g.panel(1.61, 3.18, 0, 12.18, "tall3");
    if (dir < 0) {
      g.panel(3.18, 4.57, 0, 12.18, "concrete");
      g.bays(4.57, right - 1.78, 0, 12.18, 3, 1, "tall5");
      g.panel(right - 1.78, right, 0, 12.18, "concrete");
      g.bays(0, right - 5.84, 12.18, ridge, 2, 1, "concrete");
      g.panel(right - 5.84, right - 1.85, 12.18, ridge, "sap");
      g.panel(right - 1.85, right, 12.18, ridge, "concrete");
    } else {
      g.bays(3.18, right, 0, 12.18, 1, 3, "concrete");
      g.panel(0, right, 12.18, ridge, "concrete");
    }
    g.stop(0, right);
  }
}

function mechanical(m) {
  const f = m.face(point(0, 0), point(1, 0));
  for (const [a, b] of [
    [[west, front], [east, front]], [[east, front], [east, back]],
    [[east, back], [west, back]], [[west, back], [west, front]],
  ]) {
    const edge = m.face(point(...a), point(...b));
    m.quad(edge.point(0.26, -0.26), edge.point(0), edge.point(edge.length), edge.point(edge.length - 0.26, -0.26), ridge, ridge, metal);
    edge.panel(edge.length - 0.26, 0.26, roof, ridge, "cap", -0.26);
  }
  for (let i = 0; i < 6; i++) {
    const u = west + 0.26 + (east - west - 0.52) * i / 6;
    for (let j = 0; j < 3; j++) {
      const v = back + 0.26 + (front - back - 0.52) * j / 3;
      f.deck(u, u + (east - west - 0.52) / 6, v, v + (front - back - 0.52) / 3, roof, "roof");
    }
  }
  for (const [x, z, height] of [
    [-31.81, -18.13, 16.69], [-20.69, -17.73, 16.57], [-9.49, -17.72, 16.54],
    [8.43, -19.07, 16.57], [17.43, -17.43, 16.55], [26.82, -17.25, 16.75],
  ]) {
    const a = x - 1.79, b = x + 1.79;
    f.box(a, b, roof, roof + 0.32, z - 4.47, z + 4.47, charcoal, charcoal, true);
    for (const v of [z - 4.48, z + 4.48]) {
      const s = v > z ? 1 : -1;
      f.panel(x - 1.84 * s, x + 1.84 * s, roof + 0.32, height, "grille", v);
    }
    const side = m.face(point(0, 0), point(0, -1));
    for (const s of [-1, 1]) side.bays(-z - 4.48 * s, -z + 4.48 * s, roof + 0.32, height, 3, 1, "steel", x + s * 1.84);
    f.deck(x - 1.84, x + 1.84, z - 4.48, z - 1.46, height, "fan");
    f.deck(x - 1.84, x + 1.84, z - 1.46, z + 4.48, height, "steel");
  }
  f.box(-5.54, 1.7, roof, 17.62, -22.27, -14.49, "concrete", "concrete", true);
  f.box(-2.44, -0.79, roof, 15.8, -26.48, -23.52, "grille", "steel", true);
  f.box(1.31, 3.7, roof, 15.86, -32.37, -28.62, "grille", "steel", true);
}

export function wesGraham(key, data, group, edges, details, road, path) {
  if (key !== "-1_-3") return data;
  if (!material) {
    const map = texture("art/WesGraham");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.49 });
  }
  const m = frontageMesh(group, edges, { images, material });
  face(m);
  wings(m);
  mechanical(m);
  wesGrounds(m, road, path);
  m.finish("445 Wes Graham Way");
  return { ...data, b: data.b.filter((row) => wayID(row) !== 1142742699) };
}
