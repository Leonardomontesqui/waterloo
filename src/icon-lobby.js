import { floorWalls } from "./plan.js";
import { iconFloor } from "./icon-grade.js";
import {
  iconEntries,
  galleryHeight,
  galleryRise as mezz,
  lobbyDepth as front,
} from "./icon-floor.js";
import { PI, textures as t } from "./build.js";
import {
  Interior,
  finish,
  graphite,
  nickel,
  quarter,
  plaster,
} from "./icon-interior.js";
import {
  lobbySeat,
  table,
  elevator,
  callPanel,
  pendant,
  magazine,
} from "./icon-furniture.js";

function reception(b, x) {
  const f = b.frame(x, 2.77);
  const { stone, oak } = finish();
  f.block(0, -0.844, 5.224, 2.362, true);
  f.box(0, 1.63, -1.949, 5.201, 3.26, 0.188, 0x434044);
  f.box(0, 0.499, 0, 4.477, 0.998, 0.358, 0x17191d, t.painted);
  f.box(0, 1.04, 0, 4.477, 0.084, 0.582, 0x55535a, stone);
  f.box(0, 0.9855, 0.197, 4.477, 0.025, 0.036, graphite);
  f.glass(0, 0.534, 0.185, 4.472, 0.888, t.glass, 0x242527);
  for (let k = 0; k < 7; k++) {
    const x = 0.64 * (k - 3);
    f.box(x - 0.307, 0.527, 0.198, 0.026, 0.891, 0.017, 0x3c4146, t.zinc);
    f.box(x + 0.062, 0.521, 0.2, 0.021, 0.836, 0.019, 0x33373a, t.zinc);
    for (const y of [0.239, 0.791]) {
      f.box(x + 0.194, y, 0.209, 0.019, 0.252, 0.018, 0x43454c, t.zinc);
      f.box(x + 0.098, y, 0.211, 0.534, 0.022, 0.017, 0x404448, t.zinc);
    }
  }
  for (const y of [0.13, 0.458, 0.569, 0.926])
    f.box(0, y, 0.225, 4.435, 0.023, 0.019, 0x3e4145, t.zinc);
  for (const side of [-1, 1]) {
    f.box(side * 2.423, 0.572, 0.057, 0.369, 1.144, 0.56, 0x27262c, stone);
    f.box(
      side * 2.336,
      1.6315,
      -1.2975,
      0.512,
      3.263,
      1.115,
      graphite,
      t.painted,
    );
    for (let i = 0; i < 12; i++) {
      const w =
        side < 0
          ? 0.29 + Math.max(i - 7, 0) * 0.232
          : [
              1.12, 1.12, 0.88, 0.63, 0.35, 0.56, 0.82, 1.08, 1.31, 1.55, 1.87,
              2.16,
            ][i];
      f.box(
        side * (2.65 - w * 0.5),
        0.137 + i * 0.273,
        -0.583,
        w,
        i === 11 ? 0.256 : 0.269,
        0.314,
        [0x925b35, 0xa1714a, 0x82472d, 0x9f6238][i % 4],
        oak,
      );
    }
  }
  f.box(-0.328, 3.14, -0.583, 1.623, 0.247, 0.314, 0x895434, oak);
  f.box(2.71, 1.634, -0.164, 0.117, 3.267, 0.99, 0x26262a, stone);
  f.block(2.71, -0.164, 0.117, 0.99, true);
  f.decal(
    0,
    1.986,
    -1.84,
    2.497,
    0.713,
    (g, w, h) => {
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "500 " + h * 1.18 + "px Jost";
      for (const [c, d] of [
        ["#332e2b", 8],
        ["#fff9ef", 0],
      ]) {
        g.fillStyle = c;
        g.fillText("ICON", w / 2 + d, h * 0.53 + d, w * 0.961);
      }
    },
    744,
  );
  for (const u of [-1.518, -0.506, 0.506, 1.518]) {
    pendant(f, u, -0.22, 3.269, 2.392);
    f.oval(u, 2.281, -0.22, 0.176, 0.245, 0.176, 0xffffff, t.insideGlass);
  }
  for (const u of [-1.41, 0.68, 1.15]) {
    f.box(u, 1.087, 0.028, 0.214, 0.01, 0.133, nickel, t.zinc);
    f.box(u, 1.213, -0.009, 0.205, 0.249, 0.009, plaster, t.painted, -0.157);
    f.box(u, 1.282, -0.011, 0.186, 0.062, 0.012, 0x586774, t.painted, -0.157);
  }
  f.contact(0, 0, 6.41, 1.076);
  magazine(f, 1.77, 1.082, 0.01, 0x615143);
}

