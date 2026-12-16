import { porches } from "./king-allen-fronts-grade.js";

const charcoal = 0x9c9c9d, cream = 0xe4d6b3;

function sideWindows(kit, faces, cols, h, width, start = 1.09) {
  const { windows } = kit;
  for (const i of [0, 2, 3]) {
    const f = faces[i];
    const count = i === 3 ? Math.max(2, Math.round(f.length / 3.3)) : cols;
    const centers = Array.from({ length: count }, (_, j) => f.length * (j + 0.5) / count);
    for (let y = start; y + 1.4 < h; y += 3.05)
      windows(f, centers, y, y + 1.4, width);
  }
}

function afya(kit) {
  const { shell, pitch, block, windows, landing, paving } = kit;
  const body = shell(25.28, 67.38, 39.54, 75.46, 6.36, "planks", 0x919798);
  pitch(25.28, 67.38, 39.54, 75.46, 6.36, 9.97, 6.96, 0xc2c2bd, 0x988e82);
  sideWindows(kit, body, 4, 6.36, 0.91);
  windows(body[1], [2.12, 6.16], 4.25, 5.81, 1.1, "sash0");
  block(28.45, 68.92, 29.03, 69.53, 6.32, 9.53, "clinker", 0x947555, 0x675245);
  const front = block(23.13, 67.5, 25.28, 75.3, -0.09, 1.07, "buffMortar", 0xc9b69b, null, true, 3);
  const entry = block(23.13, 67.5, 25.28, 75.3, 1.07, 3.37, "planks", 0x746a62, null, false, 3);
  const face = entry[1];
  face.panel(0.54, 1.76, porches.afya.y, 3.2, "ironDoor", 0.046);
  windows(face, [2.62], 1.43, 3.03, 0.79, "sash1");
  face.panel(3.36, 7.19, 1.5, 3.05, "afya", 0.049);
  front[2].panel(0.32, 1.67, 1.42, 3.01, "pair2", 0.046);
  pitch(23.13, 67.5, 25.28, 75.3, 3.37, 4.05, -2.92, charcoal);
  // Leave the OSM parking court intact. Join only its two missing aprons.
  paving("asphalt", [12.785796, 64.997872], [12.192029, 64.997872], [12.09487, 69.99837],
    [12.008264, 74.710321], [11.790479, 86.549752], [12.494565, 85.851534]);
  landing("afya");
}

function carve(kit) {
  const { shell, pitch, block, windows, landing, board, paving, mesh } = kit;
  const body = shell(24.6, 78.67, 35.94, 89.61, 6.53, "plaster", 0xf3e1be);
  pitch(24.6, 78.67, 35.94, 89.61, 6.53, 9.29, -5.74, charcoal, 0xf6d5b3);
  for (const i of [0, 2, 3]) {
    const cols = i === 3 ? [4, 8.45] : [1.64, 4.41, 8.14];
    for (const y of [0.95, 4.1]) windows(body[i], cols, y, y + 1.87, 0.93, "darkSash");
  }
  const bay = block(22.32, 85.67, 24.6, 89.64, -0.08, 6.47, "plaster", 0xf5e5c3, null, true, 3);
  pitch(22.32, 85.67, 29.13, 89.64, 6.47, 8.92, 3.66, charcoal, 0xf4d8b6, 0.28);
  const west = body[1];
  for (const y of [0.56, 4.18]) windows(bay[1], [1.34, 2.69], y, y + 1.98, 1.04, "darkSash", true);
  windows(west, [1.88, 5.39], 4.16, 6.17, 1.03, "darkSash", true);
  windows(west, [1.89], 0.39, 2.77, 1.05, "darkSash");
  west.panel(2.42, 3.94, porches.carve.y, 2.82, "officeDoor", 0.05);
  const a = west.point(0.14, 0.83), b = west.point(6.84, 0.83);
  mesh.quad(a, b, west.point(6.84), west.point(0.14), 2.78, 3.86, "awning");
  mesh.quad(b, a, west.point(0.14), west.point(6.84), 2.71, 3.79, 0x393237);
  mesh.wall(a, b, 2.71, 2.78, 0x17181c);
  const rear = block(35.94, 85.32, 41.44, 89.57, -0.08, 5.42, "plaster", 0xe4caaa, null, true, 1);
  pitch(35.94, 85.32, 41.44, 89.57, 5.42, 6.82, 2.83, charcoal);
  windows(rear[3], [1.03, 3.18], 3.61, 4.97, 0.82);
  paving("asphalt", [24.6, 74.71], [23.223646, 65.590565], [22.341297, 86.056182],
    [24.6, 85.67]);
  paving("stone", [13.13, 86.55], [13.13, 89.16], [18.7, 89.27], [18.7, 86.55]);
  board(14.3, 87.28, 1.24, 3.43, "carve", 0x242332);
  landing("carve");
}

