import { research, northfield, northfieldGrade } from "./ion-north-route.js";
import { nearest, railSection } from "./ion-north-track-mesh.js";

// Mast heads from the 2018 Lake Erie point cloud. The two false peaks
// above the tracks at Weber belong to the bridge deck.
const towers = [
  [384.21, -933.71, 7.35],
  [394.98, -975.5, 7.79],
  [409.53, -1016.45, 7.41],
  [...research.point(71.87), 7.53, research.deck],
  [...research.point(8.94), 7.47, research.deck],
  [471.64, -1160.54, 8.08],
  [488.3, -1197.17, 7.78],
  [503.51, -1223.35, 8.09],
  [526.31, -1256.3, 7.67],
  [555.72, -1296.74, 7.59],
  [592.03, -1345.77, 7.32],
  [630.25, -1397.37, 7.43],
  [662.99, -1441.36, 7.77],
  [695.76, -1485.51, 7.89],
  [731.1, -1531.6, 7.71],
  [764.0, -1571.84, 7.35],
  [794.56, -1605.27, 7.6],
  [829.74, -1640.82, 7.28],
  [866.93, -1674.48, 7.68],
  [912.63, -1713.25, 7.83],
  [959.68, -1752.36, 7.3],
  [1008.81, -1793.38, 7.28],
  [1057.58, -1833.98, 7.43],
  [1098.81, -1868.02, 7.5],
  [1135.28, -1899.59, 7.27],
  [1168.2, -1930.12, 7.28],
  [1198.07, -1963.95, 7.76],
  [1221.67, -1995.76, 7.39],
  [1260.44, -2057.59, 8.17],
  [1274.18, -2080.62, 7.69],
  [1293.57, -2115.47, 8.08],
  [1310.09, -2151.48, 8.2],
  [1323.98, -2188.7, 8.35],
  [1334.81, -2226.99, 8.2],
  [1342.49, -2265.52, 8.23],
  [1345.41, -2285.64, 8.29],
  [1347.28, -2305.44, 8.38],
  [1349.15, -2339.36, 8.31],
  [1350.76, -2379.26, 8.24],
  [1352.57, -2419.18, 8.33],
  [1354.26, -2446.52, 8.15],
  [1355.46, -2476.42, 7.21],
  [1356.83, -2516.11, 8.41],
  [...northfield.point(70.6), 7.94, northfield.deck],
  [...northfield.point(8.13), 7.88, northfield.deck],
  [
    ...northfield.point(-14.05, -0.98),
    8.14,
    0.13 + (northfieldGrade(-14.05) * 0.106) / 0.118,
  ],
  [
    ...northfield.point(-24.95, 0.15),
    7.72,
    0.13 + (northfieldGrade(-24.95) * 0.106) / 0.118,
  ],
  [1365.54, -2660.69, 8.05, 0.024],
  [1396.63, -2664.4, 7.85],
  [1418.56, -2664.64, 8.18],
  [1465.46, -2664.3, 8.09],
  [1509.28, -2662.49, 8.31],
  [1557.14, -2660.36, 8.37],
  [1602.36, -2661.11, 7.69],
  [1673.52, -2662.46, 7.76],
  [1721.6, -2663.28, 7.73],
  [1771.61, -2663.33, 7.68],
  [1821.71, -2663.06, 7.21],
  [1871.66, -2662.83, 8.28],
  [1931.97, -2664.41, 7.66],
  [1984.86, -2662.53, 7.01],
  [2048.97, -2662.01, 8.4],
  [2112.92, -2661.52, 8.31],
  [2177.11, -2661.09, 8.43],
  [2221.9, -2661.87, 7.9],
  [2267.91, -2665.18, 8.27],
  [2282.95, -2661.48, 7.98],
  [2299.75, -2636.2, 7.42],
  [2302.98, -2621.67, 8.05],
  [2311.52, -2584.88, 8.18],
  [2325.87, -2522.53, 8.43],
  [2340.38, -2460.13, 8.02],
  [2354.74, -2397.69, 7.86],
  [2368.53, -2339.67, 7.92],
  [2383.13, -2318.15, 8.21],
  [2411.23, -2288.88, 8.19],
];

function raised([x, y, z], h) {
  return [x, y + h, z];
}

