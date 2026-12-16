export const coffeeAngle = 0.42;

export function coffeeBar(a, offset = 0) {
  const r = 9.6 + offset;
  return [42.7 - r * Math.cos(a), 29.53 - r * Math.sin(a)];
}

export const cafeTables = [
  [42.55, 20.85],
  [45.55, 20.85],
  [39.55, 24.49],
  [42.55, 24.49],
  [45.55, 24.49],
  [39.55, 28.13],
  [42.55, 28.13],
  [45.55, 28.13],
];
export const cafeStools = [
  ...Array.from({ length: 5 }, (_, i) => [41.72 + i * 1.24, 32.09, 0]),
  ...Array.from({ length: 7 }, (_, i) => [
    47.62,
    20.39 + i * 1.43,
    Math.PI / 2,
  ]),
];

const arc = (offset) =>
  Array.from({ length: 13 }, (_, i) => coffeeBar(i * 0.07, offset)).flat();

export const cafeWalls = [
  [-0.2, 1.05, 0.49, 0, [arc(0.47)]],
  [-0.2, 1.0, 0.06, 1, [[30.23, 29.47, 32.67, 29.47]]],
  [-0.2, 0.89, 0.65, 0, [[27.74, 22.84, 27.74, 24.88]]],
  [
    -0.2,
    0.89,
    0.23,
    0,
    [
      [26.753, 22.82, 26.753, 24.9],
      [28.727, 22.82, 28.727, 24.9],
    ],
  ],
  [
    -0.2,
    3.8,
    0.11,
    1,
    [arc(3.57), [...coffeeBar(0.84, 3.57), ...coffeeBar(0.84, 0.6)]],
  ],
  [-0.2, 1.04, 0.37, 0, [arc(3.14)]],
  [-0.2, 0.89, 1, 0, cafeTables.map(([u, v]) => [u, v, u, v])],
  [-0.2, 1.1, 0.27, 0, cafeStools.map(([u, v]) => [u, v, u, v])],
  [
    -0.2,
    1.1,
    0.31,
    0,
    [
      [41.33, 32.83, 47.07, 32.83],
      [48.31, 20, 48.31, 29.38],
    ],
  ],
];