const side = 6.27;

function stoneFloor(b, s) {
  const { stone } = finish();
  const X = [-side, -4.39, -3.99, -1.217, -0.806, 2.002, 2.413, side].map(
    (x) => x * s,
  );
  const Z = [-front, 0.705, 1.039, 3.638, 4.046, 6.61, 7.019, front];
  for (let i = 1; i < X.length; i++)
    for (let j = 1; j < Z.length; j++) {
      const l = Math.min(X[i - 1], X[i]),
        r = Math.max(X[i - 1], X[i]);
      const n = Z[j - 1],
        a = Z[j];
      if (i % 2 && j % 2) b.tile(l, n, r, a, t.marble);
      else
        b.box(
          (l + r) / 2,
          -0.032,
          (a + n) / 2,
          r - l,
          0.064,
          a - n,
          0x302e31,
          0,
          0,
          0,
          stone,
        );
    }
}

function foyer(b, s) {
  const x = 0.2215 * s;
  const { oak, fabric } = finish();
  const frame = b.frame(x, front, PI);
  frame.box(0, 0.007, 1.579, 2.221, 0.01, 3.008, 0x43434a, fabric);
  frame.box(0, 3.212, 1.39, 3.341, 0.224, 2.642, plaster);
  frame.box(0, 3.216, 2.728, 3.347, 0.271, 0.09, 0x626264, t.zinc);
  for (const d of [-1, 1]) {
    const wing = b.frame(x + d * 1.592, front - 1.399, -d * quarter);
    wing.glass(0, 1.55, 0, 2.623, 3.1);
    for (const u of [-1.278, 1.278])
      wing.box(u, 1.552, 0, 0.062, 3.104, 0.081, nickel, t.zinc);
    for (const y of [0.038, 2.25, 2.857])
      wing.box(0, y, 0, 2.618, 0.042, 0.067, nickel, t.zinc);
    wing.block(0, 0, 2.623, 0.089, true);
    frame.glass(1.235 * d, 1.123, 2.708, 0.713, 2.238);
    frame.box(0.877 * d, 1.133, 2.725, 0.043, 2.226, 0.064, nickel, t.zinc);
    frame.box(1.236 * d, 1.07, 2.73, 0.715, 0.054, 0.083, nickel, t.zinc);
    frame.block(1.235 * d, 2.708, 0.713, 0.085, true);
    b.downlight(x + d * 1.089, front - 1.4, 3.1);
  }
  frame.glass(0, 2.674, 2.705, 3.172, 0.836);
  for (const y of [2.25, 2.857])
    frame.box(0, y, 2.713, 3.184, 0.049, 0.084, nickel, t.zinc);
  frame.box(0, 2.675, 2.71, 0.047, 0.799, 0.063, nickel, t.zinc);

  const bay = b.frame(side * s, front - 3.103, -s * quarter);
  bay.box(0, 0.439, 0.471, 5.912, 0.098, 0.699, 0x99633f, oak);
  bay.block(0, 0.47, 5.914, 0.701, true);
  for (const d of [-0.311, 0.378, 1.068]) bay.seat(d * s, 0.488, 0.556, 1.335);
  for (const d of [-1.733, 1.733]) {
    bay.box(d, 0.196, 0.311, 0.123, 0.392, 0.512, graphite);
    bay.box(d, 3.619, 0.332, 0.612, 6.262, 0.535, plaster);
  }
}

