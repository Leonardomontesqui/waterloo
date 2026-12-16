import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";

const images = {
  red: [0, 0, 4, 4], siding: [4, 0, 4, 4], steel: [8, 0, 4, 4], block: [12, 0, 4, 4],
  stucco: [16, 0, 4, 4], bronze: [20, 0, 4, 4], shingle: [24, 0, 4, 4], roof: [28, 0, 4, 4],
  orange: [0, 4, 3, 3], lime: [3, 4, 3, 3], plaster: [6, 4, 3, 3], rib: [9, 4, 3, 3],
  casing: [12, 4, 3, 3], hedge: [15, 4, 3, 3], pavers: [18, 4, 4, 3], pad: [22, 4, 4, 3],
  asphalt: [26, 4, 4, 3], grille: [30, 4, 2, 3], hrsBrick: [0, 7, 4, 3], hrsStair: [4, 7, 3, 3],
  hrsWhite: [7, 7, 3, 3], hrsCorner: [10, 7, 3, 3], hrsTall: [13, 7, 2, 3], bricks: [15, 7, 3, 3],
  squares: [18, 7, 3, 3], silver: [21, 7, 3, 3], marq: [24, 7, 3, 3], marqBay: [27, 7, 3, 3],
  core: [30, 7, 2, 3], king: [0, 10, 5, 4], stone: [5, 10, 4, 4], darkStone: [9, 10, 5, 4],
  stair: [14, 10, 3, 4], whitePair: [17, 10, 3, 4], sash: [20, 10, 2, 4], walkUp: [22, 10, 3, 4],
  gold: [25, 10, 3, 4], wide: [28, 10, 4, 4], entry: [0, 14, 3, 4], maison: [3, 14, 3, 4],
  court: [6, 14, 3, 4], glassDoor: [9, 14, 3, 4], bow: [12, 14, 5, 4], basement: [17, 14, 4, 2],
  sill: [17, 16, 4, 2], bay: [21, 14, 5, 4], flat: [26, 14, 3, 4], gable: [29, 14, 3, 4],
  arch: [0, 18, 2, 4], pairDoor: [2, 18, 3, 4], service: [5, 18, 2, 4], farahDoor: [7, 18, 2, 4],
  food: [9, 18, 5, 4], chem: [14, 18, 5, 4], takeout: [19, 18, 5, 4], sideShop: [24, 18, 4, 4],
  panelDoor: [28, 18, 4, 4], farah: [0, 22, 7, 2], pharmacy: [7, 22, 7, 2], pizza: [14, 22, 6, 2],
  ink: [20, 22, 4, 2], eyes: [24, 22, 8, 2], pylon: [0, 24, 5, 6], unit: [0, 30, 4, 2],
  house: [4, 30, 2, 1], mail: [4, 31, 2, 1], stoneWhite: [5, 24, 5, 3], datum: [10, 24, 4, 3],
  panel: [14, 24, 3, 3], dark: [17, 24, 3, 3], wall: [20, 24, 4, 3], brickShop: [24, 24, 4, 3],
  brown: [28, 24, 4, 3], glassCase: [5, 27, 3, 3], walkSidelight: [8, 27, 2, 3],
  garden: [10, 27, 5, 4], weed: [15, 27, 3, 4], dormer: [18, 27, 4, 4], dormerEnd: [22, 27, 4, 4],
  ashlar: [26, 27, 6, 4], white: [31, 31, 1, 1],
};
const { point } = axes(1532.01, 494.28, -0.3118);
const shops = new Set([171172473, 198725497, 3090432919]);
const residences = new Set([1686459565, 1173354299, 195748487, 1165629519, 1292189105, 264745545]);
const tones = [0xffffff, 0xf7f8fc, 0xfcfbf7, 0xf3f2ef, 0xf7f7f7];
const fascia = 0x424044, trim = 0xd2d1c8, sill = 0xa7a8a5;
let material;

function ring(list) {
  return list.map(([x, z]) => point(x, z));
}

function block(m, corners, y, top, skin, lid = "roof") {
  for (let i = 0; i < corners.length; i++)
    m.wall(corners[i], corners[(i + 1) % corners.length], y, top, skin);
  m.cap(corners, top, lid);
}

function unit(m, x, z, w, d, y, top, skin = "grille") {
  block(m, ring([[x, z], [x, z + d], [x + w, z + d], [x + w, z]]), y, top, skin, sill);
}

function post(m, face, u, d, y, top, width, skin) {
  const r = width / 2;
  face.box(u - r, u + r, y, top, d - r, d + r, skin, skin, true);
  m.collision(face.point(u, d), face.point(u, d), r, y, top);
}

function facade(m, a, b, height) {
  const f = m.face(a, b);
  f.stop(0, f.length, 0, 0.04, -0.2, height);
  return f;
}

