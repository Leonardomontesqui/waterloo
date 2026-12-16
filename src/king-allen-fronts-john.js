import { porches, rampEnd } from "./king-allen-fronts-grade.js";

function cleaners(kit) {
  const { mesh, fine, block, rect, sides, windows, p } = kit;
  const base = rect(-42.15, 143.21, -16.19, 151.94);
  sides(base, -0.06, 0.41, "clinker", 0xaf7259, true);
  const lower = sides(base, 0.41, 3.31, "clinker", 0xc3826c, false, 4.1);
  const rim = rect(-42.23, 143.05, -15.98, 152.28);
  const upper = sides(rim, 3.31, 6.31, "plaster", 0xeceff1);
  sides(rim, 6.31, 6.48, "metal", 0xa1a5a3);
  mesh.cap(rim, 6.48, "roof", 0x958f88);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    mesh.quad(rim[j], rim[i], base[i], base[j], 3.31, 3.31, 0xb5aca1);
  }
  const [north, rear, john, king] = lower;
  const [back, , second, east] = upper;
  john.bays(1.02, 11.37, 0.54, 2.84, 3, 1, "shop0", 0.054);
  john.panel(12.14, 13.66, 0.019, 2.83, "glassDoor", 0.05);
  john.bays(14.06, 22.88, 0.49, 2.81, 3, 1, "shop1", 0.055);
  john.panel(23.25, 25.61, 0.016, 2.99, "cleanersDoor", 0.063);
  king.panel(0.28, 5.81, 0.39, 2.91, "display", 0.062);
  king.panel(6.13, 7.53, 0.014, 2.52, "redDoor", 0.044);
  for (const [face, a, b] of [[second, 18.61, 25.83], [east, 0.25, 5.94]]) {
    face.box(a, b, 3.41, 4.16, 0, 0.31, "cleaners", 0x43434b);
    const strip = fine.face(face.point(a), face.point(b));
    strip.box(-0.04, b - a + 0.04, 4.165, 4.218, 0, 0.34, 0x60595a);
  }
  windows(second, [2.6, 7.76, 12.92, 17.42, 23.23], 4.39, 5.99, 3.51, "strip");
  windows(east, [3.24], 4.4, 6.03, 5.1, "strip");
  windows(back, [5.1, 11.6, 18.7, 23.49], 4.29, 5.88, 2.03, "pair0");
  windows(upper[1], [1.77, 6.44], 4.39, 5.98, 1.54, "pair1");
  windows(north, [14.86, 18.53, 22.67], 1.08, 2.76, 1.95, "pair2");
  rear.panel(3.58, 4.82, 0.023, 2.46, "ironDoor", 0.04);
  for (const [x, z] of [[-25.47, 144.62], [-31.89, 145.26], [-36.85, 147.04]])
    block(x, z, x + 1.12, z + 1.53, 6.48, 7.51, "vent", 0xc4c4c7, "metal");
  mesh.cap([p(-16.19, 143.21), p(-13.647337, 143.20944), p(-13.66689, 145.00072),
    p(-14.01054, 150.29686), p(-15.87173, 151.01375), p(-15.84989, 151.9),
    p(-16.19, 151.9)], 0.019, "stone");
}

export function cornerShops(kit, id) {
  if (id === "cleaners") return cleaners(kit);
  const { shell, pitch, block, windows, paving, canopy } = kit;
  if (id === "northShop") {
    const [north, west, , east] = shell(-26.37, 121.14, -15.66, 130.87, 3.29, "whiteBoard", 0xded6c8);
    pitch(-26.37, 121.14, -15.66, 130.87, 3.29, 6.61, -5.05, 0x81808a, 0xb2a388, 0.29);
    windows(north, [2.8, 7.28], 1.1, 2.61, 1, "sash3");
    windows(north, [5.47], 3.73, 5.17, 1.12, "pair1");
    windows(west, [1.39, 4.88, 8.43], 1.12, 2.72, 1.38, "pair1");
    windows(east, [2.15, 5.45], 0.88, 2.72, 2.91, "shop1");
    east.panel(7.36, 8.72, 0.019, 2.62, "glassDoor", 0.064);
    canopy(east, 0.19, 9.47, 2.81, 1.16, 0.48, 0x695949);
    block(-23.57, 124.86, -22.2, 127.66, 3.28, 6.41, "metal", 0x817870, "metal");
    paving("stone", [-15.66, 120.42], [-13.398906, 120.419077], [-13.51599, 131.159769],
      [-15.66, 131.16]);
  } else {
    const [, west, south, east] = shell(-28.76, 131.44, -15.85, 141.62, 3.68, "whiteBoard", 0xddd6c2);
    pitch(-28.76, 131.44, -15.85, 141.62, 3.68, 6.89, 6.64, 0x797986, 0xe0c59e, 0.24);
    east.panel(2.65, 7.46, 0.59, 3.25, "archSash", 0.063);
    windows(east, [3.99, 6.14], 4.12, 5.86, 0.95, "sash1", true);
    windows(south, [1.56, 5.01, 8.22, 11.09], 1.05, 2.81, 1.04, "sash3");
    windows(west, [2.5, 7.33], 1.24, 2.73, 1.36, "pair0");
    west.panel(4.51, 5.71, 0.022, 2.31, "glassDoor", 0.047);
    east.panel(8.47, 9.67, 0.018, 2.57, "ironDoor", 0.057);
    block(-22.34, 130.87, -16.11, 131.44, -0.06, 3.15, "whiteBoard", 0xe0d0be, "roof", false, 0);
    east.stop(10.18, 10.84, -0.22);
    paving("stone", [-15.66, 131.16], [-13.51599, 131.159769], [-13.647337, 143.20944],
      [-16.19, 143.21], [-15.85, 141.62], [-15.85, 131.44]);
  }
}

