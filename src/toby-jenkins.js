import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { tobySite } from "./toby-jenkins-city.js";
import { tobyCourt } from "./toby-jenkins-court.js";

const images = {
  glass: [0, 0, 16, 10], ribbon: [16, 0, 16, 10], entry: [0, 10, 11, 10],
  name: [11, 10, 10, 5], cafe: [11, 15, 10, 5], grass: [21, 10, 4, 5],
  curved: [25, 10, 4, 5], service: [29, 10, 3, 5], shade: [21, 15, 5, 5],
  blank: [26, 15, 6, 5], roof: [0, 20, 6, 5], canopy: [6, 20, 6, 5],
  grille: [12, 20, 4, 5], fan: [16, 20, 5, 5], steel: [21, 20, 4, 5],
  paving: [25, 20, 7, 5], play: [0, 25, 5, 5], mulch: [5, 25, 5, 5],
  shrub: [10, 25, 5, 5], accessible: [15, 25, 3, 4], white: [15, 29, 1, 1],
  permit: [18, 25, 3, 4], fence: [21, 25, 5, 4], stone: [26, 25, 6, 4],
  soffit: [0, 30, 9, 2], trim: [9, 30, 6, 2], vent: [15, 30, 5, 2],
  bench: [20, 30, 6, 2], slats: [26, 30, 6, 2],
};

const { point } = tobySite;
const high = 8.89, roof = 8.53, wing = 4.9;
const silver = 0xb9c2c7, chalk = 0xe2e6e7;
const perimeter = [
  [-43.47, -22.79], [-43.47, 1.06], [-38.57, 5.96], [-31.32, 5.96],
  [-31.32, 14.44], [-24.74, 21.02], [-21.5, 17.78], [-15.28, 24],
  [14.96, 24], [24.1, 14.86], [42.43, 14.86], [42.43, -22.79],
];
const annex = [perimeter[2], [-42.81, 10.2], [-38.57, 14.44], perimeter[4]];
let material;

function roofLine(m, ring, y, top) {
  const inner = ring.map(([x, z], i) => {
    const normal = ([u, v]) => {
      const d = Math.hypot(u - x, v - z);
      return [(z - v) / d, (u - x) / d];
    };
    const [a, b] = normal(ring[(i + ring.length - 1) % ring.length]);
    const [c, d] = normal(ring[(i + 1) % ring.length]);
    const scale = 0.23 / (1 - a * c - b * d);
    return [x + (a - c) * scale, z + (b - d) * scale];
  });
  m.cap(inner, y, "roof");
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    m.wall(inner[j], inner[i], y, top, "trim");
    m.quad(inner[i], ring[i], ring[j], inner[j], top, top, silver);
  }
}

function drum(m, f, centre) {
  const p = [];
  for (let i = 0; i <= 8; i++) {
    const angle = (i - 4) * Math.PI / 8;
    p.push(f.point(centre + 1.25 * Math.sin(angle), 1.25 * Math.cos(angle)));
  }
  for (let i = 0; i < 8; i++) {
    m.wall(p[i], p[i + 1], 0, 3.04, "curved");
    m.collision(p[i], p[i + 1]);
  }
  m.cap(p, 3.04, "steel");
}

function entrance(m, f, top) {
  const centre = f.length * 0.5;
  f.panel(0, f.length, 0, top, "entry");
  drum(m, f, centre - 0.36);
  const l = 1.04, r = 7.91, reach = 5.91;
  const rise = (d) => 4.87 + 0.43 * d - 0.046 * d * d;
  for (let i = 0; i < 9; i++) {
    const a = reach * i / 9, b = reach * (i + 1) / 9;
    const y = rise(a), z = rise(b);
    const l0 = f.point(l, a), r0 = f.point(r, a), l1 = f.point(l, b), r1 = f.point(r, b);
    m.quad(l0, l1, r1, r0, [y, z], [z, y], "canopy");
    m.quad(r0, r1, l1, l0, [y - 0.12, z - 0.12], [z - 0.12, y - 0.12], "soffit");
    m.wall(l0, l1, [y - 0.25, z - 0.25], [z, y], chalk);
    m.wall(r1, r0, [z - 0.25, y - 0.25], [y, z], chalk);
    if (i < 8) f.box(l + 0.02, r - 0.02, z - 0.33, z - 0.09, b - 0.05, b + 0.05, chalk, chalk, true);
  }
  f.panel(l, r, rise(reach) - 0.25, rise(reach), chalk, reach);
  for (const u of [1.22, 7.73]) {
    for (const v of [1.16, 5.12]) {
      f.box(u - 0.135, u + 0.135, -0.02, rise(v) + 0.46, v - 0.135, v + 0.135, chalk, chalk, true);
      f.stop(u, u, v, 0.17, 0, rise(v));
    }
  }
}

function service(f, x, depth) {
  f.panel(x - 0.91, x + 0.91, 0, 2.94, "service", 0.029);
  f.box(x - 1.66, x + 1.66, 3.03, 3.31, 0, depth, "trim", "steel");
}

function ribbons(f, n, l = 0, r = f.length) {
  const pier = 1.82;
  const w = (r - l - (n + 1) * pier) / n;
  for (let i = 0; i <= n; i++) {
    const x = l + i * (pier + w);
    f.bays(x, x + pier, 0, high - 0.18, 1, 2, "blank");
    if (i < n) f.bays(x + pier, x + pier + w, 0, high - 0.18, Math.ceil(w / 16), 1, "ribbon");
  }
}

