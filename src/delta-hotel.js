import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { hotelCourt } from "./delta-hotel-court.js";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";

const { point } = axes(743, 1320, 3.56 * Math.PI / 180);
const images = {
  ivory: [0, 0, 4, 4], pier: [4, 0, 4, 4], block: [8, 0, 4, 4], granite: [12, 0, 4, 4],
  brushed: [16, 0, 3, 4], vent: [19, 0, 3, 3], white: [19, 3, 1, 1], cedar: [22, 0, 5, 2],
  roof: [27, 0, 5, 4], grass: [22, 2, 5, 2], room0: [0, 4, 4, 4], room1: [4, 4, 4, 4],
  room2: [8, 4, 4, 4], room3: [12, 4, 4, 4], room4: [16, 4, 4, 4], stripe: [20, 4, 4, 4],
  crown: [24, 4, 4, 4], sky: [28, 4, 4, 4], door: [0, 8, 8, 8], logo: [8, 8, 6, 6],
  lobby: [14, 8, 5, 7], lounge: [19, 8, 5, 7], corner: [24, 8, 5, 7], sconce: [29, 8, 2, 5],
  switch: [8, 14, 3, 2], grille: [11, 14, 3, 2], proof: [0, 16, 11, 4], hotel: [11, 16, 7, 5],
  monument: [18, 16, 5, 5], ballroom: [23, 16, 5, 8], upper: [28, 16, 4, 4], restaurant: [0, 20, 6, 8],
  dining: [11, 21, 5, 7], pillar: [28, 20, 4, 8], trellis: [22, 24, 6, 4], soffit: [0, 28, 8, 4],
  service: [8, 28, 5, 4], stone: [13, 28, 5, 4],
};

const tower = [
  [29.38, 17.45], [29.38, 9.8], [30.08, 9.8], [30.08, 2.52], [29.38, 2.52],
  [29.38, -5.7], [13.03, -5.7], [13.03, -7.62], [4.13, -7.62], [4.13, -4.31],
  [-16.19, -4.31], [-16.19, -5.39], [-20.94, -5.39], [-20.94, 0.04],
  [-28.59, 0.04], [-28.59, 4.43], [-30.03, 4.43], [-30.03, 12.16],
  [-28.59, 12.16], [-28.59, 17.52], [-16.15, 17.52], [-16.15, 18.41],
  [4.94, 18.41], [4.94, 16.95], [13.08, 16.95], [13.08, 17.45],
];

const face = (mesh, a, b) => mesh.face(point(...a), point(...b));
const roomSkins = ["room0", "room1", "room0", "room4", "room2", "room1", "room2", "room3"];
const tones = [0xfbf9f7, 0xfbfafa, 0xffffff, 0xfbf8f4, 0xfffcf6];

function elevations(mesh, ring, draw) {
  ring.forEach((a, i) => {
    const f = face(mesh, a, ring[(i + 1) % ring.length]);
    draw(f, f.length, i);
  });
}

function belt(f, width, count, y, end, skin) {
  f.bays(0, width, y, end, count, 1, skin);
}

