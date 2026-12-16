import { entranceSteps, entranceSpan } from "./memorial-complex-grade.js";

const ink = 0x353d43;
const steel = 0xaeb3b1;
const wall = [
  [70.92, 31.8],
  [72.02, 31.8],
  [73.1, 34.6],
  [73.75, 37.5],
  [74.12, 40.15],
  [74.29, 42.3],
  [74.32, 45.95],
  [74.1, 48.12],
];
const wing = [
  [74.1, 48.12],
  [75.95, 52.68],
  [78.41, 57.22],
  [82, 61.15],
  [86.52, 64.34],
  [86.52, 67.09],
];

function facade(g) {
  for (let i = 1; i < wall.length; i++) {
    const a = wall[i],
      b = wall[i - 1];

    const skin = i >= 5 ? "entry" + (7 - i) : "smoke";
    g.wall(a, b, -1.35, 0.27, "cement");
    if (i === 6) {
      const f = g.face(a, b);
      f.panel(0, 0.75, 0.27, 3.5, "sidelight");
      f.panel(0.75, f.length - 0.75, 0.27, 3.5, skin);
      f.panel(f.length - 0.75, f.length, 0.27, 3.5, "sidelight");
    } else g.wall(a, b, 0.27, 3.5, skin);
    g.stop(a, b);
    g.wall(a, b, 3.5, 7.17, "blue");
    g.wall(a, b, 7.17, 7.53, ink);
  }
  for (let i = 1; i < wing.length; i++) {
    const a = wing[i],
      b = wing[i - 1];
    g.wall(a, b, -1.48, 0.73, "cement");
    g.wall(a, b, 0.73, 7.17, "court");
    g.wall(a, b, 7.17, 7.45, ink);
    g.stop(a, b);
  }
  g.cap(
    [
      [57.84, 31.8],
      [57.84, 36],
      [55.45, 36],
      [55.45, 54],
      [64.24, 54],
      [64.24, 67.09],
      ...wing.slice(1).reverse(),
      ...wall.slice().reverse(),
    ],
    7.45,
  );

  g.wall([64.24, 67.09], [76.22, 67.09], 5.89, 7.45, "base");
  g.wall([64.24, 54], [55.45, 54], 7.45, 8.15, "stone");
  const ring = [];
  for (let i = 0; i <= 10; i++) {
    const a = (Math.PI * i) / 10;
    ring.push([57.84 + 4.85 * Math.sin(a), 31 + 4.96 * Math.cos(a)]);
    if (i) {
      g.wall(ring[i - 1], ring[i], 7.45, 9.91, "metal");
      g.wall(ring[i - 1], ring[i], 9.91, 10.11, ink);
    }
  }
  g.cap(ring, 10.11, 0x73878b);
}

function poles(g) {
  for (let [v, skin, drift] of [
    [35, "ontario", 0.31],
    [42.3, "canada", 0.78],
    [49.62, "city", 1.42],
  ]) {
    const x = 77.62;
    g.block(x - 0.065, v - 0.065, x + 0.065, v + 0.065, 0.28, 9.44, steel, steel);
    g.block(x - 0.16, v - 0.16, x + 0.16, v + 0.16, 0.26, 0.51, 0x696f72, 0x808480);
    g.stop([x, v], [x, v], 9.44, 0.148);
    const points = [0, 0.14, -0.07, 0.1].map((fold, i) => [
      x + fold + drift * i * 0.31,
      v + 0.065 + i * (0.67 - 0.11 * drift),
    ]);
    for (let i = 0; i < 3; i++) {
      const a = points[i],
        b = points[i + 1];
      const y = 8.06 - i * i * 0.097,
        h = 8.06 - (i + 1) ** 2 * 0.097;
      g.wall(a, b, [y, h], [h + 1.18, y + 1.18], skin + i);
      g.wall(b, a, [h, y], [y + 1.18, h + 1.18], skin + (2 - i));
    }
  }
}

function stairs(g) {
  const [front, back] = entranceSpan;
  for (const [x, end, height] of entranceSteps) {
    const a = [x, back],
      b = [x, front],
      c = [end, front],
      d = [end, back];
    g.quad(a, d, c, b, height, height, "tread");
    g.wall(d, c, height - 0.118, height, "cement");
    g.wall(a, d, [height - 0.018, height - 0.118], height, "cement");
    g.wall(c, b, [height - 0.118, height - 0.018], height, "cement");
  }
  for (const z of [32.4, 39.88, 46.25, 50]) {
    const a = [78.018, z],
      b = [79.54, z];
    g.rail(a, b, 1.23, 0.94, steel);
    g.stop(a, b, 1.23, 0.045);
  }
}

export function mainEntrance(g) {
  facade(g);
  const inner = [...wall.slice(1), [75.362, 51.23]];
  const outer = inner.map(([x, z], i) => [x + (i === inner.length - 1 ? 1.87 : 2.92), z]);
  for (let i = 1; i < inner.length; i++) {
    g.quad(inner[i - 1], inner[i], outer[i], outer[i - 1], 3.78, 3.78, "roof");
    g.quad(outer[i - 1], outer[i], inner[i], inner[i - 1], 3.46, 3.46, 0xc9c9c4);
    g.wall(outer[i], outer[i - 1], 3.46, 3.78, "metal");
  }
  g.wall(outer[0], inner[0], 3.46, 3.78, "metal");
  g.wall(inner.at(-1), outer.at(-1), 3.46, 3.78, "metal");
  poles(g);
  stairs(g);
}