function kindergarten(kit) {
  const { shell, block, windows, board, paving, mesh, p, fine } = kit;
  const body = shell(18.54, 95.66, 34.44, 110.08, 3.21, "buffMortar", 0xb9ac9c, true);
  const screen = block(18.12, 95.36, 18.54, 109.85, -0.06, 3.18, "buffMortar", 0xa78a72, null, true, 3);
  for (const [l, r] of [[0.16, 3.88], [5.44, 10.98]]) {
    screen[1].bays(l, r, 0.69, 2.87, 2, 1, "redScreen", 0.053);
    fine.face(screen[1].point(l), screen[1].point(r)).box(0, r - l, 0.6, 0.69, 0, 0.12, 0x764446);
  }
  for (const u of [4.67, 11.69]) screen[1].panel(u - 0.59, u + 0.59, 0.015, 2.65, "redDoor", 0.043);
  block(17.78, 94.87, 18.53, 110.12, 2.95, 3.39, 0x634441, null, 0x463633);
  block(18.17, 94.49, 20.34, 95.64, -0.1, 2.99, "redHouse", 0xd4b2ac, "roof", true);
  windows(body[0], [2.46, 6.16, 9.72], 1.22, 2.63, 1.66, "pair1");
  windows(body[3], [2.23, 6.18, 10.73], 0.94, 2.44, 2.18, "pair0");
  block(29.83, 105.07, 31.08, 106.35, 3.37, 4.29, "vent", 0xc0bfb9, "metal");
  board(14.69, 97.56, 2.7, 1.19, "montessori", 0xe1dbd2);
  paving("stone", [16.00979, 101.42212], [12.068844, 101.718369],
    [12.111653, 102.989955], [16.00444, 102.65694]);
  paving("stone", [18.12, 106.32], [12.223903, 106.329967], [12.27467, 107.840213], [18.12, 107.71]);
  const fence = [
    p(34.44, 96.02), p(36.11, 96.02), p(36.11, 101.45),
    p(43.97, 101.45), p(43.97, 109.84), p(34.44, 109.84),
  ];
  const back = [
    p(34.44, 96.12), p(36.01, 96.12), p(36.01, 101.55),
    p(43.87, 101.55), p(43.87, 109.74), p(34.44, 109.74),
  ];
  for (let i = 0; i < fence.length - 1; i++) {
    const a = fence[i], b = fence[i + 1];
    for (const f of [mesh.face(b, a), mesh.face(back[i], back[i + 1])])
      f.bays(0, f.length, 0.01, 1.86, Math.ceil(f.length / 3.61), 1, "planks", 0, 0x89725e);
    mesh.quad(b, a, back[i], back[i + 1], 1.86, 1.86, 0x8f7e68);
    mesh.collision(a, b, 0.066, 0, 1.86);
  }
}