function stair(b, s) {
  const x = -5.305 * s;
  const f = b.frame(x, 9.161);
  const step = mezz / 19;
  const run = 0.29;
  for (let i = 0; i < 19; i++) {
    const z = -(i + 0.5) * run;
    const y = (i + 1) * step;
    f.box(0, y - 0.061, z, 1.476, 0.066, 0.286, graphite);
    f.box(0, y - 0.014, z, 1.471, 0.028, 0.274, 0x94887b, finish().oak);
  }
  const slope = Math.atan2(mezz, run * 19);
  for (const sign of [-1, 1]) {
    const u = sign * 0.747;
    f.box(u, 1.761, -2.752, 0.093, 0.233, 6.532, graphite, t.painted, slope);
    f.box(
      u,
      2.412,
      -2.754,
      0.018,
      0.815,
      6.453,
      0xc0d0d5,
      t.insideGlass,
      slope,
    );
    f.tube([u, 1.205, -0.023], [u, 4.694, -5.467], 0.04, nickel);
    f.tube([u, 0.947, -0.031], [u, 4.428, -5.46], 0.023, nickel);
    for (const k of [0, 6, 12, 18]) {
      const v = (k + 0.42) * run,
        y = step * (k + 0.42);
      f.box(u, y + 0.584, -v, 0.029, 1.189, 0.025, nickel, t.zinc);
    }
  }
  f.box(0, 3.398, -5.888, 1.867, 0.262, 0.756, plaster);
}

const tables = [-1.884, 1.331, 4.542];

function studyWindows(b, s) {
  const { oak } = finish();
  const m = b.frame(0, 2.2);
  m.box(0.878 * s, 3.399, -5.478, 10.784, 0.26, 13.964, plaster);
  m.box(-5.392 * s, 3.399, -5.882, 1.756, 0.26, 13.156, plaster);
  m.box(0.878 * s, 3.483, 1.509, 10.784, 0.428, 0.215, plaster);
  m.box(-4.233 * s, 3.427, 3.795, 0.286, 0.342, 4.356, plaster);
  m.box(-4.218 * s, 3.375, 5.932, 0.473, 6.75, 0.517, plaster);
  m.block(-4.218 * s, 5.932, 0.473, 0.517, true);
  m.box(-4.224 * s, 1.633, 1.787, 0.399, 3.266, 0.42, plaster);
  m.block(-4.224 * s, 1.787, 0.399, 0.42, true);
  m.box(-0.811 * s, 3.468, 6.128, 6.551, 0.354, 0.243, plaster);
  for (const [lo, hi] of [
    [-side, -4.221],
    [-2.42, side],
  ])
    m.box(
      ((lo + hi) * s) / 2,
      5.132,
      -2.387,
      hi - lo,
      3.206,
      0.1,
      0x60514a,
      oak,
    );
  m.box(-3.3205 * s, 6.252, -2.387, 1.801, 0.981, 0.1, 0x60514a, oak);
  m.glass(0.861 * s, 5.158, 1.261, 10.686, 3.136);
  for (let i = 0; i < 10; i++) {
    const x = (-4.477 + i * 1.185) * s;
    m.box(x, 5.14, 1.266, 0.043, 3.219, 0.067, nickel, t.zinc);
    m.box(x, 6.695, 1.389, 0.037, 0.049, 0.178, nickel, t.zinc);
  }
  for (const u of tables) {
    const x = u * s;
    m.pole(x, 4.262, -0.126, 1.109, 0.045, plaster, t.zinc);
    m.pole(x, 3.887, -0.126, 0.072, 0.712, nickel, t.zinc);
    m.pole(x, 3.55, -0.126, 0.446, 0.039, nickel, t.zinc);
    for (const d of [-1, 1]) {
      m.box(x + d * 0.746, 3.968, -0.125, 0.431, 0.048, 0.474, plaster);
      m.box(x + d * 0.957, 4.154, -0.125, 0.044, 0.441, 0.467, plaster);
      m.pole(x + d * 0.744, 3.737, -0.125, 0.053, 0.416, nickel, t.zinc);
    }
    for (const offset of [-0.14, 0, 0.14])
      m.box(x + offset, 6.709, -0.449, 0.098, 0.082, 3.369, 0x8e654a, oak);
    b.downlight(x + 0.458, 1.588);
  }
  for (const u of [-4.42, -1.91, 0.51, 2.98, 5.12]) {
    b.downlight(u, 3.188, 3.269);
    b.downlight(u, 5.845);
    b.downlight(u, 9.573);
  }
}

