import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { shoppingSite } from "./laurel-shopping-city.js";
import { shoppingPads } from "./laurel-shopping-pads.js";
import { shoppingGrounds } from "./laurel-shopping-grounds.js";

const images = {
  sobeys: [0, 0, 19, 5], bank: [19, 0, 6, 6], liquor: [25, 0, 7, 6],
  entry: [0, 5, 11, 5], plants: [11, 5, 8, 3], panes: [19, 6, 8, 6], wine: [27, 6, 5, 5],
  rubble: [11, 8, 4, 4], block: [15, 8, 4, 4], brick: [0, 10, 4, 4],
  clerestory: [4, 10, 7, 4], fuel: [27, 11, 5, 1],
  door: [11, 12, 5, 5], display: [16, 12, 5, 5], blind: [21, 12, 5, 5], cafe: [26, 12, 6, 5],
  siding: [0, 14, 4, 3], roof: [4, 14, 4, 3], beige: [8, 14, 3, 3],
  branch: [0, 17, 6, 3], service: [6, 17, 4, 3], shingle: [10, 17, 3, 3],
  beam: [13, 17, 3, 3], soffit: [16, 17, 3, 3], fan: [19, 17, 3, 3],
  access: [22, 17, 3, 3], canada: [25, 17, 5, 2], grille: [25, 19, 5, 1],
  white: [30, 17, 1, 1], stone: [31, 17, 1, 3], cap: [30, 18, 1, 2],
  shawarma: [0, 20, 8, 2], subway: [8, 20, 8, 2], fitness: [16, 20, 8, 2], nails: [24, 20, 8, 2],
  baskin: [0, 22, 8, 2], pets: [8, 22, 8, 2], barber: [16, 22, 8, 2], dental: [24, 22, 8, 2],
  wok: [0, 24, 8, 2], buds: [8, 24, 8, 2], kff: [16, 24, 8, 2], newtex: [24, 24, 8, 2],
  ninja: [0, 26, 8, 2], domino: [8, 26, 8, 2], td: [16, 26, 8, 2], lcbo: [24, 26, 8, 2],
  pump: [0, 28, 3, 4], kiosk: [3, 28, 7, 4], cash: [10, 28, 3, 4], vacant: [13, 28, 4, 4],
  brickDark: [17, 28, 4, 4], awning: [21, 28, 5, 2], cart: [21, 30, 5, 2],
  rack: [26, 28, 6, 2], red: [26, 30, 3, 2], glazing: [29, 30, 3, 2],
};

const { point } = shoppingSite;
const dark = 0x364048, green = 0x1c574c;
let material;

function survey(m) {
  function face(u, v, x, z) {
    return m.face(point(u, v), point(x, z));
  }
  function panel(a, b, top, skin, count = 1, rows = 1, base = 0) {
    const f = face(...a, ...b);
    f.bays(0, f.length, base, top, count, rows, skin);
    if (!base) f.stop(0, f.length);
  }
  function roof(ring, height) {
    m.cap(ring.map(([x, z]) => point(x, z)), height, "roof");
  }
  const front = face(0, 0, 1, 0);
  const east = face(0, 0, 0, -1);
  function mechanical(x, z, w, d, y, h) {
    const p = [point(x, z), point(x, z + d), point(x + w, z + d), point(x + w, z)];
    for (let i = 0; i < 4; i++) m.wall(p[i], p[(i + 1) % 4], y, y + h, "grille");
    front.deck(x, x + w, z, z + d, y + h, "fan");
  }
  return { ...m, front, east, face, panel, roof, mechanical };
}

function portal(m) {
  const f = m.front;
  const l = -11.55, r = 10.8, apron = 5.87, inner = 3.51, ceiling = 3.47;
  f.panel(l, r, ceiling, 9.02, "sobeys", apron);
  f.box(l - 0.22, r + 0.22, 9.02, 9.24, -1.78, 6.75, dark, "cap", true);
  f.deck(l, r, apron, inner, ceiling, "soffit");
  f.panel(-5.45, 4.7, 0, ceiling, "entry", inner);
  f.stop(-5.45, 4.7, inner);
  for (const [a, b] of [[l, -5.45], [4.7, r]]) {
    f.panel(a, b, 0, ceiling, "rubble", apron);
    f.stop(a, b, apron);
    const west = a === l, x = west ? a : b, edge = west ? b : a;
    m.panel([edge, west ? apron : inner], [edge, west ? inner : apron], ceiling, "rubble");
    m.panel([x, west ? 1.85 : apron], [x, west ? apron : 1.85], 9.02, "siding");
    m.panel([x, west ? -1.78 : 1.85], [x, west ? 1.85 : -1.78], 9.02, "siding", 1, 1, 7.36);
    f.box(a + 0.31, b - 0.31, 0, 1.72, apron, apron + 0.68, "plants", "rack");
    f.stop(a + 0.31, b - 0.31, apron + 0.68);
  }
  f.panel(r, l, 6.91, 9.02, "siding", -1.78);
}

