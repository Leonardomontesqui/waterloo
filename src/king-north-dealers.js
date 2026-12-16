import { steps } from "./king-north-sites.js";
import { board, entrance, gable, glass, monument, pier, plant, porch, shell, shutters, strip } from "./king-north-building.js";

export function parkway(ctx, ring) {
  const sides = shell(ctx, ring, 6.13, (f, i, y, top) => {
    strip(f, y, 0.27, "concrete");
    if ([12, 14, 15, 16, 18, 19].includes(i)) {
      glass(f, 0.27, 4.54, "silver");
      strip(f, 4.54, top, "clad", 5.6);
    } else {
      strip(f, 0.27, top, i === 10 || i === 21 ? "clad" : "rib", 5.3, 0xe1e2d9);
      if ([0, 3, 5, 7, 10, 21].includes(i)) shutters(f, Math.floor(f.length / 5.7), 4.05, "bay");
    }
  });
  const f = sides[15], w = f.length;
  f.box(0.08, w - 0.08, 4.38, 7.11, -0.47, 0.57, "clad", "metal", true);
  f.bays(0.11, w - 0.12, 4.4, 7.08, 4, 1, "clad", 0.59);
  for (const x of [0.68, w - 1.02]) pier(f, x, 0.24, 1.06, 4.52);
  board(f, 6.52, 10.4, 5.34, 6.93, "parkway", 0.62);
  board(f, w - 2.23, 3.48, 4.74, 6.48, "ford", 0.62);
  entrance(f, w - 5.06, 3.42, 3.4);
  f.box(w - 7.4, w - 2.94, 3.49, 3.8, 0.01, 1.54, "metal");
  const g = sides[19];
  g.box(0.03, g.length - 0.03, 4.22, 7.17, -3.02, 0.51, "clad", "metal", true);
  g.bays(0.05, g.length - 0.05, 4.27, 7.14, 4, 1, "clad", 0.53);
  board(g, 10.9, 8.2, 5.03, 6.63, "lincoln", 0.56);
  entrance(g, 9.25);
  board(sides[21], 6.4, 7.3, 4.31, 5.67, "quick");
  board(sides[10], 12.8, 6.2, 4.2, 5.68, "service");
  plant(ctx, f, 16, 14.4, 6.13, 3.5);
  plant(ctx, sides[0], 23, 8.3, 6.13);
  plant(ctx, sides[7], 8, 13.3, 6.13);
  monument(ctx, [2043.88, -1204.05], [2048.08, -1202.72], "ford", 6.4, 8.54, 0.62);
}

export function rover(ctx, ring) {
  const sides = shell(ctx, ring, 7.78, (f, i, y, top) => {
    if (i === 0 || i === 17 || i === 3) {
      glass(f, y, 4.08, "show", 5.11);
      strip(f, 4.08, top, "clad", 6, 0x626972);
    } else {
      strip(f, y, top, "clad", 6.2, 0x72777b, 2);
      if ([4, 8, 10, 15].includes(i)) shutters(f, Math.floor(f.length / 5.17), 4.19, "bay");
    }
  });
  const f = sides[0], c = f.length * 0.512;
  for (const x of [0.64, f.length - 0.72]) {
    f.panel(x - 0.62, x + 0.62, -0.02, 4.09, "clad", 0.054, 0x656970);
  }
  const left = c - 2.7, right = c + 2.7;
  f.box(left, right, 3.71, 7.87, -0.09, 0.46, "clad", "metal", true);
  for (const x of [left + 0.24, right - 0.24]) pier(f, x, 0.265, 0.435, 3.79);
  entrance(f, c, 3.76, 3.65);
  board(f, c, 3.66, 4.08, 4.72, "waterloo", 0.51);
  board(f, 11.12, 9.42, 5.32, 6.91, "jaguar");
  board(f, 38.17, 12.48, 5.42, 7.13, "rover");
  plant(ctx, f, 33.14, 15.1, 7.78, 5.85, 0.83);
  const p = monument(ctx, [2323.22, -2059.87], [2325.58, -2059.19], "rover", 3.44, 4.2, 0.22, 0x424b50);
  p.box(0, p.length, 0.11, 3.44, -0.16, 0.16, 0x424b50, 0x424b50, true);
  board(p, 1.22, 2.16, 2.6, 3, "jaguar", 0.21);
  p.stop(0, p.length, 0, 0.15);
}