// Three sides keep a thin wire visible from both platforms, including
// the view straight up through the front window.
function wire(mesh, a, c, diameter, color, fine = false) {
  const dx = c[0] - a[0],
    dy = c[1] - a[1],
    dz = c[2] - a[2];
  const span = Math.hypot(dx, dz),
    length = Math.hypot(span, dy);
  const x = span ? dz / span : 1;
  const z = span ? -dx / span : 0;
  const point = (u, v) => {
    const w = v / length;
    const tx = diameter * (x * u + z * dy * w);
    const ty = diameter * span * w;
    const tz = diameter * (z * u - x * dy * w);
    return [a, c].map(([p, q, r]) => [p + tx, q + ty, r + tz]);
  };
  const side = ([p, q], [r, s]) => mesh.quad(p, r, s, q, color, fine);
  const one = point(0, 0.58),
    two = point(-0.5, -0.29),
    three = point(0.5, -0.29);
  side(one, two);
  side(two, three);
  side(three, one);
}

function mast(b, mesh, lines, [x, z, height, fixed], index) {
  const ends = lines.map((line, i) => {
    const d =
      x > 2240
        ? nearest(line, x, z, line.start + 88, line.king)
        : nearest(line, x, z);
    const row = railSection(line, d);
    const contact = row.at((i + index) % 2 ? 0.08 : -0.08, 5.71);
    return { d, contact, line: row.p, high: raised(contact, 0.66) };
  });
  if (fixed === undefined) {
    x = (ends[0].line.x + ends[1].line.x) / 2;
    z = (ends[0].line.z + ends[1].line.z) / 2;
  }
  const y = fixed ?? 0;
  const top = height + Math.min(0, ends[0].line.y);
  b.pole(x, (y + top + 0.21) / 2, z, 0.23, top - y - 0.21, 0x646966);
  b.pole(x, y + 0.19, z, 0.49, 0.494, 0xa7a193);
  b.pole(x, y + 0.453, z, 0.332, 0.06, 0x3a3e40);
  b.walls.between(y - 0.35, top).add([x, z], [x, z], 0.2);
  for (const end of ends) {
    const head = raised(end.high, 0.16);
    const tip = [
      head[0] + 0.13 * (head[0] - x),
      head[1],
      head[2] + 0.13 * (head[2] - z),
    ];
    wire(mesh, [x, head[1], z], tip, 0.09, 0x696d6a);
    wire(mesh, [x, top - 0.12, z], head, 0.048, 0x474948);
    wire(mesh, end.contact, head, 0.042, 0x454341, true);
    wire(
      mesh,
      raised(head, -0.28),
      raised(head, -0.067),
      0.104,
      0x563f33,
      true,
    );
  }
  return ends;
}

function span(mesh, line, a, c) {
  const n = Math.max(2, Math.ceil((a.d - c.d) / 8));
  const sag = Math.min(0.31, 0.0048 * (a.d - c.d));
  let prev = a;
  for (let j = 1; j <= n; j++) {
    const t = j / n;
    let next = c;
    if (j < n) {
      const d = a.d + (c.d - a.d) * t;
      const p = line.sample(d);
      const contact = [p.x, p.y + 5.71, p.z];
      const high = raised(contact, 0.66 - sag * 4 * t * (1 - t));
      wire(mesh, contact, high, 0.019, 0x3f3e3b, true);
      next = { contact, high };
    }
    wire(mesh, prev.contact, next.contact, 0.028, 0x302a27);
    wire(mesh, prev.high, next.high, 0.022, 0x473e36, true);
    prev = next;
  }
}

export function northWire(b, lines, mesh, anchors) {
  let prev = anchors.map((p) => ({
    d: 0,
    contact: raised(p, -0.82),
    high: raised(p, -0.16),
  }));
  function join(next) {
    for (let i = 0; i < 2; i++) span(mesh, lines[i], prev[i], next[i]);
    prev = next;
  }
  towers.forEach((p, i) => join(mast(b, mesh, lines, p, i)));
  // The guideway through King is already in the city street tiles. The
  // terminal model supplies both wires from these measured ends onward.
  join(
    lines.map((line, i) => {
      const [x, z] = i ? [2410.286, -2285.429] : [2414.771, -2286.75];
      return {
        d: nearest(line, x, z, line.start + 88, line.king),
        contact: [x, 5.499, z],
        high: [x, 6.4345, z],
      };
    }),
  );
}
