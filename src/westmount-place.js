import * as T from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";

const images = {
  sign: [0, 0, 16, 8], store: [0, 8, 16, 5], cast: [16, 0, 8, 4], split: [16, 4, 8, 4],
  base: [16, 8, 8, 2], chalk: [16, 10, 8, 3], blue: [24, 0, 8, 4], spandrel: [24, 4, 8, 3],
  silver: [24, 7, 8, 6], glazing: [0, 13, 7, 5], lobby: [7, 13, 5, 6], solar: [12, 13, 4, 8],
  spine: [16, 13, 6, 5], siding: [22, 13, 5, 5], brick: [27, 13, 5, 5], silverGlass: [0, 18, 7, 3],
  white: [7, 19, 1, 1], rim: [7, 20, 5, 1], shadow: [8, 19, 4, 1], vent: [16, 18, 3, 3],
  rib: [19, 18, 4, 3], slab: [23, 18, 5, 3], grit: [28, 18, 4, 3], gravel: [0, 21, 11, 11],
  membrane: [11, 21, 11, 11], retailRoof: [22, 21, 7, 7], hvac: [29, 21, 3, 3],
  skylight: [29, 24, 3, 4], steelDoor: [22, 28, 3, 4], accessible: [25, 28, 4, 4], soffit: [29, 28, 3, 4],
};

const replaced = new Set([3520289511, 3317343211, 191713933, 1353326311]);
const cos = Math.cos(0.216), sin = Math.sin(0.216);
let material, glass;

// u runs into the property from the car park, v along the storefronts.
function point(u, v) {
  return [-25.5 + u * cos + v * sin, 1206.4 - u * sin + v * cos];
}

function survey(mesh) {
  const face = (u, v, x, z) => mesh.face(point(u, v), point(x, z));
  function plate(u, x, v, z, y, skin, tint) {
    mesh.quad(point(u, v), point(u, z), point(x, z), point(x, v), y, y, skin, tint);
  }
  function unit(u, x, v, z, y, top, skin, roof, underside) {
    const ring = [point(u, v), point(u, z), point(x, z), point(x, v)];
    for (let i = 0; i < 4; i++) mesh.wall(ring[i], ring[(i + 1) % 4], y, top, skin);
    if (roof) plate(u, x, v, z, top, roof);
    if (underside) plate(x, u, v, z, y, underside);
  }
  function stop(u, v, x, z) {
    mesh.collision(point(u, v), point(x, z));
  }
  return { ...mesh, face, edge: mesh.face, plate, unit, stop };
}

const deck = 5.26;
const bow = Array.from({ length: 7 }, (_, i) => point(60.95 + i * (6 - i) * 0.079, 40.7 - i * 2.12));

function podium(m) {
  // Keep the two shopping wings on their common survey line. The adjoining
  // building owns the wall up to its 7.2 m roof.
  const north = [
    point(40.62, 0), [12.3, 1190], [15.5, 1189.1], [14.5, 1184.6],
    [46, 1176.8], [39.2, 1150.6], [55.9, 1146.4],
  ];
  const join = [82.4, 1263.4];
  for (let i = 0; i < 3; i++) {
    const a = north[i + 1], b = north[i];
    m.wall(a, b, -0.2, deck, "brick");
    m.collision(a, b);
  }
  const rear = m.edge(join, north[6]);
  rear.bays(0, rear.length, -0.2, deck, 20, 1, "brick");
  rear.stop(0, rear.length);
  m.cap([
    ...north, join, point(70.4, 78.8), point(70.4, 70.2), point(64.3, 70.2),
    point(64.3, 61.5), point(64.3, 49.5), point(60.95, 49.5), ...bow, point(60.95, 18.1),
    point(49.75, 18.1), point(49.75, 0),
  ], deck, "membrane");
  for (const v of [11, 55]) m.unit(76.1, 79.2, v, v + 9.8, deck, 6.55, "siding", 0xcdc9bf);
  const light = m.face(67.64, 55, 67.64, -8);
  light.bays(0, 63, deck, 6.54, 12, 1, "siding", 0, 0x858993);
  light.panel(63, 0, deck, 5.38, 0xb9c0c1, -2.17);
  m.wall(light.point(0, -2.17), light.point(0), deck, [6.54, 5.38], "siding");
  m.wall(light.point(63), light.point(63, -2.17), deck, [5.38, 6.54], "siding");
  for (let i = 0; i < 14; i++) {
    const a = i * 4.5;
    m.quad(light.point(a + 4.5, -2.17), light.point(a, -2.17),
      light.point(a), light.point(a + 4.5), 5.38, 6.54, "skylight");
  }
}