export function volvo(ctx, ring) {
  const sides = shell(ctx, ring, 6.61, (f, i, y, top) => {
    if ([1, 2, 3, 4, 5, 8, 9].includes(i)) glass(f, y, top, "show", 5.55);
    else if (i === 0) {
      f.bays(0, 20.21, y, top, 4, 1, "clad");
      f.bays(20.21, f.length, y, top, 2, 1, "show");
    } else {
      strip(f, y, top, "clad");
      if (i === 14 || i === 16) shutters(f, 3, 3.98, "garage");
    }
  });
  const f = sides[3];
  board(f, 4.52, 5.1, 4.97, 5.85, "waterloo");
  board(f, f.length - 3.52, 5.84, 3.08, 6.42, "volvo");
  entrance(f, 13.94, 3.74, 3.23, "door");
  entrance(sides[1], 1.56, 2.38, 3.17);
  board(sides[9], 4.83, 5.7, 3.37, 5.91, "used");
  plant(ctx, f, 9, 17, 6.61, 4);
  monument(ctx, [2342.23, -2122.68], [2345.38, -2122.1], "volvo", 4.42, 6.13, 0.67);
}

export function honda(ctx, ring) {
  const sides = shell(ctx, ring, 5.41, (f, i, y, top) => {
    if (i === 5) {
      glass(f, y, 3.29, "silver", 4.94);
      strip(f, 3.29, top, "clad");
    } else {
      strip(f, y, top, i === 0 || i === 4 ? "clad" : "rib");
      if (i === 0 || i === 4) {
        const left = i === 0 ? 0 : f.length - 11;
        f.bays(left, left + 11, 0.29, 3.31, 2, 1, "silver", 0.021);
        for (let j = 0; j < 3; j++)
          board(f, (i === 0 ? 16.4 : 9.7) + j * 5.16, 4.07, 0.035, 3.79, "bay");
      }
    }
  });
  const f = sides[5];
  f.box(9.12, 13.29, 2.91, 6.47, -0.5, 0.73, "h", 0xb01820, true);
  for (const x of [9.45, 12.96]) pier(f, x, 0.32, 0.6, 2.98, 0xb01820);
  entrance(f, 11.2, 2.74, 2.85);
  board(f, 4.6, 6.84, 3.89, 5.07, "honda");
  board(f, 22.25, 11.19, 3.63, 5.08, "hondaname");
  for (const u of [4.43, 20.89]) {
    const half = u < 10 ? 4.33 : 7.46;
    f.box(u - half, u + half, 3.07, 3.26, -0.014, 0.84, "metal");
  }
  plant(ctx, f, 8, 23, 5.41);
  plant(ctx, f, 22, 11, 5.41, 4.14);
  monument(ctx, [2351.79, -2270.65], [2355.09, -2270.79], "h", 4.54, 7.79, 0.65);
}

export function suites(ctx, ring) {
  const sides = shell(ctx, ring, 6.46, (f, i, y, top) => {
    if (i === 7) glass(f, y, top, "office", 4.3, 2);
    else if (i === 11 || i === 13) strip(f, y, top, "hotel", 10, undefined, 2);
    else strip(f, y, top, "brick", 5.89);
  });
  shell(ctx, steps.tower, 18.34, (f, i, y, top) => {
    if (f.length > 12) strip(f, y, 15.56, "hotel", 9.9, undefined, 3);
    else strip(f, y, 15.56, "brick", 6, undefined, 2);
    strip(f, 15.56, top, "rib", 5.5, 0xe2c198);
    if (f.length > 12)
      for (let x = 2.5; x < f.length - 1; x += 3.33)
        board(f, x, 1.67, 15.58, 17.34, "office");
  }, 6.46);
  const [a, b, c, d] = steps.eaves;
  gable(ctx.mesh, [b, c, d, a], 6.46, 8.32, 0xd8ba93);
  entrance(sides[7], 3, 3.6, 2.81);
  porch(sides[7], 3, 5.91, 3.53, 3.09, "clad", 0.64);
  board(sides[12], 9, 7.15, 3.24, 5.51, "suitesSign");
  monument(ctx, [2339.8, -2356.5], [2343.15, -2357.07], "suitesSign", 3.43, 5.08, 0.96);
}