function gable(m, f, l, r, back, front, y, ridge, skin) {
  const mid = (r + l) / 2, p = f.point;
  m.quad(p(l, back), p(l, front), p(mid, front), p(mid, back), y, ridge, "shingle");
  m.quad(p(mid, back), p(mid, front), p(r, front), p(r, back), ridge, y, "shingle");
  f.deck(l, r, front, back, y, trim);
  for (const [d, a, b] of [[front, l, r], [back, r, l]]) {
    const h = Math.sign(b - a) * 0.01;
    m.quad(p(a, d), p(b, d), p(mid + h, d), p(mid - h, d), y, ridge, skin);
  }
}

function universityShops(m, road, path) {
  const farah = ring([[18.45, -293.18], [18.45, -278.43], [32.88, -278.43],
    [32.61, -295], [20.26, -295]]);
  const pharmacy = ring([[21.9, -278.43], [21.9, -270.25], [33, -270.25], [32.88, -278.43]]);
  const pizza = ring([[21.9, -270.25], [21.9, -261.6], [33, -261.6], [33, -270.25]]);

  const shop = facade(m, farah[0], farah[1], 3.55);
  shop.bays(0, shop.length, -0.09, 2.71, 4, 1, "brickShop");
  shop.bays(0.51, 10.33, 0.39, 2.55, 2, 1, "food", 0.034, tones);
  shop.panel(11.3, 13.87, 0.66, 2.54, "food", 0.033);
  shop.panel(0, shop.length, 2.71, 3.55, "datum");
  shop.box(-0.09, shop.length + 0.09, 2.72, 3.63, 0, 1.18, "datum", sill);
  shop.panel(3.73, 10.61, 2.76, 3.59, "farah", 1.203);
  const door = facade(m, farah[4], farah[0], 3.55);
  door.panel(0, door.length, -0.1, 3.55, "brickShop");
  door.panel(0.39, door.length - 0.39, 0.025, 2.54, "glassDoor", 0.032);
  door.panel(0.11, door.length - 0.11, 2.8, 3.4, "farah", 0.033);
  const north = facade(m, farah[3], farah[4], 3.55);
  north.bays(0, north.length, -0.09, 3.55, 4, 1, "brickShop");
  north.panel(6.68, 11.79, 0.42, 2.52, "food", 0.037);
  north.panel(6.65, 11.83, 2.61, 3.49, "farah", 0.032);
  const end = facade(m, farah[1], pharmacy[0], 3.55);
  end.panel(0, end.length, -0.09, 3.55, "brickShop");
  m.cap(farah, 3.55);
  unit(m, 26.1, -291, 2.25, 1.48, 3.55, 4.77);
  unit(m, 29.1, -286.7, 1.3, 1.5, 3.55, 4.84);

  const rx = facade(m, pharmacy[0], pharmacy[1], 4.07);
  rx.bays(0, rx.length, -0.1, 4.07, 2, 1, "plaster");
  rx.panel(0.39, 2.42, 0.23, 2.65, "chem", 0.034);
  rx.panel(2.48, 4.28, 0.024, 2.65, "glassDoor", 0.031);
  rx.panel(4.34, 7.86, 0.23, 2.65, "chem", 0.034);
  rx.box(0.19, 8.04, 2.78, 3.99, 0, 0.215, "pharmacy", fascia);
  m.wall(pharmacy[3], pharmacy[0], 3.55, 4.07, "datum");
  m.cap(pharmacy, 4.07, "roof", 0xfffdf5);
  unit(m, 28.7, -276.3, 2.69, 1.94, 4.07, 5.73);

  const eyes = facade(m, pizza[0], pizza[1], 7.74);
  eyes.bays(0, eyes.length, -0.08, 3.96, 3, 1, "plaster");
  eyes.panel(0.32, 4.44, 0.07, 2.53, "takeout", 0.036);
  eyes.panel(4.71, 5.84, 0.025, 2.58, "farahDoor", 0.032);
  eyes.panel(6.03, 8.26, 0.16, 2.59, "sideShop", 0.032);
  eyes.box(0.26, 4.46, 2.68, 3.68, 0, 0.125, "pizza", fascia);
  eyes.panel(5.66, 8.32, 2.83, 3.62, "ink", 0.04);
  eyes.bays(0, eyes.length, 3.96, 7.74, 3, 1, "gable");
  eyes.panel(1.79, 6.88, 6.99, 7.72, "eyes", 0.049);
  const south = facade(m, pizza[1], pizza[2], 7.74);
  south.bays(0, south.length, -0.09, 3.78, 3, 1, "plaster");
  south.bays(0, south.length, 3.78, 7.74, 4, 1, "gable");
  south.panel(0.58, 2.37, 0.025, 2.41, "panelDoor", 0.038);
  m.wall(pizza[3], pizza[0], 4.07, 7.74, "plaster");
  gable(m, eyes, -0.16, eyes.length + 0.16, -11.27, 0.23, 7.74, 8.97, "plaster");
  for (const [a, b, y] of [[farah[2], farah[3], 3.55], [pharmacy[2], pharmacy[3], 4.07],
    [pizza[2], pizza[3], 7.74]]) {
    const f = facade(m, a, b, y);
    f.bays(0, f.length, -0.09, y, Math.round(f.length / 3.7), y > 6 ? 2 : 1, "brickShop");
    f.panel(1.32, 2.53, 0.023, 2.28, "service", 0.037);
    f.panel(3.16, 4.25, 1.52, 2.26, "grille", 0.039);
  }

  const pole = m.face(point(14.55, -278.48), point(17.39, -278.48));
  for (const u of [0.24, 2.6]) post(m, pole, u, 0, -0.08, 2.11, 0.146, fascia);
  pole.box(0, 2.84, 2.1, 5.64, -0.135, 0.135, "pylon", fascia);
  pole.panel(2.84, 0, 2.1, 5.64, "pylon", -0.135);

  // The concrete walk and south driveway are already in the street tiles.
  road.polygon(ring([[13.269, -297.534], [28.253, -299.046], [32.059, -299.858],
    [32.629, -295.119], [33.63, -259.25], [19.68, -259.25], [19.677, -261.632],
    [21.9, -261.6], [33, -261.6], [33, -270.25], [32.88, -278.43], [32.61, -295],
    [20.26, -295], [18.45, -293.18], [13.297, -293.18]]), 0.022);
  path.polygon(ring([[13.297, -293.18], [13.299, -292.918], [12.477, -292.653],
    [12.511, -285.994], [13.538, -282.032], [13.658, -267.926], [19.615, -268.02],
    [19.677, -261.632], [21.9, -261.6], [21.9, -278.43], [18.45, -278.43], [18.45, -293.18]]), 0.019);
}