function entrance(kit) {
  const { mesh, p, block, landing, paving, fine } = kit;
  const { front, wall, b, right, y } = porches.cortes;
  const { t } = porches.cortesNorth;
  const close = rampEnd, foot = 0.019;
  landing("cortesNorth");
  landing("cortes");
  paving("apron", [wall, 220.98], [11.0768, 220.98], [10.62408, 246.99711],
    [10.77426, 255.99408], [11.314505, 260.550265], [wall, 260.55],
    [wall, close], [front, close], [front, t], [wall, t]);
  mesh.quad(p(wall, b), p(front, b), p(front, close), p(wall, close), y, foot, "stone");
  mesh.wall(p(front, b), p(front, close), -0.04, [foot, y], "base");
  const glass = (u, t, b, h, end) => {
    const count = Math.round((b - t) / 2.86);
    for (let i = 0; i < count; i++) {
      const v = t + (b - t) * i / count;
      const next = t + (b - t) * (i + 1) / count;
      const a = h + (end - h) * i / count, d = h + (end - h) * (i + 1) / count;
      const l = p(u, v), r = p(u, next), back = p(u + 0.076, v), far = p(u + 0.076, next);
      mesh.wall(l, r, [a, d], [d + 1.06, a + 1.06], "shopRail", 0xcdd6d2);
      mesh.wall(far, back, [d, a], [a + 1.06, d + 1.06], "shopRail", 0xcdd6d2);
      mesh.quad(l, r, far, back, [a + 1.06, d + 1.06], [d + 1.06, a + 1.06], 0xc5c2bf);
      fine.wall(p(u - 0.012, v), p(u - 0.012, next), [a + 0.98, d + 0.98],
        [d + 1.064, a + 1.064], "metal");
    }
    mesh.collision(p(u, t), p(u, b), 0.072, 0, y + 1.06);
  };
  const stair = porches.cortesNorth;
  glass(front + 0.06, t, stair.left - 0.04, y, y);
  glass(front + 0.06, stair.right + 0.04, porches.cortes.left - 0.04, y, y);
  glass(front + 0.06, right + 0.04, b, y, y);
  glass(front + 0.06, b, close, y, foot);
  const canopy = block(12.18, 236.13, wall, 248.93, 3.79, 4.41, "metal", 0xc8cace, null, false, 3);
  canopy[1].deck(0, 12.8, 0, 12.18 - wall, 3.79, 0x888580);
  canopy[1].deck(0, 12.8, 12.18 - wall, 0, 4.41, "metal");
  canopy[1].panel(3.15, 6.97, 3.82, 4.37, "cortes", 0.04);

  for (const [start, end] of [[229.07, 231.47], [233.34, 239.71], [242.91, 244.49], [258.42, 260.31]]) {
    const box = block(11.91, start, 12.64, end, -0.04, 0.133, "stone", 0xc1b8aa, "mulch");
    box[1].stop(0, end - start, -0.34, 0.37, 0, 0.175);
    for (let v = start + 0.34; v < end - 0.24; v += 0.89) {
      const clump = kit.trim.rect(12.046, v - 0.23, 12.47, v + 0.22);
      const crown = kit.trim.rect(12.129, v - 0.16, 12.383, v + 0.113);
      const h = 0.27 + Math.abs(Math.sin(v)) * 0.088;
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        fine.quad(clump[i], clump[j], crown[j], crown[i], 0.133, h, "greenery");
      }
      fine.cap(crown, h, "greenery", 0xe3d391);
    }
  }
}

