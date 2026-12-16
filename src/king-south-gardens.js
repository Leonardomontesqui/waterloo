// The oval meets two live 2.2 m wide path ribbons. Their intersections
// split the new paving into three islands at the same +19 mm grade.
const court = [
  [
    [19.71063, -8.53632], [18.22033, -9.76701], [16.55901, -10.53101], [15.83607, -10.63806],
    [15.90396, -1.52553], [28.58, -1.70956], [28.58, -3.68], [22.25065, -3.59353],
    [21.89162, -4.94202], [20.9552, -6.90065],
  ],
  [
    [11.39967, -9.76701], [9.90937, -8.53632], [8.6648, -6.90065], [7.72838, -4.94202],
    [7.31503, -3.38949], [2.96, -3.33], [2.96, 2.76], [7.37997, 2.71342],
    [7.72838, 4.02202], [8.6648, 5.98065], [9.90937, 7.61632], [11.39967, 8.84701],
    [13.06099, 9.61101], [13.78745, 9.71863], [13.72028, 0.70688], [3.44247, 0.85605],
    [3.410578, -1.344027], [13.703271, -1.493426], [13.63586, -10.61617], [13.06099, -10.53101],
  ],
  [
    [18.22033, 8.84701], [19.71063, 7.61632], [20.9552, 5.98065], [21.89162, 4.02202],
    [22.28184, 2.55637], [28.58, 2.49], [28.58, 0.49124], [15.92042, 0.67498],
    [15.98474, 9.27459], [15.98797, 9.6956], [16.55901, 9.61101],
  ],
];

function ironwork(mesh, iron, kit) {
  const { p, block } = kit;
  function pillar(x, z, wide) {
    const d = wide ? 0.55 : 0.38;
    const h = wide ? 3.22 : 2.39;
    block(x - d, z - d, x + d, z + d, -0.09, h, "brick", 0xf0dbc0, null);
    const w = d + 0.084;
    block(x - w, z - w, x + w, z + w, h, h + 0.19, "metal", 0xe8dbc1, 0xd5cab4);
    mesh.collision(p(x, z), p(x, z), d * 1.09);
  }
  for (const k of [-1, 1]) {
    const v = k * 4.02 - 0.54;
    const count = k < 0 ? 7 : 5;
    let start = p(31.13, v);
    pillar(31.13, v, true);
    const leaf = p(27.81, v + k * 0.17);
    iron.wall(start, leaf, 0.14, 3.23, "gate");
    mesh.collision(start, leaf, 0.083);
    for (let j = 1; j <= count; j++) {
      const z = v + k * j * 5.45;
      const end = p(31.13, z);
      const f = iron.face(start, end);
      f.bays(0.14, f.length - 0.14, 0.074, 1.94, 2, 1, "railing");
      mesh.collision(start, end, 0.066);
      pillar(31.13, z, false);
      start = end;
    }
  }
}

function flowerBed(mesh, iron, kit, x, z, width, length) {
  const { p, block } = kit;
  block(x, z, x + width, z + length, -0.08, 0.132, "stone", 0xccb998, "garden");
  const n = Math.round(length / 1.56);
  for (let i = 0; i < n; i++) {
    const y = z + i * length / n, next = y + length / n;
    const covered = ((i + 1) % 3) === 1 ? 0xffd6a1 : 0xf0c59e;
    iron.wall(p(x + 0.14, y), p(x + width - 0.14, next), 0.114, 0.86, "petunia", covered);
    iron.wall(p(x + 0.16, next), p(x + width - 0.16, y), 0.116, 0.768, "petunia", covered);
  }
}

export function sunGardens(mesh, iron, kit) {
  const { p, block } = kit;
  for (const shape of court) mesh.cap(shape.map(([x, z]) => p(x, z)), 0.019, "stone", 0xf1e5d9);
  for (const k of [-1, 1]) {
    flowerBed(mesh, iron, kit, 1.21, 10.28 * k - 4.55, 1.56, 9.1);
    flowerBed(mesh, iron, kit, 6.45, 10.53 * k - 2.97, 1.32, 5.94);
    flowerBed(mesh, iron, kit, 21.83, 9.01 * k - 2.33, 1.29, 4.66);
  }
  ironwork(mesh, iron, kit);
  const x = 25.58, z = -6.26;
  block(x - 0.32, z - 0.32, x + 0.32, z + 0.32, -0.08, 0.44, "base", null, "metal");
  block(x - 0.067, z - 0.067, x + 0.067, z + 0.067, 0.44, 15.58, "metal", null, "metal");
  mesh.collision(p(x, z), p(x, z), 0.27);
  const start = p(x, z), end = p(x - 1.74, z + 3.42);
  iron.quad(start, end, p(x - 1.87, z + 3.43), start, 13.41, 15.39, "flag");
}
