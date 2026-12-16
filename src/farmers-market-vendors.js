import { canopy, marketBatch, post, sides } from "./farmers-market-finish.js";
import { marketPoint } from "./farmers-market-seats.js";

const enamel = 0x8d382c;
const galvanized = 0xc4c6bd;

function stalls(mesh, l, r, north) {
  const front = north ? -36.43 : -69.08;
  const f = mesh.at(front, r, 3);
  const width = r - l, back = (north ? -41.43 : -73.58) - front;
  const units = north ? 8 : 7;
  const height = north ? 4.4 : 4.285;
  const lip = north ? 2.31 : 1.37;
  const eave = north ? 3.12 : 3.04;
  const paint = [0xffcf63, 0xd7d0cd, 0xba5243, 0xe3dcc4];
  const signs = ["mustard", "ivory", "cider", "mustard", "ivory", "cider", "ivory", "mustard"];
  for (let j = 0; j < units; j++) {
    const a = width * j / units, b = width * (j + 1) / units, mid = (a + b) / 2;
    const color = north ? paint[j % 4] : 0x856357;
    f.panel(a, b, 0.022, north ? 3.42 : 3.08, north ? signs[j] : "wardrobe");
    f.panel(b, a, 0.022, eave, "wall", back, 0xa8a398);
    canopy(mesh, f, a, b, 0, back - 0.152, height, eave, "shingle", 0xa49f99);
    if (north) {
      f.panel(a, b, 3.42, 4.492, "wall", 0, color);
      const stepped = j % 3 !== 0, high = 4.85 + 0.095 * (j % 4);
      const xs = stepped ? [a, a + 0.91, b - 0.91, b] : [a, mid, b];
      const ys = stepped ? [[4.698, 4.698], [high, high], [4.698, 4.698]] :
        [[4.54, high], [high, 4.54]];
      for (let i = 0; i < ys.length; i++) {
        const [p, q] = ys[i];
        f.panel(xs[i], xs[i + 1], 4.492, [q, p], "wall", 0, color);
        f.panel(xs[i], xs[i + 1], [p, q], [q + 0.043, p + 0.043], enamel);
      }
      canopy(mesh, f, a, b, 0, lip, 3.74, 2.96, "shingle");
      f.panel(a, b, 2.829, 2.96, enamel, lip);
    } else {
      f.panel(a, b, 3.08, height, "wall", 0, color);
      canopy(mesh, f, a, b, 0, lip, 3.65, 3.076, "shingle", 0xa49f99);
      f.panel(a, b, 2.94, 3.076, 0x604331, lip);
    }
  }
  for (const x of [0, width]) {
    const edge = mesh.face(f.point(x, back), f.point(x, 0));
    edge.panel(0, -back, 0.021, [height, eave + 0.041], "wall", 0, north ? 0xd8d0bc : 0x958277);
    mesh.collision(f.point(x, back), f.point(x, 0), 0.052, -0.1, height);
    if (north) {
      mesh.wall(f.point(x, 0), f.point(x, lip), 2.831, [2.96, 3.74], "wall", 0xf5c26d);
    }
  }
  for (const d of [0, back]) f.stop(0, width, d, 0.06, -0.1, height);
  if (!north) return;

  for (let i = 0; i <= units; i++) {
    const x = 0.13 + (width - 0.26) * i / units;
    post(mesh, f, x, lip - 0.17, 0.088, 0.021, 3.032, "wood", 0x9a463c);
    f.stop(x - 0.023, x + 0.023, lip - 0.17, 0.093, -0.06, 3.1);
  }
  f.box(0.066, width - 0.066, 0.013, 0.063, 0.006, lip - 0.035, "timber", "counter", true);
}

export function marketSheds(mesh) {
  stalls(mesh, -93.78, -64.53, true);
  stalls(mesh, -47.56, -21.56, false);
}

const stock = [
  ["rasp", "blueberry", "rasp", "blueberry", "rasp"],
  ["peach", "pear", "peaches", "peach"],
  ["tomato", "broccoli", "tomato", "cucumber", "beans"],
  ["pepper", "tomato", "pepper", "squash"],
  ["jam", "pickles", "jam", "pickles"],
  ["flowers", "flowers", "flowers", "flowers", "flowers"],
  ["broccoli", "beans", "cucumber", "market", "squash"],
  ["pear", "peaches", "squash", "broccoli"],
];

