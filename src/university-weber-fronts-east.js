const cream = 0xe2d9c8;
const coal = 0x3e4243;
const shadows = [0xaeb5bb, 0xc5c4c1, 0xcacec6, 0xb9c8c9];

function windows(f, count, y, top, skin, inset = 0.32) {
  const step = f.length / count;
  for (let j = 0; j < count; j++)
    f.panel(j * step + inset, (j + 1) * step - inset, y, top, skin, 0.044, shadows[j % 4]);
}

export function offices({ mesh, p, block, sides }) {
  const shell = [
    p(35.72, 0), p(4.24, 0), p(4.24, 3.04), p(0.1, 3.04), p(0.1, 7.22),
    p(-2.25, 7.22), p(-2.25, 13.07), p(-3.06, 13.07), p(-3.06, 26.62),
    p(13.98, 26.62), p(13.98, 38.12), p(35.72, 38.12),
  ];
  const wall = sides(shell, -0.06, 3.92, "clinker", 0xe4ccc1, true, 4);
  mesh.cap(shell, 3.92);
  for (const [j, count] of [[0, 8], [2, 1], [7, 4], [8, 3], [9, 3], [10, 6]]) {
    windows(wall[j], count, 1.02, 2.66, "recess");
    wall[j].panel(0, wall[j].length, 3.1, 3.85, "core", 0.041);
  }
  wall[5].panel(1.42, 4.12, 0.05, 2.64, "double", 0.05);
  wall[5].panel(4.32, 5.37, 1.71, 2.24, "n105", 0.044);
  wall[5].box(0.04, 5.81, 2.72, 3.04, 0, 1.25, coal);
  const [a, b] = [[0, 6.29], [16.28, 38.09]].map(([start, end]) =>
    block(35.72, start, 40.68, end, -0.04, 3.32, "brick", 0xcdab98, "roof", true, 1));
  windows(a[3], 2, 0.96, 2.62, "loftOffice");
  windows(b[3], 6, 0.96, 2.62, "loftOffice");
  wall[11].bays(22.12, 31.64, 0.74, 2.86, 3, 1, "office", 0.047);
  wall[11].panel(25.21, 27.89, 0.06, 2.91, "double", 0.077);
  for (const [x, z] of [[6.45, 4], [10.59, 13.11], [27.31, 8.57], [20.56, 19.54],
    [31.08, 23.8], [17.21, 28.42], [31.54, 33.6]])
    block(x, z, x + 1.61, z + 1.35, 3.92, 4.79, "vent", 0xbebcb8, "metal");
}

export function habilitation({ mesh, p, block, sides }) {
  const shape = [
    p(12.78, 10.58), p(-20.39, 10.58), p(-20.39, 31.31), p(-13.88, 31.31),
    p(-7.85, 37.31), p(-0.41, 37.31), p(4.84, 31.4), p(12.78, 31.4),
  ];
  const body = sides(shape, -0.05, 3.41, "brick", 0xd7beb2, true, 4.2);
  mesh.cap(shape, 3.41);
  const entry = body[0];
  entry.bays(18.17, 31.54, 0.82, 2.85, 4, 1, "ribbon", 0.043);
  entry.panel(13.38, 16.44, 0.04, 2.75, "double", 0.06);
  entry.box(12.83, 17.84, 2.81, 3.34, 0, 1.68, coal);
  entry.panel(16.57, 17.56, 1.67, 2.15, "n115", 0.047);
  for (let j = 1; j < body.length; j++)
    windows(body[j], Math.round(body[j].length / 3.75), 0.95, 2.59, "postwar", 0.59);

  const high = block(0, 0, 12.86, 16.1, -0.04, 4.43, "brick", 0xf2e7d8, "roof", true);
  high[0].bays(0.78, 12.27, 2.36, 3.19, 7, 1, "glazed", 0.045);
  high[0].panel(0.76, 12.29, 3.22, 4.33, "panel", 0.04, 0x423d3e);
  high[1].panel(7.44, 9.69, 1.59, 2.34, "school", 0.048);
  high[3].bays(1.07, 10.4, 1.83, 3.11, 4, 1, "office", 0.042);
  block(5.44, 5.94, 6.82, 7.33, 4.43, 5.17, "vent", cream, "metal");
  block(-15.42, 26.38, -13.93, 28.15, 3.41, 4.21, "vent", null, "metal");
}