function guestrooms(mesh) {
  const layout = [2, 0, 0, 0, 2, 0, 0, 2, 0, 5, 0, 1, 0, 2, 0, 0, 2, 0, 0, 3, 0, 5, 0, 2, 0, 4];
  elevations(mesh, tower, (f, w, side) => {
    const start = side === 8 ? 9.76 : side >= 5 && side <= 7 ? 8.91 : 4.47;
    const stone = [1, 2, 3, 6, 8, 10, 12, 15, 16, 17].includes(side) ? "pier" : "ivory";
    const count = layout[side] || Math.ceil(w / 3.7);
    if (start < 5) belt(f, w, count, start, 5.17, stone);
    for (let level = 0; level < 7; ++level) {
      const y = 5.17 + level * 3.09, top = y + 3.09;
      if (top <= start) continue;
      const low = Math.max(y, start);
      if (side === 2) {
        f.panel(0, 2.29, low, top, "pier");
        f.panel(2.29, w - 2.29, low, top, "stripe");
        f.panel(w - 2.29, w, low, top, "pier");
      } else if (side === 5) {
        const cladding = level === 6 ? "sky" : "ivory";
        f.bays(0, w - 1.96, low, top, 4, 1, cladding);
        f.panel(w - 1.96, w, low, top, "stripe");
      } else if (!layout[side]) {
        belt(f, w, count, low, top, stone);
      } else {
        const step = w / count;
        for (let n = 0; n < count; n++) {
          if (level === 6 && ((side === 0 && n === 0) || (side === 25 && n === 3))) continue;
          const k = side * 5 + level * 13 + n * 3;
          let skin = roomSkins[(k + n * level + (k >> 2)) % roomSkins.length];
          if (level === 6 && ((side === 4 && n === 1) || side === 9 || side === 23)) skin = "crown";
          if (side === 16 || (side === 23 && n === 0)) skin = "stripe";
          if (low > y) skin = "ivory";
          f.panel(n * step, (n + 1) * step, low, top, skin, 0, tones[k % tones.length]);
        }
      }
    }
    const parapet = side === 2 ? 29.8 : 28.12;
    const glass = side === 5 || side === 9 || side === 23;
    const l = side === 0 ? w / 2 : 0, r = side === 25 ? w * 0.75 : w;
    f.bays(l, r, 26.8, parapet, l > 0 || r < w ? count - 1 : count, 1, glass ? "crown" : stone);
    f.panel(l, r, parapet, parapet + 0.085, 0x777674);
    f.panel(r, l, 27.67, parapet + 0.085, 0x8e877b);
    if (side === 2) f.panel(0.24, w - 0.24, 25.18, 29.65, "hotel", 0.053);
    if (side === 1 || side === 3) f.panel(0, w, 28.205, 29.885, "pier");
  });
  const cutback = [[25.305, 17.45], [25.305, 13.625], [29.38, 13.625]];
  mesh.cap([...cutback, ...tower.slice(1)].map((p) => point(...p)), 27.67);
  mesh.cap([...cutback, tower[0]].map((p) => point(...p)), 23.71, "stone");
  for (let i = 0; i < 2; i++) {
    const wall = face(mesh, cutback[i], cutback[i + 1]);
    wall.panel(0, wall.length, 23.71, 26.8, "crown");
    wall.panel(0, wall.length, 26.8, 28.205, "pier");
    wall.panel(wall.length, 0, 27.67, 28.205, 0x8e877b);
    const rail = face(mesh, i ? tower[0] : cutback[0], i ? cutback[2] : tower[0]);
    rail.box(i ? 0.16 : 0.01, rail.length - 0.01, 24.76, 24.84, -0.16, -0.08, 0x333435, 0x333435, true);
    for (let j = 0; j < 5; ++j) {
      const x = 0.19 + j * (rail.length - 0.38) / 4;
      rail.box(x - 0.035, x + 0.035, 23.69, 24.785, -0.15, -0.09, 0x373633, 0x373633, true);
    }
  }
  const terrace = face(mesh, [0, 0], [1, 0]);
  terrace.box(-16.6, -3.18, 27.64, 31.85, 3.26, 12.9, "brushed", "roof", true);
  terrace.box(-18.85, -16.38, 27.65, 31.82, 9.31, 13.78, "vent", "brushed", true);
  terrace.box(4.22, 12.74, 27.66, 31.63, 0.39, 7.23, "vent", "brushed", true);
  terrace.box(-12.28, -9.7, 31.83, 32.26, 5.18, 8.07, "brushed", "vent", true);
  for (const [x, end, z, back, h] of [
    [-26.3, -21.35, 6.14, 11.08, 29.89], [13.2, 26.1, 3.55, 7.48, 30.26],
    [15.6, 25.1, 0.84, 1.84, 29.34], [16.6, 26.1, 8.75, 9.73, 29.5],
    [-2.75, 4.48, 6.85, 8.8, 28.85],
  ]) terrace.box(x, end, 27.64, h, z, back, "vent", "brushed", true);
}