export function twinPorch(kit, id) {
  const { block, shell, windows, paving, p, mesh, trim, landing, rect, sides } = kit;
  const green = id === "green", a = porches[id];
  const { front, wall, t, b, left, right, y } = a;
  const tint = green ? 0x547361 : 0xf4e5c0;
  const top = green ? 7.14 : 8.12, rear = green ? 37.1 : 35.48;
  const body = shell(wall, t - 0.36, rear, b + 0.18, top, "clinker", 0xc29985, true);
  sideWindows(kit, body, 5, top, 0.94, 1.31);
  const west = body[1];
  const center = (left + right) / 2;
  const spans = [t + 0.27, t + 4.08, left - 0.29, right + 0.29, b - 4.08, b - 0.27];
  const edge = front + 0.27;
  landing(id);
  for (const h of [y, 4.05]) {
    const u = center - t + 0.36;
    west.panel(u - 1.06, u + 1.06, h, h + 2.22, "doorPair", 0.053);
    windows(west, [2.4, (spans[1] + spans[2]) / 2 - t + 0.36, 12.04, 15.86], h + 0.44, h + 2.1, 1.78, "pair2");
  }
  for (const [i, z] of spans.entries()) {
    block(front, z - 0.248, front + 0.54, z + 0.248, y, 3.77, "clinker", 0xcdb19a, null);
    trim.block(front - 0.058, z - 0.285, front + 0.584, z + 0.285, 3.53, 3.66, "stone", 0xc9c3b4, null);
    block(edge - 0.092, z - 0.093, edge + 0.092, z + 0.093, 4.05, 6.61, tint, null, null);
    if (i === 0 || i === spans.length - 1)
      mesh.collision(p(edge, z), p(wall, z), 0.15);
    if (i === 0 || i === 3) {
      const end = spans[i + 2];
      mesh.collision(p(edge, z), p(edge, end), 0.245);
    }
    if (i === 2 || i === spans.length - 1) continue;
    const l = z + 0.248, r = spans[i + 1] - 0.248;
    const guard = block(front + 0.085, l, front + 0.376, r, y, 1.94, "clinker", 0xcda58d, "stone");
    const mid = (r - l) / 2;
    guard[1].panel(mid - 0.32, mid + 0.32, 1.18, 1.82, "ventBrick", 0.022);
  }
  const ceiling = rect(front - 0.23, t - 0.19, wall, b + 0.19);
  sides(ceiling, 3.77, 4.05, "metal", tint, false, 0, 3);
  mesh.cap(ceiling, 4.05, "planks", 0xc8bba9);
  mesh.quad(...ceiling.toReversed(), 3.77, 3.77, 0x9d8a74);
  const rail = block(front - 0.12, t, front + 0.066, b, 4.05, 5.09,
    green ? "green" : "planks", 0xd6d2bf, tint);
  if (green) rail[1].bays(0, b - t, 4.06, 5.08, 6, 1, "green", 0.018);
  const rim = rect(front - 0.42, t - 0.36, wall, b + 0.16);
  sides(rim, 6.61, 6.79, "metal", tint, false, 0, 3);
  mesh.quad(...rim.toReversed(), 6.61, 6.61, 0x9e8d7e);
  mesh.quad(rim[1], rim[2], rim[3], rim[0], 6.79, top, "shingle", charcoal);
  if (green) paving("stone", [16.00161, 119.6026], [12.914424, 119.820421],
    [12.978248, 121.009631], [15.99515, 120.79271]);
  else paving("stone", [16.00035, 199.40977], [12.565532, 199.16064],
    [12.49708, 200.380252], [16.00239, 200.58178]);
}

function dental(kit) {
  const { shell, pitch, landing, block, board, windows, paving } = kit;
  const home = shell(25.6, 135.98, 38.77, 148.25, 4.12, "brick", 0x967669);
  pitch(25.6, 135.98, 38.77, 148.25, 4.12, 8.12, -1.77, 0x939090);
  sideWindows(kit, home, 3, 4.12, 2.13, 1.1);
  const porch = block(23.1, 136.32, 25.6, 148.08, -0.07, 3.36, "whiteBoard", 0xb5aca1, null, true, 3);
  pitch(23.1, 136.32, 25.6, 148.08, 3.36, 3.98, -4.61, charcoal);
  const vestibule = block(21.61, 139.08, 23.1, 142.35, -0.07, 2.85, "planks", 0x87827d, null, true, 3);
  pitch(21.61, 139.08, 23.1, 142.35, 2.85, 3.7, 0.96, charcoal, 0xb6a28b, 0.24);
  vestibule[1].panel(0.71, 1.96, porches.dental.y, 2.66, "redDoor", 0.044);
  windows(porch[1], [1.39, 7.25, 10.32], 0.89, 2.79, 2.26, "pair2", true);
  windows(porch[2], [1.21], 0.91, 2.78, 1.87, "pair1");
  const side = block(28.46, 148.25, 33.75, 151.21, -0.05, 2.99, "whiteBoard", 0xc1b6ae, null, true, 0);
  pitch(28.46, 148.25, 33.75, 151.21, 2.99, 3.61, 1.43, charcoal);
  windows(side[2], [1.18, 3.99], 0.99, 2.65, 1.48, "pair1");
  board(18.03, 144.94, 2.32, 1.82, "dental", 0x9e1a33);
  landing("dental");
  paving("stone", [21.61, 139.64], [13.949723, 139.110383], [14.02748, 140.55913],
    [19.71, 140.978], [21.45, 151.84], [22.67, 151.84], [20.92, 141.069], [21.61, 141.12]);
}