function display(goods, f, l, r, d, kind) {
  const boxes = stock[kind], jars = kind === 4, berries = kind === 0;
  const count = Math.max(boxes.length, Math.ceil((r - l) / 0.694));
  const depth = jars ? 0.41 : 0.749;
  const slope = berries ? 0.143 : 0.2;
  for (let j = 0; j < count; j++) {
    const width = (r - l) / count, fruit = boxes[j % boxes.length];
    const x = l + j * width + 0.011, x2 = x + width - 0.022;
    const z = d - (j % 3) * 0.015;
    const h = jars ? 1.232 : (berries ? 0.898 : 0.943) + (j % 2) * 0.034;
    const high = jars ? h : h + slope, side = jars ? "jam" : berries ? "punnet" : "crate";
    f.panel(x, x2, 0.782, h, jars ? fruit : side, z);
    f.panel(x2, x, 0.782, high, side, z - depth);
    goods.wall(f.point(x, z - depth), f.point(x, z), 0.782, [h, high], side);
    goods.wall(f.point(x2, z), f.point(x2, z - depth), 0.782, [high, h], side);
    canopy(goods, f, x, x2, z - depth, z, high, h, jars ? "cap" : fruit);
  }
  if (kind < 6) {
    const x = l + 0.38 + (kind % 2) * (r - l - 0.76);
    const h = jars ? 1.485 : 1.35;
    post(goods, f, x, d - 0.576, 0.012, 0.783, h, "timber");
    goods.quad(f.point(x - 0.221, d - 0.537), f.point(x + 0.221, d - 0.537),
      f.point(x + 0.221, d - 0.571), f.point(x - 0.221, d - 0.571), h - 0.145, h + 0.073, "tag" + kind);
  }
}

function table(mesh, goods, f, half, d, kind) {
  const l = -half + 0.119, r = half - 0.119;
  const back = d - 0.872;
  const finish = ["gingham", "crate", "counter", "grate", "gingham", "sack", "crate", "grate"][kind];
  if (kind % 3 === 1) {
    f.bays(l, r, 0.029, 0.763, Math.ceil((r - l) / 0.764), 2, "crate", d);
    f.panel(r, l, 0.029, 0.763, "crate", back);
    for (const x of [l, r]) mesh.wall(f.point(x, back), f.point(x, d), 0.029, 0.763, "crate");
  } else {
    sides(mesh, f, l, r, 0.086, 0.763, back, d, finish);
    for (const x of [l + 0.07, r - 0.07])
      for (const z of [back + 0.081, d - 0.13]) post(mesh, f, x, z, 0.029, 0.023, 0.12, galvanized);
  }
  f.panel(l, r, 0.763, 0.782, "timber", d);
  f.deck(l - 0.014, r + 0.014, back - 0.01, d + 0.01, 0.782, "wood");
  display(goods, goods.face(f.point(0), f.point(1)), l + 0.042, r - 0.042, d - 0.036, kind);
  f.stop(l + 0.088, r - 0.088, d - 0.401, 0.405, -0.06, 1.201);
}