function outside(m, corners, height, panel) {
  for (let i = 0; i < corners.length; i++) {
    const f = facade(m, corners[i], corners[(i + 1) % corners.length], height);
    panel(f, i, f.length);
  }
}

function hedge(m, f, l, r, d, width, h) {
  const p = f.point;
  const count = Math.ceil((r - l) / 1.32);
  const a = d - width / 2, b = d + width / 2;
  let left = l, y = h * 0.76;
  m.wall(p(l, a), p(l, b), -0.04, y, "hedge");
  for (let i = 1; i <= count; i++) {
    const right = l + (r - l) * i / count;
    const top = h * [0.89, 1, 0.93, 0.96, 0.87][i % 5];
    m.wall(p(left, b), p(right, b), -0.04, [top, y], "hedge");
    m.wall(p(right, a), p(left, a), -0.04, [y, top], "hedge");
    m.quad(p(left, a), p(left, b), p(right, b), p(right, a), y, top, "weed");
    left = right;
    y = top;
  }
  m.wall(p(r, b), p(r, a), -0.04, y, "hedge");
  f.stop(l + 0.18, r - 0.18, d, width * 0.49, -0.2, h);
}

function residence188(m, path) {
  const plan = ring([[13.93, -27.15], [13.93, 4.24], [20.07, 4.24], [20.07, 2.56],
    [23.48, 2.56], [23.48, 0.9], [36.02, 0.9], [36.02, -18.01], [37.02, -18.01],
    [37.02, -24.26], [36.02, -24.26], [36.02, -30.52], [23.38, -30.52], [23.38, -27.15]]);
  const base = 3.42, roof = 21.12;
  outside(m, plan, roof, (f, i, w) => {
    if (i === 0) {
      f.bays(0, 7.96, -0.1, 3.08, 2, 1, "darkStone");
      f.bays(7.96, 16.39, -0.1, 3.08, 2, 1, "dark");
      f.panel(10.85, 13.17, 0.022, 2.65, "entry", 0.045);
      for (const u of [9.45, 13.44]) f.panel(u, u + 1.17, 0.48, 2.65, "glassCase", 0.032);
      f.panel(14.78, 15.73, 0.024, 2.64, "farahDoor", 0.04);
      f.bays(16.39, w, -0.1, 3.08, 4, 1, "darkStone");
      f.box(0, w, 3.08, base, 0, 0.49, "steel", sill);
      f.box(7.95, 16.4, 2.96, 3.57, 0.47, 2.02, "steel", trim);
      for (const u of [8.24, 16.1]) post(m, f, u, 1.56, -0.04, 3.01, 0.39, "panel");
      f.bays(0, 7.96, base, roof, 2, 6, "hrsBrick", 0, tones);
      f.bays(16.39, 28.18, base, roof, 4, 6, "hrsWhite", 0, tones);
      f.bays(28.18, w, base, roof, 1, 6, "hrsCorner", 0, tones);
      const p = f.point;
      m.wall(p(7.96), p(7.96, 0.78), 3.57, 23.8, "red");
      m.wall(p(16.39, 0.78), p(16.39), 3.57, 23.8, "red");
      f.bays(7.96, 11.58, 3.57, roof, 1, 6, "hrsStair", 0.78, tones);
      f.bays(11.58, 15.72, 3.57, roof, 2, 6, "hrsTall", 0.78, tones);
      f.bays(15.72, 16.39, 3.57, roof, 1, 6, "red", 0.78);
      f.bays(7.96, 16.39, roof, 23.8, 3, 1, "red", 0.78);
      f.deck(7.96, 16.39, 0, 0.78, 23.8, trim);
      m.wall(p(7.96, -4.21), p(7.96), roof, 23.8, "red");
      m.wall(p(16.39), p(16.39, -4.21), roof, 23.8, "red");
      f.panel(16.39, 7.96, roof, 23.8, "red", -4.21);
      f.deck(7.96, 16.39, -4.21, 0, 23.8, "roof");
      for (const [l, r] of [[1.06, 6.97], [17.79, 26.39], [27.43, 30.28]]) {
        f.deck(l - 0.15, r + 0.15, 0.08, 1.27, 0.023, "garden");
        hedge(m, f, l, r, 0.8, 0.67, 0.69);
      }
      return;
    }
    const count = Math.max(1, Math.round(w / 3.18));
    const side = i <= 6 ? "hrsWhite" : "hrsBrick";
    f.bays(0, w, -0.09, base, count, 1, w > 4 ? "darkStone" : "dark");
    f.bays(0, w, base, roof, count, 6, w < 2 ? "steel" : side, 0, tones);
    if (i === 6) f.panel(9.16, 10.74, 0.036, 2.4, "service", 0.033);
  });
  m.cap(plan, roof);
  unit(m, 22.84, -21.2, 5.45, 6.82, roof, 26.24, "red");
  unit(m, 30.86, -26.55, 2.81, 4.11, roof, 23.11);
  unit(m, 24.92, -9.73, 4.22, 2.71, roof, 22.73);
  path.polygon(ring([[12.033, -19.73], [12.032, -11.338], [12.026, -10.25],
    [13.93, -10.25], [13.93, -19.73]]), 0.019);
}

