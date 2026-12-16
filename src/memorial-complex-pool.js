const cap = 0x454d54;
const wing = 57.84;
const high = (u) => 14.33 - 0.00734 * (u - 21.7) ** 2;
const low = (u) => 8.63 + 0.408 * u - 0.0069 * u * u;
const summit = (u) => 18.73 - 0.071 * (54 - u) - 0.00555 * (54 - u) ** 2;

function arch(g, l, r, t, b, n, height, left, right) {
  const lower = (bottom, z) => (typeof bottom === "function" ? bottom(z) : bottom);
  const along = Math.ceil((r - l) / 10.2);
  for (let i = 0; i < n; i++) {
    const v = t + ((b - t) * i) / n,
      z = t + ((b - t) * (i + 1)) / n;
    const y = height(v),
      h = height(z);
    for (let j = 0; j < along; j++) {
      const a = l + ((r - l) * j) / along,
        u = l + ((r - l) * (j + 1)) / along;
      g.quad([a, v], [a, z], [u, z], [u, v], [y, h], [h, y], "roof");
    }
    if (left != null) {
      g.wall([l, v], [l, z], [lower(left, v), lower(left, z)], [h - 0.32, y - 0.32], "skin");
      g.wall([l, v], [l, z], [y - 0.32, h - 0.32], [h, y], cap);
    }
    if (right != null) {
      g.wall([r, z], [r, v], [lower(right, z), lower(right, v)], [y - 0.32, h - 0.32], "skin");
      g.wall([r, z], [r, v], [h - 0.32, y - 0.32], [y, h], cap);
    }
  }
}

function north(g) {
  const { side, run, wall, deck } = g;
  side([31.9, 0], [6.7, 0], 8.28, "base", -1.48, 4);
  wall([31.9, 0], [6.7, 0], 8.28, low(0), cap);
  for (const [x, r] of [
    [31.9, 40.48],
    [49.16, wing],
  ]) {
    side([x, -7.73], [x, x === 31.9 ? 0 : -5.67], 5.08);
    side([r, -7.73], [x, -7.73], 5.08);
    side([r, r === wing ? 0 : -5.67], [r, -7.73], 5.08);
    deck(x, -7.73, r, -5.67, 5.08);
  }
  side([49.16, -5.67], [40.48, -5.67], 5.08, "stone");
  run([wing, -5.67], [31.9, -5.67], 5.08, high(-5.67), "skin", 4);
  wall([31.9, -5.67], [31.9, 0], 5.08, 8.21, "base");
  wall([wing, 2.42], [wing, -5.67], 5.08, 8.21, "base");
  side([wing, 2.42], [wing, 0], 5.08);
  side([6.7, 0], [6.7, 2.6], 5.27);
  wall([6.7, 0], [6.7, 13.75], 5.27, 8.16, "stone");
  run([wing, 36], [wing, 31.8], 7.45, 8.21, "stone");
  arch(g, 31.9, wing, -5.67, 0, 3, high, 8.21, 8.21);
  arch(g, 31.9, wing, 0, 13.75, 6, high, low, 8.21);
  arch(g, 6.7, 31.9, 0, 13.75, 6, low, 8.16, null);
  wall([31.9, 13.75], [6.7, 13.75], low(13.75), high(13.75), cap);
  arch(g, 6.7, wing, 13.75, 36, 10, high, 5.27, 8.21);
  wall([6.7, 36], [8.3, 36], 10.24, high(36), "skin");
  wall([55.45, 36], [wing, 36], 7.45, high(36), "skin");
}

