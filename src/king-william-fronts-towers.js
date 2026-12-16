import { yncuBench } from "./king-william-fronts-seats.js";

const porcelain = 0xdbdcda;
const basalt = 0x31363e;
const light = [0xf6f5ee, 0xe2e6e9, 0xedecee, 0xffffff];
const dark = [0xb9c1c4, 0x8b939e, 0xd1d5db, 0xa3a8b0];

function rail(mesh, face, a, b, y, depth, white) {
  const d = depth - 0.046;
  face.box(a, b, y - 0.23, y, 0, depth, white ? porcelain : 0x978b7e, 0x918e86);
  face.bays(a, b, y, y + 1.04, Math.ceil((b - a) / 5.7), 1, "guard", d, white ? light : dark);
  mesh.wall(face.point(a), face.point(a, d), y, y + 1.04, "guard");
  mesh.wall(face.point(b, d), face.point(b), y, y + 1.04, "guard");
}

function bankFurniture(mesh, p, block) {
  const { u, v, height } = yncuBench;
  const bench = mesh.face(p(u, v - 0.94), p(u, v + 0.94));
  const steel = 0x464c50;
  bench.box(0, 1.88, height - 0.073, height, -0.24, 0.25, 0x86502d, 0x9f6639, true);
  for (let i = 0; i < 3; i++) {
    const y = height + 0.09 + i * 0.098;
    bench.box(0, 1.88, y, y + 0.081, -0.246, -0.196, 0xa96a39, 0x734324, true);
  }
  for (const a of [0.14, 1.74]) {
    bench.box(a - 0.035, a + 0.035, 0.019, 0.414, -0.22, 0.219, steel, steel, true);
    bench.box(a - 0.03, a + 0.03, 0.026, height + 0.37, -0.284, -0.227, steel, steel, true);
  }
  bench.stop(0.16, 1.72, -0.015, 0.27, 0, 0.86);
  for (const z of [-143.14, -141.97, -140.8]) {
    const rack = mesh.face(p(15.78, z), p(16.69, z));
    for (const x of [15.78, 16.64])
      block(x, z, x + 0.05, z + 0.052, 0.019, 0.795, steel, null, null);
    rack.box(-0.003, 0.913, 0.795, 0.849, -0.002, 0.054, steel, steel, true);
    rack.stop(0, 0.91, 0.026, 0.041, 0, 0.855);
  }
}

export function uptown({ p, mesh, rect, sides, block }) {
  bankFurniture(mesh, p, block);
  block(32.17, -127.68, 46.99, -125.19, 0.018, 0.104, "stone", 0xc5afa3, "garden");
  block(18.63, -128.73, 25.31, -127.19, 0.018, 0.11, "stone", 0xd6c29a, "garden");
  const podium = [
    p(47.4, -153.06), p(17.48, -153.06), p(17.48, -129.32), p(26.04, -129.32),
    p(26.04, -133.28), p(31.56, -133.28), p(31.56, -129.32), p(47.4, -129.32),
  ];
  const [north, bank, corner, , entry, , offices, east] =
    sides(podium, -0.05, 8.94, "alum", 0xebe9e4, true, 3);
  mesh.cap(podium, 8.94);
  for (const f of [north, offices, east]) {
    const n = Math.round((f.length - 3) / 4);
    f.bays(1.45, f.length - 1.45, 0.21, 3.38, n, 1, "loftOffice", 0.05, dark);
    f.bays(1.55, f.length - 1.55, 5.03, 7.32, n, 1, "loftInset", 0.05, light);
  }
  bank.panel(0.12, 3.74, 0.03, 3.5, "yncuDoor", 0.036);
  bank.panel(4.53, 5.24, 0.49, 1.46, "machine", 0.033);
  bank.panel(6.1, 13.63, 0.17, 3.5, "yncuGlass", 0.034);
  bank.box(-1.31, 13.71, 3.52, 4.14, 0, 1.44, basalt, 0x282c30, true);
  bank.panel(-1.26, 1.94, 3.54, 4.12, "yncu", 1.466);
  bank.panel(1.78, 13.93, 4.96, 7.31, "fins", 0.043);
  bank.panel(17.08, 23.7, 0.15, 7.35, "highGlass", 0.035);
  corner.panel(0.07, 7.75, 0.13, 7.34, "highGlass", 0.033);
  entry.panel(0.55, 4.97, 0.06, 3.61, "double", 0.058);
  entry.panel(2.19, 3.28, 3.73, 4.26, "n168", 0.035);
  entry.panel(0.1, 5.42, 4.89, 7.33, "loftTall", 0.052);

  const wall = rect(18.4, -151.82, 46.24, -132.1);
  const floors = sides(wall, 8.94, 24.35, "uptownClay", 0xf6ede6, false, 4.2);
  mesh.cap(wall, 24.35);
  floors.forEach((f, i) => {
    const w = f.length, l = w / 2 - 3, r = w / 2 + 3;
    f.bays(l, r, 8.98, 23.66, 2, 5, "loftInset", 0.04, dark);
    for (let j = 0; j < 5; j++) {
      const y = 9.04 + 3.04 * j;
      rail(mesh, f, l - 0.23, r + 0.23, y, 1.39, false);
      for (const end of [false, true]) {
        const bay = (a, b, skin) => f.panel(end ? w - b : a, end ? w - a : b,
          y + 0.29, y + 2.64, skin, 0.036, light[(i + j + +end) % 4]);
        bay(0.54, 1.27, "uptownCorner");
        bay(2.23, 3.24, "uptownSingle");
        if (i % 2 === 0) bay(4.9, 6.66, "uptownBay");
        bay(l - 2.69, l - 0.89, "uptownBay");
      }
    }
  });
  const attic = block(21.13, -148.78, 43.37, -136.38, 24.35, 27.11, basalt);
  for (const f of attic) {
    f.bays(0.08, f.length - 0.08, 24.42, 26.98, Math.round(f.length / 3.9), 1, "loftInset", 0.04);
  }
  block(26.89, -146.06, 39.15, -138.25, 27.11, 28.53, "metal", 0x696561);
}

