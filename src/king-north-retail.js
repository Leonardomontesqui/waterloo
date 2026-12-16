import { steps } from "./king-north-sites.js";
import { board, entrance, glass, monument, pier, plant, shell, shutters, strip } from "./king-north-building.js";

export function moser(ctx, ring) {
  const sides = shell(ctx, ring, 5.41, (f, i, y, top) => {
    strip(f, y, 0.91, "concrete");
    strip(f, 0.91, top, "rib", 4.7, 0xe4e0d5);
    if (i === 0 || i === 4) shutters(f, 4, 4.06);
    if (i === 7) f.bays(2, 16.1, 0.85, 2.87, 3, 1, "ribbon", 0.057);
  });
  board(sides[7], 9.3, 6.45, 3.32, 4.71, "moser");
  entrance(sides[7], 3.38, 2.02, 2.82, "door");
}

export function navitas(ctx, ring) {
  const sides = shell(ctx, ring, 5.76, (f, i, y, top) => {
    strip(f, y, 0.72, "brick");
    strip(f, 0.72, top, "rib");
    if (i === 6 || i === 5) {
      const count = i === 6 ? 10 : 6;
      for (let j = 0; j < count; j++) {
        const pitch = f.length / count;
        board(f, (j + 0.5) * pitch, pitch - 0.34, 0.76, 2.89, "ribbon");
      }
    }
    if (i === 0) shutters(f, 3, 4.12, "loading");
  });
  entrance(sides[5], 21, 3.3);
  board(sides[5], 21, 6.8, 3.24, 5.04, "navitas");
  plant(ctx, sides[6], 14, 12, 5.76, 4);
}

export function whitney(ctx, ring) {
  const sides = shell(ctx, ring, 5.31, (f, i, y, top) => {
    if (i === 5 || i === 0) {
      glass(f, y, 4.38, "mirror", 5.12);
      strip(f, 4.38, top, "louvres", 4.4);
    } else {
      strip(f, y, top, "bulk", 6.13, 0xe2c7a4);
      if (i === 4) f.bays(6, 30.32, 0.84, 3.58, 5, 1, "mirror", 0.038);
    }
  });
  const f = sides[5];
  for (const u of [24.86, 43.74]) pier(f, u, 0.35, 1.13, 4.18, 0xb6936d);
  f.box(24.27, 44.33, 4.07, 6, -0.45, 0.94, "bulk", 0xb69570, true);
  f.box(24.37, 44.21, 3.79, 4, 0, 1.7, "metal", 0x6c7070);
  entrance(f, 33.7, 3.45, 3.63, "door");
  board(f, 34, 6.29, 4.49, 5.61, "whitney", 0.97);
  monument(ctx, [2285.22, -1974.8], [2288.47, -1973.8], "whitney", 1.28, 2.22, 0.48);
  plant(ctx, f, 9.3, 13.9, 5.31);
}

export function titan(ctx, ring) {
  const sides = shell(ctx, ring, 4.59, (f, i, y, top) => {
    strip(f, y, 3.89, "bulk", 5, 0xf4e2c8);
    strip(f, 3.89, top, "metal", 6, 0xf6f4eb);
    if (i === 0 || i === 1) f.bays(0.85, f.length - 0.88, 0.34, 2.78, 3, 1, "office", 0.033);
    if (i === 6) shutters(f, 2, 3.06, "bay");
  });
  entrance(sides[1], 7, 2.41, 2.75);
  board(sides[1], 4.18, 6.72, 3.07, 3.87, "waterworks");
  for (const i of [0, 6]) board(sides[i], sides[i].length / 2, 7.3, 3.1, 3.89, "titan");
}

export function tunnel(ctx, ring) {
  const sides = shell(ctx, ring, 4.34, (f, i, y, top) => {
    strip(f, y, 3.66, "bulk", 4.6, 0xf1e2c9);
    strip(f, 3.66, top, "rib", 5.3, 0x366697);
    if (i === 4 || i === 10) shutters(f, 1, 3.32, "baydoor", 4.71);
    if (i === 13) f.bays(2, 19, 0.79, 2.91, 4, 1, "ribbon", 0.037);
  });
  board(sides[13], 10, 8.91, 3.12, 4.2, "auto");
  board(sides[10], 4.3, 4.28, 3.46, 4.19, "washIn");
}

