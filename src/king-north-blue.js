import { steps } from "./king-north-sites.js";
import { board, entrance, gable, glass, monument, pier, plant, porch, shell, strip } from "./king-north-building.js";

export function clinic(ctx, ring) {
  const sides = shell(ctx, ring, 4.93, (f, i, y, top) => {
    strip(f, y, 0.36, "concrete");
    if (i === 1) strip(f, 0.36, top, "clad");
    else {
      glass(f, 0.36, 3.3, "office", 5.7);
      strip(f, 3.3, top, "clad", 6, 0xeaeceb);
      const count = Math.round(f.length / 9.2);
      for (let j = 0; j < count; j++) {
        const p = (j + 0.5) * f.length / count;
        f.panel(p - 0.31, p + 0.31, 0.14, top, "metal", 0.025);
      }
    }
  });
  const f = sides[3], c = f.length / 2;
  f.box(c - 6.4, c + 6.4, 3.13, 5.84, -0.62, 0.62, "clad", 0x2c3f52, true);
  f.bays(c - 6.4, c + 6.4, 3.13, 5.84, 3, 1, "clad", 0.642, 0x203145);
  for (const x of [c - 6.05, c + 6.05]) pier(f, x, 0.29, 0.642, 3.2, 0x24354a);
  board(f, c + 3.28, 4.75, 4.04, 5.2, "msk", 0.67);
  board(f, c - 4.23, 2.3, 3.89, 5, "numbers", 0.67);
  entrance(f, c, 3.2, 3.08);
  f.box(c - 4, c + 4, 3.01, 3.23, 0, 1.43, "metal");
  for (const x of [16, 38]) plant(ctx, sides[0], x, 23, 4.93);
}

export function annex(ctx, ring) {
  const side = shell(ctx, ring, 4.32, (f, i, y, top) => {
    strip(f, y, 0.79, "brick");
    if (i === 1) strip(f, 0.79, top, "brick");
    else {
      glass(f, 0.79, 2.58, "ribbon");
      strip(f, 2.58, top, "brick");
    }
  });
  gable(ctx.mesh, ring, 4.32, 7.12, 0x763e3c);
  entrance(side[3], 9, 2.4, 2.73, "door");
}

export function marios(ctx, ring) {
  const sides = shell(ctx, ring, 5.56, (f, i, y, top) => {
    strip(f, y, top, "brick", 5.3, 0xdac1a8);
    if ([7, 9, 10, 11, 14, 17].includes(i)) {
      const n = Math.max(1, Math.round(f.length / 4.9));
      for (let j = 0; j < n; j++) {
        const u = f.length * (j + 0.5) / n, w = f.length / n - (i === 10 || i === 11 ? 2.1 : 0.8);
        board(f, u, w, 0.52, 3.18, "bronze");
        f.box(u - w / 2, u + w / 2, 3.22, 3.54, 0, 0.91, "awning", 0x922025);
      }
    }
  });
  shell(ctx, steps.dining, 8.25, (f, i, y, top) => strip(f, y, top, "clad", 5, 0x363331), 5.56);
  const f = sides[9], c = f.length / 2;
  f.box(c - 2.61, c + 2.61, 3.61, 6.73, -0.65, 0.48, "round", 0x272527, true);
  entrance(f, c, 3.1, 3.16, "door");
  board(sides[14], 4.1, 7.92, 5.95, 7.74, "marios");
  board(sides[13], 5.2, 8.77, 5.95, 7.74, "marios");
  plant(ctx, f, 11.8, 19, 5.56, 2.62, 1.31);
  monument(ctx, [2046.94, -1045.82], [2049.89, -1044.88], "round", 3.97, 7.07, 0.48, 0x2c2928);
}

