import { entrance, windows } from "./university-carter-fronts-flats.js";

export function bungalow({ block, pitch }) {
  const [front, left, rear, right] = block(0, 0, 9.4, 14.28, -0.1, 2.94, "brick", 0xa19584, null, true);
  pitch(0, 0, 9.4, 14.28, 2.94, 4.62, -7.38, 0x888682, 0xbba698);
  entrance(front, 6.92, 147);
  windows(front, [2.77], [0.81], 2.85, 1.53, "paired0");
  front.box(5.86, 7.97, 2.31, 2.5, 0, 1.12, "metal");
  windows(rear, [3.09, 7.21], [0.9], 1.74, 1.36);
  for (const f of [left, right]) windows(f, [3.78, 7.21, 11.15], [1.02], 1.4, 1.24);
  block(8.1, 8.73, 8.85, 9.26, 3.01, 4.71, "clinker", 0xcdc5bc, "metal");
}

export function carter({ block, pitch, sides, rect }) {
  const [front, left, , right] = block(0, 0, 10.32, 7.13, -0.04, 3.95, "brick", undefined, null, true, 2);
  pitch(0, 0, 10.32, 7.13, 3.95, 7.72, 5.34, 0x676b74, 0xb0614b, 0.24);
  const porch = block(4.46, -1.24, 7.07, 0, -0.08, 3.77, "brick", 0xf9e6d9, null, true, 2);
  pitch(4.46, -1.24, 7.07, 0, 3.77, 4.68, -0.69, 0x686464, 0xccada7, 0.12);
  entrance(porch[0], 1.3, 151, "door1");
  windows(front, [1.63, 8.07], [0.31], 1.69, 0.69);
  windows(front, [1.63, 8.07], [1.79], 1.86, 1.41, "paired0");
  for (const f of [left, right]) {
    windows(f, [1.77, 5.41], [1.67], 1.3, 1.51);
    windows(f, [3.55], [4.23], 1.18, 1.41, "sash0", 0.29);
  }
  const [, l, rear, r] = sides(rect(-0.84, 7.13, 11.19, 21.64), -0.1, 7.32, "buff", 0xbeaa9f, true, 4);
  pitch(-0.84, 7.13, 11.19, 21.64, 7.32, 9.65, -1.18, 0xa4a5a3);
  for (const f of [l, r]) windows(f, [2.09, 5.36, 9.11, 12.45], [0.33, 2.91, 5.5], 1.55, 1.34);
  entrance(rear, 6, 0, "door1");
  windows(rear, [2.89, 9.11], [0.36, 2.91, 5.5], 2.13, 1.38, "paired0");
}

export function fourplex({ block, pitch }) {
  const [front, west, , east] = block(0.12, 0, 14.39, 9.59, -0.1, 4.22, "brick", 0xb79b96, null, true);
  pitch(0.12, 0, 14.39, 9.59, 4.22, 5.96, 2.39, 0xc6c6c2);
  entrance(front, 6.77, 155);
  windows(front, [3.13, 9.19, 12.37], [0.38], 1.94, 0.99);
  windows(front, [9.19, 12.37], [2.47], 1.86, 1.34, "paired0");
  front.box(0.52, 5.64, 1.62, 4.2, 0, 0.67, "lap", 0xe7dace);
  windows(front, [3.01], [2.25], 2.66, 1.54, "paired0", 0.717);
  windows(west, [3.8], [0.41, 2.51], 1.61, 1.17);
  windows(east, [1.83, 7.62], [0.41, 2.51], 1.61, 1.17);
  const [, a, rear, b] = block(0.34, 9.51, 11.86, 20.19, -0.08, 6.73, "brick", 0xcfc0ad, null, true);
  pitch(0.34, 9.51, 11.86, 20.19, 6.73, 8.93, 0.94, 0xbebdb4);
  for (const f of [a, rear, b]) windows(f, [2.15, 8.56], [0.22, 2.65, 5.06], 1.81, 1.11);
  entrance(rear, 5.71, 0, "door1");
}