function shops(m) {
  const front = m.face(24.17, 61.5, 24.17, 97.4);
  function beige(a, b, n) {
    front.bays(a, b, -0.2, 0.67, n, 1, "base");
    front.panel(a, b, 0.67, 0.77, 0xc1b19f);
    front.bays(a, b, 0.77, 3.13, n, 1, "split");
  }
  front.panel(0, 0.31, -0.2, 3.13, "cast");
  front.panel(0.31, 1.21, -0.2, 2.26, "steelDoor");
  front.panel(1.21, 2.11, -0.2, 2.26, "steelDoor");
  front.panel(0.31, 2.11, 2.26, 3.13, "cast");
  beige(2.11, 8.9, 2);
  beige(24, 34.4, 3);
  front.panel(34.4, 35.9, -0.2, 3.13, "cast");
  for (const [l, r] of [[0, 8.9], [24, 35.9]]) {
    front.bays(l, r, 3.13, 7.46, 2, 1, "cast");
    front.panel(l, r, 7.46, 7.6, 0xd7d5cf);
    front.deck(l, r, -1.65, 0, 7.6, "soffit");
    front.panel(r, l, deck, 7.6, "siding", -1.65);
    front.stop(l, r);
  }
  for (const [l, r] of [[8.9, 10.6], [22.3, 24]]) {
    const leg = (y, top, skin) => {
      front.panel(l, r, y, top, skin, 1.45);
      const reveal = y >= 3.17 ? 1.2 : 0;
      m.wall(front.point(l, l === 8.9 ? 0 : reveal), front.point(l, 1.45), y, top, skin);
      m.wall(front.point(r, 1.45), front.point(r, r === 24 ? 0 : reveal), y, top, skin);
    };
    leg(-0.2, 1.01, "base");
    leg(1.01, 3.07, "chalk");
    leg(3.07, 3.17, 0xe5e1d7);
    leg(3.17, 8.61, "chalk");
    front.box(l - 0.06, r + 0.06, 1.01, 1.13, 1.45, 1.56, 0xc4bcb1);
    front.stop(l, r, 1.45);
    for (const x of [l, r]) m.collision(front.point(x), front.point(x, 1.45));
  }
  front.panel(10.6, 22.3, 3.17, 8.61, "sign", 1.2);
  front.panel(10.6, 11.3, -0.2, 3.17, "chalk");
  front.panel(21.6, 22.3, -0.2, 3.17, "chalk");
  front.panel(11.3, 21.6, -0.2, 0.019, 0x3e3932, -0.68);
  front.panel(11.3, 21.6, 0.019, 3.17, "store", -0.68);
  for (const x of [11.3, 21.6]) {
    const a = front.point(x), b = front.point(x, -0.68);
    m.wall(x === 11.3 ? a : b, x === 11.3 ? b : a, -0.2, 3.17, "siding");
    m.collision(a, b);
  }
  front.stop(10.6, 11.3);
  front.stop(11.3, 21.6, -0.68);
  front.stop(21.6, 22.3);
  front.deck(10.6, 11.3, 1.2, 0, 3.17, "soffit");
  front.deck(11.3, 21.6, 1.2, 0, 3.17, "soffit");
  front.deck(11.3, 21.6, 0, -0.68, 3.17, "soffit");
  front.deck(21.6, 22.3, 1.2, 0, 3.17, "soffit");
  front.panel(24, 8.9, deck, 8.61, "siding", -1.65);
  m.wall(front.point(8.9, -1.65), front.point(8.9), 7.6, 8.61, "chalk");
  m.wall(front.point(24), front.point(24, -1.65), 7.6, 8.61, "chalk");
  front.box(8.47, 24.43, 8.61, 9.24, -1.74, 2.02, "rim", 0xdcd6cd, true);

  const side = m.face(24.17, 97.4, 93.26, 97.4);
  side.panel(0, 1.65, -0.2, 7.6, "cast");
  for (const [a, b] of [[1.65, 4.5], [5.57, 13.1], [14.17, 32.1], [33.17, 38.2], [50.3, 63], [64.07, 69.09]]) {
    side.bays(a, b, -0.2, deck, Math.ceil((b - a) / 5.4), 1, "brick");
  }
  for (const a of [4.5, 13.1, 32.1, 63]) {
    side.panel(a, a + 1.07, -0.2, 2.28, "steelDoor");
    side.panel(a, a + 1.07, 2.28, deck, "brick");
    side.box(a + 0.32, a + 0.72, 3.2, 3.41, 0, 0.21, 0xa1a7a6, 0x3b3633);
  }
  side.stop(0, 38.2);
  side.stop(50.3, 69.09);
  side.panel(38.2, 50.3, -0.2, 3.12, "vent", 4.3);
  side.stop(38.2, 50.3, 4.3);
  for (const x of [38.2, 50.3]) {
    const a = side.point(x), b = side.point(x, 4.3);
    m.wall(x === 38.2 ? a : b, x === 38.2 ? b : a, -0.2, x === 38.2 ? [3.12, deck] : [deck, 3.12], "cast");
    m.collision(a, b);
  }
  m.quad(side.point(38.2, 4.3), side.point(50.3, 4.3), side.point(50.3), side.point(38.2), 3.12, deck, "vent");
  m.wall(point(93.26, 97.4), [82.4, 1263.4], -0.2, deck, "brick");
  m.collision(point(93.26, 97.4), [82.4, 1263.4]);

  const octagon = (s) => [[-1, -0.414], [-1, 0.414], [-0.414, 1], [0.414, 1],
    [1, 0.414], [1, -0.414], [0.414, -1], [-0.414, -1]].map(([a, b]) => point(60 + a * s, 78.8 + b * s));
  const base = octagon(7), crown = octagon(5);
  m.cap([point(25.82, 61.5), point(25.82, 78.8), point(53, 78.8), base[0], base[7], base[6],
    base[5], point(67, 78.8), point(70.4, 78.8), point(70.4, 70.2), point(64.3, 70.2), point(64.3, 61.5)], deck, "retailRoof");
  m.cap([point(25.82, 78.8), point(25.82, 97.4), point(93.26, 97.4), [82.4, 1263.4],
    point(70.4, 78.8), point(67, 78.8), ...base.slice(1, 5).reverse(), point(53, 78.8)], deck, "retailRoof");
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8;
    m.quad(base[i], base[next], crown[next], crown[i], deck, 7.28, "rib");
    m.wall(crown[i], crown[next], 7.28, 7.45, 0xe2dfda);
  }
  m.cap(crown, 7.45, "gravel");
  for (const [x, v] of [[28.7, 76], [45.6, 86], [45.6, 91], [83.1, 88.1]]) {
    m.unit(x, x + 3.3, v, v + 2, deck, 6.65, "siding");
    for (const u of [x, x + 1.65]) m.plate(u, u + 1.65, v, v + 2, 6.65, "hvac");
  }
}


