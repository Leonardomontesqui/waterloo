// "Nuts" by Ted Fullerton, 2017. A small bronze squirrel sits on the end of
// one Harvest Table and a much larger acorn on the other, facing each other
// across the path. Sizes and the choice of ends are estimates.
const bronze = 0x6a4f33,
  dark = 0x4a3724,
  light = 0x8a6a45;
const top = -6.68;
export const nuts = {
  squirrel: [454.57, 923.15],
  acorn: [455.6, 934.55],
};

export function parkNuts(b, t) {
  const m = t.painted;
  {
    // Sitting up on its haunches with the tail curled over its back.
    const [x, z] = nuts.squirrel;
    const box = (u, y, v, w, h, d, c, rx = 0) =>
      b.box(x + u, top + y, z + v, w, h, d, c, 0, rx, 0, m);
    box(0, 0.02, 0, 0.3, 0.04, 0.4, dark);
    box(0, 0.13, -0.03, 0.2, 0.18, 0.24, bronze);
    box(0, 0.27, 0.01, 0.17, 0.2, 0.17, bronze, 0.3);
    box(0, 0.42, 0.07, 0.13, 0.12, 0.15, bronze);
    box(0, 0.4, 0.16, 0.07, 0.06, 0.06, light);
    for (const s of [-1, 1]) {
      box(s * 0.045, 0.5, 0.04, 0.035, 0.06, 0.025, bronze);
      box(s * 0.11, 0.07, 0.05, 0.06, 0.1, 0.16, bronze);
      box(s * 0.06, 0.28, 0.11, 0.04, 0.04, 0.1, light, 0.5);
    }
    box(0, 0.2, -0.17, 0.11, 0.3, 0.09, bronze, -0.25);
    box(0, 0.42, -0.18, 0.12, 0.2, 0.1, light, 0.2);
    box(0, 0.54, -0.12, 0.11, 0.1, 0.14, bronze, 0.7);
  }
  {
    // Smooth nut below a wider, darker cup and a short stalk.
    const [x, z] = nuts.acorn;
    const ring = (y, d, h, c) => b.pole(x, top + y, z, d, h, c, 0, 0, 0, m);
    ring(0.02, 0.5, 0.04, dark);
    for (const [y, d] of [
      [0.08, 0.22],
      [0.17, 0.42],
      [0.28, 0.56],
      [0.4, 0.64],
      [0.52, 0.66],
    ])
      ring(y, d, 0.13, light);
    ring(0.66, 0.76, 0.16, dark);
    ring(0.79, 0.62, 0.11, dark);
    ring(0.88, 0.4, 0.08, dark);
    ring(0.97, 0.07, 0.12, bronze);
  }
}