function hip(m, x, z, width, length, y, ridge) {
  const f = m.face(point(x, z), point(x, z + length));
  const p = f.point, half = length / 2, cut = Math.min(half * 0.84, width * 0.39);
  const corners = [p(0), p(length), p(length, -width), p(0, -width)];
  const line = [p(half - 0.015, -cut), p(half + 0.015, -cut),
    p(half + 0.015, cut - width), p(half - 0.015, cut - width)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    m.wall(corners[i], corners[j], y - 0.17, y, fascia);
    m.quad(corners[i], corners[j], line[j], line[i], y, ridge, "shingle");
  }
  m.cap(line, ridge, fascia);
  f.deck(0, length, 0, -width, y - 0.17, trim);
}

function portico(m, f, center, width, depth, y, name) {
  const l = center - width / 2, r = center + width / 2;
  gable(m, f, l, r, 0.035, depth, y, y + 0.84, "siding");
  f.box(l - 0.02, r + 0.02, y - 0.155, y + 0.008, 0, depth + 0.02, trim, trim);
  if (name) f.panel(center - 0.23, center + 0.23, y + 0.19, y + 0.42, name, depth + 0.025);
  for (const u of [l + 0.39, r - 0.39]) post(m, f, u, depth - 0.31, -0.03, y - 0.14, 0.123, sill);
}