function brewery({ block }) {
  const [north, , south, hotel] = block(-21.54, -73.08, -14.43, -62.27, -0.04, 10.84,
    "buff", 0xf7e2c6, "roof", true, 1);
  for (const f of [north, south, hotel]) {
    const w = f.length, n = f === hotel ? 4 : 2;
    f.panel(0, w, 0.05, 0.5, "stone", 0.031);
    f.bays(0.36, w - 0.4, 0.57, 3.62, n, 1, "cafeWindow", 0.04);
    for (const y of [4.33, 7.41]) {
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5) * w / n;
        f.panel(x - 0.87, x + 0.87, y, y + 2.33, "postwar", 0.047);
      }
    }
    f.panel(0, w, 10.25, 10.63, "dentil", 0.033);
  }
}

export function circa(lot) {
  const { mesh, block, rect, sides } = lot;
  const base = rect(-88.52, -90.44, -20.25, -62.22);
  const [north, west, south, east] = sides(base, -0.06, 15.68, "cladding", 0x646671, true, 7.5);
  mesh.cap(base, 15.68, "shopWalk");
  north.bays(0.04, 52.92, 0.13, 15.54, 3, 1, "garage", 0.045);
  north.bays(52.94, 68.23, 0.13, 15.54, 1, 1, "garage", 0.045);
  for (const f of [south, west]) {
    const w = f.length;
    f.bays(0.25, w - 0.27, 0.29, 3.71, Math.round(w / 4), 1, "loftTall", 0.05, dark);
    for (let j = 0; j < 4; j++) {
      const y = j * 2.88 + 4.12;
      f.bays(0.5, w - 0.5, y, y + 1.21, Math.round(w / 4.5), 1, "loftOffice", 0.033, dark);
      f.panel(0.46, w - 0.46, y + 1.72, y + 1.94, 0xa3a4a7, 0.04);
    }
  }
  for (const u of [6.8, 19.9]) west.box(u, u + 2.2, 0.1, 16.06, 0, 0.5, 0x353a40);
  east.bays(0.1, 27.92, 10.9, 15.56, 8, 1, "office", 0.046, dark);
  brewery(lot);
  const lobby = block(-20.36, -87.71, -16.7, -73.14, -0.04, 9.7, basalt, null, "shopWalk", true, 1);
  const front = lobby[3];
  front.bays(0.08, 14.48, 4.16, 9.61, 4, 2, "office", 0.042, light);
  front.panel(4.68, 9.43, 0.03, 3.62, "double", 0.049);
  for (const a of [0.08, 9.49]) front.panel(a, a + 4.55, 0.11, 3.62, "shop", 0.041);
  front.box(-0.3, 14.66, 3.67, 4.52, 0, 1.73, 0x39434e);
  front.panel(4.57, 9.54, 3.69, 4.5, "circa", 1.768);
  for (const f of [lobby[0], lobby[2]]) f.bays(0.09, 3.58, 0.14, 9.47, 1, 3, "office", 0.036);

  // The large recessed glass field faces the pool deck, towards William.
  const top = 57.82, h = 3.01;
  const tower = block(-84.72, -82.58, -24.3, -62.4, 15.68, top, basalt);
  tower.forEach((f, i) => {
    const w = f.length;
    if (i === 0) {
      f.bays(0.06, 20.31, 15.74, top - 0.1, 6, 14, "loftTall", 0.036, light);
      f.bays(20.34, 54.06, 15.75, 45.7, 9, 10, "office", 0.038, light);
      f.bays(20.34, 54.06, 45.71, top - 0.1, 9, 4, "loftTall", 0.039, light);
      f.bays(54.14, w - 0.06, 15.75, top - 0.1, 2, 14, "whiteGlass", 0.036);
    } else if (i === 2) {
      f.bays(0.09, w - 0.08, 15.77, top - 0.14, 15, 14, "loftTall", 0.036, light);
    } else {
      for (const a of [0.04, 15.04]) f.bays(a, a + 5.07, 15.75, top - 0.1, 2, 14, "loftInset", 0.034);
      f.bays(7.67, 12.51, 15.76, top - 0.12, 2, 14, "charcoal", 0.045, dark);
    }
    for (let floor = 0; floor < 14; floor++) {
      const y = 15.95 + h * floor;
      if (i === 0 && floor < 10) {
        rail(mesh, f, 0, 20.32, y, 1.63, true);
        rail(mesh, f, 54.09, w, y, 1.21, true);
      } else if (i % 2 === 0) rail(mesh, f, 0, w, y, i === 2 ? 1.35 : 1.63, true);
      else for (const a of [0, 15.02]) rail(mesh, f, a, a + 5.15, y, 1.27, true);
    }
  });
  block(-83.3, -81.01, -25.78, -63.82, top, 59.46, "vent", 0x696566);
  block(-65.18, -78.63, -49.45, -68.31, 59.46, 60.4, "metal", 0x909399);
  mesh.cap(rect(-85.77, -89.02, -76.63, -84.88), 15.73, "water");
  for (const x of [-74.56, -68.05]) {
    for (const v of [-89.04, -85.05]) block(x, v, x + 0.13, v + 0.13, 15.68, 18.38, basalt, null, null);
  }
  block(-74.85, -89.32, -67.72, -84.73, 18.38, 18.66, basalt, null, "vent");
}