function washWing(mesh, trim, f) {
  const pitch = f.length / 4, rear = -11.64;
  f.panel(0, f.length, 3.53, 3.77, "concrete");
  f.bays(0, f.length, 3.77, 4.33, 4, 1, "rib", 0, 0x2e598f);
  f.panel(0, f.length, 4.33, 4.47, "metal");
  f.deck(0, f.length, 0, rear, 3.53, "rib", 0x797d78);
  f.stop(0, f.length, rear, 0.13);
  for (let i = 0; i < 4; i++) {
    const l = i * pitch, r = l + pitch, c = (l + r) / 2;
    f.deck(l, r, rear, -0.04, 0.039, "wetFloor");
    f.panel(l, r, -0.05, 3.56, "washGear", rear);
    trim.deck(l + 0.44, r - 0.44, -6.81, -6.47, 0.046, "drain");
    for (const d of [-2.6, -7.4]) trim.deck(c - 1.18, c + 1.18, d, d - 0.24, 3.5, 0xe2e1cc);
    for (const [x, sign] of [[l + 0.17, 1], [r - 0.17, -1]]) {
      const a = f.point(x), b = f.point(x, rear);
      const side = sign === 1 ? mesh.face(a, b) : mesh.face(b, a);
      side.bays(0, side.length, -0.03, 3.56, 3, 1, "wetTile");
    }
  }
  for (let j = 0; j <= 4; j++) {
    const x = pitch * j, a = Math.max(0, x - 0.17), b = Math.min(f.length, x + 0.17);
    f.panel(a, b, -0.04, 3.53, "bulk");
    f.panel(a + 0.018, b - 0.018, 0.22, 1.34, "hazard", 0.022);
    mesh.collision(f.point(x), f.point(x, rear), 0.17);
  }
}

export function wash({ mesh, trim }, ring) {
  mesh.cap(ring, 4.47);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], f = mesh.face(a, b);
    if (i === 3 || i === 7) {
      washWing(mesh, trim.face(a, b), f);
      continue;
    }
    mesh.collision(a, b);
    strip(f, -0.04, 3.77, "bulk", 5.6, 0xf5dfc6);
    strip(f, 3.77, 4.33, "rib", 5, 0x315d90);
    f.panel(0, f.length, 4.33, 4.47, "metal");
    if (i === 1) {
      f.box(0.09, 6.66, 3.59, 6.02, -1.14, 0.15, "wash", "metal", true);
      entrance(f, 3.34, 2.2, 2.86);
    }
  }
}

function fuelIsland(f, x, d) {
  f.box(x - 3.54, x + 3.54, -0.04, 0.17, d - 0.92, d + 0.92, "concrete", "concrete", true);
  f.box(x - 0.37, x + 0.37, 0.16, 4.51, d - 0.37, d + 0.37, "metal", "metal", true);
  for (const u of [x - 1.79, x + 1.79]) {
    f.box(u - 0.59, u + 0.59, 0.13, 2.23, d - 0.32, d + 0.32, "pump", 0x303336);
    f.panel(u + 0.59, u - 0.59, 0.13, 2.23, "pump", d - 0.32);
    f.box(u - 0.63, u + 0.63, 2.19, 2.31, d - 0.36, d + 0.36, 0xb61a21, 0xb61a21, true);
  }
  for (const u of [x - 3.03, x + 3.03]) pier(f, u, d, 0.13, 0.92, 0xefba2b);
  f.stop(x - 2.34, x + 2.34, d, 0.38);
}

