const column = 0x494d56;
const edge = 0xd1d3d4;

export const radial = (r, s) => (a, radius) => [
  r + Math.sin(a) * radius,
  s - Math.cos(a) * radius,
];

export const circle = radial(-100.63, 115.56);

export function arc(point, radius, start, end, n) {
  const line = [];
  for (let i = 0; i <= n; i++)
    line.push(point(start + ((end - start) * i) / n, radius));
  return line;
}

function canopy(g, point, near, far, start, end, high, columns, main) {
  const n = 12;
  const inside = arc(point, near, start, end, n);
  const outside = arc(point, far, start, end, n);
  const lower = high - 0.42;
  function fascia(a, b) {
    const f = g.face(a, b);
    f.panel(0, f.length, lower, high - 0.063, "steel");
    f.panel(0, f.length, high - 0.063, high, column);
  }
  for (let i = 0; i < n; i++) {
    const a = inside[i],
      b = inside[i + 1],
      c = outside[i + 1],
      d = outside[i];
    fascia(a, b);
    fascia(c, d);
    g.quad(a, b, c, d, high, high, main ? 0xe9e9e3 : "roof");
    g.quad(a, d, c, b, lower, lower, i % 3 === 1 ? "soffit" : 0xd0cec6);
  }
  fascia(outside[0], inside[0]);
  fascia(inside[n], outside[n]);
  for (const [distance, angle] of columns) {
    for (const delta of [-0.116, 0.116]) {
      const [r, s] = point(angle + delta / distance, distance);
      g.post(r, s, 0.019, lower, 0.095, main ? column : 0xbfc0c4, true);
    }
    const [r, s] = point(angle, distance);
    g.post(r, s, 0.018, 0.25, 0.29, "stone", true);
    g.post(r, s, lower - 0.12, lower - 0.01, 0.31, column);
  }
}

function mainDoors(g) {
  const arcPoint = radial(-96.44, 95.12);
  const lip = arc(arcPoint, 2.47, Math.PI * 1.33, Math.PI * 0.45, 9);
  const doors = (f, y) => {
    f.panel(0, f.length, y, 2.48, "doors");
    f.panel(0, f.length, 2.48, 3.43, "sign");
    f.box(
      f.length / 2 - 0.19,
      f.length / 2 + 0.19,
      2.4,
      2.49,
      0,
      0.073,
      0x212629,
    );
  };
  const glass = (f, y, top) => {
    f.panel(0, f.length, y, 2.48, "mirror");
    f.panel(0, f.length, 2.48, top, "steel");
  };
  const line = lip.filter((_, i) => i !== 3 && i !== 4 && i !== 5);
  line[2].push(doors);
  g.block(
    [
      [-103.93, 84.23, "glass"],
      [-103.88, 92.09, "lobby"],
      [-101.66, 95.15, "lobby"],
      ...line,
      [-92.82, 95.37, "doors"],
      [-91.93, 92.2, "glass"],
      [-94.94, 84.86],
    ],
    -0.04,
    3.43,
    glass,
  );
  const overhang = arc(arcPoint, 3.37, Math.PI * 1.39, Math.PI * 0.43, 13);
  g.block(
    [
      [-105.05, 85.69],
      [-104.44, 94.41],
      [-101.66, 96.19],
      ...overhang,
      [-90.76, 94.04],
      [-91.07, 84.43],
    ],
    3.43,
    3.91,
    column,
    "copper",
  );
  const inside = arc(arcPoint, 2.06, Math.PI * 1.39, Math.PI * 0.43, 13);
  for (let i = 0; i < overhang.length - 1; i++) {
    g.quad(
      overhang[i],
      inside[i],
      inside[i + 1],
      overhang[i + 1],
      3.43,
      3.43,
      0xc0bebe,
    );
  }
  const ribs = [
    [-101.11, 85.56],
    [-98.37, 85.76],
    [-95.97, 86.68],
    [-93.79, 87.82],
  ];
  const brim = [
    [-96.89, 98.45],
    [-94.44, 98.22],
    [-92.31, 97.33],
    [-91.12, 95.77],
  ];
  for (let i = 0; i < 3; i++) {
    g.quad(brim[i], brim[i + 1], ribs[i + 1], ribs[i], 4.07, 5.83, "copper");
    g.face(brim[i], brim[i + 1]).panel(
      0,
      Math.hypot(brim[i][0] - brim[i + 1][0], brim[i][1] - brim[i + 1][1]),
      3.91,
      4.07,
      column,
    );
  }
  g.quad(ribs[0], brim[0], brim[0], ribs[0], 3.91, [4.07, 5.83], "steel");
  g.quad(brim[3], ribs[3], ribs[3], brim[3], 3.91, [5.83, 4.07], "steel");
}

function flag(g) {
  const [r, s] = circle(0, 0);
  g.post(r, s, 0.018, 0.36, 0.69, "stone", true, 16);
  g.post(r, s, 0.36, 13.08, 0.068, "steel");
  g.post(r, s, 13.08, 13.21, 0.092, 0xb19457);
  const a = [r, s - 0.009],
    b = [r - 2.41, s - 0.359];
  const c = [r, s + 0.009],
    d = [r - 2.41, s - 0.341];
  g.quad(a, b, b, a, [11.66, 11.56], [12.79, 12.89], "canada");
  g.quad(d, c, c, d, [11.56, 11.66], [12.89, 12.79], "canada");
  for (const a of [-1, 1]) {
    const a0 = a * 0.74,
      a1 = a * 2.91;
    const bed = [
      ...arc(circle, 4.74, a0, a1, 13),
      ...arc(circle, 7.33, a1, a0, 13),
    ];
    g.cap(bed, 0.032, "mulch");
  }
}

export function hospitalEntrances(g) {
  mainDoors(g);
  flag(g);
  canopy(
    g,
    circle,
    8.17,
    17.08,
    -0.223,
    0.792,
    5.08,
    [
      [8.38, -0.145],
      [8.38, 0.347],
      [8.38, 0.716],
      [16.92, -0.18],
      [16.92, 0.395],
    ],
    true,
  );
  const emergency = radial(-25.39, 104.84);
  canopy(
    g,
    emergency,
    12.9,
    23.29,
    -1.08,
    -0.457,
    5.19,
    [
      [13.48, -1.023],
      [13.48, -0.514],
      [22.98, -0.98],
      [22.98, -0.49],
    ],
    false,
  );
  const front = g.face(emergency(-0.98, 12.84), emergency(-0.55, 12.84));
  front.panel(0, front.length, 4.53, 5.14, "letters");
  for (const [r, s, style] of [
    [-16.07, 88.83, "emergency"],
    [-16.7, 148.39, "directory"],
  ]) {
    const f = g.face([r - 1.19, s - 0.22], [r + 1.19, s + 0.22]);
    f.box(0, f.length, 0.16, 4.24, -0.16, 0.16, style, 0x384950);
    f.panel(f.length, 0, 0.16, 4.24, style + "Back", -0.16);
    f.stop(0, f.length, 0, 0.18, -0.1, 4.24);
    for (const u of [0.32, f.length - 0.32])
      f.box(u - 0.09, u + 0.09, 0, 0.16, -0.074, 0.073, column, column, true);
  }
  const kiosk = g.face([-102.73, 130.8], [-102.73, 130.03]);
  kiosk.box(0, 0.77, 0.012, 1.47, -0.18, 0.17, column, 0x434c51, true);
  kiosk.box(0, 0.77, 1.474, 2.38, -0.12, 0.11, "pay", edge, true);
  kiosk.stop(0, 0.77, 0, 0.18, -0.1, 2.38);
}
