import { axes } from "./plan.js";
import { site, balcony } from "./king-south-kit.js";

export const king = axes(1476, 696, -.307);
const mist = 0xf2eeea, shadow = 0xc6c9ca;
const light = [0xf8f7f3, 0xf1ece5, 0xf1f4f5, 0xe2e6e7, 0xfffaf6];

// Each upper facade panel contains four storeys. Partial panels stop
// at the same horizontal joint as adjoining full-height runs.
function flats(f, l, r, y, top, count, skin, pitch = 11.4) {
  const n = Math.max(1, Math.round((r - l) / pitch));
  const bay = (r - l) / n, h = (top - y) / count;
  for (let j = 0; j < count; j += 4) {
    const run = Math.min(4, count - j);
    for (let i = 0; i < n; i++)
      f.panel(l + i * bay, l + (i + 1) * bay, y + j * h, y + (j + run) * h, skin, 0,
        light[(3 * j + i) % light.length], run / 4);
  }
}

function band(f, l, r, y, top, skin, pitch = 4, color) {
  f.bays(l, r, y, top, Math.max(1, Math.round((r - l) / pitch)), 1, skin, 0, color);
}

function shell(m, frame, points, bottom, top, draw, roof = "roof") {
  const ring = points.map((p) => frame.point(...p));
  if (roof) m.cap(ring, top, roof);
  return ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const face = m.face(a, b);
    if (bottom < 0) m.collision(a, b);
    draw(face, i, face.length);
    return face;
  });
}

function surround(f, x, w, skin, top, shade, depth = .46) {
  f.panel(x, x + w, -.09, top, skin);
  f.box(x - .12, x + .14, -.028, top - .24, 0, depth, shade);
  f.box(x + w - .14, x + w + .12, -.028, top - .24, 0, depth, shade);
  f.box(x - .18, x + w + .18, top - .24, top + .04, 0, depth + .11, shade);
  for (const u of [x + .01, x + w - .01])
    f.stop(u, u, depth - .13, .16, -.05, top);
}

function parapet(f, w, base, top, depth, skin = "metal", inset = .02) {
  f.box(inset, w - inset, base - .06, top, 0, depth, skin);
  f.panel(w - inset, inset, base, top, skin);
}

function mechanical(k, l, t, r, b, h, rise, skin = "steel") {
  const faces = k.block(l, t, r, b, h, h + rise, skin);
  for (const f of [faces[0], faces[2]]) {
    const w = f.length * .69;
    f.panel(.75, .75 + w, h + .32, h + rise - .3, "louver", .06);
  }
  k.block(l + .42, t + .19, r - .37, b - .24, h + rise, h + rise + .21, "alum");
}

function pier(m, f, x, d, h, w, skin) {
  f.box(x - w / 2, x + w / 2, -.02, h, d - w / 2, d + w / 2, skin, skin, true);
  m.collision(f.point(x, d), f.point(x, d), w * .65, -.05, h);
}

function planter(k, x, t, r, b) {
  const walls = k.block(x, t, r, b, -.03, .48, "concrete", 0xe1ddd7, "concrete");
  for (const f of walls) f.stop(0, f.length, 0, .04, -.03, .51);
  k.block(x + .18, t + .18, r - .18, b - .18, .48, .51, "soil", undefined, "soil");
}

