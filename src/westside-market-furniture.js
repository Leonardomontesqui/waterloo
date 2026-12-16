const black = 0x27292b;
function bench(g, x, z) {
  const a = [x, z + 0.94],
    b = [x, z - 0.94],
    f = g.face(a, b);
  f.box(0, 1.88, 0.435, 0.49, -0.27, 0.24, black, 0x3f4344, true);
  f.box(0.014, 1.866, 0.535, 0.806, -0.268, -0.219, black, 0x3c4347, true);
  for (const u of [0.15, 1.73]) {
    f.box(u - 0.027, u + 0.027, 0.02, 0.692, -0.21, -0.168, black, black, true);
    f.box(u - 0.027, u + 0.027, 0.02, 0.692, 0.146, 0.188, black, black, true);
    f.box(u - 0.031, u + 0.031, 0.68, 0.714, -0.24, 0.187, black, black, true);
  }
  g.stop(a, b, 0.82, 0.22);
}
function waste(g, x, z) {
  const f = g.face([x, z + 0.47], [x, z - 0.47]);
  f.box(0, 0.94, 0.02, 1, -0.26, 0.26, "trash", 0x202428, true);
  g.stop([x, z - 0.22], [x, z + 0.22], 1, 0.26);
}
function merchandise(g) {
  for (const [l, n, tint] of [
    [1, 2, 0x7798ae],
    [6.16, 4, 0xc78177],
    [12.03, 4, 0x658fac],
    [25.86, 2, 0x728aa3],
  ]) {
    for (let i = 0; i < n; i++) {
      const z = l + i * 1.427,
        h = (i + 2) % 3 === 0 ? 0.72 : i % 2 ? 0.95 : 0.84;
      g.block(1.3, z, 2.43, z + 1.4, 0.021, 0.138, "wood", 0x826248);
      const a = z + 0.055 + (i % 2) * 0.04;
      g.block(1.32, a, 2.38, a + 1.23, 0.138, h, "pallet", "stock", tint);
    }
    g.stop([1.88, l + 0.44], [1.88, l + n * 1.427 - 0.44], 0.94, 0.545);
  }
  bench(g, 1.47, 5.07);
  bench(g, 1.48, 36.28);
  waste(g, 1.58, 23.67);
  bench(g, -3.86, 131.14);
  waste(g, -3.78, 116.77);
  waste(g, -3.78, 82.68);
}
function screen(g, a, b, n, lights = 0, end = false) {
  const f = g.face(a, b),
    w = f.length / n;
  for (let j = 0; j < n; j++) {
    const x = w * j;
    f.panel(x, x + w, 0.115, 1.475, "screen");
    f.panel(x + w, x, 0.115, 1.475, "screen");
    const p = f.point(x);
    const light = lights && j % lights === 0;
    g.block(
      p[0] - 0.032,
      p[1] - 0.032,
      p[0] + 0.032,
      p[1] + 0.032,
      0.018,
      light ? 2.58 : 1.525,
      black,
    );
    if (light) {
      f.box(x - 0.105, x + 0.105, 2.56, 2.959, -0.105, 0.105, 0xddd8c8, 0xbababa, true);
      f.box(x - 0.126, x + 0.126, 2.94, 3.01, -0.126, 0.126, black, black, true);
    }
  }
  if (end) g.block(b[0] - 0.032, b[1] - 0.032, b[0] + 0.032, b[1] + 0.032, 0.018, 1.525, black);
  g.stop(a, b, 1.5, 0.053);
}
function parasol(g, x, z, closed) {
  g.block(x - 0.034, z - 0.034, x + 0.034, z + 0.034, 0.751, closed ? 2.84 : 2.6, black);
  const loop = (r) =>
    Array.from({ length: 8 }, (_, i) => [
      x + Math.cos((i * Math.PI) / 4) * r,
      z - Math.sin((i * Math.PI) / 4) * r,
    ]);
  const top = loop(0.053),
    middle = loop(closed ? 0.105 : 0.86),
    lower = loop(closed ? 0.226 : 1.27);
  const h = closed ? 2.91 : 2.67,
    m = closed ? 2.28 : 2.38,
    y = closed ? 1.16 : 2.117;
  for (let j = 0; j < 8; j++) {
    const k = (j + 1) % 8;
    const tint = closed ? (j % 2 ? 0xa83342 : 0x882639) : j % 2 ? 0x2d2831 : 0x392f37;
    g.quad(lower[j], lower[k], middle[k], middle[j], y, m, tint);
    g.quad(middle[j], middle[k], top[k], top[j], m, h, tint);
    if (!closed) g.quad(lower[k], lower[j], top[j], top[k], y, h, 0x242126);
  }
  g.cap(top, h, black);
}
function patio(g) {
  screen(g, [-30.67, 135.28], [-30.67, 138.5], 2);
  screen(g, [-30.67, 138.5], [-27.41, 140.52], 2);
  screen(g, [-27.41, 140.52], [-25.79, 140.52], 1, 0, true);
  screen(g, [-24.18, 140.52], [-4.31, 140.52], 12, 2);
  screen(g, [-4.31, 140.52], [-4.31, 136.86], 2, 2, true);
  for (const [x, z, closed] of [
    [-28.33, 137.2, true],
    [-21.88, 138.38, false],
    [-16.47, 138.38, false],
    [-10.98, 138.38, false],
    [-6.68, 138.38, true],
  ]) {
    g.block(x - 0.09, z - 0.09, x + 0.09, z + 0.09, 0.018, 0.765, black);
    g.block(x - 0.457, z - 0.457, x + 0.457, z + 0.457, 0.734, 0.794, black, "wood");
    g.deck(x - 0.457, z + 0.457, x + 0.457, z - 0.457, 0.734, black);
    for (let sign of [-1, 1]) {
      const v = z + 0.73 * sign;
      g.block(x - 0.131, v - 0.127, x + 0.131, v + 0.127, 0.018, 0.43, black);
      g.block(x - 0.254, v - 0.211, x + 0.254, v + 0.211, 0.424, 0.472, black, "wood");
      const end = v + sign * 0.195;
      g.block(x - 0.23, end - 0.036, x + 0.23, end + 0.036, 0.467, 0.85, "wood", black);
    }
    parasol(g, x, z, closed);
    g.stop([x, z - 0.6], [x, z + 0.6], 2.81, 0.46);
  }
}
function parkingLights(g) {
  for (const [x, z] of [
    [14.88, 34.52],
    [14.74, 83.01],
    [14.88, 133.61],
  ]) {
    const post = 0xb5b8b8;
    g.block(x - 0.21, z - 0.21, x + 0.21, z + 0.21, 0, 0.81, "slab", 0xacab9f);
    g.block(x - 0.105, z - 0.105, x + 0.105, z + 0.105, 0.8, 12.61, post);
    const f = g.face([x, z + 1.19], [x, z - 1.19]);
    f.box(0.58, 1.8, 12.36, 12.485, -0.062, 0.062, 0x434849, black, true);
    for (const a of [0, 1.71]) {
      f.box(a, a + 0.67, 12.318, 12.51, -0.215, 0.215, black, 0x353a3d, true);
      f.box(a + 0.07, a + 0.6, 12.292, 12.33, -0.183, 0.183, 0xa4a5a0, 0xe5e3d8, true);
    }
    g.stop([x, z], [x, z], 12.6, 0.22);
  }
}
export function furniture(g) {
  merchandise(g);
  patio(g);
  parkingLights(g);
}