function letterboxes(b, s) {
  const f = b.frame(4.44 * s, -3.109);
  f.box(0, 1.123, 0.136, 3.448, 2.246, 0.272, graphite, t.painted);
  f.block(0, 0.148, 3.448, 0.329, true);
  f.decal(
    0,
    1.218,
    0.278,
    3.354,
    1.521,
    (g, w, h) => {
      g.scale(w / 1341.6, h / 608.4);
      g.fillStyle = "#25272a";
      g.fillRect(0, 0, 1342, 609);
      for (let i = 0; i < 13; i++) {
        for (let j = 0; j < 9; j++) {
          const x = i * 103.2 + 1.2,
            y = j * 67.6 + 1.2;
          g.fillStyle = j
            ? ["#989793", "#9b9a97", "#a19e97"][(i + 2 * j) % 3]
            : "#807f7b";
          g.fillRect(x, y, 100.4, 65.2);
          g.fillStyle = "#c8c7bf";
          g.fillRect(x, y, 100.4, 1.4);
          g.fillStyle = "#555658";
          g.fillRect(x + 37, y + 23, 40, 15);
          g.fillStyle = "#e3ded2";
          g.fillRect(x + 39, y + 24, 36, 12);
          g.fillStyle = "#33343a";
          g.beginPath();
          g.arc(x + 20, y + 31, 6.4, 0, PI * 2);
          g.fill();
          g.fillStyle = "#bbb8af";
          g.fillRect(x + 17, y + 30, 6, 2);
        }
      }
    },
    896,
  );
  f.box(0, 0.451, 0.361, 3.491, 0.033, 0.238, 0x2c292b, finish().stone);
  f.block(0, 0.368, 3.491, 0.24);
  b.downlight(4.498 * s, -1.112, 3.269);
}

function lifts(b, s, label) {
  const liftWall = -4.789 * s;
  for (const z of [-5.613, -7.837]) {
    elevator(b, liftWall, z, s * quarter, label);
    b.actions.push({
      kind: "lift",
      name: "Use elevator",
      x: liftWall + 0.734 * s,
      z,
      y: b.datum,
      reach: 1.526,
    });
  }
  callPanel(b, liftWall + 0.008 * s, -6.725, s * quarter);
}