function market(m) {
  const f = m.front;
  const west = -27.48, east = 54.75;
  const ring = [
    [west, -50.3], [4.65, -61.22], [6.14, -56.62], [19.6, -61.2], [21.23, -56.5],
    [32.6, -56.58], [40.98, -59.36], [42.04, -56.5], [east, -56.5], [east, -1.81],
    [37.92, -1.81], [37.92, 1.85], [10.8, 1.85], [10.8, -1.78], [-11.55, -1.78],
    [-11.55, 1.85], [-18.65, 1.85], [-18.65, -1.81], [west, -1.81],
  ];
  m.roof(ring, 6.91);
  for (let i = 0; i < 8; i++) {
    const a = ring[i], b = ring[i + 1];
    if (i === 2 || i === 6) {
      const bay = m.face(...b, ...a);
      bay.bays(0, bay.length, 0, 4.21, i === 2 ? 3 : 2, 1, "grille");
      bay.bays(0, bay.length, 4.21, 6.91, 2, 1, "block");
      bay.stop(0, bay.length);
    } else m.panel(b, a, 6.91, "block", i === 0 ? 5 : 2);
  }
  const side = m.face(east, -1.81, east, -56.5);
  side.bays(0, side.length, 0, 6.91, 9, 2, "brick");
  side.stop(0, side.length);
  side.bays(0, side.length, 6.91, 7.28, 9, 1, green);
  for (const [l, r] of [[west, -18.65], [37.92, east]]) {
    f.bays(l, r, 0, 6.99, l === west ? 1 : 2, 1, "clerestory", -1.81);
    f.stop(l, r, -1.81);
    f.panel(l, r, 6.99, 7.35, green, -1.81);
  }
  for (const [a, b, n] of [[-18.65, -11.55, 1], [10.8, 37.92, 4]]) {
    const x = a < 0 ? a : b;
    m.panel([x, a < 0 ? -1.81 : 1.85], [x, a < 0 ? 1.85 : -1.81], 7.36, "brick");
    f.bays(a, b, 0, 6.64, n, 1, "panes", 1.85);
    f.panel(a, b, 6.64, 7.36, green, 1.85);
    f.stop(a, b, 1.85);
    for (let j = 0; j <= n; j++) {
      const u = a + ((b - a) * j) / n;
      f.box(u - 0.27, u + 0.27, 0, 3.02, 1.85, 2.22, "brick", "brick");
      f.box(u - 0.31, u + 0.31, 3.02, 3.16, 1.85, 2.24, "stone");
      f.box(u - 0.102, u + 0.102, 3.16, 6.63, 1.85, 2.06, 0xd9dbd4);
      f.stop(u - 0.26, u + 0.26, 2.2);
    }
  }
  portal(m);
  for (const [u, v, w, d, h] of [
    [8.6, -54, 4.6, 2.7, 1.35], [20.6, -44.3, 2.9, 6.3, 2.52],
    [23.8, -44.3, 4.4, 6.3, 2.7], [13.5, -10.6, 4.12, 3.05, 1.33],
  ]) m.mechanical(u, v, w, d, 6.91, h);
}