export function waterford(ctx, ring) {
  const { mesh, trim } = ctx;
  const sides = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length], f = mesh.face(a, b);
    const height = i >= 2 && i < 8 ? 24.27 : 21.5;
    const floor = (height - 0.24) / 8;
    mesh.collision(a, b);
    strip(f, -0.04, 0.12, "concrete");
    if (i === 0 || i === 11) strip(f, 0.12, height - 0.12, "clad", 4, 0xe9e4da, 6);
    else if (f.length < 13 || i === 4) glass(f, 0.12, height - 0.12, "apartmentGlass", 6.8, 4);
    else {
      const w = f.length / 4;
      for (let j = 0; j < 4; j++) {
        const u = w * (j + 0.5);
        f.bays(u - 3.45, u + 3.45, 0.12, height - 0.12, 1, 4, "apartmentGlass");
        f.bays(u - w / 2, u - 3.45, 0.12, height - 0.12, 1, 4, "apartments");
        f.bays(u + 3.45, u + w / 2, 0.12, height - 0.12, 1, 4, "apartments");
        for (let k = 1; k < 8; k++) {
          const y = 0.12 + floor * k;
          f.box(u - 2.25, u + 2.25, y - 0.15, y, 0, 1.08, "concrete");
          f.panel(u - 2.21, u + 2.21, y, y + 1, "rail", 1.04);
          trim.wall(f.point(u - 2.21), f.point(u - 2.21, 1.04), y, y + 1, "rail");
          trim.wall(f.point(u + 2.21, 1.04), f.point(u + 2.21), y, y + 1, "rail");
        }
      }
    }
    f.panel(0, f.length, height - 0.12, height, "metal");
    if (i === 7 || i === 8 || i === 9)
      f.bays(0, f.length, 0.12, 2.75, Math.ceil(f.length / 5), 1, "mirror", 0.035);
    return f;
  });
  mesh.cap([ring[2], ...ring.slice(8), ring[0], ring[1]], 21.5);
  mesh.cap(steps.southWing, 24.27);
  mesh.wall(ring[8], ring[2], 21.5, 24.27, "clad");
  shell(ctx, steps.waterfordCore, 27.06, (f, i, y, top) =>
    strip(f, y, top, "clad", 5, 0xe2dfd6, 2), 21.46);
  shell(ctx, steps.waterfordLift, 30, (f, i, y, top) =>
    strip(f, y, top, i === 4 || i === 0 ? "louvres" : "metal", 4.2), 27.06);
  const door = sides[7];
  entrance(door, 4, 3.5, 2.67);
  porch(door, 4, 7.23, 3.21, 2.89);
  board(door, 4, 4.7, 2.93, 3.3, "waterford", 3.24);
  plant(ctx, sides[10], 23, 7, 21.5, 7, 2.25);
  plant(ctx, sides[5], 42, 5, 24.27, 6.3, 2);
}

export function residence(ctx, ring) {
  const sides = shell(ctx, ring, 6.07, (f, i, y, top) => {
    if ([7, 9, 12].includes(i)) {
      glass(f, y, 3.24, "bronze");
      strip(f, 3.24, top, "concrete", 5.3);
    } else strip(f, y, top, "suites", 7.4, 0xe4dbcb, 2);
  });
  for (const [outline, high, rows] of [[steps.residence1, 10.41, 1], [steps.residence2, 13.61, 2]])
    shell(ctx, outline, high, (f, i, y, top) => strip(f, y, top, "suites", 7.45, 0xf4eee3, rows), 6.07);
  const f = sides[9];
  entrance(f, 18, 3.63, 3.15, "door");
  porch(f, 18, 18.4, 7.8, 3.62, "concrete", 0.81);
  board(f, 18, 9.55, 3.65, 4.36, "residence", 7.83);
  monument(ctx, [2088.24, -1353.59], [2091.96, -1352.42], "residence", 1.29, 2.37, 0.61);
}

export function manulife(ctx, ring) {
  const sides = shell(ctx, ring, 16.7, (f, i, y, top) => {
    strip(f, y, 0.81, "concrete");
    glass(f, 0.81, top, "manulife", 5.7, 4);
  });
  for (const [p, h] of [[steps.manulife1, 21.4], [steps.manulife2, 22.16]]) {
    shell(ctx, p, h, (f, i, y, top) => {
      strip(f, y, y + 1.15, "clad", 6, 0x9ea7aa);
      strip(f, y + 1.15, top - 0.47, "louvres", 5);
      strip(f, top - 0.47, top, "metal");
    }, 16.7);
  }
  entrance(sides[18], 65, 5.3, 3.69);
  porch(sides[18], 65, 12.5, 4.85, 3.86);
  board(sides[6], 21, 10.6, 12.18, 15.58, "life");
  board(sides[18], 65, 11.1, 5.74, 9.37, "life");
}