function core(b, s, counter) {
  const { oak } = finish();
  const charcoal = 0x474447,
    wood = 0x965e38;
  const passage = s > 0 ? -3.359 : 3.532;
  const mail = 4.495 * s;
  const surround = s > 0 ? wood : charcoal;
  const wall = (l, n, r, a, color = charcoal, mat) =>
    b.partition(
      Math.min(l * s, r * s),
      n,
      Math.max(l * s, r * s),
      a,
      color,
      3.266,
      mat,
    );
  wall(-side, -front, -4.791, 3.291);
  wall(-1.863, -front, 2.625, 0.721);
  wall(2.625, -front, side, -3.112);
  wall(-4.787, 0.922, -4.467, 5.78, surround, s > 0 ? oak : t.painted);
  const m = b.frame(0, 0);
  m.box(-s * (side + 0.062), 3.375, 0, 0.124, 6.75, front * 2, charcoal);
  m.box(s * (side - 0.106), 3.375, -3.103, 0.084, 6.75, 14.314, charcoal);
  m.box(0, 3.375, -front - 0.061, 12.54, 6.75, 0.122, charcoal);
  function opening(x, w, a, c, color, material) {
    const l = x - w / 2,
      r = x + w / 2;
    for (const [start, end] of [
      [a, l],
      [r, c],
    ]) {
      if (end - start <= 0) continue;
      b.partition(start, 0.73, end, 0.922, color, 3.266, material);
    }
    m.box(x, 2.787, 0.826, w, 0.958, 0.192, color, material);
  }
  const left = counter - 2.601,
    right = counter + 2.601;
  opening(
    passage,
    1.752,
    s > 0 ? -4.787 : right,
    s > 0 ? left : 4.787,
    surround,
    s > 0 ? oak : t.painted,
  );
  opening(
    mail,
    1.611,
    s > 0 ? right : -side,
    s > 0 ? side : left,
    charcoal,
    t.painted,
  );
  if (s > 0) {
    for (let i = 1; i < 16; i++) {
      const y = i * 0.204;
      m.box(-4.464, y, 3.273, 0.01, 0.004, 4.984, 0x553321);
      for (const [a, c] of i < 12
        ? [
            [-4.467, passage - 0.876],
            [passage + 0.876, left],
          ]
        : [[-4.467, left]])
        m.box((a + c) / 2, y, 0.924, c - a, 0.004, 0.008, 0x553321);
    }
  }
  for (const d of [-1, 1])
    m.box(
      passage + d * 0.846,
      1.166,
      0.849,
      0.059,
      2.332,
      0.277,
      graphite,
      t.zinc,
    );
  m.box(passage, 2.331, 0.85, 1.775, 0.058, 0.282, graphite, t.zinc);
  m.box(passage, 0.005, 0.87, 1.644, 0.01, 0.114, graphite, t.zinc);
  m.box(
    passage + 1.097 * s,
    1.16,
    0.941,
    0.146,
    0.125,
    0.032,
    nickel,
    t.painted,
  );
  m.glass(passage + 1.097 * s, 1.16, 0.962, 0.098, 0.067, t.glass, 0x394f50);
  const liftWall = -4.789 * s;
  const entry = b.frame(liftWall, -1.788, s * quarter);
  entry.box(0, 1.625, 0.013, 5.014, 3.25, 0.024, 0x483c33, oak);
  for (const d of [-1.388, 1.388]) {
    entry.box(d, 1.624, 0.045, 0.072, 3.248, 0.04, graphite);
    entry.box(d, 1.601, 0.071, 0.283, 0.368, 0.031, 0x9f947e, t.zinc);
  }
  m.box(-3.315 * s, 2.983, -1.952, 2.944, 0.552, 5.264, 0x575350);
  for (const z of [-0.937, -3.165]) b.downlight(-3.245 * s, z, 2.707);
  lifts(b, s, "G");
  const f = b.frame(-1.869 * s, -4.766, -s * quarter);
  f.box(0, 1.627, 0.033, 10.785, 3.254, 0.064, 0x84664e, oak);
  for (const d of [-4.378, -2.189, 0, 2.189, 4.378]) {
    f.pole(d, 1.86, 0.159, 0.159, 0.312, 0xffdf9f, t.lit);
    f.box(d, 1.86, 0.074, 0.216, 0.412, 0.044, graphite, t.zinc);
    if (d <= 0) b.downlight(-3.245 * s, d - 4.766, 3.269);
  }
  m.box(-3.264 * s, 1.613, -10.218, 2.79, 3.226, 0.082, 0x775d48, oak);
  letterboxes(b, s);
}