function lcbo(m) {
  const f = m.front;
  const b = [[-48.47, -43.96], [-36.81, -47.98], [-33.7, -44.78], [-27.48, -50.3]];
  m.roof([...b, [-27.48, -1.19], [-33.32, -1.19], [-33.32, -2.1], [-48.47, -2.1]], 6.13);
  for (let i = 1; i < b.length; i++) m.panel(b[i], b[i - 1], 6.13, "block");
  m.panel([-48.47, -43.96], [-48.47, -27.68], 6.13, "block", 3);
  m.panel([-27.48, -50.3], [-27.48, -1.81], 6.91, "block", 6, 1, 6.13);
  f.panel(-33.32, -27.48, 0, 7.72, "liquor", -1.19);
  f.stop(-33.32, -27.48, -1.19);
  m.panel([-33.32, -2.1], [-33.32, -1.19], 7.72, "beige");
  m.panel([-27.48, -1.19], [-27.48, -1.81], 7.72, "beige");
  f.deck(-33.32, -27.48, -2.1, -1.19, 7.72, "beige");
  f.panel(-27.48, -33.32, 6.13, 7.72, "beige", -2.1);
  for (let i = 0; i < 3; i++) {
    const l = -48.47 + i * 5.05, r = l + 5.05;
    f.panel(l, r, 0, 6.94, "wine", -2.1);
    m.quad(point(l + 0.35, -0.98), point(r - 0.35, -0.98), point(r - 0.35, -2.1), point(l + 0.35, -2.1),
      3.02, 4.94, i === 1 ? "lcbo" : "awning");
    f.panel(l + 0.35, r - 0.35, 2.82, 3.02, 0x454541, -0.98);
  }
  f.stop(-48.47, -33.32, -2.1);
  f.box(-48.47, -33.32, 6.94, 7.08, -2.11, -1.94, "stone");
  f.panel(-33.32, -48.47, 6.13, 6.94, "beige", -2.23);
  for (const z of [-35.9, -18, -10.7]) m.mechanical(-40.9, z, 3.11, 2.91, 6.13, 1.36);
}

function shop(f, l, r, d, id, pane, top) {
  if (id) {
    const door = r - Math.min((r - l) * 0.56, 2.87);
    const width = Math.min(7.46, r - l), a = (r + l - width) / 2;
    f.bays(l, door, 0, 3.1, Math.ceil((door - l) / 4.5), 1, pane, d);
    f.panel(door, r, 0, 3.1, "door", d);
    if (width < r - l) {
      f.panel(l, a, 3.1, 4.55, "glazing", d);
      f.panel(a + width, r, 3.1, 4.55, "glazing", d);
    }
    f.panel(a, a + width, 3.1, 4.55, id, d);
  } else f.bays(l, r, 0, 4.55, 2, 1, "vacant", d);
  f.panel(l, r, 4.55, top, "glazing", d);
  f.stop(l, r, d);
}

function corner(m) {
  const f = m.front;
  const ring = [
    [-75.9, -28.16], [-48.47, -28.16], [-48.47, -2.1], [-54.13, -2.1],
    [-59.31, -7.28], [-61.64, -7.38], [-61.64, -4.14], [-70.1, -4.14],
    [-70.1, -7.38], [-75.9, -7.38],
  ];
  m.roof(ring, 5.67);
  m.panel(ring[1], ring[0], 5.67, "block", 4);
  m.panel([-48.47, -27.68], [-48.47, -2.1], 6.13, "block", 3, 1, 5.67);
  shop(f, -54.13, -48.47, -2.1, "subway", "cafe", 5.67);
  const food = m.face(...ring[4], ...ring[3]);
  shop(food, 0, food.length, 0, "shawarma", "cafe", 5.67);
  for (const [a, b] of [[-75.9, -70.1], [-61.64, -59.31]]) {
    f.panel(a, b, 0, 5.67, "red", -7.38);
    f.stop(a, b, -7.38);
  }
  f.panel(-70.1, -61.64, 0, 7.71, "bank", -4.14);
  f.stop(-70.1, -61.64, -4.14);
  m.panel([-70.1, -7.38], [-70.1, -4.14], 7.71, "red");
  m.panel([-61.64, -4.14], [-61.64, -7.38], 7.71, "red");
  f.box(-70.58, -61.16, 7.71, 7.95, -7.38, -3.54, "cap", "cap", true);
  f.panel(-61.64, -70.1, 5.67, 7.71, "siding", -7.38);
  m.mechanical(-66.2, -23.9, 2.8, 3.92, 5.67, 1.2);
}