function house180(m, path) {
  const west = 13.49, middle = 16.42, wing = 26.53;
  const upper = ring([[west, 9.65], [west, middle], [wing, middle], [wing, 9.65]]);
  outside(m, upper, 5.77, (f, i, w) => {
    if (i === 0) {
      f.bays(0, w, -0.09, 2.81, 2, 1, "orange", 0, 0xffdfac);
      f.panel(0.12, 4.37, 2.81, 5.72, "wide");
      f.panel(4.37, w, 2.81, 5.72, "casing");
      f.box(0.18, 4.13, 0.12, 2.61, 0, 0.38, "bay", trim);
      f.stop(0.18, 4.13, 0.37, 0.04, -0.15, 2.61);
      f.panel(4.43, 5.62, 0.024, 2.38, "farahDoor", 0.042);
      portico(m, f, 2.18, 4.58, 1.28, 2.76, "house");
      return;
    }
    if (i === 3) f.bays(0, w, -0.09, 2.81, 4, 1, "gold");
    f.bays(0, w, 2.81, 5.72, i === 2 ? 2 : 3, 1, "wall");
  });
  hip(m, 13.23, 9.39, 13.58, 7.21, 5.84, 7.96);
  const low = ring([[west, middle], [west, 23.08], [24.08, 23.08], [24.08, 20.61],
    [wing, 20.61], [wing, middle]]);
  outside(m, low, 3.06, (f, i, w) => {
    if (i === 0) {
      f.panel(0, w, -0.08, 3.07, "bow");
      hedge(m, f, 0.68, 2.05, 0.63, 0.69, 1.06);
    } else if (i < 5) f.bays(0, w, -0.08, 3.07, Math.max(1, Math.round(w / 3)), 1, "gold");
  });
  hip(m, 13.18, 16.28, 11.13, 7.07, 3.22, 5.51);
  const rear = ring([[wing, 9], [wing, middle], [39.4, middle], [39.4, 9]]);
  outside(m, rear, 2.79, (f, i, w) => {
    if (i === 0) f.panel(0, 0.65, -0.09, 2.79, "orange");
    else f.bays(0, w, -0.08, 2.79, i === 2 ? 2 : 4, 1, "gold");
    if (i === 1) f.panel(3.61, 4.62, 0.024, 2.19, "service", 0.04);
  });
  m.cap(rear, 2.79);
  m.cap(ring([[24.3, 16.42], [24.3, 20.61], [wing, 20.61], [wing, 16.42]]), 3.07);
  path.polygon(ring([[11.885, 14], [11.881, 14.662], [11.838, 16.16], [west, 16.16], [west, 14]]), 0.019);
  const stones = m.face(point(12.12, 16.94), point(12.12, 23.32));
  stones.box(0, stones.length, -0.07, 0.39, -0.26, 0, "lime", "lime", true);
  stones.stop(0, stones.length, -0.13, 0.13, -0.12, 0.39);
}

function walkUp176(m, road, path) {
  const corners = ring([[12.89, 29.76], [12.89, 40.92], [25.03, 40.92],
    [25.03, 27.73], [19.84, 27.73], [19.84, 28.77], [16.11, 28.77], [16.11, 29.76]]);
  outside(m, corners, 9.19, (f, i, w) => {
    if (i === 0) {
      for (const [l, r] of [[0, 3.83], [7.33, w]]) {
        f.panel(l, r, -0.09, 1.12, "basement");
        f.bays(l, r, 1.12, 9.1, 1, 3, "walkUp", 0, tones);
      }
      f.panel(3.83, 7.33, -0.09, 3.72, "red");
      f.bays(3.83, 7.33, 3.72, 9.1, 1, 2, "walkUp");
      f.panel(4.81, 6.32, 0.025, 2.28, "pairDoor", 0.042);
      f.panel(6.58, 7.02, 1.22, 1.47, "mail", 0.051);
      f.panel(7.92, 8.69, 1.39, 1.64, "unit", 0.047);
      portico(m, f, 5.57, 3.52, 1.53, 2.85);
    } else {
      const n = Math.max(1, Math.round(w / 3.2));
      f.bays(0, w, -0.1, 6.45, n, 2, i === 2 ? "walkUp" : "orange");
      f.bays(0, w, 6.45, 9.1, n, 1, w > 3 ? "flat" : "siding");
    }
  });
  hip(m, 12.64, 27.57, 12.62, 13.62, 9.22, 11.53);
  path.polygon(ring([[11.326, 34.16], [11.258, 36.55], [12.89, 36.55], [12.89, 34.16]]), 0.019);
  road.polygon(ring([[11.11, 41.77], [11.083, 42.7], [11.092, 44.44],
    [28.35, 44.44], [28.35, 41.77]]), 0.022);
}