export function eastMarq(m) {
  const frame = axes(1510, 600, 0), k = site(m, frame);
  const outline = [
    [40.12, -1.36], [25.54, -1.36], [25.54, 1.43], [7.02, 1.43], [7.02, 10.59],
    [4.86, 10.59], [4.86, 21.23], [12.23, 21.23], [12.23, 19.49],
    [21.88, 19.49], [21.88, 21.09], [28.96, 21.09], [28.96, 19.49],
    [38.69, 19.49], [38.69, 8.82], [40.12, 8.82],
  ];
  const faces = shell(m, frame, outline, -.12, 30.41, (f, i, w) => {
    const offset = w < 4;
    if (i === 5) {
      band(f, 0, 3.2, -.12, 3.64, "glass");
      surround(f, 3.2, 4.41, "marq168", 3.64, "alum");
      band(f, 7.61, w, -.12, 3.64, "glass");
    } else if (i === 2) {
      band(f, 0, 6, -.12, 3.64, "stonePair");
      f.panel(6, 10.4, -.12, 3.64, "service");
      band(f, 10.4, w, -.12, 3.64, "stonePair");
    } else band(f, 0, w, -.12, 3.64, offset ? "cream" : "stonePair");
    if (offset) {
      if (i === 4) flats(f, 0, w, 3.64, 30.41, 9, "silver");
      else f.bays(0, w, 3.64, 30.41, 1, 6, "alum", 0, 0xd5d2cd);
    } else if (i === 5 || i === 10 || i === 3) {
      flats(f, 0, w * .38, 3.64, 30.41, 9, "silver", 9);
      flats(f, w * .38, w, 3.64, 30.41, 9, "silk");
    } else {
      flats(f, 0, w, 3.64, 6.58, 1, "silk");
      flats(f, 0, w, 6.58, 27.31, 7, "ruby");
      flats(f, 0, w, 27.31, 30.41, 1, "silk");
      for (const y of [6.54, 12.5, 18.4, 27.24])
        f.panel(0, w, y, y + .13, "cream", .046);
    }
    parapet(f, w, 30.41, 30.69, .08, "metal", .085);
  });
  const door = faces[5];
  door.box(-.17, 10.81, 3.72, 4.09, 0, 2.21, "alum", "metal");
  for (const x of [.47, 10.14]) pier(m, door, x, 1.79, 3.72, .39, "stone");
  mechanical(k, 18.02, 4.2, 32.25, 10.57, 30.41, 3.06, "alum");
  k.block(22.32, 10.6, 29.8, 18.69, 30.41, 33.55, "alum");
  k.block(7.89, 17.94, 16.8, 18.98, 30.41, 31.16, "louver");
}

export function westMarq(m) {
  const frame = axes(1430, 612, -.026), k = site(m, frame);
  const ring = [[38.86, -3.43], [29, -3.43], [29, -4.22], [16, -4.22], [16, -3.43],
    [4.08, -3.38], [4.08, 16.66], [38.86, 16.66]];
  const front = shell(m, frame, ring, -.12, 34.18, (f, i, w) => {
    if (i === 7) {
      band(f, 0, 6.87, -.12, 3.98, "glass");
      surround(f, 6.87, 4.92, "marq167", 3.98, "alum");
      band(f, 11.79, w, -.12, 3.98, "glass");
      flats(f, 0, 1.93, 3.98, 34.18, 10, "ruby");
      flats(f, 1.93, 15.12, 3.98, 34.18, 10, "ice", 6.6);
      flats(f, 15.12, w, 3.98, 34.18, 10, "ruby");
      for (let j = 0; j < 10; j++) {
        const l = j % 2 ? 2.23 : 8.68;
        f.box(l, l + 6.11, 4 + j * 3.02, 4.71 + j * 3.02, 0, .24, "steel");
      }
      return;
    }
    band(f, 0, w, -.12, 3.98, w < 2 ? "stone" : i === 5 ? "service" : "stonePair");
    if (w < 2) f.panel(0, w, 3.98, 34.18, "concrete");
    else if (i === 6) {
      flats(f, 0, 22.83, 3.98, 34.18, 10, "ruby");
      flats(f, 22.83, w, 3.98, 34.18, 10, "strip");
    } else flats(f, 0, w, 3.98, 34.18, 10, i === 2 ? "silver" : "ruby");
    for (let j = 1; j < 10; j++) f.panel(0, w, 3.95 + 3.02 * j, 4.09 + 3.02 * j, "cream", .04);
  })[7];
  front.box(-.5, 20.32, 4.1, 4.57, 0, 4.24, "alum", "concrete");
  for (const x of [1.07, 6.44, 14.15, 19.43]) pier(m, front, x, 3.35, 4.1, .54, "concrete");
  shell(m, frame, [[38.86, -3.43], [11.36, -3.43], [11.36, 16.66], [38.86, 16.66]],
    34.18, 40.35, (f, i, w) => {
      if (i === 3) {
        flats(f, 0, 15.12, 34.18, 40.35, 2, "ice");
        flats(f, 15.12, w, 34.18, 40.35, 2, "ruby");
      } else flats(f, 0, w, 34.18, 40.35, 2, "strip");
      parapet(f, w, 40.35, 40.67, .11);
    });
  mechanical(k, 19.61, 1.58, 29.31, 16.58, 40.35, 3.27);
  k.block(29.35, 3.23, 33.77, 7.52, 40.35, 43.53, "louver");
}