export function cortes(kit) {
  const { p, mesh, block, sides, windows, rect, fine } = kit;
  const l = 15.57, t = 220.42, r = 45.61, b = 261.52;
  const body = rect(l, t, r, b);
  const base = sides(body, -0.12, 4.69, "metal", 0x515968, true, 3.97, 1);
  const west = base[1];
  west.panel(0, 0.56, -0.06, 3.29, "metal", 0, 0x515968);
  west.stop(0, 0.56);
  west.bays(0, 6.21, 3.29, 4.69, 3, 1, "metal", 0, 0x515968);
  west.bays(6.21, 41.1, -0.09, 4.69, 14, 2, "metal", 0, 0x515968);
  west.stop(6.21, 41.1);
  const portal = rect(l, t + 0.56, 19.95, t + 6.21);
  const inside = [portal[0], portal[3], portal[2], portal[1]];
  const garage = sides(inside, -0.06, 3.29, "clinker", 0x86625b, true, 0, 2);
  garage[0].panel(0, 5.65, 0.01, 3.29, "garage", 0.033);
  mesh.quad(...inside, 3.29, 3.29, 0x272826);
  mesh.cap(inside, 0.019, "asphalt", 0x746f66);
  west.panel(3.89, 6.13, 3.38, 4.52, "number", 0.084);
  for (const [a, z, n] of [[6.96, 11.08, 2], [13.07, 18.94, 3], [23.4, 28.84, 2], [29.38, 39.29, 4]])
    west.bays(a, z, 1.15, 3.72, n, 1, "shop0", 0.063);
  for (const [a, z] of [[11.16, 13.04], [19.55, 22.12]])
    west.panel(a, z, porches.cortes.y, 3.57, "officeDoor", 0.074);
  windows(base[0], [3.99, 10.83, 17.67, 24.51], 1.06, 3.53, 4.09, "strip");
  base[2].bays(1.16, 16.74, 0.37, 3.68, 4, 1, "vent", 0.056);
  base[3].bays(3.82, 38.74, 1.28, 3.97, 9, 1, "louvre", 0.049);
  entrance(kit);

  const elevations = sides(body, 4.69, 17.69, "brick", 0xc99282, false, 4.05, 1);
  const front = elevations[1];
  front.bays(0, 41.1, 4.69, 17.69, 10, 3, "buff", 0, 0xe1cdba);
  const balconies = [[0.12, 3.04], [17.77, 23.27], [37.63, 41.01]];
  const glazing = [
    [4.53, 7.84, "high0"], [9.41, 11.39, "high2"], [12.75, 14.69, "high1"],
    [15.56, 17.06, "high3"], [24.16, 25.44, "high3"], [26.47, 28.41, "high1"],
    [29.68, 31.62, "high2"], [33.15, 36.39, "high0"],
  ];
  for (const [a, z, skin] of glazing) {
    for (const y of [5.11, 11.62]) {
      front.panel(a, z, y, y + 5.56, skin, 0.052);
      if (y < 6) fine.face(front.point(a - 0.03), front.point(z + 0.03))
        .box(0, z - a + 0.06, y - 0.12, y, 0, 0.146, 0x776957);
    }
  }
  for (let j = 0; j <= 4; j++) {
    const y = 4.69 + 3.25 * j;
    for (const [i, [a, z]] of balconies.entries()) {
      const depth = i === 1 ? 1.61 : 1.87;
      if (j < 4) front.panel(a, z, y + 0.16, y + 2.63, "recess", 0.056);
      front.box(a, z, y, y + 0.216, 0, depth, "metal", 0xbcb5af);
      front.panel(a + 0.02, z - 0.02, y + 0.216, y + 1.28, "shopRail", depth - 0.06);
      const near = front.point(a, depth - 0.06), far = front.point(z, depth - 0.06);
      mesh.wall(front.point(a), near, y + 0.216, y + 1.28, "shopRail");
      mesh.wall(far, front.point(z), y + 0.216, y + 1.28, "shopRail");
      if (i !== 1 && j < 4) {
        const v = t + (i ? z - 0.49 : a + 0.49);
        const post = Array.from({ length: 7 }, (_, n) => {
          const angle = -n * Math.PI * 2 / 7;
          return p(l - 1.36 + 0.21 * Math.cos(angle), v + 0.21 * Math.sin(angle));
        });
        sides(post, y + 0.216, y + 3.25, "stone", 0xcfc9bf);
      }
    }
    for (const i of [0, 2]) {
      const f = elevations[i];
      const cols = [2.18, 6.56, 10.94, 15.02, 19.1, 23.48, 27.86];
      if (j === 4) cols[i ? 0 : 6] = i ? 3.7 : 26.34;
      windows(f, cols, y + 0.54, y + 2.65, 2.27, "bay" + ((i + j) % 4));
    }
    windows(elevations[3], [2.75, 6.8, 10.82, 14.79, 19.96, 25.23, 29.24, 33.41, 37.66],
      y + 0.61, y + 2.66, 2.16, "bay" + (j % 4));
  }
  const penthouse = rect(l + 1.98, t, r, b);
  sides(penthouse, 17.69, 20.94, "brick", 0xc99282, false, 4.12);
  mesh.quad(penthouse[1], body[1], body[2], penthouse[2], 17.69, 17.69, "stone");
  const inset = mesh.face(penthouse[1], penthouse[2]);
  inset.bays(0.64, 40.46, 18.16, 20.39, 11, 1, "loft", 0.061);
  for (const [a, z] of [[3.04, 17.77], [23.27, 37.63]])
    front.bays(a, z, 17.69, 18.76, 5, 1, "shopRail", -0.075);
  sides(penthouse, 20.94, 21.32, "metal", 0x756d62);
  mesh.cap(penthouse, 21.32, "stone", 0xc7c2b8);
  block(32.69, 220.63, 45.38, 261.13, 21.32, 21.46, "metal", 0xa69c90, "roof");
  const mech = block(22.98, 231.13, 31.37, 250.16, 21.32, 24.79, "metal", 0x75716b, "roof");
  mech[1].bays(0.69, 13.1, 22.53, 24.14, 5, 1, "vent", 0.043);
  block(25.01, 235.03, 29.72, 241.43, 24.79, 26.43, "metal", 0xd4cdbf, "metal");
  for (const x of [33.04, 35.39])
    block(x, 234.86, x + 1.94, 241.3, 21.46, 23.29, "vent", 0xd5cebe, "metal");
}