function house174(m, path) {
  const corners = ring([[14.63, 46.08], [14.63, 51.16], [16.33, 51.16], [16.33, 57.88],
    [30.12, 57.88], [30.12, 55.13], [32.42, 55.13], [32.42, 45.27], [26.9, 45.27], [26.9, 46.08]]);
  outside(m, corners, 6.24, (f, i, w) => {
    if (i === 2) {
      f.panel(0, 1.82, -0.1, 3.09, "siding");
      f.panel(0.37, 1.59, 0.035, 2.49, "arch", 0.047);
      f.panel(1.82, w, -0.1, 3.09, "whitePair");
      f.bays(0, w, 3.09, 6.25, 2, 1, "whitePair");
      f.box(0.01, 3.39, 2.88, 3.19, 0, 2.21, "brown", fascia);
      for (const u of [0.21, 3.14]) {
        post(m, f, u, 1.98, -0.03, 2.89, 0.204, trim);
        f.box(u - 0.18, u + 0.18, 2.61, 2.85, 1.8, 2.16, "siding", trim, true);
      }
      f.box(0.02, 3.34, 3.18, 4.01, 2, 2.19, "siding", trim, true);
      m.wall(f.point(3.34, 2), f.point(3.34), 3.18, 4.01, "siding");
      m.wall(f.point(3.35), f.point(3.35, 2), 3.18, 4.01, "siding");
    } else if (i === 3) {
      f.bays(0, 6.18, -0.09, 6.25, 1, 2, "whitePair");
      f.bays(6.18, w, -0.1, 3.02, 3, 1, "sash");
      f.bays(6.18, w, 3.02, 6.25, 2, 1, "dormerEnd");
      f.box(6.26, w, 3.01, 3.17, 0, 0.24, trim, fascia);
      gable(m, f, -0.21, 6.43, -6.8, 0.29, 6.25, 9.06, "siding");
    } else {
      const n = Math.max(1, Math.round(w / 3.53));
      f.bays(0, w, -0.09, 6.25, n, 2, w < 2 ? "siding" : "sash", 0, tones);
    }
  });
  m.cap(corners, 6.19);
  hip(m, 14.34, 45.81, 12.82, 5.34, 6.43, 8.72);
  hip(m, 22.61, 51.18, 7.78, 6.93, 6.45, 7.99);
  path.polygon(ring([[11.125, 51.21], [11.135, 53.17], [16.33, 53.17], [16.33, 51.21]]), 0.019);
  const garden = m.face(point(11.59, 45.74), point(11.59, 58.14));
  for (const [l, r] of [[0, 5.23], [7.78, 12.4]]) {
    garden.box(l, r, -0.08, 0.21, -0.36, 0, "stoneWhite", "stoneWhite", true);
    garden.stop(l, r, -0.18, 0.18, -0.18, 0.21);
  }
  const fence = m.face(point(13.83, 54.1), point(13.83, 57.89));
  for (let i = 0; i <= 15; i++) {
    const u = i * 0.24;
    fence.panel(u - 0.015, u + 0.015, -0.06, 0.86, fascia, 0.013);
    fence.panel(u + 0.015, u - 0.015, -0.06, 0.86, fascia, -0.013);
  }
  fence.box(0, 3.6, 0.79, 0.84, -0.023, 0.023, fascia, fascia, true);
  fence.stop(0, 3.6, 0, 0.03, -0.1, 0.87);
  hedge(m, garden, 8.93, 11.46, -3.07, 0.86, 0.86);
}