// Four pane groups. The projecting silver fins separate the courses of
// shadow glass at the three intermediate slab edges.
function curtain(f, l, r, groups, south = false) {
  const glass = south ? "glazing" : "blue", bands = south ? "silverGlass" : "spandrel";
  const shades = south ? [0xbacdd3, 0xc0d3dc, 0xb8cad0] : [0xeff6ff, 0xffffff, 0xe7eef2];
  for (const y of [9.45, 14.34, 19.23]) {
    f.bays(l, r, y, y + 1.78, groups, 1, bands, 0, shades);
    f.box(l, r, y + 1.71, y + 1.78, 0, 0.082, 0xced4d6, 0xa5b3ba);
    if (y < 19) f.bays(l, r, y + 1.78, y + 4.89, groups, 1, glass, 0, shades);
  }
  f.panel(l, r, 21.01, 21.22, 0xd8dcdb);
}

function tower(m) {
  const f = m.face(3.16, 0, 3.16, 61.5);
  curtain(f, 0, 61.5, 10);
  f.bays(0, 9.23, -0.2, 9.45, 2, 1, "siding");
  f.bays(52.27, 61.5, -0.2, 9.45, 2, 1, "siding");
  f.bays(9.23, 52.27, 4.62, 9.45, 7, 1, "blue", 0, 0xa9c5cc);
  f.bays(9.23, 22, -0.2, 4.62, 4, 1, "spine");
  f.bays(46.94, 52.27, -0.2, 4.62, 2, 1, "spine");
  f.stop(0, 22);
  f.stop(46.94, 61.5);

  const side = m.face(3.16, 61.5, 49.75, 61.5);
  curtain(side, 0, 36.9, 6, true);
  side.bays(36.9, 46.59, 9.45, 21.22, 2, 2, "silver");
  side.bays(0, 10.1, -0.2, 9.45, 2, 1, "silver");
  side.bays(10.1, 19.3, -0.2, deck, 2, 1, "siding");
  side.bays(10.1, 19.3, deck, 9.45, 2, 1, "glazing", 0, 0xb3c4c3);
  side.panel(19.3, 21.01, -0.2, 9.45, "silver");
  side.panel(21.01, 22.66, 7.6, 9.45, "siding");
  side.bays(22.66, 46.59, deck, 9.45, 4, 1, "siding");
  side.stop(0, 21.01);

  const north = m.face(49.75, 0, 3.16, 0);
  north.bays(0, 9.13, deck, 21.22, 2, 3, "silver");
  north.bays(9.13, 46.59, 9.45, 21.22, 6, 2, "silver");
  north.bays(9.13, 22.25, -0.2, 9.45, 2, 2, "brick");
  north.panel(22.25, 23.4, -0.2, 2.36, "steelDoor");
  north.panel(22.25, 23.4, 2.36, 9.45, "brick");
  north.bays(23.4, 37.36, -0.2, 9.45, 2, 2, "brick");
  north.bays(37.36, 46.59, -0.2, 9.45, 2, 1, "silver");
  north.stop(9.13, 46.59);
  const rear = m.face(49.75, 61.5, 49.75, 0);
  rear.bays(0, 12, 11.24, 21.22, 2, 2, "silver");
  rear.panel(12, 20.8, 16.16, 21.22, "silver");
  rear.panel(33.52, 43.4, 16.16, 21.22, "silver");
  rear.bays(43.4, 61.5, deck, 21.22, 3, 3, "siding");
  m.cap([[3.16, 0], [3.16, 61.5], [49.75, 61.5], [49.75, 40.7],
    [48.7, 40.7], [48.7, 27.98], [49.75, 27.98], [49.75, 0]].map(([u, v]) => point(u, v)), 21.22, "gravel");
  for (const [u, v] of [[9.1, 8.5], [41, 10.7], [42, 52.8], [43.8, 54]]) {
    m.unit(u, u + 1.14, v, v + 1.24, 21.22, 22.03, "siding", "hvac");
  }
}