function diagonal(f, low, high, floors, start) {
  const h = (high - low) / floors;
  for (let j = 0; j < floors; j += 4) {
    const end = Math.min(floors, j + 4);
    f.panel(0, f.length, low + j * h, low + end * h, "slope" + (start + j / 4), 0,
      undefined, (end - j) / 4);
  }
}

export function kTwo(m, detail) {
  const frame = axes(1495, 641, -.13), k = site(m, frame);
  shell(m, frame, [[41.24, -4.72], [31.2, -3.58], [31.2, -.8], [13.86, -.8],
    [4.71, 7.31], [4.71, 21.61], [36.35, 21.61], [36.35, 15.14], [41.24, 15.14]], -.14, 9.18, (f, i, w) => {
    if (i === 3) {
      band(f, 0, 4.3, -.14, 5.13, "glass");
      surround(f, 4.3, 4.48, "tower", 5.13, "alum");
      band(f, 8.78, w, -.14, 5.13, "glass");
      f.box(1.07, w - 1.07, 5.2, 5.55, 0, 1.6, "steel");
    } else band(f, 0, w, -.14, 5.13, i > 5 ? "service" : "glass");
    band(f, 0, w, 5.13, 8.85, i > 4 ? "dark" : "steel");
    f.panel(0, w, 8.85, 9.18, "metal");
  });
  const outline = [[41.18, -3.31], [31.76, -3.31], [31.76, -.22], [16.46, -.22],
    [16.46, 8.91], [5.08, 8.91], [6.61, 21.48], [26.12, 21.48],
    [26.12, 15.04], [41.18, 15.04]];
  const faces = shell(m, frame, outline, 9.18, 42.18, (f, i, w) => {
    if (i === 2) diagonal(f, 9.18, 42.18, 11, 0);
    else if (i === 4) {
      f.bays(0, w * .52, 9.18, 42.18, 1, 6, "dark");
      flats(f, w * .52, w * .74, 9.18, 42.18, 11, "grey");
      f.bays(w * .74, w, 9.18, 42.18, 1, 6, "dark");
    }
    else if (i === 5) flats(f, 0, w, 9.18, 42.18, 11, "guard");
    else flats(f, 0, w, 9.18, 42.18, 11, i === 8 ? "grey" : "kWall");
  });
  for (let j = 1; j < 11; j++) balcony(m, faces[5], .52, 9.34, 9.18 + 3 * j, 1.46);
  const high = shell(m, frame, [...outline.slice(0, 4), [16.46, 15.04], [41.18, 15.04]],
    42.18, 69.66, (f, i, w) => {
      if (i === 3) diagonal(f, 42.18, 69.66, 9, 3);
      else flats(f, 0, w, 42.18, 69.66, 9, i < 2 ? "kWall" : "silver");
      parapet(f, w, 69.66, 70.32, .15, "metal", .16);
    });
  for (let j = 0; j < 20; j++) {
    if (j < 4 || j === 15 || j === 16) continue;
    const y = j < 11 ? 9.18 + 3 * j : 42.18 + (j - 11) * 3.054;
    balcony(m, j < 11 ? faces[2] : high[2], 4.07, 9.61, y + .32, 1.66);
  }
  const fin = faces[2];
  fin.box(.09, 3.71, 9.18, 70.68, 0, 1.43, "dark");
  const curtain = m.face(fin.point(.46, 1.46), fin.point(3.11, 1.46));
  curtain.bays(0, curtain.length, 9.29, 69.66, 1, 20, "spandrel");
  mechanical(k, 17.62, .13, 31.24, 14.28, 69.66, 4.53, "alum");
  k.block(16.25, -.51, 32.22, 14.92, 74.4, 74.74, "metal");
  const side = site(detail, frame);
  for (const v of [4, 7.08, 10.18]) side.block(33.39, v, 37.21, v + 2.14, 69.66, 70.99, "louver");
}