function maison185(m, path) {
  const west = [[1479.8, 506.23], [1478.91, 535.1], [1485.14, 535.28],
    [1485.14, 519.55], [1494.77, 519.55], [1494.77, 506.55]];
  const east = [west[5], west[4], west[3], [1485.14, 535.85], [1494.28, 535.83],
    [1494.28, 535.29], [1501.42, 535.44], [1501.42, 533.77], [1503.1, 533.77],
    [1504, 529], [1502.3, 528.3], [1505.4, 520.3], [1506.7, 520.8],
    [1510.1, 511.1], [1507.6, 507.1]];
  const base = 6.59, high = 38.65, low = 35.21;
  function elevation(f, w, top, h, n, bay = false, blank = false) {
    const rows = top === high ? 11 : 10;
    f.bays(0, w, h, base, n, h > 0 ? 1 : 2, w > 3 && !blank ? "stone" : "ashlar");
    if (!bay) {
      f.bays(0, w, base, top - 0.35, n, rows, w > 3 ? "bricks" : "red", 0, tones);
      f.panel(0, w, top - 0.35, top, fascia);
      return;
    }
    const l = w * 0.091, r = w - l;
    f.bays(0, l, base, top, 1, rows, "red");
    f.bays(r, w, base, top, 1, rows, "red");
    f.bays(l, r, base, top - 0.45, n, rows, "silver", 0.54, tones);
    f.deck(l, r, 0.54, 0, base, fascia);
    m.wall(f.point(l), f.point(l, 0.54), base, top, sill);
    m.wall(f.point(r, 0.54), f.point(r), base, top, sill);
    f.panel(l, r, top - 0.45, top, fascia, 0.54);
    f.deck(l, r, 0, 0.54, top, fascia);
  }

  // The west wing bridges the existing service lane.
  for (const i of [0, 1, 5]) {
    const f = m.face(west[i], west[(i + 1) % west.length]);
    elevation(f, f.length, low, 3.81, [9, 2, 0, 0, 0, 4][i]);
    if (!i) for (const u of [0.46, 9.41, 18.25, 28.46]) post(m, f, u, 0, -0.08, 3.83, 0.44, "block");
  }
  for (const [a, b] of [[[1485.14, 506.35], west[3]], [west[5], [1485.14, 506.35]]]) {
    const f = facade(m, a, b, low);
    f.bays(0, f.length, -0.1, 3.81, 3, 1, "block");
    if (a === west[5]) f.panel(2.11, 4.16, 0.024, 2.41, "glassDoor", 0.035);
    else f.panel(1.61, 2.83, 0.024, 2.32, "service", 0.034);
  }
  m.quad(west[0], [1485.14, 506.35], west[2], west[1], 3.81, 3.81, "block");
  m.cap(west, low);

  for (let i = 0; i < east.length; i++) {
    const a = east[i], b = east[(i + 1) % east.length];
    if (i < 2) {
      m.wall(a, b, low, high, "red");
      continue;
    }
    if (i === 2) {
      m.wall(a, west[2], low, high, "red");
      const apron = facade(m, a, west[2], high);
      apron.bays(0, apron.length, -0.09, 3.81, 4, 1, "block");
      m.wall(west[2], b, -0.09, high, "red");
      continue;
    }
    const f = facade(m, a, b, high), w = f.length;
    if (i === 10) {
      f.bays(0, w, -0.08, base, 2, 2, "ashlar");
      f.panel(2.85, 5.41, 0.023, 2.66, "maison", 0.038);
      for (const u of [1.64, 5.53]) f.panel(u, u + 1.06, 0.44, 2.66, "glassCase", 0.036);
      f.box(0.37, w - 0.39, 3.09, 3.37, 0, 2.77, "panel", sill);
      f.bays(0, 3.65, base, high, 1, 11, "squares");
      f.bays(3.65, w, base, high, 1, 11, "bricks");
    } else {
      const n = Math.max(1, Math.round(w / 3.08));
      elevation(f, w, high, -0.1, n, i === 12 || i === 8, i === 5 || i === 12);
      if (i === 12) f.bays(0.54, w - 0.55, 0.22, 3.3, 2, 1, "king", 0.042);
      if (i === 5) f.panel(2.61, 4.98, 0.023, 2.59, "service", 0.036);
    }
  }
  m.cap(east, high);
  block(m, [[1485.63, 519.98], [1485.63, 528.95], [1495.05, 528.95], [1495.05, 519.98]],
    high, 43.88, "brown");
  block(m, [[1498.73, 515.34], [1498.73, 517.47], [1501.45, 517.47], [1501.45, 515.34]],
    high, 40.21, "grille", sill);
  path.polygon([east[10], [1508.32, 528.3], [1511.114, 520.3], east[11]], 0.019);
}