function mechanical(m) {
  for (const [v, end] of [[18.1, 27.98], [40.7, 49.5]]) {
    m.plate(49.75, 60.95, v, end, 16.16, "membrane", 0x878581);
    m.face(60.95, end, 60.95, v).bays(0, end - v, deck, 16.16, 2, 2, "silver");
    const left = v < 20, z = left ? end : v, outer = left ? v : end;
    m.wall(point(left ? 60.95 : 49.75, outer), point(left ? 49.75 : 60.95, outer),
      left ? deck : 11.24, 16.16, "siding");
    m.wall(point(left ? 49.75 : 48.7, z), point(left ? 48.7 : 49.75, z), 21.22, 24.54, "silver");
    m.wall(point(left ? 60.95 : 49.75, z), point(left ? 49.75 : 60.95, z), 16.16, 24.54, "silver");
  }
  m.wall(point(48.7, 27.98), point(48.7, 40.7), 21.22, 24.54, "siding");
  m.cap([point(48.7, 40.7), ...bow, point(48.7, 27.98)], 24.54, "membrane", 0x726f72);
  for (let i = 1; i < bow.length; i++) {
    const a = bow[i - 1], b = bow[i];
    m.wall(a, b, deck, 9.45, "blue");
    for (const y of [9.45, 14.34, 19.23]) {
      m.wall(a, b, y, y + 1.78, "spandrel", 0x94b3c0);
      m.wall(a, b, y + 1.78, y + 4.89, "blue", 0xc5d2d0);
    }
    m.wall(a, b, 24.12, 24.54, 0xd4d5d5);
  }
  m.plate(49.75, 64.3, 49.5, 61.5, 11.24, "membrane");
  m.wall(point(64.3, 49.5), point(60.95, 49.5), deck, 11.24, "siding");
  m.wall(point(49.75, 61.5), point(64.3, 61.5), deck, 11.24, "silver");
  m.wall(point(64.3, 61.5), point(64.3, 49.5), deck, 11.24, "silver");
  const south = m.face(49.75, 61.5, 64.3, 61.5);
  for (const f of [south, m.face(64.3, 61.5, 64.3, 49.5)]) {
    f.bays(0, f.length, 11.24, 15.38, 3, 1, "vent");
    const right = f === south ? f.length - 0.11 : f.length;
    f.panel(right, f === south ? 0 : 0.11, 11.24, 15.38, "vent", -0.11);
    f.deck(0, right, -0.11, 0, 15.38, 0x989d9d);
  }
  m.wall(point(64.3, 49.5), point(60.95, 49.5), 11.24, 15.38, "vent");
  m.wall(point(60.95, 49.61), point(64.19, 49.61), 11.24, 15.38, "vent");
  m.plate(60.95, 64.19, 49.5, 49.61, 15.38, 0x989d9d);
  for (const u of [51.2, 54.9]) {
    m.unit(u, u + 3.12, 53, 58.7, 11.24, 15.64, "vent");
    for (const v of [53, 55.85]) m.plate(u, u + 3.12, v, v + 2.85, 15.64, "hvac");
  }
}