function arcade(m, start, end, line, roof, piers, crowns) {
  const f = m.east;
  f.deck(-end, -start, line, roof, 5.66, "roof");
  f.deck(-end, -start, roof, line, 5.25, "soffit");
  f.panel(-end, -start, 5.25, 5.66, "beam", roof);
  for (const v of piers) {
    f.box(-v - 0.35, -v + 0.35, 0, 4.58, roof - 0.98, roof - 0.26, "rubble", "rubble", true);
    f.box(-v - 0.4, -v + 0.4, 4.58, 4.79, roof - 1.03, roof - 0.21, "stone", "stone", true);
    f.box(-v - 0.21, -v + 0.21, 4.79, 5.25, line, roof + 0.1, "beam", "beam", true);
    f.stop(-v - 0.11, -v + 0.11, roof - 0.62, 0.38);
  }
  for (const v of crowns) {
    for (let i = -3; i <= 3; i++)
      f.box(-v + i * 0.87 - 0.105, -v + i * 0.87 + 0.105, 5.64, 6.05, line - 0.9, roof + 0.83, "beam", "beam", true);
    f.box(-v - 3.08, -v + 3.08, 6.04, 6.46, line - 0.95, roof + 0.47, "beam", "beam", true);
    f.box(-v - 3.17, -v + 3.17, 6.46, 6.63, line - 1, roof + 0.57, "cap", "cap", true);
  }
  if (start > 0) m.panel([roof, start], [line, start], 5.66, "beam", 1, 1, start === 38.62 ? 5.49 : 5.25);
  m.panel([line, end], [roof, end], 5.66, "beam", 1, 1, end === 7.85 ? 5.49 : 5.25);
}

function row(m) {
  const edge = [
    [-75.9, -28.16], [-93.15, -10.58], [-93.15, 27.48], [-96.28, 27.48],
    [-96.28, 34.3], [-97.34, 34.3], [-97.34, 79.7], [-93.05, 84.21], [-76.34, 84.21],
  ];
  m.roof([...edge, [-76.34, 38.62], [-70.54, 38.62], [-70.54, 7.85], [-75.9, 7.85]], 5.49);
  for (let i = 0; i + 1 < edge.length; i++)
    m.panel(edge[i], edge[i + 1], 5.49, "brickDark", i === 0 ? 3 : i === 1 || i === 5 ? 6 : 1);
  m.panel([-75.9, -28.16], [-75.9, -7.38], 5.67, "siding", 1, 1, 5.49);
  const f = m.east;
  shop(f, -7.85, 7.38, -75.9, "fitness", "display", 5.49);
  m.panel([-70.54, 7.85], [-75.9, 7.85], 5.49, "brickDark");
  m.panel([-76.34, 38.62], [-70.54, 38.62], 5.49, "brickDark");
  let v = 7.85;
  for (const [end, id, pane] of [
    [17.22, "nails", "blind"], [22.46, "baskin", "cafe"], [33.53, "pets", "display"], [38.62, "barber", "blind"],
    [46.88, "dental", "blind"], [51.94, "wok", "cafe"], [57.68, null], [65.27, "buds", "blind"],
    [70.46, "kff", "display"], [75.55, "newtex", "display"], [79.86, "ninja", "blind"], [84.21, "domino", "cafe"],
  ]) {
    shop(f, -end, -v, v < 38.62 ? -70.54 : -76.34, id, pane, 5.49);
    v = end;
  }
  arcade(m, -7.38, 7.85, -75.9, -72.34, [-6.23, 0.19, 7.24], []);
  arcade(m, 7.85, 38.62, -70.54, -67.27, [8.51, 16.95, 22.46, 28.01, 33.53, 38.04], [27.8]);
  arcade(m, 38.62, 84.21, -76.34, -73.04, [39.24, 46.7, 51.94, 57.69, 65.27, 70.46, 75.55, 79.86, 83.65], [51.42, 77.25]);
  for (const z of [-5.46, 5.89, 20.93, 42.2, 50.37, 64.1, 76.67])
    m.mechanical(-88.35, z, 2.32, 3.02, 5.49, 1.14);
}

export function laurelShopping(key, data, group, edges, details, road, path) {
  if (key !== "-5_-2") return data;
  if (!material) {
    const map = texture("art/LaurelShopping");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.63, vertexColors: true });
  }
  const m = survey(frontageMesh(group, edges, { images, material }));
  market(m);
  lcbo(m);
  corner(m);
  row(m);
  shoppingPads(m);
  shoppingGrounds(m, road, path);
  m.finish("Laurelwood Shopping Centre");
  return { ...data, b: data.b.filter((b) => ![2865942499, 2159717395, 878004359].includes(wayID(b))) };
}