function marquee(mesh, goods, u, v, turn, kind, color = 0xfffef9, span = 3.13, depth = span) {
  const f = mesh.at(u, v, turn), p = f.point;
  const w = span / 2, d = depth / 2;
  const eave = 2.411 + 0.048 * (kind % 3);
  const top = eave + Math.min(w, d) * (kind === 5 ? 0.469 : 0.59);
  const head = Math.max(0.078, w - d + 0.078);
  const z = Math.max(0.078, d - w + 0.078);
  const outer = [[-w, d], [w, d], [w, -d], [-w, -d]];
  const peak = [[-head, z], [head, z], [head, -z], [-head, -z]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, a = p(...outer[i]), b = p(...outer[j]);
    mesh.quad(a, b, p(...peak[j]), p(...peak[i]), eave, top, "fabric", color);
    mesh.wall(a, b, eave - 0.265, eave, kind === 3 ? "striped" : "valance", color);
  }
  f.deck(-head, head, -z, z, top, "fabric", color);

  const back = 0.09 - d;
  for (const sign of [-1, 1]) {
    const x = sign * (w - 0.055);
    for (const col of [back, d - 0.064]) {
      post(mesh, f, x, col, 0.023, 0.018, eave, "steel");
      f.stop(x - 0.022, x + 0.022, col, 0.036, -0.1, 2.43);
    }
    const edge = mesh.face(p(x, back), p(x, d));
    if (kind === 0 || kind === 4 || sign === -1 && kind === 5) {
      edge.panel(0, d - back - 0.645, 0.112, eave, "fabric", 0.038, color);
      edge.stop(0, d - back - 0.645, 0.038, 0.032, -0.12, eave);
    }
  }
  if (kind !== 2 && kind !== 6) {
    f.panel(-w + 0.044, w - 0.044, 0.079, eave, "fabric", back - 0.033, color);
    f.stop(-w + 0.044, w - 0.044, back, 0.032, -0.04, eave);
  }
  if (kind === 4) {
    f.bays(-w + 0.23, w - 0.23, 0.063, 1.828, 2, 1, "booth", back + 0.142);
    f.stop(-w + 0.23, w - 0.23, back + 0.142, 0.058, -0.06, 1.87);
  }
  table(mesh, goods, f, w, d - 0.158, kind);
}

// Pairs of metal kiosks with sliding awnings flank the west doors.
function kiosk(mesh, goods, u, v, turn, bake, kind) {
  const f = mesh.at(u, v, turn), p = f.point;
  const w = 1.492, back = -1.556, front = 1.556;
  f.panel(w, -w, 0.023, 2.782, "roof", back, 0xadb0a9);
  for (const x of [-w, w]) {
    if (Math.abs(v) < 6 && x * v > 0) {
      const side = mesh.face(p(x, 0), p(x, -Math.sign(x)));
      side.panel(back, front, 0.021, 0.926, "metal");
      side.panel(back, front, 2.476, 2.782, "roof");
      side.panel(back + 0.05, front - 0.34, 0.926, 1.519, "booth", -0.384);
      side.deck(back + 0.035, front - 0.015, -0.381, 0.068, 0.926, "wood");
      canopy(mesh, side, back, front, 0.011, 1.419, 2.57, 2.387, "awning");
      side.panel(back, front, 2.34, 2.387, "metal", 1.419);
      for (const t of [-1.499, 1.499]) {
        post(mesh, side, t, -0.046, 0.029, 0.902, 2.52, galvanized);
        const brace = mesh.face(side.point(t, 0), side.point(t, 1));
        brace.panel(0, 1.351, [1.774, 2.367], [2.409, 1.818], 0x797c76);
      }
    } else mesh.wall(p(x, back), p(x, front), 0.023, 2.782, "roof");
    mesh.collision(p(x, back), p(x, front), 0.045, -0.03, 2.79);
  }
  f.deck(-w, w, back, front, 2.782, "metal");
  f.deck(-w, w, back, front, 0.089, "counter");
  f.panel(-w, w, 0.019, 0.168, "striped", front);
  f.panel(-w, w, 2.473, 2.782, "metal", front);
  f.bays(-w + 0.13, w - 0.13, 0.096, 2.37, 2, 1, bake ? "facing" : "booth", back + 0.084);
  f.stop(-w, w, back, 0.106, -0.13, 2.79);
  for (const x of [-1.431, 0, 1.431]) {
    post(mesh, f, x, front - 0.042, 0.041, 0.113, 2.543, galvanized);
    const s = x === 0 ? 0.02 : Math.sign(x) * 0.016;
    const edge = mesh.face(p(x + s, front), p(x + s, front + 1));
    edge.panel(0, 1.38, [1.79, 2.426], [2.465, 1.828], 0x787c79);
  }
  for (const sign of [-1, 1]) {
    const x = sign * 0.737;
    canopy(mesh, f, x - 0.731, x + 0.731, front - 0.018, front + 1.77, 2.657, 2.438, "awning");
    f.panel(x - 0.731, x + 0.731, 2.38, 2.438, "metal", front + 1.77);
  }
  if (bake) {
    f.panel(-1.31, 1.31, 0.167, 0.976, "facing", front - 0.103);
    f.deck(-1.31, 1.31, front - 0.48, front + 0.046, 0.976, "wood");
    f.panel(0.085, 1.241, 0.251, 0.89, "bake", front - 0.095);
    f.stop(-w, w, front, 0.063, -0.1, 1.01);
  } else table(mesh, goods, f, w, front - 0.096, kind);
}