function entrance(m, screen) {
  const lobby = m.face(-1.74, 22, -1.74, 46.94);
  for (const [a, b] of [[0, 7.44], [17.4, 24.94]]) {
    lobby.bays(a, b, -0.2, 4.1, 3, 1, "spine");
    lobby.stop(a, b);
    lobby.deck(a, b, -4.9, 2.38, 4.62, "soffit");
    lobby.panel(a, b, 4.1, 4.62, "siding", 2.38);
    lobby.deck(a, b, 2.38, 0, 4.1, "soffit");
  }
  for (const [v, left] of [[22, true], [46.94, false]]) {
    const a = point(3.16, v), b = point(-1.74, v), c = point(-4.12, v);
    m.wall(left ? a : b, left ? b : a, -0.2, 4.1, "spine");
    m.wall(left ? a : c, left ? c : a, 4.1, 4.62, "siding");
    m.collision(a, b);
    const z = left ? v + 0.3 : v - 0.3, u = left ? -3.77 : -2.69;
    m.unit(u - 0.08, u + 0.08, z - 0.08, z + 0.08, -0.2, 4.1, 0xb4bcc0);
    m.collision(point(u, z), point(u, z), 0.1);
    const x = left ? 7.44 : 17.4;
    m.wall(lobby.point(x, left ? 0 : 2.7), lobby.point(x, left ? 2.7 : 0), -0.2, 4.1, "silver");
    m.collision(lobby.point(x), lobby.point(x, 2.7));
    m.wall(lobby.point(x, left ? 2.38 : 4.46), lobby.point(x, left ? 4.46 : 2.38), 4.1, 4.62, "siding");
  }
  lobby.deck(7.44, 17.4, -4.9, 4.46, 4.62, "soffit");
  lobby.deck(7.44, 17.4, 4.46, 2.7, 4.1, "soffit");
  lobby.panel(7.44, 17.4, 4.1, 4.62, "siding", 4.46);
  lobby.stop(7.44, 17.4, 2.7);
  lobby.panel(7.44, 9.3, -0.2, 4.1, "spine", 2.7);
  lobby.panel(9.3, 15.54, -0.2, 0.019, 0x34383a, 2.7);
  lobby.bays(9.3, 15.54, 0.019, 4.1, 2, 1, "lobby", 2.7);
  lobby.panel(15.54, 17.4, -0.2, 4.1, "spine", 2.7);
  m.unit(-11.64, -4.55, 30.48, 37.82, 5.19, 5.69, "siding", "soffit", "soffit");
  for (let i = 0; i <= 4; i++) {
    const v = 30.82 + i * 1.665;
    m.unit(-11.55, -4.65, v - 0.055, v + 0.055, 5.03, 5.19, "shadow", null, 0x85898c);
  }

  const frame = 0x53616a;
  const start = 19.62, bay = 1.524;
  const fence = screen.face(-7.88, start, -7.88, start + 13 * bay);
  for (let i = 0; i < 13; i++) {
    const l = i * bay, r = l + bay, high = i >= 7 && i < 12;
    fence.panel(l, r, high ? 5.71 : 0.32, 9.66, "solar", 0, 0xe1eff5, high ? 0.44 : 1);
  }
  for (const [l, r] of [[0, 7], [12, 13]]) {
    fence.stop(l * bay, r * bay, 0, 0.07, -0.2, 9.69);
    for (const y of [0.26, 3.38])
      m.unit(-7.95, -7.82, start + l * bay, start + r * bay, y, y + 0.077, frame, frame, frame);
  }
  for (let i = 0; i <= 13; i++) {
    const v = start + i * bay, open = i > 7 && i < 12;
    if (!open) {
      m.unit(-8.01, -6.68, v - 0.13, v + 0.13, -0.2, 0.28, "grit", 0x858886);
      m.unit(-7.18, -7.07, v - 0.055, v + 0.055, 0.28, 9.66, frame, frame);
      m.stop(-7.9, v, -6.81, v);
    }
    m.unit(-7.93, -7.83, v - 0.042, v + 0.042, open ? 5.71 : 0.34, 9.66, frame);
    m.unit(-7.98, -7.04, v - 0.06, v + 0.06, 9.66, 9.75, 0x899497, 0xb6c6cf, frame);
  }
  for (const y of [6.4, 9.58])
    m.unit(-8.02, -7.94, start, start + 13 * bay, y, y + 0.08, frame, frame, frame);
  for (const v of [30.82, 37.48]) {
    for (const u of [-7.65, -5.25]) {
      m.unit(u - 0.26, u + 0.26, v - 0.14, v + 0.14, -0.2, 0.19, "grit", 0xa4a4a4);
      const feet = [point(u - 0.23, v - 0.07), point(u - 0.23, v + 0.07),
        point(u - 0.09, v + 0.07), point(u - 0.09, v - 0.07)];
      const top = [point(u + 0.08, v - 0.07), point(u + 0.08, v + 0.07),
        point(u + 0.22, v + 0.07), point(u + 0.22, v - 0.07)];
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        m.quad(feet[i], feet[j], top[j], top[i], 0.19, 5.03, 0x889597);
      }
      m.collision(point(u - 0.19, v), point(u + 0.19, v), 0.1);
    }
  }
}