function universityView173(m, path) {
  const roof = 17.11, base = -0.07;
  const west = [[1441.83, 532.27], [1441.83, 580.5], [1455.72, 580.5], [1455.72, 532.27]];
  const east = [[1466.15, 557.25], [1466.15, 571.68], [1482.11, 571.68], [1482.11, 557.25]];
  const lobby = [[1458.51, 559.6], [1458.51, 566.65], [1464, 566.65], [1464, 559.6]];
  function bay(f, l, r, y = base) {
    f.bays(l, r, y, roof, 1, y === base ? 6 : 5, "marqBay", 0.59, tones);
    m.wall(f.point(l), f.point(l, 0.59), y, roof, "brown");
    m.wall(f.point(r, 0.59), f.point(r), y, roof, "brown");
    f.deck(l, r, 0, 0.59, roof, fascia);
    if (y > 0) f.deck(l, r, 0.59, 0, y, fascia);
    else f.stop(l, r, 0.57, 0.053, -0.2, roof);
  }
  function units(a, b, n) {
    const f = facade(m, a, b, roof);
    for (let i = 0; i < n; i++) {
      const l = i * f.length / n, r = (i + 1) * f.length / n;
      if (i % 4 === 2) bay(f, l, r);
      else f.bays(l, r, base, roof, 1, 6, "marq", 0, tones);
    }
  }
  units(west[0], west[1], 13);
  units(west[2], [1455.72, 565.5], 4);
  units([1455.72, 561.4], west[3], 8);
  for (const i of [1, 3]) {
    const f = facade(m, west[i], west[(i + 1) % 4], roof);
    f.bays(0, f.length, base, roof, 3, 6, "brown");
    if (i === 1) {
      f.panel(5.72, 7.92, 0.021, 2.32, "glassDoor", 0.04);
      f.box(5.24, 8.4, 2.44, 2.6, 0, 1.39, fascia, sill);
    }
  }
  units(east[1], east[2], 4);
  units(east[3], east[0], 4);
  const king = facade(m, east[2], east[3], roof);
  king.bays(0, 5.31, base, roof, 2, 6, "marq", 0, tones);
  king.bays(9.08, king.length, base, roof, 2, 6, "marq", 0, tones);
  king.panel(5.31, 9.08, base, 2.85, "brown");
  king.panel(6.37, 8.39, 0.025, 2.46, "glassDoor", 0.048);
  bay(king, 5.31, 9.08, 2.85);
  king.box(5.51, 8.91, 2.58, 2.77, 0, 1.24, "bronze", fascia);
  units(east[0], [1466.15, 561.4], 1);
  units([1466.15, 565.5], east[1], 2);

  for (const [x, u] of [[1455.72, 1458.51], [1464, 1466.15]]) {
    const a = [x, 561.4], b = [x, 565.5], c = [u, 565.5], d = [u, 561.4];
    units(b, c, 1);
    units(d, a, 1);
    m.cap([a, b, c, d], roof);
  }
  for (const [i, j] of [[0, 1], [2, 3]]) {
    const a = lobby[i], b = lobby[j], f = m.face(a, b);
    const l = i ? 1.15 : 1.8, r = l + 4.1;
    f.panel(0, l, base, 22.44, "brown");
    f.panel(l, r, roof, 22.44, "brown");
    f.panel(r, f.length, base, 22.44, "brown");
    f.stop(0, l, 0, 0.04, -0.1, roof);
    f.stop(r, f.length, 0, 0.04, -0.1, roof);
  }
  const entrance = facade(m, lobby[1], lobby[2], 22.44);
  entrance.panel(0, entrance.length, base, 3.28, "brown");
  entrance.panel(1.59, 3.9, 0.024, 2.67, "court", 0.041);
  entrance.bays(0, entrance.length, 3.28, 20.33, 2, 6, "core");
  entrance.panel(0, entrance.length, 20.33, 22.44, "brown");
  entrance.box(-0.04, 5.51, 2.98, 3.27, 0, 2.5, "bronze", fascia);
  for (const u of [0.29, 5.17]) post(m, entrance, u, 2.21, -0.07, 3, 0.17, "brown");
  const back = facade(m, lobby[3], lobby[0], 22.44);
  back.bays(0, back.length, base, 22.44, 2, 7, "core");
  m.cap(lobby, 22.44);
  m.cap(west, roof);
  m.cap(east, roof);
  for (const x of [1447, 1470.72])
    block(m, [[x, 558.9], [x, 561.77], [x + 2.43, 561.77], [x + 2.43, 558.9]],
      roof, 18.71, "grille", sill);
  path.polygon([lobby[1], [1458.51, 585.977], [1461.488, 585.894],
    [1461.489, 585.9], [1464, 585.827], lobby[2]], 0.019);
  path.polygon([[1447.16, 580.5], [1447.16, 586.292], [1450.14, 586.21], [1450.14, 580.5]], 0.019);
  path.polygon([[1482.11, 563.12], [1482.11, 565.32], [1483.953, 565.399], [1484.047, 563.201]], 0.019);
}

export function brickerPlanting(spots, limit) {
  // Clear the south return of 185, preserving the seeded tree on its lawn.
  for (const tree of spots) {
    if (tree[0] > 1485 && tree[0] < 1494.5 && tree[1] > 534 && tree[1] < 536.3) tree[1] = 540.72;
  }
  for (const [x, z, size] of [
    [...point(12.67, 21.12), 0.84],
    [...point(13.72, 45.14), 0.91],
    [...point(12.62, 49.64), 1.13],
    [1486.23, 548.16, 1.18],
    [1477.48, 545.44, 0.97],
    [1468.16, 542.39, 1.11],
    [1488.68, 578.18, 0.91],
  ]) {
    if (spots.length >= limit) break;
    if (!spots.some(([u, v]) => (x - u) ** 2 + (z - v) ** 2 < 16)) spots.push([x, z, size]);
  }
}

export function kingBricker(key, data, group, edges, details, road, path) {
  const ids = key === "4_0" ? shops : key === "3_1" ? residences : null;
  if (!ids) return data;
  const b = data.b.filter(row => !ids.has(wayID(row)));
  if (b.length === data.b.length) return data;
  if (!material) {
    const map = texture("art/KingBricker");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.72, vertexColors: true });
  }
  const m = frontageMesh(group, edges, { images, material });
  if (ids === shops) {
    universityShops(m, road, path);
    m.finish("University Pharmacy and King shops");
  } else {
    residence188(m, path);
    house180(m, path);
    walkUp176(m, road, path);
    house174(m, path);
    maison185(m, path);
    universityView173(m, path);
    m.finish("King Street at Bricker");
  }
  return { ...data, b };
}