function redRow(mesh, goods) {
  const f = mesh.at(-52.57, -11.47), front = 6.242;
  const red = 0xbd3132, width = 15.522;
  for (let i = 0; i < 5; i++) {
    const a = width * i / 5, b = width * (i + 1) / 5;
    canopy(mesh, f, a, b, -0.092, 3.621, 3.134, 3.678, "roof", red);
    canopy(mesh, f, a, b, 3.621, front, 3.678, 3.136, "roof", red);
    canopy(mesh, f, a, b, front, front + 1.825, 3.136, 2.72, "fabric", red);
    f.panel(a, b, 2.451, 2.72, "valance", front + 1.825, red);
    f.panel(b, a, 0.018, 3.134, "roof", -0.092, 0x8b342e);
    f.panel(a, b, 0.038, 2.306, i === 3 ? "facing" : "booth", 0.206);
    const stand = mesh.face(f.point((a + b) / 2, front), f.point(b, front));
    table(mesh, goods, stand, (b - a) / 2, 0.693, [4, 6, 3, 7, 1][i]);
  }
  for (const x of [0, width]) {
    mesh.wall(f.point(x, -0.092), f.point(x, 3.621), 0.023, [3.678, 3.134], "metal", 0xd24040);
    mesh.wall(f.point(x, 3.621), f.point(x, 5.896), 0.023, [3.207, 3.678], "metal", 0xc53d35);
    mesh.collision(f.point(x, -0.092), f.point(x, 5.896), 0.059, -0.1, 3.2);
  }
  f.stop(0, width, 0.058, 0.172, -0.1, 3.44);
  for (let j = 0; j <= 5; j++) {
    const x = 0.081 + (width - 0.162) * j / 5;
    post(mesh, f, x, front + 1.707, 0.052, 0.027, 2.743, "wood");
    f.stop(x - 0.027, x + 0.027, front + 1.707, 0.049, -0.08, 2.77);
  }
  f.panel(4.62, 13.42, 2.429, 2.763, "redsign", front + 1.844);
}

function stacks(mesh, u, v, turn, kind, count) {
  const f = mesh.at(u, v, turn);
  const h = 0.024 + count * 0.317;
  const side = kind === 5 ? "grate" : "crate";
  for (let j = 0; j < count; j++)
    sides(mesh, f, -0.39, 0.39, 0.024 + j * 0.317, 0.341 + j * 0.317, -0.307, 0.307, side);
  f.deck(-0.39, 0.39, -0.307, 0.307, h, stock[kind][0]);
  f.stop(-0.116, 0.116, 0, 0.307, -0.03, h);
}

// Short tandem-axle vendor trailers sit behind the selling pitches.
function trailer(mesh, u, v, turn) {
  const f = mesh.at(u, v, turn);
  const half = 1.145, end = 2.847, h = 3.126;
  f.panel(-half, half, 0.657, h, "roller", end);
  f.panel(half, -half, 0.657, h, "metal", -end);
  f.deck(-half, half, -end, end, h, "metal");
  f.deck(-half, half, end, -end, 0.657, 0x444848);
  f.stop(-0.79, 0.79, end - 0.315, 0.342, -0.05, h);
  f.stop(-0.79, 0.79, -end + 0.315, 0.342, -0.05, h);
  for (const side of [-1, 1]) {
    const left = f.point(side * half, side * end), right = f.point(side * half, -side * end);
    mesh.wall(left, right, 0.657, h, "trailer");
    mesh.collision(left, right, 0.056, -0.07, h);
    const frame = mesh.face(f.point(0, 0), f.point(0, -side));
    for (const x of [0.11 * side, 0.925 * side]) {
      const tire = (k, d) => {
        const angle = Math.PI * (k + 0.5) / 6, t = Math.cos(angle), b = Math.sin(angle);
        return [frame.point(x + t * 0.377, d), 0.396 + b * 0.377];
      };
      for (let k = 0; k < 12; k++) {
        const [a, y] = tire(k, 0.887), [b, top] = tire(k + 1, 0.887);
        const [c] = tire(k + 1, 1.159), [d] = tire(k, 1.159);
        mesh.quad(a, b, c, d, [y, top], [top, y], 0x272626);
      }
      for (const d of [0.887, 1.159])
        for (let i = 1; i <= 5; i++) {
          const t = Math.PI * (i + 0.5) / 6;
          const q = Math.PI * (i - 0.5) / 6;
          const r = x + 0.377 * Math.cos(q), l = x + 0.377 * Math.cos(t);
          const dy = 0.377 * Math.sin(q), dz = 0.377 * Math.sin(t);
          frame.panel(l, r, [0.396 - dz, 0.396 - dy], [0.396 + dy, 0.396 + dz], 0x242323, d);
        }
      frame.panel(x - 0.255, x + 0.255, 0.143, 0.653, "wheel", 1.167);
    }
    const a = -side * 0.925, b = -side * 0.11;
    frame.box(Math.min(a, b) - 0.432, Math.max(a, b) + 0.432,
      0.776, 0.814, 1.133, 1.224, "steel");
    post(mesh, f, side * 0.927, -2.513, 0.043, 0.025, 0.657, 0x444442);
  }
}