export function petro(ctx, ring) {
  const sides = shell(ctx, ring, 4.86, (f, i, y, top) => {
    strip(f, y, top, "bulk", 5.1, 0xf4e2c7);
    if (i === 4 || i === 6 || i === 8 || i === 3)
      f.bays(0.52, f.length - 0.52, 0.43, 3.28, Math.ceil(f.length / 5), 1, "show", 0.037);
  });
  entrance(sides[4], 5.91, 3.23, 2.95);
  board(sides[4], 6.14, 6.49, 3.4, 4.58, "store");
  const g = sides[8];
  g.box(0.12, g.length - 0.12, 3.31, 7.28, -2.28, 0.15, "bulk", "concrete", true);
  board(g, g.length / 2, 5.92, 4.44, 6.21, "tim", 0.18);
  const [a, b, c] = steps.fuelCanopy;
  const f = ctx.mesh.face(b, c), depth = Math.hypot(b[0] - a[0], b[1] - a[1]);
  f.box(0, f.length, 4.44, 5.34, -depth, 0, "metal", "metal", true);
  for (const [l, r, d] of [[0, f.length, 0.02], [f.length, 0, -depth - 0.02]]) {
    f.panel(l, r, 4.53, 4.74, 0xbb1c25, d);
    f.panel(l, r, 5.21, 5.31, 0xbc1b24, d);
  }
  board(f, 29.82, 5.4, 4.47, 5.32, "petro");
  const [u, v, w] = steps.fuelLink;
  const link = ctx.mesh.face(v, w), reach = Math.hypot(v[0] - u[0], v[1] - u[1]);
  link.box(0, link.length, 4.17, 5.09, -reach - 0.07, 0.07, "metal", "metal", true);
  for (const x of [6.13, 19.94, 33.75]) fuelIsland(f, x, -depth / 2);
  monument(ctx, [2293.6, -2572.99], [2296.42, -2573.65], "fuel", 2.48, 6.72, 0.76);
}

export function bank(ctx, ring) {
  const sides = shell(ctx, ring, 5.08, (f, i, y, top) => {
    strip(f, y, top, "bulk", 5.6, 0xf6e2c9);
    if (i === 0 || i === 10 || i === 11) {
      f.bays(1.05, f.length - 0.97, 0.67, 3.31, Math.round(f.length / 4.26), 1, "office", 0.028);
      board(f, f.length / 2, 8.61, 3.58, 4.82, "bank");
    }
  });
  entrance(sides[10], 17.41, 3.04, 3.2);
  plant(ctx, sides[11], 9.61, 11, 5.08, 3.04);
}

export function lcbo(ctx, ring) {
  const sides = shell(ctx, ring, 7.22, (f, i, y, top) => {
    strip(f, y, 1.02, "concrete");
    strip(f, 1.02, top, "bulk", 5.36, 0xe7d6ad);
    if (i === 2 || i === 3) return;
    const n = Math.max(1, Math.round(f.length / 8.44));
    for (let j = 0; j < n; j++) {
      const pitch = f.length / n, c = pitch * (j + 0.5);
      board(f, c, pitch - 0.97, 1.07, 3.39, "ribbon");
      board(f, c, pitch - 1.26, 3.51, 5.94, (i + j) % 2 ? "wine" : "lcbo");
    }
  });
  const f = sides[5], x = f.length * 0.25;
  entrance(f, x, 3.48, 3.17);
  f.box(x - 3.2, x + 3.2, 3.22, 3.49, -0.02, 1.68, "metal");
  plant(ctx, f, 32.68, 12.81, 7.22, 4);
}

export function coffee(ctx, ring) {
  const sides = shell(ctx, ring, 5.04, (f, i, y, top) => {
    strip(f, y, top, "bulk", 5.94, 0xfff7dd);
    if (i === 0 || i === 2 || i === 3) {
      const n = i === 3 ? 3 : 1;
      f.bays(0.76, f.length - 0.76, 0.51, 3.25, n * 2, 1, "office", 0.028);
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) * f.length / n;
        entrance(f, u - 2.39, 2.09, 3.17, "door");
        board(f, u, 6.8, 3.44, 4.62, i === 3 && j === 1 ? "coffee" : "massage");
      }
    }
  });
  const f = sides[3];
  f.box(7.92, 19.84, 3.28, 6.91, -3.72, 0.39, "bulk", 0xddd6c3, true);
  board(f, 13.89, 9.23, 3.61, 5.93, "coffee", 0.43);
  f.box(7.8, 19.96, 6.58, 7.02, -3.82, 0.55, "metal", 0xd4cdb8, true);
  plant(ctx, f, 22.6, 13, 5.04);
}
