const front = -4.31,
  north = 74.92,
  south = 135.28;
const roof = 5.69,
  trim = 0xebe6dc,
  night = 0x141922;
const units = [
  [north, 83.66, "dentist", true],
  [83.66, 93.86, "pilates", true],
  [93.86, 99.83, "education", true],
  [99.83, 105.42, "nails", true],
  [105.42, 110.86, "pizza", false],
  [110.86, 116.9, "hyderabad", true],
  [116.9, 122.64, "easy", false],
  [122.64, 128.14, "cafe", true],
  [128.14, south, "marquee", false],
];
function awning(g, f, l, r) {
  const a = f.point(l, 1.03),
    b = f.point(r, 1.03),
    c = f.point(r),
    d = f.point(l);
  g.quad(a, b, c, d, 3.05, 4.36, "fabric");
  g.quad(b, a, d, c, 3.05, 4.36, night);
  f.panel(l, r, 2.94, 3.05, night, 1.03);
}
function lamp(f, l, r, skin) {
  const m = (l + r) / 2;
  f.panel(l, r, -0.06, 0.44, "slab");
  f.panel(l, r, 0.44, 2.53, skin);
  f.panel(l, m - 0.21, 2.53, 3.24, skin);
  f.panel(m - 0.21, m + 0.21, 2.53, 3.24, "doorLamp");
  f.panel(m + 0.21, r, 2.53, 3.24, skin);
  f.panel(l, r, 3.24, 4.36, skin);
}
function shops(g) {
  const { wall, stop, face } = g;
  for (const [i, [t, b, name, canopy]] of units.entries()) {
    const f = face([front, b], [front, t]);
    const d = f.length,
      m = name === "marquee" ? 0.96 : name === "pilates" ? 1.06 : 0.68;
    const skin = name === "cafe" ? "rock" : name === "easy" || name === "marquee" ? "solid" : "cream";
    if (i === units.length - 1) lamp(f, 0, m, skin);
    else f.panel(0, m, -0.06, 4.36, skin);
    lamp(f, d - m, d, skin);
    const opening = name === "marquee" ? "narrow" : name === "cafe" ? "cafe" : "shop";
    if (name === "pilates" || name === "dentist") {
      const split = d * 0.5 - 0.25;
      f.panel(m, split, -0.045, 3.14, name === "pilates" ? "narrow" : "frost", -0.175);
      f.panel(split, d - m, -0.045, 3.14, opening, -0.175);
    } else f.panel(m, d - m, -0.045, 3.14, opening, -0.175, [0xe5e1d9, 0xdff3fc, 0xffffff][i % 3]);
    f.panel(m, d - m, 3.14, 4.36, "cream", -0.175);
    wall(f.point(m), f.point(m, -0.175), -0.06, 4.36, 0xad9e87);
    wall(f.point(d - m, -0.175), f.point(d - m), -0.06, 4.36, 0xad9e87);
    f.deck(m, d - m, 0, -0.175, 4.36, 0xa39784);
    f.panel(0, d, 4.36, 6.15, name === "cafe" ? "rock" : name);
    if (canopy) awning(g, f, m - 0.12, d - m + 0.12);
    stop([front, t], [front, b], 6.15);
  }
  const f = face([front, 0], [front, -1]);
  let previous = north;
  for (const [a, b] of [
    [north, 82.58],
    [84.99, 92.2],
    [94.48, 101.31],
    [106.08, 112.81],
    [117.8, 124.34],
    [128.45, south],
  ]) {
    f.panel(-b, -a, 6.15, 6.91, a > 115 ? "solid" : "cream");
    f.panel(-b, -a, 6.91, 7.04, trim);
    f.box(-b - 0.55, -a + 0.55, 7.04, 7.19, -2.98, 0.95, trim, 0xddd3bf, true);
    f.panel(-a, -b, 6.15, 7.04, "cream", -2.14);
    wall(f.point(-a), f.point(-a, -2.14), 6.15, 7.04, "solid");
    wall(f.point(-b, -2.14), f.point(-b), 6.15, 7.04, "solid");
    if (previous < a) f.box(-a, -previous, 6.15, 6.245, -2.14, 0.08, trim, 0xbfb9ac, true);
    previous = b;
  }
  f.panel(-north, -south, roof, 6.15, "cream", -2.14);
}
function courtyard(g) {
  const { wall, stop, face } = g;
  for (const [l, r, skin] of [
    [-32.31, -25.36, "solid"],
    [-25.36, -14.49, "cream"],
    [-14.49, -7.63, "marquee"],
    [-7.63, front, "solid"],
  ]) {
    const f = face([l, south], [r, south]),
      w = f.length;
    if (r === front) f.panel(0, w, -0.06, 4.11, "solid");
    else {
      for (const [a, b] of [
        [0, 0.76],
        [w - 0.76, w],
      ])
        f.panel(a, b, -0.06, 4.11, skin === "marquee" ? "solid" : skin);
      f.bays(0.76, w - 0.76, 0, 3.09, w > 8 ? 2 : 1, 1, l < -30 ? "shop" : "narrow");
      f.panel(0.76, w - 0.76, 3.09, 4.11, "cream");
    }
    f.panel(0, w, 4.11, 6.15, skin);
    if (skin !== "cream" && r !== front) {
      const end = skin === "marquee" ? front - 2.14 - l : w;
      f.panel(0, end, 6.15, 7.04, "solid");
      wall(f.point(0, -1.97), f.point(0), 6.15, 7.04, "solid");
      if (end === w) wall(f.point(w), f.point(w, -1.97), 6.15, 7.04, "solid");
      f.panel(end, 0, 6.15, 7.04, "cream", -1.97);
      f.box(-0.43, w + 0.34, 7.04, 7.19, -2.37, 0.75, trim, 0xd8ccb6, true);
    } else if (skin === "cream") f.box(0, w, 6.15, 6.245, -0.21, 0.08, trim, 0xbfb9ac, true);
    stop([l, south], [r, south]);
  }
  wall([front - 2.14, south - 0.21], [-32.16, south - 0.21], roof, 6.15, 0xa3978e);
}
function rear(g) {
  const points = [
    [front, north],
    [-25.93, north],
    [-25.93, 96.12],
    [-28.91, 96.12],
    [-28.91, 105.31],
    [-25.93, 105.31],
    [-25.93, 116.67],
    [-31.83, 116.67],
    [-31.83, 128.26],
    [-32.31, 128.26],
    [-32.31, south],
  ];
  for (let j = 1; j < points.length; j++) {
    const a = points[j - 1],
      b = points[j];
    const f = g.face(a, b),
      n = Math.ceil(f.length / 5.6);
    if ([2, 4, 6, 8, 10].includes(j)) {
      const center = f.length * 0.42;
      f.panel(0, center - 0.72, -0.06, 2.43, "slab");
      f.panel(center - 0.72, center + 0.72, -0.06, 2.43, "service");
      f.panel(center + 0.72, f.length, -0.06, 2.43, "slab");
    } else f.bays(0, f.length, -0.06, 2.43, n, 1, "slab");
    f.bays(0, f.length, 2.43, 6.06, n, 1, "stucco");
    f.panel(0, f.length, 6.06, 6.15, trim);
    const shift = Math.sign(b[0] - a[0]) * 0.15;
    const from = j === 1 ? 2.14 : shift;
    f.panel(f.length + shift, from, roof, 6.15, 0x98968f, -0.15);
    f.deck(from, f.length + shift, -0.15, 0, 6.15, trim);
    g.stop(a, b, 6.14);
  }
  g.deck(-25.93, north, front - 2.14, south, roof, "roof", 3, 8);
  g.deck(-28.91, 96.12, -25.93, 105.31, roof, "roof");
  g.deck(-31.83, 116.67, -25.93, south, roof, "roof", 1, 3);
  g.deck(-32.31, 128.26, -31.83, south, roof, "roof");
  for (const v of [79.53, 86.67, 95.28, 103.77, 114.39, 122.37, 129.11])
    g.unit(-14.06, v, roof, 2.77, 1.78, 1.17);
  for (const v of [103.79, 114.2, 121.55]) g.unit(-20.88, v, roof, 1.67, 1.82, 0.92);
}
export function shopRow(g) {
  shops(g);
  courtyard(g);
  rear(g);
}
