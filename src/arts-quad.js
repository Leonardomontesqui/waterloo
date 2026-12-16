import * as T from "three";
import { PI, textures as t, canvas } from "./build";
import { rise } from "./arts-grade.js";
import { southBanks } from "./south-grade.js";
import { surveySurface } from "./survey-surface.js";
import { halves } from "./paving.js";
import { offsetLine } from "./ring-paving.js";
import { axes } from "./plan";
import {
  apronSections,
  bank,
  stations,
  tread,
  quadY,
  survey,
  lip,
  pit,
} from "./quad-floor";
const graphite = 0x232326,
  porcelain = 0xe3ddce,
  mustard = 0xf7b820,
  cedar = 0xa25333;
export function libraryGarden(data) {
  data.lights = data.lights.filter(([x, z]) => x !== 116.82 || z !== 245.44);
  data.benches = data.benches.filter(
    ([x, z]) => x < 25 || x > 123 || z < 170 || z > 257,
  );
  // The trees lining the west service drive and the two clusters at the front.
  data.trees.push(
    [41.19, 220.267, 1, 0.745, 0.94],
    [50.64, 219.984, 0, 0.619, 0.31],
    [54.463, 219.788, 0, 0.553, 2.18],
    [69.883, 220.665, 0, 0.651, 2.46],
    [73.801, 219.894, 1, 0.658, 1.74],
    [79.442, 220.24, 0, 0.736, 0.7],
    [84.963, 218.802, 0, 0.807, 2.221],
    [89.791, 215.731, 1, 0.75, -0.79],
    [92.512, 211.884, 0, 0.762, -1.882],
    [93.67, 199.45, 0, 0.684, -1.87],
    [92.718, 196.554, 1, 0.782, 0.592],
    [96.347, 178.149, 2, 0.781, 2.497],
    [91.33, 171.493, 2, 1.084, 0.11],
    [88.35, 159.997, 2, 0.728, 2.35],
    [77.573, 153.991, 2, 0.687, 1.46],
    [47.53, 152.404, 2, 1.102, 1.675],
    [41.774, 157.833, 2, 0.913, 0.927],
    [32.711, 161.416, 2, 0.682, 2.022],
    [27.499, 192.927, 0, 0.761, 0.18],
    [28.557, 183.988, 0, 0.591, 2.1],
    [31.558, 167.248, 1, 0.831, 1.5],
    [14.73, 183.582, 0, 0.565, -0.67],
    [11.427, 171.269, 1, 0.584, -1.275],
    [5.643, 184.522, 0, 0.463, 0.307],
    [9.642, 187.362, 0, 0.568, 0.582],
    [17.139, 193.061, 1, 0.728, 0.643],
    [28.673, 202.426, 0, 0.836, 1.473],
    [32.418, 210.179, 1, 0.769, 0.82],
    [17.44, 167.74, 0, 1.016, 1.454],
    [12.661, 178.551, 1, 0.871, 1.739],
    [106.181, 217.185, 0, 0.535, 0.92],
    [101.526, 213.56, 1, 0.59, -1.54],
    [118.625, 210.872, 0, 0.631, 2.18],
    [121.463, 217.112, 1, 0.667, 1.653],
    [127.528, 232.616, 0, 0.589, 2.26],
    [128.239, 237.81, 1, 0.441, 1.47],
    [55.248, 236.935, 1, 0.318, 0.388],
    [65.772, 237.098, 0, 0.344, 1.64],
    [54.811, 250.16, 0, 0.339, -2.21],
    [64.906, 250.466, 1, 0.325, 1.776],
    [61.128, 256.64, 0, 0.42, 0.218],
    [49.624, 262.62, 1, 0.385, 1.59],
    [43.825, 267.121, 0, 0.286, 2.418],
    [58.29, 263.154, 1, 0.35, 1.328],
    [78.534, 235.491, 0, 0.315, -0.322],
    // Clear the timber slats of the third uphill table.
    [74.854, 244.868, 0, 0.367, 0.74],
    [72.708, 254.594, 0, 0.371, 1.36],
    [86.223, 239.491, 1, 0.34, 1.48],
    [82.697, 249.394, 0, 0.358, 1.384],
    [80.591, 257.076, 0, 0.366, -1.74],
  );
}
function heightFace(b, pts, material) {
  b.face(
    pts,
    material,
    pts.map(([x, , z]) => [x, z]),
    [0, 2, 1, 0, 3, 2],
  );
}
function banks(b) {
  const path = t.path;
  const steps = t.quartz;
  function join(a, d, lo, hi, y, h, m = path) {
    heightFace(
      b,
      [
        [a[0], y, lo],
        [a[1], h, lo],
        [d[1], h, hi],
        [d[0], y, hi],
      ],
      m,
    );
  }
  const apron = (l, n, r, s, m) => {
    const corners = [
      [l, n],
      [r, n],
      [r, s],
      [l, s],
    ];
    heightFace(
      b,
      corners.map(([x, z]) => [x, quadY(x, z), z]),
      m,
    );
  };
  const sections = apronSections;
  const profiles = [216, 217.71, 219.42, 221.13, 222.84, 224.48, 228.35];
  for (let i = 1; i < sections.length; i++)
    for (let j = 1; j < profiles.length; j++) {
      const l = sections[i - 1],
        r = sections[i],
        n = profiles[j - 1],
        s = profiles[j];
      const surface =
        l < 18.776 || (l > 30 && n < 224.48)
          ? t.grass
          : l < 30.82
            ? t.road
            : t.pavers;
      apron(l, n, r, s, surface);
    }
  const station = ([z, ...row]) => [
    12,
    21.5,
    30.82,
    ...stations([z, ...row]),
    57.89,
  ];
  const h = [
    0,
    pit,
    pit,
    pit,
    tread(1),
    tread(2),
    tread(3),
    tread(3),
    tread(4),
    tread(5),
    tread(6),
    tread(6),
    tread(7),
    tread(8),
    lip,
    lip,
  ];
  for (let j = 1; j < bank.length; j++) {
    const a = bank[j - 1],
      d = bank[j],
      n = a[0],
      s = d[0],
      p = station(a),
      q = station(d);
    for (let i = 1; i < p.length; i++) {
      const change = i > 3 && h[i] !== h[i - 1];
      join(
        [p[i - 1], p[i]],
        [q[i - 1], q[i]],
        n,
        s,
        i === 1 ? 0 : h[i],
        h[i],
        i === 1 ? t.grass : i === 2 ? t.road : change ? steps : path,
      );
      if (change) {
        b.wall(
          [p[i - 1], n],
          [q[i - 1], s],
          h[i - 1] - 0.004,
          h[i] - h[i - 1] + 0.005,
          steps,
        );
        b.line(
          [p[i - 1] + 0.032, n],
          [q[i - 1] + 0.032, s],
          h[i] + 0.002,
          0.048,
          0.007,
          0xaaa79b,
        );
      }
      if (j === 1) {
        const l = p[i - 1],
          r = p[i];
        const v =
          Math.min(h[i], survey(l, n - 0.001), survey(r, n - 0.001)) - 0.072;
        b.wall(
          [r, n],
          [l, n],
          v,
          Math.max(h[i], survey(l, n - 0.001), survey(r, n - 0.001)) - v,
          path,
        );
      }
    }
  }
  const tail = station(bank.at(-1));
  for (let i = 1; i < tail.length; i++) {
    const a = tail[i - 1],
      d = tail[i];
    apron(a, 264.618, d, 270.63, i === 1 ? t.grass : path);
  }
}
function terrace(b) {
  b.walls.add([30.82, 228.35], [56.942, 228.35], 0.078, false);
  // Stainless barrier on the raised edge of the long parallel ramp.
  const rise = (x) => survey(x, 227);
  for (let j = 0; j <= 132; j++) {
    const x = 30.935 + j * 0.197;
    b.box(
      x,
      rise(x) + 0.507,
      228.317,
      j % 11 === 0 ? 0.061 : 0.026,
      1.022,
      0.04,
      0x8c8c80,
    );
  }
  for (const y of [0.1, 0.777, 1.04])
    b.tube(
      [30.935, rise(30.935) + y, 228.317],
      [56.944, rise(56.944) + y, 228.317],
      0.054,
      graphite,
    );
  for (const z of [
    223.68, 226.769, 229.858, 232.947, 236.036, 239.125, 242.214,
  ]) {
    const a = quadY(22, z);
    b.box(28.14, a + 0.009, z, 5.012, 0.01, 0.093, 0xf0e9dc);
  }
  // Outdoor table tennis in the lowered court.
  for (const x of [34.83, 37.895]) {
    b.box(x, pit + 0.743, 240.116, 1.531, 0.063, 2.746, 0x365786);
    for (const v of [-1, 1]) {
      b.box(
        x + v * 0.749,
        pit + 0.773,
        240.116,
        0.032,
        0.007,
        2.731,
        porcelain,
      );
      b.box(x, pit + 0.773, 240.116 + v * 1.36, 1.512, 0.008, 0.027, porcelain);
      b.box(x, pit + 0.365, 240.116 + v * 0.854, 1.277, 0.721, 0.247, 0x8d8984);
    }
    b.box(x, pit + 0.775, 240.116, 0.015, 0.006, 2.682, porcelain);
    b.box(x, pit + 0.857, 240.116, 1.645, 0.15, 0.024, 0x252c33);
    b.box(x, pit + 0.94, 240.116, 1.661, 0.021, 0.032, porcelain);
    b.walls.rect(x, 240.116, 1.543, 2.74, false);
  }
  for (const z of [244.045, 244.939, 245.833, 246.727]) {
    b.box(55.966, lip + 0.199, z, 2.292, 0.305, 0.68, graphite);
    b.box(55.966, lip + 0.391, z, 2.361, 0.082, 0.73, 0x464547);
    b.contact(55.966, z, 3.4, 1.383, 0.052);
    b.walls.rect(55.966, z, 2.348, 0.683, false);
  }
}
// The west terrace starts at the lip, but its neighbour tapers to zero
// along the north edge of the survey. Carry that baseline through the
// overlays so their north ends meet the flat court without a step.
const [[west, seam], [join]] = rise.cut;
const [east] = southBanks;
const apron = surveySurface(
  [46.313, west],
  [
    [seam, lip, lip],
    [264.618, lip, lip],
    [270.63, 1.639, 1.639],
  ],
);
const base = (x) => (x <= west ? lip : (rise.height(x, seam) ?? 0));
function lift(x, z) {
  if (z <= seam || x < 46.313) return 0;
  const bank = x < west ? apron : x < join ? rise : east;
  return (bank.height(x, z) ?? 0) - base(x);
}