function gallery(b, s) {
  const { oak } = finish();
  for (const [l, r] of [
    [-side, -4.221],
    [-2.42, side],
  ])
    b.block((s * (l + r)) / 2, -0.187, r - l, 0.1, true);
  b.block(0.861 * s, 3.461, 10.686, 0.078, true);
  for (const u of tables) {
    const x = u * s;
    b.block(x, 2.074, 2.018, 0.7);
    for (const d of [-1, 1]) {
      const chair = b.frame(x + d * 0.744, 2.075, -d * quarter);
      chair.seat(0, 0.463, 0, 0);
      b.seats.at(-1).approach = [x + d * 0.744, 1.254, mezz];
    }
    b.actions.push({
      kind: "study",
      name: "Study",
      x,
      z: 1.207,
      y: mezz,
      reach: 0.632,
    });
  }
  b.partition(
    -side,
    -front,
    s > 0 ? -4.791 : 1.863,
    -0.241,
    0x84664e,
    3.19,
    oak,
  );
  b.partition(
    s > 0 ? -1.863 : 4.791,
    -front,
    side,
    -0.241,
    0x84664e,
    3.19,
    oak,
  );
  lifts(b, s, "2");
  for (const z of [-1.436, -3.411, -5.613, -7.837]) b.downlight(-3.245 * s, z);
}

function installLobby(world, tower) {
  const { frame, side: s } = tower;
  const south = s > 0;
  const b = new Interior(side * 2, front * 2, 6.716);
  const layer = (lo, hi) => floorWalls(world.walls.between(lo, hi), frame);
  const shell = layer(iconFloor - 0.7, iconFloor + 6.72);
  shell.add([-side, front], [-side, -front]);
  shell.add([side, front], [side, -front]);
  shell.add([-side, -front], [side, -front]);
  shell.add([-4.558 * s, 9.161], [-4.558 * s, 3.391], 0.039);
  shell.add([-6.052 * s, 9.161], [-6.052 * s, 3.391], 0.039);
  b.walls = layer(iconFloor - 0.7, galleryHeight - 0.39);
  b.walls.add([-side * s, 3.651], [-4.558 * s, 3.651], 0.023);
  const counter = south ? 0.729 : -0.338;
  stoneFloor(b, s);
  foyer(b, s);
  studyWindows(b, s);
  stair(b, s);
  reception(b, counter);
  core(b, s, counter);
  const wait = south ? 3.273 : -2.849;
  const z = 5.452;
  lobbySeat(b, wait - 1.51, z, quarter);
  lobbySeat(b, wait + 1.51, z, -quarter);
  table(b, wait, z, quarter, 1.091, 0.688);
  const upper = b.raised(mezz);
  upper.walls = layer(galleryHeight - 0.38, iconFloor + 6.72);
  upper.h = 3.187;
  gallery(upper, s);
  const group = b.finish();
  const [x, z0] = frame.point(0, 0);
  group.name = tower.id + " lobby";
  group.position.set(x, iconFloor, z0);
  group.rotation.y = frame.angle;
  group.userData.range = 82;
  group.userData.center = group.position;
  for (const mesh of group.children) mesh.castShadow = false;
  world.group.add(group);
  for (const point of [...b.actions, ...b.seats]) {
    [point.x, point.z] = frame.point(point.x, point.z);
    point.y = iconFloor + (point.y ?? 0);
    if (point.approach) {
      const [x, z, y] = point.approach;
      point.approach = [...frame.point(x, z), iconFloor + y];
      point.angle += frame.angle;
      point.id = tower.id + "/" + point.id;
    }
  }
  return { actions: b.actions, seats: b.seats };
}

export function installLobbies(world) {
  return Object.fromEntries(
    iconEntries.map((t) => [t.tower, installLobby(world, t)]),
  );
}