function rosedene(kit) {
  const { mesh, p, shell, block, windows, landing, pitch, fine } = kit;
  const body = shell(-43.61, 194.67, -31.73, 206.59, 3.82, "brick", 0xb77d67);
  const upper = block(-43.61, 194.67, -31.73, 206.59, 3.82, 6.82, "redHouse", 0xe1b0a0, null);
  pitch(-43.61, 194.67, -31.73, 206.59, 6.82, 10.42, 5.86, 0x938888, 0xc67967);
  for (const i of [0, 1, 2]) {
    windows(body[i], [2.51, 5.06, 9.62], 1.47, 3.44, 1.13, "heritage");
    windows(upper[i], [2.51, 5.06, 9.62], 4.23, 6.02, 1.04, "heritage");
  }
  windows(body[3], [2.97, 5.28], 1.46, 3.55, 1.85, "heritage");
  body[3].panel(8.6, 10.17, porches.rosedene.y, 3.68, "redDoor", 0.051);
  landing("rosedene");
  const front = block(-31.73, 200.36, -30.81, 205.51, 3.99, 6.64, "redHouse", 0xf2b4ac, null, false, 1);
  windows(front[3], [2.63], 4.52, 6.26, 2.5, "heritage", true);
  pitch(-36.67, 200.36, -30.81, 205.51, 6.64, 9.33, 3.18, 0x8f807a, 0xdb7d71, 0.26);
  pitch(-31.71, 194.39, -29.19, 206.97, 3.83, 4.39, -5.91, 0x88786e);
  const cornice = block(-31.73, 194.39, -29.19, 206.97, 3.63, 3.83, "shake", 0xce8375, null, false, 1);
  cornice[3].deck(0, cornice[3].length, 0, -2.54, 3.63, 0x705448);
  windows(upper[3], [8.91], 4.43, 6.25, 1.02, "redDoor");
  pitch(-31.78, 196.08, -29.21, 199.35, 6.17, 7.69, 1.42, charcoal, 0xb06963);
  for (const v of [194.73, 195.89, 198.44, 201.47, 204.61, 206.51]) {
    for (const d of [-0.097, 0.097]) {
      const t = v + d;
      block(-29.76, t - 0.07, -29.61, t + 0.07, porches.rosedene.y, 3.63, 0x79372f, null, null);
      for (const y of [1.14, 3.2, 3.4])
        fine.face(p(-29.61, t + 0.07), p(-29.61, t - 0.07)).box(0, 0.14, y, y + 0.09, 0, 0.066, 0xd18a71);
    }
    mesh.collision(p(-29.67, v), p(-29.67, v), 0.14);
  }
  for (const z of [196.34, 199.04])
    block(-29.78, z, -29.64, z + 0.156, 4.17, 6.17, 0x9d4b40, null, null);
  block(-41.12, 195.62, -40.37, 196.43, 6.62, 9.59, "clinker", 0xbb8372, 0x493432);
  mesh.cap([p(-31.29, 195.94), p(-24.92, 195.94), p(-24.92, 197.86), p(-31.29, 197.86)], 0.019, "apron");
}