// Split north/south first, then use each survey's own cell diagonals.
// UVs are evaluated in the original drawing frame, including on the cut.
function quadFinish(b, ring, h, material, uv, trim) {
  const [south, north] = halves(ring, ([, z]) => z - seam);
  const view = Object.create(b);
  view.face = (p, m, coords, index) =>
    b.face(p, m, uv ? coords.map(([x, z]) => uv(x, z)) : coords, index);
  if (north.length >= 3) view.floor(north, h, material);
  if (south.length < 3) return;
  const lower = trim ? halves(south, trim)[0] : south;
  if (lower.length < 3) return;
  for (const survey of [apron, rise, east]) {
    if (
      lower.every(([x]) => x <= survey.cut[0][0]) ||
      lower.every(([x]) => x >= survey.cut[1][0])
    )
      continue;
    survey.draw(
      {
        face(p, m, coords, index) {
          view.face(
            p.map(([x, y, z]) => [x, y - base(x), z]),
            m,
            coords,
            index,
          );
        },
      },
      lower,
      material,
      [],
      h,
    );
  }
}
function quadShade(b, x, z, w, d, y, angle) {
  const frame = axes(x, z, angle);
  const ring = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([u, v]) => frame.point((u * w) / 2, (v * d) / 2));
  quadFinish(b, ring, y, t.contact, (a, c) => {
    const [u, v] = frame.local(a, c);
    return [0.5 + u / w, 0.5 - v / d];
  });
}
function band(b, A, B, w, y, m) {
  const dx = B[0] - A[0],
    dz = B[1] - A[1],
    r = (w * 0.5) / Math.hypot(dx, dz);
  const at = ([x, z], s) => [x + dz * r * s, z - dx * r * s];
  quadFinish(b, [at(A, 1), at(B, 1), at(B, -1), at(A, -1)], y, m);
}