export function university119({ mesh, block, rect, sides }) {
  const [front, west, back, east] = block(0, 0, 24.93, 11.12, -0.07, 7.91,
    "clinker", 0xd7c2b3, null, true);
  for (const f of [front, west, back, east]) {
    const n = f === front || f === back ? 8 : 3;
    f.panel(0.03, f.length - 0.03, 0.02, 0.63, "stone", 0.032, 0xc6b79f);
    for (let i = 0; i < 3; i++) {
      const y = 0.83 + i * 2.53;
      windows(f, n, y, y + 1.47, "paired0", 0.65);
    }
  }
  back.panel(9.67, 12.25, 0.04, 2.47, "double", 0.079);
  back.box(9.36, 12.68, 2.48, 2.78, 0, 1.24, coal);
  front.panel(11.72, 13.08, 2.5, 3.18, "n119", 0.042);
  const eaves = rect(-0.32, -0.38, 25.25, 11.5);
  const ridge = rect(4.94, 5.53, 19.92, 5.6);
  sides(eaves, 7.91, 8.09, 0x635b55);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    mesh.quad(eaves[i], eaves[j], ridge[j], ridge[i], 8.09, 9.91, "shingle", 0x726f74);
  }
  mesh.cap(ridge, 9.91, "metal", coal);
}

function showroom({ block }) {
  const [, side, front] = block(-3.03, 16.74, 11.51, 23.43, -0.06, 3.66,
    "buff", 0xefdfd6, "roof", true, 0);
  const merch = ["tire", "yoko", "toyo"];
  for (const f of [side, front]) {
    const n = f === side ? 2 : 3;
    const w = f.length;
    f.box(-0.07, w + 0.1, f === side ? 2.91 : 2.93, f === side ? 3.86 : 3.84, 0, 0.76, coal, 0x918c83, true);
    f.bays(0.04, w - 0.08, 0.41, 2.8, n * 2, 1, "glass", 0.038);
    for (let i = 0; i < n; i++) {
      const a = i * w / n;
      f.panel(a + 0.07, a + w / n - 0.07, 2.97, 3.81, merch[i], 0.783);
    }
  }
  front.panel(5.09, 6.91, 0.04, 2.84, "entry", 0.074);
  front.panel(0.09, 2.37, 0.62, 2.64, "offer", 0.072);
  side.panel(4.04, 6.57, 0.68, 2.68, "offer", 0.067);
  for (const a of [-2.77, 4.68])
    block(a, 23.59, a + 2.12, 24.18, -0.03, 0.33, "base", 0x918579, "garden", true);
}

export function marsland(lot) {
  const { mesh, p, block, rect, sides } = lot;
  const [, aim] = block(-3.03, 0.76, 11.51, 16.74, -0.06, 4.98, "panel", cream, "roof", true);
  aim.panel(6.95, 14.59, 2.17, 4.61, "tire", 0.048);
  showroom(lot);
  const plan = rect(11.51, 0.96, 58.69, 23.48);
  const [rear, , shop, east] = sides(plan, -0.06, 5.77, "panel", 0xc5b9ab, true, 5.2);
  mesh.cap(plan, 5.77);
  const width = shop.length;
  const a = p(11.53, 23.55), b = p(58.66, 23.55);
  const c = p(58.66, 24.45), d = p(11.53, 24.45);
  mesh.quad(d, c, b, a, 3.62, 5.94, "awning", 0xd8bbbd);
  mesh.quad(a, b, c, d, 3.62, 3.62, 0x87776d);
  shop.panel(0.07, width - 0.12, 2.86, 3.58, 0x48618a, 0.054);
  for (const x of [0.35, 5.23, 10.11, 15.02, 19.91, 24.8, 29.7, 34.62, 39.49, 44.28]) {
    shop.panel(x, x + 2.47, 0.26, 2.69, "shop", 0.042);
    if (x < 44) shop.panel(x + 2.47, x + 4.71, 0.26, 2.69, "glass", 0.047);
  }
  for (const [x, number] of [[11.02, "n136"], [35.21, "n140"]]) {
    shop.panel(x, x + 1.59, 0.03, 2.82, "entry", 0.076);
    shop.panel(x + 0.22, x + 1.38, 2.95, 3.48, number, 0.09);
  }
  shop.panel(26.86, 32.26, 2.92, 3.57, "pup", 0.087);
  for (const x of [3.2, 8.4, 13.6, 18.8, 24]) rear.panel(x, x + 3.75, 0.04, 3.91, "garage", 0.05);
  east.panel(13.23, 14.87, 0.06, 2.71, "door0", 0.044);
  block(44.85, 18.21, 46.59, 20.23, 5.77, 6.54, "vent", null, "metal");
}