export function vogue(m, detail) {
  const k = site(m, king);
  const base = [[-26.88, -44.43], [-58.98, -44.9], [-59.15, -28.91], [-64.85, -28.91],
    [-65.52, 7.87], [-27.93, 8.64]];
  const lobby = shell(m, king, base, -.09, 10.62, (f, i, w) => {
    if (i === 5) {
      band(f, 0, 3.9, -.09, 4.22, "store");
      band(f, 3.9, 8.95, -.09, 4.22, "thg");
      band(f, 8.95, 12.45, -.09, 4.22, "store");
      band(f, 12.45, 16.97, -.09, 4.22, "cedar");
      f.panel(16.97, 23.68, -.09, 4.22, "vogue");
      band(f, 23.68, 27.59, -.09, 4.22, "glass");
      band(f, 27.59, 38.78, -.09, 4.22, "meadow", 6);
      band(f, 38.78, 50.12, -.09, 4.22, "glass");
      f.panel(50.12, w, -.09, 4.22, "cedar");
      f.box(16.62, 24.03, 4.12, 4.3, 0, 1.21, "awning");
    } else band(f, 0, w, -.09, 4.22, i > 3 ? "glass" : "service", 5);
    band(f, 0, w, 4.22, 10.47, i > 3 ? "terra" : "striped", i > 3 ? 11 : 15);
    f.panel(0, w, 10.47, 10.62, "metal");
  })[5];

  const wing = [
    [-30.68, -41.86], [-49.09, -41.86], [-49.09, -28.17], [-51.37, -28.17],
    [-51.37, 4.28], [-35.03, 4.28], [-35.03, -5.86], [-30.68, -5.86],
  ];
  const podium = shell(m, king, wing, 10.62, 49.87, (f, i, w) => {
    if (i === 7) {
      f.bays(0, 3.31, 10.62, 49.87, 1, 8, "brick");
      flats(f, 3.31, 12.64, 10.62, 49.87, 13, "silver");
      flats(f, 12.64, w, 10.62, 49.87, 13, "grey");
    } else if (i === 6 || i === 0) flats(f, 0, w, 10.62, 49.87, 13, "ruby");
    else if (i === 4) {
      flats(f, 0, 2.17, 10.62, 49.87, 13, "silver");
      flats(f, 2.17, 9.82, 10.62, 49.87, 13, "guard");
      flats(f, 9.82, w, 10.62, 49.87, 13, "kWall");
    }
    else flats(f, 0, w, 10.62, 49.87, 13, i === 5 ? "guard" : "basalt");
  });
  const tower = shell(m, king, wing.slice(0, 2).concat([[-49.09, -5.86], wing[7]]),
    49.87, 65.15, (f, i, w) => {
      if (i === 3) {
        f.bays(0, 3.31, 49.87, 65.15, 1, 3, "brick");
        flats(f, 3.31, 12.64, 49.87, 65.15, 5, "silver");
        flats(f, 12.64, w, 49.87, 65.15, 5, "grey");
      } else if (i === 2) {
        flats(f, 0, 10.41, 49.87, 65.15, 5, "ruby");
        flats(f, 10.41, 14.02, 49.87, 65.15, 5, "silver");
        f.bays(14.02, w, 49.87, 65.15, 1, 3, "brick");
      } else flats(f, 0, w, 49.87, 65.15, 5, "ruby");
    });
  for (let j = 0; j < 18; j++) {
    const f = j < 13 ? podium[7] : tower[3];
    const y = j < 13 ? 10.94 + j * 39.25 / 13 : 50.19 + (j - 13) * 3.056;
    if (j % 3 === 0) balcony(m, f, 3.43, 34.77, y, 1.77);
    else {
      balcony(m, f, 3.43, 15.24, y, 1.77);
      balcony(m, f, 22.76, 34.77, y, 1.77);
    }
    if (j < 13) {
      balcony(m, podium[4], 2.33, 8.76, y, 1.74);
      balcony(m, podium[5], 1.81, 7.71, y, 1.5);
    }
  }
  mechanical(k, -46.66, -32.73, -34.91, -14.28, 65.15, 3.63);
  mechanical(k, -48.14, -3.91, -39.7, 1.82, 49.87, 2.41);
  for (const [t, b] of [[-41.26, -35.93], [-32.83, -25.57], [-6.32, -3.44], [6.14, 7.41]])
    planter(k, -24.98, t, -23.61, b);
  for (const i of [2.09, 10.1, 16.3, 25.14, 40.14, 47.05]) {
    const f = detail.face(lobby.point(i - .14), lobby.point(i + .14));
    f.box(0, .28, -.02, 4.19, 0, .23, "metal");
  }
}