function apron(mesh, fine) {
  const corner = [35.18, 11.64], end = [29.38, -3.5];
  const lobby = face(mesh, corner, end);
  const w = lobby.length;
  const front = [0.67, 3.52, 4.11, 6.85, 7.53, 11.57];
  const glazing = ["lounge", "lobby", "door"];
  lobby.stop(0, w);
  lobby.panel(0, w, 3.61, 4.58, "block");
  lobby.panel(0, w, 4.58, 5.57, "granite");
  lobby.panel(0, w, 5.57, 5.73, "brushed");
  for (let j = 0; j < 3; j++) {
    const a = front[j * 2], b = front[j * 2 + 1];
    lobby.panel(front[j * 2 - 1] ?? 0, a, -0.1, 3.61, "block");
    lobby.panel(a, b, 0.019, 3.61, glazing[j]);
  }
  lobby.panel(11.57, w, -0.1, 3.61, "block");
  lobby.panel(12.94, 15.37, 1.21, 3.55, "logo", 0.042);
  for (const x of [0.33, 3.81, 7.18, 12.14, 15.86])
    finePanel(fine, lobby, x - 0.15, x + 0.15, 2.39, 3.16, "sconce");
  finePanel(fine, lobby, 15.18, 15.98, 0.28, 1.11, "grille");
  finePanel(fine, lobby, 12.16, 12.62, 0.87, 1.09, "switch");

  const returnWall = face(mesh, [29.38, 13.92], corner);
  returnWall.stop(0, returnWall.length);
  returnWall.panel(0, 0.6, -0.12, 3.61, "block");
  returnWall.bays(0.6, 5.59, 0.019, 3.61, 2, 1, "corner");
  returnWall.panel(5.59, returnWall.length, -0.12, 3.61, "block");
  returnWall.panel(0, returnWall.length, 3.61, 4.58, "block");
  returnWall.panel(0, returnWall.length, 4.58, 5.57, "granite");
  returnWall.panel(0, returnWall.length, 5.57, 5.73, "brushed");
  mesh.cap([[29.38, 13.92], corner, end].map((p) => point(...p)), 5.73);

  const a = lobby.point(5.67), b = lobby.point(w);
  const c = point(43.43, -3.47), d = point(44.67, 3.36);
  mesh.quad(a, d, c, b, 4.33, 4.33, "roof");
  mesh.quad(a, b, c, d, 3.53, 3.53, "soffit");
  for (const [l, r] of [[a, d], [d, c], [c, b]]) {
    mesh.wall(l, r, 3.53, 4.13, "granite");
    mesh.wall(l, r, 4.13, 4.33, "brushed");
  }

  const blade = face(mesh, [43.78, 1.73], [42.8, -0.93]);
  const pier = (u, v) => blade.point(u, v);
  const foot = [[0.72, 0.5], [2.14, 0.5], [2.14, -0.5], [0.72, -0.5]];
  const crown = [[0.11, 0.73], [2.74, 0.73], [2.74, -0.73], [0.11, -0.73]];
  for (let i = 0; i < 4; ++i) {
    const j = (i + 1) % 4;
    mesh.quad(pier(...foot[i]), pier(...foot[j]), pier(...crown[j]), pier(...crown[i]),
      0.06, 4.96, i % 2 ? "brushed" : "pillar");
  }
  mesh.cap(crown.map((p) => pier(...p)), 4.96, "brushed");
  blade.box(-1.28, 4.1, -0.72, 0.29, -1.03, 1.03, "stone", "stone", true);
  blade.stop(-0.47, 3.25, 0, 1.05, -0.82);
  const bed = mesh.face(pier(-1.28, -0.02), pier(4.1, -0.02));
  for (const [l, r] of [[0.11, 1.77], [3.55, 5.27]]) {
    bed.box(l, r, 0.272, 0.78, -0.83, 0.83, "grass", "grass", true);
  }

  const pylon = face(mesh, [34.96, 16.64], [36.5, 15.98]);
  pylon.box(0.02, 1.61, -0.06, 0.66, -0.18, 0.18, "brushed", "brushed", true);
  pylon.box(0, 1.63, 0.65, 1.84, -0.21, 0.21, "monument", "granite", true);
  pylon.stop(0, 1.63, 0, 0.24);
  pylon.panel(1.55, 0.08, 0.7, 1.79, "monument", -0.235);
}