function yardLight(mesh, x, z, h) {
  const f = mesh.at(x, z);
  post(mesh, f, 0, 0, 0.109, 0.029, h, "wood", 0xa4a398);
  f.stop(-0.047, 0.047, 0, 0.094, -0.08, h);
  for (const side of [-1, 1]) {
    const u = 0.394 * side;
    f.box(u - 0.293, u + 0.293, h - 0.16, h, -0.142, 0.142, 0x494847, 0x555751, true);
    f.deck(u - 0.226, u + 0.226, 0.115, -0.115, h - 0.167, 0xc7c3aa);
  }
}

export function marketDay(mesh, group, edges, details) {
  const south = marketBatch(group, edges), north = marketBatch(group, edges);
  const linen = 0xf1eadf, green = 0x5e906f, blue = 0x3d68ab;
  const plum = 0x73374b, crimson = 0xb43a3a;

  yardLight(mesh, -73.63, -43.197, 9.56);
  yardLight(mesh, -73.56, 20.62, 8.87);
  for (const p of [
    [-68.58, 23.14, 2], [-78.42, 22.09, 2], [-46.72, 12.93, 2],
    [-36.61, -14.68, 3], [-45.42, -18.11, 0], [-86.48, -35.18, 1],
    [-60.43, -84.57, 1], [-65.34, -95.18, 1], [-47.59, -95.23, 1],
  ]) trailer(mesh, ...p);
  redRow(mesh, south);
  for (const [v, bake, kind] of [
    [-16.09, false, 4], [-12.68, false, 1], [-9.23, false, 4], [-5.738, true, 0],
    [5.76, false, 0], [9.17, false, 2], [15.37, false, 1], [19.02, false, 5],
    [25.81, false, 3], [45.82, false, 4], [49.17, false, 6],
  ]) kiosk(mesh, south, -31.57, v, 3, bake, kind);

  // The white split tents and the coloured pop-ups leave the measured cross aisles clear.
  for (const [u, v, turn, kind, color, span, depth] of [
    [-50.88, 6.43, 2, 5, linen, 3.65, 5.68], [-47.06, 6.39, 2, 2, undefined, 3.79, 5.7],
    [-43.45, 6.49, 2, 0, linen, 3.18, 5.73], [-38.64, 5.55, 2, 6, undefined, 3.54],
    [-50.89, 43.37, 3, 2, linen, 4.5, 5.84], [-50.89, 48.16, 3, 7, undefined, 4.8, 5.84],
    [-41.62, 53.37, 3, 1, green, 3.94, 4.24], [-38.33, 40.31, 2, 0, linen],
    [-32.74, 34.05, 3, 5, undefined, 4.66], [-32.85, -32.55, 3, 6, undefined, 4.65],
    [-32.88, -38.46, 3, 1, blue, 3.63], [-31.7, -48.74, 3, 2, linen, 4.59],
    [-34.12, -52.56, 0, 5, linen], [-37.56, -52.81, 0, 0, undefined],
    [-50.05, -47.21, 1, 4, linen], [-51.03, -41.96, 1, 6, green, 3.26],
    [-50.89, -26.39, 1, 2, undefined, 3.61], [-50.83, -22.45, 1, 5, blue],
    [-65.1, -12.59, 3, 7, undefined, 4.37], [-65.1, -8.03, 3, 1, linen, 4.51],
    [-74.71, -6.54, 0, 3, linen, 4.82, 5.55], [-79.72, -6.71, 0, 4, undefined, 4.93, 5.88],
    [-84.67, -6.69, 0, 7, linen, 4.65, 5.88], [-84.68, -12.89, 1, 1, linen, 5.81, 4.62],
    [-76.1, 6.49, 2, 2, linen, 5.73], [-81.97, 6.54, 2, 0, undefined, 5.72],
    [-97.77, 6.83, 2, 3, linen, 4.42, 6.07], [-102.67, 6.83, 2, 5, undefined, 4.83, 6.07],
    [-98.84, 13.24, 3, 7, linen, 5.83], [-99.41, -7.1, 0, 6, linen, 6.01, 6.08],
    [-105.58, -7.18, 0, 0, linen, 5.96, 6.15], [-99.53, -13.63, 3, 4, linen, 5.99],
    [-105.56, -13.68, 0, 1, undefined, 5.81], [-98.62, -24.12, 3, 5, green, 5.73],
    [-96.81, -42.89, 3, 2, undefined, 3.61], [-96.81, -46.76, 3, 6, plum, 3.76],
    [-99.14, -53.31, 2, 7, linen, 3.79], [-103.1, -53.32, 2, 4, linen, 3.91],
  ]) marquee(mesh, south, u, v, turn, kind, color, span, depth);

  for (const [u, v, turn, kind, color, span, depth] of [
    [-111.45, -93.73, 0, 4, crimson, 5.78, 3.73], [-105.41, -93.76, 0, 7, crimson, 6.12, 3.72],
    [-99.3, -93.79, 0, 2, crimson, 5.84, 3.73], [-84.56, -91.65, 2, 1, linen, 4.51],
    [-84.12, -68.42, 0, 6, undefined, 5.25, 11.66], [-78.7, -68.38, 0, 3, undefined, 5.38, 11.68],
    [-73.33, -68.35, 0, 0, linen, 5.19, 11.64], [-76.91, -91.43, 2, 7, blue, 3.87],
    [-65.23, -90.32, 2, 2, linen, 4.01], [-61.11, -90.41, 2, 5, linen, 3.99],
    [-53.87, -91.02, 2, 0, undefined, 3.23], [-50.46, -90.98, 2, 1, linen, 3.3],
    [-49.07, -82.65, 1, 6, green, 3.85], [-48.95, -78.59, 1, 3, undefined, 4.01],
    [-50.33, -67.46, 0, 2, plum, 3.24], [-46.99, -67.44, 0, 4, undefined, 3.28],
  ]) marquee(mesh, north, u, v, turn, kind, color, span, depth);

  for (const [u, v, kind, count] of [
    [-48.67, 3.08, 5, 1], [-49.55, 3.08, 5, 1], [-50.42, 3.1, 5, 1], [-51.26, 3.06, 5, 1],
    [-43.55, 3.16, 0, 2], [-42.68, 3.23, 0, 2], [-41.81, 3.21, 0, 1],
    [-28.9, 11.44, 2, 2], [-28.87, 12.29, 2, 1], [-28.85, -14.24, 7, 3],
    [-84.67, -3.12, 4, 2], [-85.53, -3.16, 4, 3], [-83.51, 3.03, 3, 2],
    [-48.32, 41.51, 4, 2], [-47.97, 42.71, 4, 1], [-47.87, 43.61, 4, 1],
  ]) stacks(mesh, u, v, 0, kind, count);

  for (const [batch, v] of [[south, 1], [north, -79]]) {
    const displays = batch.finish("St. Jacobs market goods");
    const [x, z] = marketPoint(-70, v);
    details.push((p, phone) => {
      displays.visible = (p.x - x) ** 2 + (p.z - z) ** 2 < (phone ? 115 : 172) ** 2;
    });
  }
}