export function one28(m, detail) {
  const k = site(m, king);
  const block = [[28.54, 75.88], [5.72, 75.88], [5.72, 115.58], [10.72, 115.58],
    [10.72, 120.53], [35.97, 120.53], [35.97, 87.71], [28.54, 87.71]];
  const street = shell(m, king, block, -.12, 10.58, (f, i, w) => {
    if (i === 1) {
      band(f, 0, 4.61, -.12, 4.37, "store");
      f.panel(4.61, 9.87, -.12, 4.37, "kwc");
      band(f, 9.87, 16.33, -.12, 4.37, "glass");
      surround(f, 16.33, 5.9, "one", 4.37, "alum", .58);
      band(f, 22.23, 29.68, -.12, 4.37, "glass");
      f.panel(29.68, 35.12, -.12, 4.37, "mastis");
      band(f, 35.12, w, -.12, 4.37, "store");
      flats(f, 0, 10.44, 4.37, 10.58, 2, "buff");
      flats(f, 10.44, 32.16, 4.37, 10.58, 2, "basalt");
      flats(f, 32.16, w, 4.37, 10.58, 2, "buff");
      for (const [l, r, h] of [[.43, 11.27, 5.06], [14.63, 25.36, 7.36], [28.46, 39.29, 5.08]]) {
        const skin = h > 7 ? "alum" : "dark";
        f.box(l, r, h - .67, h, 0, .97, skin);
        for (const x of [l + .4, r - .4]) pier(m, f, x, .42, h - .67, .81, skin);
      }
    } else {
      band(f, 0, w, -.12, 4.37, i === 2 || i === 4 ? "store" : i === 3 ? "glass" : "service");
      flats(f, 0, w, 4.37, 10.58, 2, i === 4 || i === 0 ? "buff" : "basalt");
    }
  })[1];
  const tower = shell(m, king, [[28.13, 83.81], [7.63, 83.81], [7.63, 115.19], [28.13, 115.19]],
    10.58, 47.94, (f, i, w) => {
      if (i === 1) {
        flats(f, 0, 3.46, 10.58, 47.94, 12, "basalt");
        flats(f, 3.46, 10.11, 10.58, 47.94, 12, "ice");
        flats(f, 10.11, w - 1.92, 10.58, 47.94, 12, "silver");
        flats(f, w - 1.92, w, 10.58, 47.94, 12, "buff");
      } else if (i === 2 || i === 0) {
        flats(f, 0, 8.15, 10.58, 24.97, 5, "basalt");
        flats(f, 0, 8.15, 24.97, 47.94, 7, "buff");
        flats(f, 8.15, w - 1.31, 10.58, 47.94, 12, "silver");
        f.bays(w - 1.31, w, 10.58, 47.94, 1, 9, "alum");
      } else flats(f, 0, w, 10.58, 47.94, 12, "guard");
      parapet(f, w, 47.94, 48.47, .12, "alum");
    });
  for (let j = 0; j < 12; j++) {
    const y = 10.93 + j * 37.36 / 12;
    balcony(m, tower[1], 10.22, 29.39, y, 1.53);
    balcony(m, tower[1], .17, 3.37, y, 1.53);
    balcony(m, tower[2], 8.24, 19.11, y, 1.43);
    if (j > 0 && j < 10) {
      const u = [10.21, 15.72, 20.6, 26.85, 18.06][j % 5];
      const v = [10.21, 15.72, 20.6, 26.85, 18.06][(j + 1) % 5];
      const f = tower[1];
      f.box(Math.min(u, v), Math.max(u, v) + .35, y - .44, y + .14, 1.51, 1.67, "alum", "alum", true);
      f.box(v, v + .35, y + .14, y + 37.36 / 12 - .44, 1.51, 1.67, "alum", "alum", true);
    }
  }
  mechanical(k, 11.31, 95.75, 25.23, 109.74, 47.94, 3.44, "alum");
  k.block(9.27, 94.13, 26.85, 111.54, 51.59, 51.89, "alum", mist);
  for (const [l, r] of [[1.68, 3.64], [11.65, 14.03], [25.72, 28.29], [36.17, 38.29]])
    detail.face(street.point(l), street.point(r)).box(0, r - l, 4.53, 4.76, 0, .38, "metal", shadow);
}