function circuits(b) {
  const yellow = 0xe0b940;
  const rect = (l, n, r, s) => [
    [l, n],
    [r, n],
    [r, s],
    [l, s],
  ];
  const paint = t.path.clone();
  paint.color.setRGB(1.121, 2.274, 0.883);
  paint.normalScale.setScalar(0.295);
  quadFinish(b, rect(54.671, 238.211, 65.659, 248.715), 0.049, paint);
  // Trace the pads and mitred runs of the Celebration 2017 diagram.
  const ink = new T.MeshStandardMaterial({ color: yellow, roughness: 0.88 });
  const via = new T.MeshStandardMaterial({ color: 0x655e58, roughness: 0.88 });
  function trace(points, y = 0.059, through = true) {
    function pad([x, z], inside) {
      if (x < 46 || z + 0.281 <= seam) {
        b.pole(x, y, z, 0.56, 0.009, yellow);
        b.pole(x, y + 0.005, z, 0.261, 0.006, inside);
        return;
      }
      const circle = (r) =>
        Array.from({ length: 12 }, (_, i) => [
          x + r * Math.cos((i * PI) / 6),
          z + r * Math.sin((i * PI) / 6),
        ]);
      // A flush insert and two half-rings leave the centre uncovered.
      const outer = circle(0.281),
        inner = circle(0.134);
      for (let j = 0; j < 12; j += 6) {
        const arc = (ring) =>
          Array.from({ length: 7 }, (_, i) => ring[(j + i) % 12]);
        quadFinish(b, [...arc(outer), ...arc(inner).reverse()], y, ink);
      }
      quadFinish(b, inner, y, via);
    }
    pad(points[0], 0x5e5851);
    for (let j = 1; j < points.length; j++) {
      const a = points[j - 1],
        c = points[j];
      if (Math.max(a[0], c[0]) < 46 || Math.max(a[1], c[1]) <= seam)
        b.line(a, c, y, 0.097, 0.008, yellow);
      else {
        const dx = c[0] - a[0],
          dz = c[1] - a[1],
          r = 0.265 / Math.hypot(dx, dz);
        const start = j === 1 ? [a[0] + dx * r, a[1] + dz * r] : a;
        const end =
          through && j === points.length - 1
            ? [c[0] - dx * r, c[1] - dz * r]
            : c;
        band(b, start, end, 0.097, y, ink);
      }
    }
    if (through) pad(points.at(-1), 0x6a6560);
  }
  trace(
    [
      [58.92, 222.341],
      [58.92, 224.78],
      [56.869, 226.831],
    ],
    0.06,
    false,
  );
  trace([
    [60.374, 222.341],
    [60.374, 225.694],
    [58.78, 227.288],
    [58.78, 229.431],
  ]);
  trace([
    [61.86, 222.341],
    [61.86, 225.93],
    [59.878, 227.912],
    [59.878, 229.431],
  ]);
  trace([
    [63.324, 222.341],
    [63.324, 226.076],
    [61.231, 228.169],
    [61.231, 229.431],
  ]);
  trace([
    [64.782, 222.341],
    [64.782, 226.418],
    [62.831, 228.369],
    [62.831, 229.431],
  ]);
  trace([
    [65.795, 223.018],
    [65.795, 228.261],
    [64.007, 230.049],
    [64.007, 243.422],
  ]);

  for (const x of [59.683, 61.272, 62.771, 64.146])
    for (const z of [221.313, 223.663]) {
      b.pole(x, 0.057, z, 0.549, 0.008, yellow);
      b.pole(x, 0.064, z, 0.279, 0.006, 0x7a7263);
    }
  trace([
    [55.812, 229.925],
    [56.779, 230.892],
    [56.779, 232.693],
    [55.702, 233.77],
    [55.702, 235.545],
  ]);
  trace([
    [57.567, 230.814],
    [58.913, 232.16],
    [58.913, 246.643],
  ]);
  trace([
    [62.656, 230.815],
    [62.656, 246.546],
    [61.186, 248.016],
    [61.186, 252.132],
  ]);
  trace([
    [67.662, 230.911],
    [65.329, 233.244],
    [65.329, 241.421],
  ]);
  trace([
    [57.185, 239.093],
    [57.185, 249.653],
    [54.048, 252.79],
    [54.048, 256.38],
  ]);
  trace([
    [60.169, 245.928],
    [60.169, 248.638],
    [56.126, 252.681],
    [56.126, 255.032],
  ]);
  trace([
    [64.012, 247.657],
    [64.012, 250.968],
    [66.676, 253.632],
    [66.676, 257.28],
  ]);
  trace([
    [59.52, 257.09],
    [59.52, 259.325],
    [55.664, 263.181],
    [55.664, 268.771],
  ]);
  trace([
    [57.82, 257.537],
    [57.82, 258.656],
    [53.698, 262.778],
    [53.698, 267.206],
  ]);
  trace([
    [54.355, 257.413],
    [50.792, 260.976],
    [50.792, 266.484],
    [48.605, 268.671],
  ]);
  trace([
    [62.687, 259.535],
    [62.687, 263.667],
    [64.9, 265.88],
    [64.9, 267.359],
  ]);
  for (const D of [0, 1.105, 2.21]) {
    trace(
      [
        [42.333, 241.08 + D],
        [39.9, 243.513 + D],
        [34.497, 243.513 + D],
        [32.144, 245.866 + D],
      ],
      pit + 0.014,
    );
  }
}
function lamp(b, x, z, y = 0, h = 4.61) {
  y += lift(x, z);
  b.pole(x, y + 0.121, z, 0.494, 0.321, 0xbfb9a8);
  b.box(x, y + 0.351, z, 0.317, 0.148, 0.299, graphite);
  b.pole(x, y + h * 0.5, z, 0.113, h, graphite);
  b.pole(x, y + h, z, 0.944, 0.076, graphite);
  b.pole(x, y + h - 0.051, z, 0.689, 0.057, 0xf6efdf);
  b.pole(x, y + h - 0.292, z, 0.211, 0.18, graphite);
  for (let a of [0, 2.0944, -2.0944])
    b.tube(
      [x, y + h - 0.51, z],
      [x + 0.396 * Math.sin(a), y + h, z + 0.396 * Math.cos(a)],
      0.043,
      graphite,
    );
  b.walls.between(y - 1.61, y + 1.316).add([x, z], [x, z], 0.177);
}
function bench(b, x, z, a) {
  const { point } = axes(x, z, a);
  for (let i = -3; i <= 3; i++) {
    const [X, Z] = point(0, i * 0.092);
    b.box(X, 0.476, Z, 2.22, 0.086, 0.075, cedar, a);
  }
  for (const sign of [-1, 1]) {
    const [X, Z] = point(0.81 * sign, 0);
    b.box(X, 0.219, Z, 0.263, 0.44, 0.58, 0xc0b8b1, a);
  }
  b.contact(x, z, 3.223, 1.744, 0.054, a);
  b.walls.add(point(-0.941, 0), point(0.941, 0), 0.244, false);
}
function paintedWalk(b) {
  const art = new T.MeshStandardMaterial({
    map: canvas(256, 2048, (g, W, H) => {
      const band = (y, h, f) => {
        g.fillStyle = f;
        g.fillRect(0, y, W, h);
      };
      [
        "#a32632",
        "#d86933",
        "#eaca42",
        "#329064",
        "#2972a5",
        "#533f78",
      ].forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect((i * W) / 6, 0, W / 6 + 1, H);
      });
      g.fillStyle = "#161217";
      for (const [i, c] of [
        "#141316",
        "#764230",
        "#6bbcdc",
        "#d399b1",
        "#eae7da",
        "#eaca41",
      ].entries()) {
        g.fillStyle = c;
        const offset = H * 0.139 - i * 31;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, offset - 167);
        g.lineTo(W / 2, offset);
        g.lineTo(W, offset - 167);
        g.lineTo(W, 0);
        g.fill();
      }
      g.strokeStyle = "#503479";
      g.lineWidth = 8;
      g.beginPath();
      g.arc(W / 2, 43, 32, 0, 2 * PI);
      g.stroke();
      band(H - 3, 3, "#7e7364");
    }),
    roughness: 0.87,
  });
  const a = axes(80.937, 237.594, -0.31);
  const p = [
    a.point(-1.045, 0),
    a.point(1.045, 0),
    a.point(1.045, 18.652),
    a.point(-1.045, 18.652),
  ];
  quadFinish(b, p, 0.052, art, (x, z) => {
    const [u, v] = a.local(x, z);
    return [0.5 + u / 2.09, 1 - v / 18.652];
  });
  // Narrow slatted tables on yellow steel sleds flank the painted surface.
  for (const d of [2.24, 5.68, 9.06, 12.51, 15.902]) {
    for (const s of [-1, 1]) {
      // Seat rails span two transverse sleds. Fit each sled at its
      // feet, then pitch the continuous timber slats from one to the other.
      const feet = [d - 1.142, d + 1.142].map((u) => {
        const y = (dx) => lift(...a.point(2.337 * s + dx, u));
        const l = y(-0.884),
          r = y(0.884);
        return { mid: (r + l) / 2, slope: (r - l) / 1.768 };
      });
      const chair = (v, y, len, w, h, c, u = d) => {
        const [x, z] = a.point(v * s, u);
        const [l, r] = feet.map((f) => f.mid + (v - 2.337) * s * f.slope);
        if (u === d) {
          const pitch = Math.atan2(l - r, 2.284);
          b.box(
            x,
            y + (l + r) / 2,
            z,
            w,
            h,
            len / Math.cos(pitch),
            c,
            a.angle,
            pitch,
          );
        } else {
          const roll = w > 1 ? Math.atan(feet[u < d ? 0 : 1].slope) : 0;
          b.box(
            x,
            y + (u < d ? l : r),
            z,
            w / Math.cos(roll),
            h,
            len,
            c,
            a.angle,
            0,
            roll,
          );
        }
      };
      for (let k = -2; k <= 2; k++)
        chair(2.337 + k * 0.141, 0.808, 3.085, 0.128, 0.058, 0xb19b79);
      for (const f of [-0.726, 0.726]) {
        for (let k = -1; k <= 1; k++)
          chair(2.337 + f + k * 0.127, 0.471, 3.057, 0.119, 0.055, 0x847565);
      }
      for (const u of [d - 1.142, d + 1.142]) {
        chair(2.337, 0.102, 0.098, 1.768, 0.081, mustard, u);
        for (const f of [-0.762, -0.287, 0.287, 0.762])
          chair(
            2.337 + f,
            Math.abs(f) < 0.4 ? 0.432 : 0.283,
            0.126,
            0.086,
            Math.abs(f) < 0.4 ? 0.75 : 0.357,
            mustard,
            u,
          );
      }
      const [cx, cz] = a.point(2.337 * s, d);
      const baseY = lift(cx, cz);
      b.walls
        .between(baseY - 1.61, baseY + 1.316)
        .add(
          a.point(2.337 * s, d - 1.095),
          a.point(2.337 * s, d + 1.095),
          0.896,
          false,
        );
      quadShade(b, cx, cz, 2.893, 4.379, 0.058, a.angle);
    }
  }
  for (const [u, v, n] of [
    [70.721, 232.04, 12],
    [73.865, 233.813, 21],
  ]) {
    const rack = axes(u, v, -0.31);
    for (let i = 0; i < n; i++) {
      const [x, z] = rack.point(0, i * 0.899);
      const top = lift(x, z) + 0.878;
      for (const k of [-0.421, 0.421]) {
        const [a, h] = rack.point(k, i * 0.899);
        const foot = lift(a, h) + 0.029;
        b.pole(a, (foot + top) / 2, h, 0.058, top - foot, 0x737474);
      }
      b.box(x, top, z, 0.889, 0.064, 0.063, 0x9a9895, -0.31);
    }
    b.walls.add(
      rack.point(0, 0.413),
      rack.point(0, (n - 1) * 0.899 - 0.413),
      0.853,
      false,
    );
  }
}
export function deckChair(b, x, z, a, colour = 0xd7bf89) {
  const { point } = axes(x, z, a);
  const part = (u, y, v, w, h, d, rx = 0, c = colour) => {
    const [X, Z] = point(u, v);
    b.box(X, y, Z, w, h, d, c, a, rx);
  };
  for (let i = -3; i <= 3; i++) {
    part(i * 0.087, 0.393, 0.029, 0.081, 0.042, 0.569, -0.23);
    part(
      i * 0.085,
      0.71 - Math.abs(i) ** 2 * 0.006,
      -0.325,
      0.076,
      0.695 - Math.abs(i) ** 2 * 0.01,
      0.037,
      -0.394,
    );
  }
  for (const s of [-1, 1]) {
    part(0.337 * s, 0.608, 0.025, 0.118, 0.047, 0.72, 0.04);
    part(0.317 * s, 0.308, 0.242, 0.052, 0.583, 0.081, -0.076);
    part(0.277 * s, 0.266, -0.106, 0.068, 0.091, 0.941, -0.487);
    part(0.306 * s, 0.469, -0.244, 0.051, 0.414, 0.058, -0.441);
  }
  b.contact(x, z, 1.363, 1.57, 0.058, a);
  b.walls.add([x, z], [x, z], 0.312, false);
}
function parasol(b, x, z, a) {
  const patio = axes(x, z, a);
  b.pole(x, 1.618, z, 0.129, 3.124, graphite);
  b.pole(x, 0.106, z, 0.77, 0.128, graphite);
  b.pole(x, 3.659, z, 0.18, 0.117, 0xd5a833);
  b.walls.add([x, z], [x, z], 0.115);
  const corner = (u, v, h) => {
    const [x, z] = patio.point(u, v);
    return [x, h, z];
  };
  const high = corner(0, 0, 3.633);
  const cloth = t.painted.clone();
  cloth.color.set(0xffcd21);
  cloth.roughness = 0.714;
  cloth.metalness = 0.024;
  cloth.side = T.DoubleSide;
  const edges = [
    [2.43, 2.43],
    [2.43, -2.43],
    [-2.43, -2.43],
    [-2.43, 2.43],
  ];
  for (const [i, [x, z]] of edges.entries()) {
    const [u, v] = edges[(i + 1) % 4];
    const l = corner(x, z, 2.582),
      r = corner(u, v, 2.582);
    b.face(
      [l, r, high],
      cloth,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      [0, 1, 2],
    );
    b.tube(corner(0, 0, 3.579), l, 0.051, 0xb89851);
    b.tube(
      corner(0, 0, 2.637),
      corner(x * 0.56, z * 0.56, 2.986),
      0.033,
      graphite,
    );
    b.tube(l, r, 0.041, 0xeab536);
  }
  quadShade(b, x, z, 6.985, 6.695, 0.057, a);
}
function welcome(b) {
  // The sign and its concrete foundation are part of the Blender mesh.
  const bed = axes(114.32, 239.026, 1.766);
  b.walls.add(bed.point(-3.963, 0), bed.point(3.963, 0), 0.241);
  for (const [u, v] of [
    [6.38, 0.1],
    [-6.334, 0.035],
  ])
    lamp(b, ...bed.point(u, v), 0, 3.736);
  const tray = [
    [107.65, 225.041],
    [110.191, 229.88],
    [104.83, 244.18],
    [101.371, 246.85],
    [89.75, 241.089],
    [95.23, 224.67],
  ];
  // The herringbone path in SouthRing cuts diagonally along the tray.
  // Its north edge arrives at x=98.23905 on the common z=242 boundary.
  quadFinish(
    b,
    tray,
    0.044,
    t.slateTile,
    undefined,
    ([x, z]) => (x - 98.23905) * 11.412 - (z - seam) * 20.213,
  );
  function edging(a, c, y, w, h, color) {
    const [x, z] = a,
      [u, v] = c;
    const l = lift(x, z),
      r = lift(u, v),
      len = Math.hypot(u - x, v - z);
    const mid = [(x + u) / 2, (z + v) / 2];
    if ((z - seam) * (v - seam) < 0) {
      const join = [x + ((u - x) * (seam - z)) / (v - z), seam];
      edging(a, join, y, w, h, color);
      edging(join, c, y, w, h, color);
    } else if (len > 0.18 && Math.abs(lift(...mid) - (l + r) / 2) > 0.002) {
      edging(a, mid, y, w, h, color);
      edging(mid, c, y, w, h, color);
    } else {
      b.box(
        mid[0],
        (l + r) / 2 + y,
        mid[1],
        Math.hypot(len, r - l),
        h,
        w,
        color,
        -Math.atan2(v - z, u - x),
        0,
        Math.atan2(r - l, len),
      );
    }
  }
  const curb = [
    [117.431, 248.736],
    [113.77, 248.78],
    [111.42, 247.61],
    [104.83, 244.18],
    [110.19, 229.88],
    [113.46, 231.26],
    [114.49, 230.24],
  ];
  for (let i = 1; i < curb.length; i++) {
    // Each end returns along a planter already edged below.
    if (i === 3 || i === 4) {
      edging(curb[i - 1], curb[i], 0.196, 0.427, 0.382, porcelain);
      edging(curb[i - 1], curb[i], 0.406, 0.493, 0.066, 0xf3f0e1);
    }
    b.walls.add(curb[i - 1], curb[i], 0.218, false);
  }
  const fascia = new T.MeshStandardMaterial({
    color: porcelain,
    roughness: 0.89,
  });
  for (const points of [
    [
      [110, 229.88],
      [109.716, 227.916],
      [113.868, 226.496],
      [114.49, 230.24],
      [113.46, 231.26],
    ],
    [
      [111.42, 247.61],
      [113.77, 248.78],
      [117.431, 248.736],
      [117.049, 251.452],
      [111.473, 249.32],
    ],
  ]) {
    // Build the coloured caps inside the concrete rims. The slope runs
    // across the south tray as well as along its sides.
    const rim = (d) =>
      offsetLine([points.at(-1), ...points, points[0]], d).slice(1, -1);
    const inner = rim(-0.124),
      outer = rim(0.124);
    quadFinish(b, inner, 0.431, t.line);
    for (let i = 0; i < outer.length; i++) {
      const j = (i + 1) % outer.length;
      const [x, z] = outer[i],
        [u, v] = outer[j];
      quadFinish(b, [outer[i], outer[j], inner[j], inner[i]], 0.431, fascia);
      const a = lift(x, z),
        c = lift(u, v),
        w = Math.hypot(u - x, v - z);
      b.face(
        [
          [x, a + 0.431, z],
          [u, c + 0.431, v],
          [u, c - 0.02, v],
          [x, a - 0.02, z],
        ],
        fascia,
        [
          [0, 0.431],
          [w, 0.431],
          [w, 0],
          [0, 0],
        ],
      );
    }
  }
  for (const row of [
    [97.14, 234.304, -0.343],
    [104.18, 233.594, -0.346],
    [99.19, 238.527, -0.346],
  ])
    parasol(b, ...row);
  for (const pos of [
    [96.053, 232.624, 0.325],
    [95.451, 233.704, 1.294],
    [97.597, 233.041, -0.441],
    [97.751, 235.349, -2.22],
    [96.119, 235.138, 2.451],
    [102.316, 232.901, 0.964],
    [103.78, 231.727, 0.163],
    [104.964, 232.138, -0.601],
    [105.334, 234.529, -2.261],
    [103.192, 234.87, 2.553],
    [100.718, 237.66, -0.863],
    [98.572, 237.113, 0.226],
    [97.587, 238.562, 1.535],
    [99.028, 240.093, 3.118],
    [100.316, 239.519, -2.315],
    [102.423, 240.223, -0.88],
    [101.903, 241.253, 1.462],
    [96.193, 239.561, -0.076],
  ])
    deckChair(b, ...pos);
}
function inlaidBrick() {
  const mat = t.pavers.clone();
  mat.color.setRGB(1.372, 1.497, 1.694);
  mat.normalScale.setScalar(0.127);
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
 vec2 brick=vMapUv*vec2(2.68,12.04);
 brick.x+=.25*mod(floor(brick.y),4.);
 vec2 l=abs(fract(brick+.5)-.5);
 vec2 fw=abs(fwidth(brick));
 float shade=fract(52.982*fract(dot(floor(brick),vec2(.0671,.00583))));
 vec2 seams=(1.-smoothstep(vec2(.004,.018)-fw*.5,vec2(.007,.028)+fw*.5,l))*min(vec2(1.),vec2(.009,.04)/max(fw,vec2(.00001)));
 diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.92,.88,.82),vec3(.56,.487,.391),.56);
 diffuseColor.rgb*=(.696+.713*shade+.361*step(.925,shade))*(1.-.67*max(seams.x,seams.y));`,
    );
  };
  return mat;
}
// This surface fills the cut in the campus ground. It stays visible
// from high windows when distance culling drops railings and furniture.
export function quadSurface(b) {
  banks(b);
  b.floor(
    [
      [57.89, 219.675],
      [66.251, 219.675],
      [69.094, 224.049],
      [94.871, 223.68],
      [103.02, 242],
      [57.89, 242],
    ],
    0.039,
    t.path,
  );
  b.floor(
    [
      // SouthRing owns the rest of the fork to Graduate House.
      [98.23905, seam],
      [94.562, 239.904],
      [90.4981, seam],
    ],
    0.028,
    t.path,
  );
  b.floor(
    [
      [94.68, 223.867],
      [118.794, 224.228],
      [119.167, 227.762],
      [95.631, 227.711],
    ],
    0.032,
    t.path,
  );
  b.floor(
    [
      [88.105, 184.371],
      [107, 184.598],
      [113.83, 188.74],
      [112.115, 197.425],
      [97.567, 194.498],
      [90.123, 193.197],
    ],
    0.032,
    t.path,
  );
  b.floor(
    [
      [87.92, 173.763],
      [96.495, 172.37],
      [96.705, 174.717],
      [90.85, 175.036],
      [90.85, 177.929],
      [87.91, 177.927],
    ],
    0.023,
    t.path,
  );
  // Complete the table apron up to the west edge of the Tatham fork.
  east.draw(
    b,
    [
      [join, seam],
      [81.0796, seam],
      [join, 252.2996],
    ],
    t.path,
    [],
    0.032,
  );
  const brick = inlaidBrick();
  const strip = (x, z, u, v, width, y, join) => {
    const axis = axes(x, z, -Math.atan2(v - z, u - x));
    const w = Math.hypot(u - x, v - z),
      r = width / 2;
    const p = [
      axis.point(0, r),
      axis.point(w, r),
      axis.point(w, -r),
      axis.point(0, -r),
    ];
    // The two long brick paths meet the measured widths of the GLB
    // along the same cross section. Keep the brick courses in metres.
    if (join) {
      p[1] = [join[0], seam];
      p[2] = [join[1], seam];
    }
    b.face(
      p.map(([X, Z]) => [X, y, Z]),
      brick,
      p.map(([X, Z]) => {
        const [a, d] = axis.local(X, Z);
        return [a, r - d];
      }),
    );
  };
  strip(110.293, 185.684, 119.072, 227.549, 5.187, 0.044);
  strip(118.392, 224.223, 124.584, 259.215, 5.249, 0.047, [118.2811, 124.362]);
  strip(108.252, 189.058, 86.184, 257.627, 5.603, 0.049, [88.21365, 93.6509]);
}
export function artsQuad(b) {
  terrace(b);
  circuits(b);
  for (const [x, z] of [
    [68.5, 229.2],
    [83.933, 237.18],
    [87.402, 257.788],
    [112.98, 216.83],
    [127.532, 249.542],
    [42.038, 215.966],

    [96.65, 194.84],
    [125.753, 220.81],
    [122.86, 202.23],
  ])
    lamp(b, x, z);
  for (const [x, z, a] of [
    [80.489, 223.729, 0],
    [84.999, 223.714, 0],
    [102.486, 222.647, 0],
    [106.144, 222.622, 0],
    [123.427, 226.11, 1.762],
    [124.912, 227.839, 1.742],
    [99.576, 193.9, 0.016],
    [95.747, 193.92, 0],
  ])
    bench(b, x, z, a);
  paintedWalk(b);
  welcome(b);
}