function walls(m) {
  const ring = perimeter.map(([x, z]) => point(x, z));
  const low = annex.map(([x, z]) => point(x, z));
  roofLine(m, ring, roof, high);
  roofLine(m, [...low, ring[3]], 4.74, wing);
  for (let i = 0; i + 1 < low.length; i++) {
    const f = m.face(low[i], low[i + 1]);
    const pier = i === 2 ? 2.03 : 0;
    f.panel(0, f.length - pier, 0, wing - 0.16, "cafe");
    if (pier) f.panel(f.length - pier, f.length, 0, wing - 0.16, "blank");
    f.panel(0, f.length, wing - 0.16, wing, "trim");
    f.stop(0, f.length);
  }
  for (let i = 0; i < ring.length; i++) {
    const f = m.face(ring[i], ring[(i + 1) % ring.length]);
    const w = f.length, top = high - 0.18;
    if (i !== 2 && i !== 3) f.stop(0, w);
    f.panel(0, w, top, high, "trim");
    if (i === 2) {
      f.panel(0, w, wing, top, "name");
    } else if (i === 3) {
      f.bays(0, w, wing, top, 2, 1, "blank");
    } else if (i === 4) {
      entrance(m, f, top);
    } else if (i === 7) {
      ribbons(f, 2);
      for (const x of [5.61, 22.54]) service(f, x, 0.94);
    } else if (i === 9) {
      ribbons(f, 1);
    } else if (i === 10) {
      ribbons(f, 2);
      service(f, 11.44, 1.52);
      service(f, 17.84, 1.52);
    } else if (i === 11) {
      ribbons(f, 3, 0, w - 8.04);
      f.panel(w - 8.04, w, 0, top, "glass");
      service(f, w - 14.72, 0.52);
    } else if (i === 6) {
      f.bays(0, 2.09, 0, top, 1, 2, "blank");
      f.panel(2.09, w, 0, top, "glass");
    } else {
      f.bays(0, w, 0, top, Math.ceil(w / 12.8), 1, "glass");
    }
  }
}

function plant(m) {
  const f = m.face(point(0, 0), point(1, 0));
  for (const wall of [
    [[-12.65, 5.63], [-26.81, 5.63], [-31.21, 1.23], [-31.21, -13.3], [-12.65, -13.3]],
    [[14.76, -13.3], [33.91, -13.3], [33.91, 5.63], [14.76, 5.63]],
  ]) {
    const skin = wall.map(([x, z], i) => {
      const direction = ([a, b]) => Math.atan2(b - z, a - x);
      const a = i > 0 ? direction(wall[i - 1]) + Math.PI : direction(wall[1]);
      const b = i + 1 < wall.length ? direction(wall[i + 1]) : a;
      const d = 0.078 / (1 + Math.cos(a - b));
      const u = d * (Math.sin(a) + Math.sin(b)), v = d * (Math.cos(a) + Math.cos(b));
      return [point(x - u, z + v), point(x + u, z - v)];
    });
    m.wall(skin[0][1], skin[0][0], roof, 10.04, "trim");
    for (let i = 1; i < skin.length; i++) {
      const [a, b] = skin[i - 1], [c, d] = skin[i];
      m.wall(a, c, roof, 10.04, "vent");
      m.wall(d, b, roof, 10.04, "trim");
      m.quad(b, a, c, d, 10.04, 10.04, silver);
    }
    m.wall(...skin.at(-1), roof, 10.04, "trim");
  }
  for (const [x, z, w, d, y] of [
    [-6.42, 0.92, 2.89, 4.69, 10.38], [7.74, 0.92, 2.89, 4.69, 10.38],
    [-0.84, 0.71, 2.26, 2.85, 10.28], [-24.44, 1, 1.89, 2.57, 9.92],
    [-23.35, -4.7, 2.67, 2.34, 9.75], [-14.35, 0.52, 1.36, 2.21, 9.72],
    [-10.12, -11.04, 1.7, 2.25, 9.93], [-3.24, -9.26, 2.17, 1.89, 9.62],
    [9.86, -10.96, 1.88, 2.35, 9.86], [11.84, -6.99, 2.5, 2.11, 9.62],
    [17.06, 0.68, 2.85, 2.49, 9.79], [20.61, -7.19, 2.36, 2.33, 9.68],
    [22.81, 1.04, 2.55, 1.97, 9.72], [26.71, -6.95, 2.36, 2.55, 9.86],
  ]) {
    f.box(x - w / 2, x + w / 2, roof - 0.04, y, z - d / 2, z + d / 2, "grille", "steel", true);
    if (d > 4) f.box(x - 1.29, x + 1.29, y - 0.01, y + 0.09, z + 0.54, z + 2.21, "steel", "fan", true);
  }
  f.box(-27.17, 28, roof - 0.03, roof + 0.21, -3.39, -3.03, silver, silver, true);
}

export function tobyJenkins(key, data, group, edges, details, road, path) {
  if (key !== "0_-3") return data;
  if (!material) {
    const map = texture("art/TobyJenkins");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.51, alphaTest: 0.38 });
  }
  const m = frontageMesh(group, edges, { images, material });
  walls(m);
  plant(m);
  tobyCourt(m, road, path);
  m.finish("Toby Jenkins");
  return { ...data, b: data.b.filter((row) => wayID(row) !== 888687535) };
}