export function duplex({ sides, rect, block, pitch }) {
  const [, west, south, east] = sides(rect(0, 0, 14.56, 9.06), -0.09, 7.47, "brick", 0xc59983, true, 4);
  pitch(0, 0, 14.56, 9.06, 7.47, 8.97, 7.55, 0x885e54, 0xaa7564);
  block(1.64, -2.86, 13.76, 0, -0.09, 2.16, "siding", undefined, "roof", true, 2);
  for (const f of [west, east]) {
    const door = f === east ? 7.92 : 1.14;
    entrance(f, door, 251, "door0");
    f.box(door - 0.81, door + 0.81, 2.49, 2.64, 0, 0.79, "metal");
    windows(f, [2.56, 5.57], [1.83, 4.97], 2.11, 1.61, "paired0");
    windows(f, [2.56, 5.57], [0.34], 1.28, 0.69);
  }
  windows(south, [1.79, 5.64, 9.15, 12.71], [1.71, 4.97], 1.6, 1.59);
}

const end = [0xe9e2da, 0xf6f7ed, 0xd2d8df, 0xfafafa, 0xe7e9f0];

export function royal({ p, mesh, sides, block }) {
  const ring = [
    [18.73, 0], [0, 0], [-0.05, 8.85], [-6.06, 19], [-14.56, 24.1],
    [-5.25, 39.92], [3.65, 35.41], [14.94, 34.91], [23.67, 39.83],
    [32.82, 24.36], [25.35, 20.3], [18.87, 11.02],
  ].map(([u, v]) => p(u, v));
  const walls = sides(ring, -0.24, 30.14, "alum", 0xeeeef0, true, 7.7);
  mesh.cap(ring, 30.14, "roof", 0xe7dfcf);
  for (const [i, f] of walls.entries()) {
    const w = f.length, middle = w / 2;
    if (i % 2) {
      windows(f, [w * 0.25, w * 0.78], Array.from({ length: 11 }, (_, n) => n * 2.63 + 0.91),
        1.73, 1.33, "glazed");
    } else {
      const sunroom = i % 4 === 2;
      const panels = sunroom ? [[0.17, w - 0.17]] : [[2.6, middle - 0.6], [middle + 0.6, w - 2.6]];
      for (const [l, r] of panels) {
        for (let j = i === 2 ? 1 : 0; j < 11; j++) {
          const y = j * 2.63 + 0.87;
          f.bays(l, r, y, y + 1.52, sunroom ? 5 : 3, 1, "glazed", 0.089, end);
          f.panel(l, r, y + 1.52, y + 1.61, 0x343b43, 0.09);
        }
      }
    }
    f.panel(0, w, 29.37, 29.46, 0x939595, 0.028);
  }
  const door = walls[2], m = door.length / 2;
  door.bays(0.22, door.length - 0.22, 0.77, 2.38, 5, 1, "glazed", 0.084);
  door.box(m - 1.35, m + 1.35, 0.023, 2.49, 0.08, 0.21, "double", 0xd9d9d5);
  door.box(0.16, door.length - 0.16, 2.67, 3.23, 0, 2.48, "alum", 0xdddcd8);
  door.panel(m - 0.44, m + 0.44, 2.74, 3.18, "n250", 2.515);
  for (const x of [1.23, door.length - 1.23]) {
    door.box(x - 0.114, x + 0.114, 0.019, 2.663, 1.91, 2.12, "metal", 0x938e84, true);
    door.stop(x - 0.085, x + 0.085, 2.02, 0.11, -0.1, 2.66);
  }
  block(6.82, 15.99, 11.73, 21.6, 30.14, 34.98, "alum", 0xd7d7d3);
  const plant = [p(8.34, 25.16), p(6.81, 22.17), p(-1.48, 26.29), p(-0.08, 29.36)];
  sides(plant, 30.14, 32.36, "vent", 0xc9c4bf);
  mesh.cap(plant, 32.36);
}

export function garage({ block }) {
  const [face] = block(0, 0, 20.72, 7.86, -0.09, 2.4, "brick", 0xa48f80, "roof", true);
  for (let i = 0; i < 7; i++) {
    const x = 0.17 + i * 2.92;
    face.panel(x, x + 2.75, 0.046, 2.21, "garage", 0.04);
  }
  block(0.11, 7.86, 20.61, 8.24, -0.09, 2.65, "buff", 0xa19081, "metal", true, 0);
}