export function salon(kit) {
  const { shell, block, pitch, landing, paving, windows, mesh, p } = kit;
  const body = shell(18.43, -83.04, 32.82, -72.41, 6.58, "brick", 0xbb8278);
  pitch(18.43, -83.04, 32.82, -72.41, 6.58, 10.46, 7.42, 0x7a7575, 0xe2c194);
  for (const i of [0, 2, 3]) {
    const cols = i === 3 ? [1.96, 5.29, 8.52] : [2.72, 6.94, 11.71];
    for (const y of [0.89, 4.08]) windows(body[i], cols, y, y + 1.83, 1.27, "sash3");
  }
  windows(body[1], [3.6, 7.26], 4.16, 6.12, 1.38, "sash1");
  const side = block(18.43, -72.41, 28.74, -66.04, -0.09, 3.23, "buffMortar", 0xc6baa4, "roof", true, 0);
  windows(side[2], [1.45, 4.94, 8.64], 0.94, 2.52, 2.08, "pair2");
  const shop = block(15.34, -83.17, 18.43, -66.04, -0.1, 0.98, "buffMortar", 0xd7c9ab, null, true, 3);
  const faces = block(15.34, -83.17, 18.43, -66.04, 0.98, 3.58, "metal", 0x4c4651, "roof", false, 3);
  for (const i of [0, 2]) faces[i].panel(0.19, 2.91, 1.02, 3.12, "shop1", 0.047);
  const west = faces[1];
  west.bays(0.19, 4.93, 1.02, 3.17, 2, 1, "shop1", 0.039);
  west.panel(5.37, 7.86, porches.salon.y, 3.07, "officeDoor", 0.074);
  west.bays(8.27, 16.96, 1.02, 3.08, 3, 1, "shop1", 0.047);
  shop[1].box(2.04, 4.73, porches.salon.y, 3.42, 0, 0.11, "leaf", 0x333039);
  mesh.quad(p(14.44, -82.9), p(14.44, -66.35), p(15.34, -66.35), p(15.34, -82.9),
    2.96, 3.69, "shingle", 0x575161);
  mesh.quad(p(14.44, -66.35), p(14.44, -82.9), p(15.34, -82.9), p(15.34, -66.35),
    2.89, 3.62, 0x282731);
  west.panel(0.27, 16.82, 2.67, 2.96, 0x242e48, 0.9);
  west.panel(0.48, 7.61, 2.69, 3.48, "voila", 0.923);
  paving("apron", [15.34, -84.19], [11.488235, -84.189806], [11.40081, -82.56305],
    [11.71563, -72.17249], [11.688481, -65.570543], [15.34, -65.57]);
  landing("salon");
}