function finePanel(fine, f, l, r, y, top, skin) {
  fine.wall(f.point(l, 0.024), f.point(r, 0.024), y, top, skin);
}

function conference(mesh) {
  const end = [29.38, -3.5], far = [24.44, -18.33], corner = [4.13, -18.33];
  const returnAt = [4.13, -4.31];
  const front = face(mesh, end, far);
  const w = front.length;
  front.panel(0, 1.06, -0.43, 8.13, "block");
  front.panel(1.06, 6.84, -0.14, 8.13, "ballroom");
  front.panel(6.84, 8.57, -0.43, 8.13, "block");
  front.panel(8.57, w - 0.98, 3.82, 8.13, "upper");
  front.panel(w - 0.98, w, -0.43, 8.13, "block");
  front.panel(8.57, w - 0.98, 2.98, 3.82, "block");
  front.panel(8.57, w - 0.98, -0.25, 2.98, "service", -4.71);
  front.deck(8.57, w - 0.98, 0, -4.71, 2.98, "soffit");
  const side = (x, d) => front.point(x, d);
  for (const [a, b] of [[side(8.57, 0), side(8.57, -4.71)], [side(w - 0.98, -4.71), side(w - 0.98, 0)]]) {
    mesh.wall(a, b, -0.36, 2.98, "stone");
    mesh.collision(a, b, 0.04, -0.5);
  }
  front.stop(0, 8.57);
  front.stop(8.57, w - 0.98, -4.71);
  front.stop(w - 0.98, w, 0, 0.04, -0.5);

  const rear = face(mesh, far, corner), sideWall = face(mesh, corner, returnAt);
  for (const f of [rear, sideWall]) {
    f.stop(0, f.length, 0, 0.04, -0.5);
    f.bays(0, f.length, -0.41, 4.27, 5, 1, "stone");
    const step = f.length / 5;
    for (let i = 0; i < 5; ++i)
      f.panel(step * i, step * (i + 1), 4.27, 8.13, i % 2 ? "upper" : "ivory");
  }
  for (const f of [front, rear, sideWall]) {
    const k = Math.ceil(f.length / 4.3);
    f.bays(0, f.length, 8.13, 9.56, k, 1, "ivory");
    f.panel(0, f.length, 9.56, 9.76, 0x797670);
    f.panel(f.length, 0, 8.91, 9.76, 0x9c9486);
  }
  mesh.cap([end, far, corner, [4.13, -7.62], [13.03, -7.62], [13.03, -5.7],
    [29.38, -5.7]].map((p) => point(...p)), 8.91);
}

function base(mesh) {
  const ring = [...tower.slice(9, 15), ...tower.slice(19), tower[0]];
  const front = face(mesh, [0, 0], [1, 0]);
  front.deck(-30.03, -28.59, 12.16, 4.43, 4.47, "stone");
  elevations(mesh, ring, (f, w, i) => {
    if (i === ring.length - 1) return;
    f.stop(0, w);
    f.bays(0, w, 3.69, 4.47, Math.ceil(w / 4.5), 1, "ivory");
    if (i === 0 || i === 5) {
      const door = i === 0 ? 10.4 : 5.55;
      f.bays(0, door, -0.1, 3.69, 3, 1, "stone");
      f.panel(door, door + 3.8, -0.07, 3.69, "service");
      f.bays(door + 3.8, w, -0.1, 3.69, 2, 1, "stone");
    } else if (i === 8 || i === 10 || i === 12 || i === 6) {
      const count = i === 8 ? 7 : i === 10 ? 3 : i === 12 ? 5 : 4;
      const div = (k) => w * k / count - (i === 8 && k > 0 && k < count ? 0.94 : 0);
      for (let j = 0; j < count; j++) {
        const a = div(j), b = div(j + 1);
        const skin = i === 8 && j === 3 ? "restaurant" : i === 12 ? "corner" : j % 2 ? "lounge" : "dining";
        f.panel(a, a + 0.27, -0.06, 3.69, "block");
        f.panel(a + 0.27, b - 0.18, -0.01, 3.69, skin);
        f.panel(b - 0.18, b, -0.06, 3.69, "block");
      }
    } else {
      f.bays(0, w, -0.1, 3.69, Math.ceil(w / 3.2), 1, "block");
    }
  });
  const lobby = face(mesh, tower[0], [29.38, 13.92]);
  lobby.stop(0, lobby.length);
  lobby.panel(0, lobby.length, 0.019, 3.69, "corner");
  lobby.panel(0, lobby.length, 3.69, 4.47, "block");
}

