import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { hallSite } from "./columbia-hall-city.js";
import { eaves, valleys } from "./columbia-hall-roof.js";
import { hallTiles } from "./columbia-hall-tiles.js";
import { hallGrounds } from "./columbia-hall-grounds.js";

const images = {
  bay: [0, 0, 10, 9], entry: [10, 0, 8, 9], pier: [18, 0, 3, 9],
  service: [21, 0, 4, 9], jamb: [25, 0, 2, 9], downpipe: [27, 0, 2, 9],
  boardPost: [29, 0, 2, 9], white: [31, 0, 1, 1],
  brick: [0, 9, 8, 6], stone: [8, 9, 8, 3], trim: [8, 12, 8, 1], soffit: [8, 13, 8, 2],
  office: [16, 9, 8, 6], shade: [24, 9, 8, 6],
  arch: [0, 15, 9, 8], narrow: [9, 15, 5, 8], twin: [14, 15, 9, 8],
  louvre: [23, 15, 6, 5], accessible: [29, 15, 3, 3], timber: [23, 20, 9, 3],
  board: [0, 23, 10, 6], back: [0, 29, 10, 3], flag: [10, 23, 6, 3],
  banner: [10, 26, 3, 3], red: [13, 26, 3, 3], grate: [10, 29, 6, 3],
  apron: [16, 23, 16, 9],
};
const { point } = hallSite;
let material;

function recess(m, f, a, b, h, inset, name) {
  f.panel(a, b, 0, h, name, -inset);
  f.deck(a, b, 0, -inset, h, "soffit");
  m.wall(f.point(a, 0), f.point(a, -inset), 0, h, "jamb");
  m.wall(f.point(b, -inset), f.point(b, 0), 0, h, "jamb");
  f.stop(a, b, -inset);
  for (const d of [a, b]) m.collision(f.point(d), f.point(d, -inset));
}

function doors(m, f, h) {
  const mid = f.length / 2;
  for (const [a, b] of [[0, 0.82], [mid - 0.49, mid + 0.49], [f.length - 0.82, f.length]]) {
    f.panel(a, b, 0, h, "pier");
    f.stop(a, b);
  }
  for (const [a, b] of [[0.82, mid - 0.49], [mid + 0.49, f.length - 0.82]]) {
    recess(m, f, a, b, 4.12, 0.24, "bay");
    f.panel(a, b, 4.12, h, "trim");
  }
}

function frontage(m, f, i, h) {
  const w = f.length;
  if (i === 18 || i === 32) return doors(m, f, h);
  if (i === 10) {
    for (const [a, b] of [[0, 0.55], [w - 0.55, w]]) {
      f.panel(a, b, 0, h, "pier");
      f.stop(a, b);
    }
    recess(m, f, 0.55, w - 0.55, 3.13, 0.64, "entry");
    f.panel(0.55, w - 0.55, 3.13, h, "trim");
    return;
  }
  f.stop(0, w);
  if (i === 20) {
    f.panel(0, 1.72, 0, h, "service");
    f.panel(1.72, w, 0, h, "arch");
  } else if (i === 6 || i === 30) {
    const d = i === 6 ? 1.58 : 3.1;
    f.panel(0, d, 0, h, "narrow");
    f.panel(d, w - d, 0, h, "arch");
    f.panel(w - d, w, 0, h, "narrow");
  } else if (i === 14) {
    f.panel(0, w, 0, h, "twin");
  } else if (i === 16 || i === 38) {
    f.bays(0, w, 0, h, i === 16 ? 1 : 2, 1, "service");
  } else if (w > 3.2 && i !== 31) {
    f.bays(0, w, 0, h, Math.max(1, Math.round(w / 3.54)), 1, i === 8 || i === 12 || i === 22 ? "office" : "shade");
  } else {
    f.bays(0, w, 0, 0.87, Math.ceil(w / 3.1), 1, "stone");
    f.bays(0, w, 0.87, h, Math.ceil(w / 3.1), 1, "brick");
  }
}

function walls(m) {
  // The fascia projects 56 cm from the wall plane. Offset each square
  // corner once so the mitres share both points at each end of the soffit.
  const corners = eaves.map(([u, v], i) => {
    const [a, b] = eaves.at(i - 1), [c, d] = eaves[(i + 1) % eaves.length];
    return point(u + 0.56 * Math.sign(d - b), v - 0.56 * Math.sign(c - a));
  });
  eaves.forEach(([u, v, start, end, distance, peak], i) => {
    const j = (i + 1) % eaves.length;
    const [x, z] = eaves[j];
    const f = m.face(corners[i], corners[j]), outer = m.face(point(u, v), point(x, z));
    const bays = (i >= 17 && i <= 19) || i === 32 || i === 33;
    const h = bays ? 4.28 : i >= 20 && i <= 31 ? 4.04 : 3.4;
    frontage(m, f, i, h);
    function rim(l, r, a, b) {
      const p = outer.point(l), q = outer.point(r);
      const left = f.point(l * f.length / outer.length), right = f.point(r * f.length / outer.length);
      m.wall(p, q, [a - 0.18, b - 0.18], [b, a], "trim");
      m.quad(q, p, left, right, [b - 0.18, a - 0.18], [a - 0.18, b - 0.18], "soffit");
      m.wall(left, right, h, [b - 0.18, a - 0.18], peak ? "brick" : "trim");
    }
    if (peak) {
      rim(0, distance, start, peak);
      rim(distance, outer.length, peak, end);
    } else rim(0, outer.length, start, end);
    const previous = eaves.at(i - 1)[3];
    if (start !== previous)
      m.wall(point(u, v), corners[i], Math.min(start, previous) - 0.18, Math.max(start, previous) - 0.18, "trim");
    if ([6, 10, 18, 22, 30, 32].includes(i)) {
      for (const d of [0.22, f.length - 0.22])
        f.box(d - 0.052, d + 0.052, 0, start - 0.13, 0, 0.115, "downpipe", "trim");
    }
  });
  for (const [a, b, c, d, l, r, top, end] of valleys) {
    const left = Math.min(l, top), right = Math.min(r, end);
    m.wall(point(a, b), point(c, d), [left - 0.012, right - 0.012], [Math.max(end, r), Math.max(l, top)], "trim");
  }
}

export function columbiaHall(key, data, group, edges, details, road, path) {
  if (key !== "-6_-2") return data;
  material ??= new MeshStandardMaterial({
    map: texture("art/ColumbiaHall"), roughness: 0.71, vertexColors: true, side: DoubleSide,
  });
  material.map.flipY = false;
  const m = frontageMesh(group, edges, { images, material });
  hallTiles(group, m);
  walls(m);
  hallGrounds(m, path);
  m.finish("Columbia fire hall");
  return { ...data, b: data.b.filter((b) => wayID(b) !== 254413795) };
}