// Infill only the missing parts of the path. The existing ribbon changes
// owner at the corner and already spans both sides of the car park.
function forecourt(m, road, path) {
  const plan = (ring) => ring.map(([u, v]) => point(u, v));
  const landing = plan([
    [-10.98, 25], [-12.55, 27], [-12.55, 42.729], [-6.111, 42.78],
    [-6.61, 65.6], [11.81, 65.14], [19.14, 64.9], [18.834, 98.932],
    [50.12, 98.63], [50.12, 97.4], [24.17, 97.4], [24.17, 85.5],
    [22.72, 85.5], [22.72, 83.8], [24.17, 83.8], [24.17, 83.1],
    [24.85, 83.1], [24.85, 72.8], [24.17, 72.8], [24.17, 72.1],
    [22.72, 72.1], [22.72, 70.4], [24.17, 70.4], [24.17, 61.5],
    [-2.53, 61.5], [-2.53, 42], [-1.74, 41.2], [-1.74, 39.4],
    [-4.44, 39.4], [-4.44, 29.44], [-1.74, 29.44], [-1.74, 27.4],
    [-8.14, 27.4], [-8.13, 39.607], [-4.111, 39.759], [-4.113, 39.819],
    [-3.918, 39.784], [-3.226, 40.266], [-3.12, 40.858], [-3.053, 40.859],
    [-3.058, 62.179], [21.126, 62.197], [21.125, 63.297], [22.225, 63.29],
    [22.457, 97.23], [20.255, 97.245], [20.031, 64.399], [-4.161, 64.38],
    [-4.161, 64.313], [-4.395, 64.355], [-5.086, 63.873], [-5.192, 63.28],
    [-5.26, 63.28], [-5.255, 41.919], [-9.273, 41.767], [-9.271, 41.707],
    [-9.466, 41.742], [-10.158, 41.26], [-10.263, 40.669], [-10.331, 40.668],
    [-10.366, -0.367], [-10.402, -0.422], [-10.92, -0.39],
  ]);
  if (path) path.polygon(landing, 0.019);
  else m.cap(landing, 0.019, "slab");
  road?.polygon(plan([
    [-16, 3.436], [-14.029, 8.901], [-14.161, 8.949], [-14.024, 9.72],
    [-13.896, 9.724], [-14.211, 21.375], [-13.755, 42.718], [-12.551, 42.729],
    [-12.551, 27], [-10.981, 25], [-10.922, 0], [-16, 0],
  ]), 0.022);
  const paint = 0xe8c669;
  for (let i = 0; i <= 6; i++) {
    const v = 43.47 + 2.81 * i;
    m.plate(-12.17, -6.72, v - 0.04, v + 0.04, 0.024, paint);
    if (i < 4) m.plate(-12.08, -10.78, v + 0.76, v + 2.06, 0.024, "accessible");
  }
  for (let i = 0; i <= 9; i++) {
    const u = -5.91 + 2.7 * i;
    m.plate(u - 0.04, u + 0.04, 65.8, 71.41, 0.024, paint);
    if (i === 7 || i === 8)
      m.quad(point(u + 0.7, 71.39), point(u + 2, 71.39), point(u + 2, 70.09), point(u + 0.7, 70.09),
        0.024, 0.024, "accessible");
  }
}

export function westmountPlace(key, data, group, edges, details, road, path) {
  if (key !== "0_3") return data;
  if (!material) {
    const map = texture("art/WestmountPlace");
    map.flipY = false;
    material = new T.MeshStandardMaterial({ map, roughness: 0.68, vertexColors: true });
    glass = new T.MeshStandardMaterial({
      map, roughness: 0.34, vertexColors: true, side: T.DoubleSide,
      transparent: true, opacity: 0.44, depthWrite: false, forceSinglePass: true,
    });
  }
  const mesh = survey(frontageMesh(group, edges, { images, material }));
  const screen = frontageMesh(group, edges, { images, material: glass });
  forecourt(mesh, road, path);
  podium(mesh);
  shops(mesh);
  tower(mesh);
  mechanical(mesh);
  entrance(mesh, survey(screen));
  mesh.finish("Westmount Place");
  const windbreak = screen.finish("Westmount Place glass");
  windbreak.castShadow = false;
  return { ...data, b: data.b.filter((row) => !replaced.has(wayID(row))) };
}