function towers(g) {
  const { side, run, wall, deck, stop } = g;
  side([6.7, 2.6], [-2.87, 2.6], 5.27);
  side([-2.87, 2.6], [-2.87, 10.4], 5.27, "stone");
  const drum = [
    [-2.87, 10.4],
    [-4.72, 11.97],
    [-5.64, 13.64],
    [-6.22, 15.91],
    [-6.19, 18.27],
    [-5.55, 20.47],
    [-4.52, 22.4],
    [-2.87, 23.9],
  ];
  for (let i = 1; i < drum.length; i++) {
    const a = drum[i - 1],
      b = drum[i];
    wall(a, b, -1.48, 1.52, "base");
    wall(a, b, 1.52, 5.3, "smoke");
    wall(a, b, 5.3, 7.14, "stone");
    wall(a, b, 7.14, 7.42, cap);
    stop(a, b);
  }
  g.cap(drum, 7.42);
  wall(drum[drum.length - 1], drum[0], 5.27, 7.42, "stone");
  side([-2.87, 23.9], [-2.87, 39.78], 5.27, "base", -1.48, 2);
  side([-2.87, 39.78], [1.11, 39.78], 5.27);
  deck(-2.87, 2.6, 6.7, 36, 5.27, "roof", 1, 4);
  deck(-2.87, 36, 1.11, 39.78, 5.27);

  const p = 70.92;
  side([p, 2.42], [wing, 2.42], 8.21, "base", -1.48, 2);
  const a = [p, 31.8],
    b = [p, 2.42];
  run(a, b, -1.48, 4.17, "base", 4);
  wall(a, [p, 28.88], 4.17, 6.47, "stone");
  run([p, 28.88], [p, 14.53], 4.17, 6.47, "smoke", 2);
  run([p, 14.53], b, 4.17, 6.47, "stone", 2);
  run(a, b, 6.47, 7.91, "stone", 4);
  wall(a, b, 7.91, 8.21, 0x7a766d);
  stop(a, b);
  deck(wing, 2.42, p, 31.8, 8.21, "roof", 2, 3);
  wall([wing, 31.8], a, 7.45, 8.21, "stone");
}

function bridgeLobby(g) {
  const { stop, wall, deck } = g;
  wall([6.7, 36], [1.11, 36], 5.27, 10.24, "skin");
  wall([1.11, 36], [1.11, 39.78], 5.27, 10.24, "stone");
  wall([1.11, 39.78], [1.11, 41.36], -1.48, 4.63, "stone");
  wall([1.11, 41.36], [1.11, 46.42], -0.06, 3.17, "entryB");
  wall([1.11, 41.36], [1.11, 46.42], 3.17, 4.63, "smoke");
  wall([1.11, 46.42], [1.11, 49.2], -1.48, 4.63, "stone");
  wall([1.11, 39.78], [1.11, 47.2], 4.63, 10.24, "smoke");
  wall([1.11, 47.2], [1.11, 49.2], 8.67, 10.24, "metal");
  stop([1.11, 39.78], [1.11, 49.2]);
  g.side([1.11, 49.2], [0.64, 49.2], 4.63);
  g.side([0.64, 49.2], [0.64, 51.24], 4.63);
  g.side([0.64, 51.24], [0.64, 59.6], 10.24, "stone");
  g.side([0.64, 59.6], [2.36, 59.6], 10.24);
  wall([0.64, 49.2], [0.64, 51.24], 8.67, 10.24, "metal");
  wall([1.11, 49.2], [0.64, 49.2], 8.67, 10.24, "metal");
  deck(1.11, 36, 8.3, 49.2, 10.24);
  deck(0.64, 49.2, 8.3, 54, 10.24);
  deck(0.64, 54, 2.36, 59.6, 10.24);
  deck(0.64, 49.2, 1.11, 51.24, 4.63, "metal");
}

function crown(g) {
  const { wall, run } = g;
  run([55.45, 36], [8.3, 36], high(36), summit(36), "skin", 6);
  arch(g, 8.3, 55.45, 36, 54, 8, summit, 10.24, 15.1);
  run([8.3, 54], [55.45, 54], 11.8, 18.4, "skin", 6);
  run([8.3, 54], [55.45, 54], 18.4, 18.73, cap);
  wall([55.45, 54], [55.45, 36], 7.45, 10.72, "skin");
  wall([55.45, 54], [55.45, 52.82], 10.72, 15.1, "skin");
  wall([55.45, 52.82], [55.45, 39.06], 10.72, 15.1, "identity");
  wall([55.45, 39.06], [55.45, 36], 10.72, 15.1, "skin");
}

export function swimplex(g) {
  north(g);
  towers(g);
  bridgeLobby(g);
  crown(g);
}