function smallPorch(kit, id) {
  const { shell, landing, block, windows, pitch, p, mesh, paving, rect, sides } = kit;
  const a = porches[id];
  const { front, t, b, wall, y } = a;
  const villa = id === "villa";
  const rear = villa ? 29.74 : 32.21, h = villa ? 6.18 : 6.61;
  const faces = shell(wall, t - 0.43, rear, b + 0.33, h, "brick", villa ? 0xab7567 : 0x9d5d50);
  pitch(wall, t - 0.43, rear, b + 0.33, h, villa ? 9.82 : 10.03, (rear - wall) / 2 + 0.31,
    villa ? 0xdebb8e : charcoal, 0xb56b59);
  sideWindows(kit, faces, 3, h, 1.01);
  if (villa) {
    pitch(21.52, -63.71, 26.82, -56.06, 6.24, 9.31, -4.03, 0xcea67c, 0xcd7765);
    paving("stone", [wall, -61.1], [11.670865, -61.2904], [11.664457, -59.729818], [wall, -59.55]);
  } else {
    paving("stone", [wall, 213.44], [11.346114, 214.730573], [11.235612, 215.981146], [wall, 214.99]);
  }
  const door = (a.left + a.right) / 2 - t + 0.43;
  faces[1].panel(door - 0.63, door + 0.63, y, y + 2.4, "woodDoor", 0.054);
  windows(faces[1], [villa ? 5.96 : 4.88], y + 0.5, y + 2.31, 2.11, "pair2");
  windows(faces[1], [1.88, 5.56], 4.15, 5.89, 1.11, "sash3");
  const roof = rect(front - 0.27, t - 0.36, wall, b + 0.23);
  sides(roof, 3.26, 3.45, "plaster", villa ? cream : 0x813e38, false, 0, 3);
  mesh.quad(...roof.toReversed(), 3.26, 3.26, 0x95746a);
  mesh.quad(roof[1], roof[2], roof[3], roof[0], 3.45, 4.19, "shingle", charcoal);
  landing(id);
  for (const [l, r] of [[t, a.left], [a.right, b]]) {
    block(front + 0.026, l, front + 0.31, r, y, 1.82, villa ? "brick" : "whiteBoard", 0xdac3ae, 0xa79381);
    mesh.collision(p(front + 0.17, l), p(front + 0.17, r), 0.14, 0, 1.82);
    for (const v of [l + 0.13, r - 0.13]) {
      block(front + 0.06, v - 0.099, front + 0.27, v + 0.099, 1.82, 3.26,
        villa ? 0x633c33 : cream, null, null);
    }
  }
}

function border(kit) {
  const { shell, pitch, windows, block, mesh, p, paving } = kit;
  const body = shell(18.64, 63.08, 30.16, 71.67, 6.06, "clinker", 0xdab79d);
  pitch(18.64, 63.08, 30.16, 71.67, 6.06, 9.19, -4.51, 0xb3886b, 0xd79777);
  sideWindows(kit, body, 3, 6.06, 1.06);
  const front = body[1];
  front.panel(0.01, 8.56, 3.43, 6, "planks", 0.025, 0xdadfc2);
  for (const v of [1.69, 5.37]) front.panel(v, v + 1.75, 4.15, 5.85, "pair0", 0.069);
  front.panel(0.77, 2.11, 0.016, 2.49, "glassDoor", 0.054);
  front.panel(2.36, 7.84, 0.69, 2.59, "shop1", 0.045);
  const hood = block(17.4, 63.03, 18.64, 71.73, 2.66, 2.93, 0x284f44, null, null, false, 3);
  hood[1].deck(0, 8.7, 0, -1.24, 2.66, 0x43433b);
  mesh.quad(p(17.4, 63.03), p(17.4, 71.73), p(18.64, 71.73), p(18.64, 63.03),
    2.93, 3.58, "green", 0x9eae9c);
  block(29.43, 66.3, 30.37, 67.04, 5.97, 7.88, "clinker", 0xb89580, 0x59473d);
  paving("asphalt", [18.64, 62.92], [13.139828, 62.92088], [13.131501, 67.453572],
    [13.165279, 72.310002], [18.64, 72.31]);
}

export function resident(kit, id) {
  if (id === "afya") afya(kit);
  if (id === "carve") carve(kit);
  if (id === "montessori") kindergarten(kit);
  if (id === "dental") dental(kit);
  if (id === "rosedene") rosedene(kit);
  if (id === "border") border(kit);
  if (id === "john" || id === "villa") smallPorch(kit, id);
}