function proof(mesh, fine) {
  const patio = face(mesh, [0, 0], [1, 0]);
  const trim = face(fine, [0, 0], [1, 0]);
  for (const [l, r, z] of [[-15.71, -7.91, 21.88], [-5.07, 4.58, 21.88], [14.42, 26.94, 21.61]]) {
    const branded = l === -5.07;
    patio.box(l, r, 0.01, 1.04, z - 0.46, z, "trellis", "cedar", true);
    patio.stop(l, r, z - 0.23, 0.24);
    if (branded) {
      patio.box(l + 0.78, l + 7.8, 0, 1.68, z - 0.39, z + 0.07, "proof", "stone", true);
    } else {
      trim.box(l + 0.05, r - 0.05, 1.028, 1.29, z - 0.39, z - 0.08, "grass", "grass", true);
    }
    const posts = [l + 0.2, (l + r) / 2, r - 0.2];
    const depth = l < 0 ? 18.54 : 17.72;
    for (const x of posts) {
      trim.box(x - 0.075, x + 0.075, 0.96, 3.23, z - 0.29, z - 0.15, 0x343436, 0x333538, true);
      trim.box(x - 0.08, x + 0.08, 3.16, 3.32, depth - 0.35, z - 0.14, 0x25282b, 0x343538, true);
    }
    trim.box(l, r, 3.17, 3.31, z - 0.186, z - 0.093, 0x393b3a, 0x272728, true);
    const n = l < 0 ? 10 : 12;
    for (let j = 0; j < n; ++j) {
      const v = depth + (z - depth) * j / (n - 1);
      trim.box(l - 0.065, r + 0.065, 3.312, 3.464, v - 0.079, v + 0.08, "cedar", "cedar", true);
    }
    for (let x = l + 1.29; x < r - 0.83; x += 2.56) {
      const v = z - 1.06;
      trim.box(x - 0.17, x + 0.17, 0.02, 0.76, v - 0.17, v + 0.17, 0x343434, 0x242424, true);
      trim.box(x - 0.46, x + 0.46, 0.754, 0.82, v - 0.39, v + 0.39, "cedar", "cedar", true);
      trim.stop(x - 0.92, x + 0.92, v, 0.38, -0.02, 0.82);
      for (const dx of [-0.725, 0.725]) {
        const c = x + dx;
        trim.box(c - 0.22, c + 0.22, 0.018, 0.45, v - 0.23, v + 0.23, 0x393430, "cedar", true);
        const b = c + Math.sign(dx) * 0.184;
        trim.box(b - 0.036, b + 0.036, 0.45, 0.94, v - 0.24, v + 0.24, 0x35312d, "cedar", true);
      }
    }
  }
}

let material;

export function deltaHotel(key, data, group, edges, details, road, path) {
  if (key !== "1_3") return data;
  if (!material) {
    const map = texture("art/DeltaWaterloo");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.67 });
  }
  hotelCourt(road, path);
  const mesh = frontageMesh(group, edges, { images, material });
  const fine = frontageMesh(group, edges, { images, material });
  guestrooms(mesh);
  base(mesh);
  conference(mesh);
  apron(mesh, fine);
  proof(mesh, fine);
  mesh.finish("Delta Waterloo");
  const patio = fine.finish("Delta Waterloo patio and entrance details");
  details.push((p, phone) => {
    patio.visible = (p.x - 750) ** 2 + (p.z - 1334) ** 2 < (phone ? 83 : 139) ** 2;
  });
  return { ...data, b: data.b.filter((row) => wayID(row) !== 3749560989) };
}
