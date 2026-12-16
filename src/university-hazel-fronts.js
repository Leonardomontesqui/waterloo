import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";

const images = {
  brick: [0, 0, 4, 4], siding: [4, 0, 4, 4], stucco: [8, 0, 4, 4], slate: [12, 0, 4, 4],
  roof: [16, 0, 4, 4], hedge: [20, 0, 3, 4], granite: [23, 0, 3, 4], timber: [26, 0, 3, 4],
  stripe: [29, 0, 3, 4], up: [0, 4, 4, 4], upBlind: [4, 4, 4, 4], picture: [8, 4, 5, 4],
  yard: [13, 4, 4, 4], kitchen: [17, 4, 3, 4], door: [20, 4, 2, 4], porch: [22, 4, 2, 4],
  shed: [24, 4, 2, 4], hazelWindow: [26, 4, 3, 4], shingle: [29, 4, 3, 4], no36: [0, 8, 1, 1],
  no34: [1, 8, 1, 1], no32: [2, 8, 1, 1], no30: [3, 8, 1, 1], no28: [4, 8, 1, 1], no26: [5, 8, 1, 1],
  no245: [6, 8, 2, 1], mail: [8, 8, 1, 1], footing: [9, 8, 3, 2], vent: [9, 10, 3, 2],
  mulch: [12, 8, 4, 4], plaque: [16, 8, 4, 2], poppy: [16, 10, 2, 2], marker: [18, 10, 2, 2],
  bronze: [20, 8, 5, 4], patina: [25, 8, 3, 4], stone: [28, 8, 4, 4], vents: [0, 9, 3, 3],
  copper: [3, 9, 3, 3], lobby: [6, 9, 3, 3], diagonal: [0, 12, 5, 5], stoneBay: [5, 12, 3, 5],
  oak: [8, 12, 4, 5], light: [12, 12, 5, 8], annex: [17, 12, 4, 5], chancel: [21, 12, 4, 5],
  bronzeWindow: [25, 12, 3, 5], corner: [28, 12, 4, 5], darkRoof: [0, 17, 5, 4], sideDoor: [5, 17, 3, 4],
  metal: [8, 17, 4, 4], lancet: [12, 20, 5, 1], grey: [17, 17, 3, 4], hemlock: [20, 17, 4, 4],
  red: [24, 17, 4, 4], southBay: [28, 17, 4, 4], glass: [0, 21, 5, 5], suite: [5, 21, 4, 5],
  albert: [9, 21, 4, 5], wing: [13, 21, 3, 5], stair: [16, 21, 4, 5], screen: [20, 21, 4, 3],
  cafe: [24, 21, 5, 5], shopDoor: [29, 21, 3, 5], eightySix: [0, 26, 4, 5], albertDoor: [4, 26, 4, 5],
  burger: [8, 26, 9, 2], church: [17, 26, 6, 2], awning: [20, 24, 4, 2], reflect: [23, 26, 4, 5],
  burgerWindow: [27, 26, 5, 5], plaza: [8, 28, 5, 4], tilt: [13, 28, 5, 4], asphalt: [18, 28, 5, 4],
  white: [31, 31, 1, 1],
};

const albert = new Set([4165832149, 862934321, 1986379541]);
const hazel = new Set([
  553019003, 3175826427, 1859811271,
  3888297607, 1888912707, 282126947, 915015647, 2679783059, 1455567271,
  1353922635, 1713350667, 1583017019, 1106700115, 945663015, 1176244271,
]);
const ivory = 0xe3e1d6, slate = 0x403a37, steel = 0x939799, bronze = 0x514a43;
const tones = [0xffffff, 0xfbfaf7, 0xf3f4f4, 0xfafaff, 0xf8f6f0];
let material;

function shell(m, plan, top, paint) {
  for (let i = 0; i < plan.length; i++) {
    const f = m.face(plan[i], plan[(i + 1) % plan.length]);
    f.stop(0, f.length, 0, 0.04, -0.15, top);
    paint(f, i, f.length);
  }
}

function box(m, plan, y, top, skin, cap = skin) {
  for (let i = 0; i < plan.length; i++) m.wall(plan[i], plan[(i + 1) % plan.length], y, top, skin);
  m.cap(plan, top, cap);
}

function post(m, f, u, d, top, width, skin) {
  const r = width / 2;
  f.box(u - r, u + r, -0.045, top, d - r, d + r, skin, skin, true);
  m.collision(f.point(u, d), f.point(u, d), r, -0.17, top);
}

function hedge(m, f, l, r, d, width, h) {
  const a = d - width / 2, b = d + width / 2;
  f.box(l, r, -0.03, h * 0.77, a, b, "hedge", "hedge", true);
  const foot = [f.point(l, a), f.point(l, b), f.point(r, b), f.point(r, a)];
  const crown = [f.point(l + 0.16, a + 0.12), f.point(l + 0.16, b - 0.12),
    f.point(r - 0.16, b - 0.12), f.point(r - 0.16, a + 0.12)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    m.quad(foot[i], foot[j], crown[j], crown[i], h * 0.77, h, "hedge");
  }
  m.cap(crown, h, "hedge");
  f.stop(l + width * 0.36, r - width * 0.36, d, width * 0.5, -0.14, h);
}

// Continue each landing to the measured outer edge of the existing path.
function walk(path, f, center, width, [x, z, u, v], back = 0) {
  const p = f.point;
  function end(s) {
    const [a, b] = p(s), [c, d] = p(s, 1);
    return p(s, ((x - a) * (v - z) - (z - b) * (u - x)) /
      ((c - a) * (v - z) - (d - b) * (u - x)));
  }
  const l = center - width / 2, r = center + width / 2;
  path.polygon([p(l, back), end(l), end(r), p(r, back)], 0.019);
}

function ridged(m, f, depth, eave, ridge, skin, end, lip = 0.16) {
  const p = f.point, l = -lip, r = f.length + lip, mid = -depth / 2;
  m.quad(p(l, lip), p(r, lip), p(r, mid), p(l, mid), eave, ridge, skin);
  m.quad(p(r, -depth - lip), p(l, -depth - lip), p(l, mid), p(r, mid), eave, ridge, skin);
  for (const [u, a, b] of [[r, lip, -depth - lip], [l, -depth - lip, lip]]) {
    const q = 0.01 * Math.sign(b - a);
    m.quad(p(u, a), p(u, b), p(u, mid + q), p(u, mid - q), eave, ridge, end);
  }
  f.deck(l, r, lip, -depth - lip, eave, ivory);
  f.panel(l, r, eave - 0.09, eave, ivory, lip);
  f.panel(r, l, eave - 0.09, eave, ivory, -depth - lip);
}

function victoryRow(m, path, a, b, count, edge, street = false) {
  const f = m.face(a, b), p = f.point, w = f.length / count, depth = 8.08;
  const rear = m.face(p(f.length, -depth), p(0, -depth));
  const color = street ? 0xffffff : 0xf7eee8;
  for (const front of [f, rear]) front.stop(0, f.length, 0, 0.04, -0.12, 5.88);
  const ends = [m.face(p(0, -depth), a), m.face(b, p(f.length, -depth))];
  for (const end of ends) {
    end.bays(0, depth, -0.08, 3.13, 2, 1, "brick", 0, color);
    end.bays(0, depth, 3.13, 5.9, 2, 1, "siding");
    end.stop(0, depth, 0, 0.04, -0.12, 5.89);
  }
  ridged(m, f, depth, 5.9, 7.79, "slate", "siding");
  for (let i = 0; i < count; i++) {
    const x = i * w, r = x + w, mid = x + w / 2;
    const even = i % 2 === 0, u = even ? r - 1.71 : x + 1.71;
    f.panel(x, mid, -0.08, 3.13, even ? "picture" : "brick", 0, color);
    f.panel(mid, r, -0.08, 3.13, even ? "brick" : "picture", 0, color);
    f.panel(x, mid, 3.13, 5.9, i % 3 === 1 ? "upBlind" : "up");
    f.panel(mid, r, 3.13, 5.9, i % 3 === 1 ? "up" : "upBlind");
    f.panel(u - 0.56, u + 0.56, 0.024, 2.25, i % 3 === 0 ? "porch" : "door", 0.043);
    const plate = u + (even ? -0.83 : 0.83);
    f.panel(plate - 0.17, plate + 0.17, 1.02, 1.27, "mail", 0.048);
    if (street) f.panel(plate - 0.13, plate + 0.13, 1.61, 1.8, "no" + (36 - i * 2), 0.042);
    const target = street && i === 0 ? [1420.92, 162.56, 1437, 162.5] : edge;
    walk(path, f, u, 1.22, target);
    const l = f.length - r, right = f.length - x;
    const v = even ? l + 1.46 : right - 1.46;
    rear.bays(l, right, 3.13, 5.9, 2, 1, "up", 0, tones);
    rear.panel(l, l + w / 2, -0.08, 3.13, even ? "brick" : "yard");
    rear.panel(l + w / 2, right, -0.08, 3.13, even ? "yard" : "brick");
    rear.panel(v - 0.52, v + 0.52, 0.024, 2.16, "shed", 0.048);
    rear.box(v - 0.77, v + 0.77, 2.24, 2.35, 0, 0.88, "awning", ivory);
    if (even) {
      const j = r - 2.82, k = r + 2.82;
      m.quad(p(j), p(j, 1.12), p(k, 1.12), p(k), [2.76, 2.45], [2.45, 2.76], "awning");
      f.panel(j, k, 2.31, 2.45, "awning", 1.12);
      f.deck(j, k, 1.12, 0, 2.31, ivory);
      for (const [s, d, e] of [[j, 0, 1.12], [k, 1.12, 0]])
        m.wall(p(s, d), p(s, e), 2.31, d === 0 ? [2.45, 2.76] : [2.76, 2.45], ivory);
      f.box(r - 0.25, r + 0.25, 7.39, 8.39, -4.72, -4.21, "brick", slate, true);
    }
  }
  return f;
}

function veteranHomes(m, road, path) {
  const row = victoryRow(m, path, [1429.06, 154.27], [1471.81, 154.45], 6,
    [1437, 162.5, 1480, 162.5], true);
  victoryRow(m, path, [1408.4, 137.7], [1416.9, 149.3], 2, [1398.41, 132.31, 1421.08, 162.44]);
  victoryRow(m, path, [1486.9, 150.5], [1495.7, 123], 4, [1493.558, 155, 1504.08, 122.12]);
  victoryRow(m, path, [1529.5, 134.1], [1525.2, 147.5], 2, [1516.105, 155, 1529.054, 115]);
  for (const [x, u] of [[1433.57, 1438.8], [1447.6, 1452.98], [1461.38, 1466.42]]) {
    road.polygon([[x, 131.44 - (x - 1430.22) * 0.0033], [x, 146.21],
      [u, 146.21], [u, 131.44 - (u - 1430.22) * 0.0033]], 0.022);
  }
  hedge(m, row, 0.39, 3.74, 0.78, 0.87, 1.21);
  hedge(m, row, 10.12, 12.56, 0.94, 0.91, 0.85);
  hedge(m, row, 24.35, 26.63, 0.72, 0.82, 1.16);
  hedge(m, row, 39.28, 42.39, 0.72, 0.89, 0.71);
}

function veteransGreen(m, path) {
  path.polygon([[1398.011, 144.658], [1400.189, 144.342], [1401.53, 145.77],
    [1402.27, 147.41], [1402.19, 149.04], [1401.48, 150.7], [1400.3, 151.72],
    [1399.3, 153.68], [1395.88, 153.24], [1394.12, 151.96], [1393.59, 150.56],
    [1393.28, 148.47], [1393.55, 146.79], [1394.65, 145.39], [1396.12, 144.74]], 0.019);
  const x = 1397.8, z = 148.41;
  const bed = Array.from({ length: 20 }, (_, j) => {
    const t = j * Math.PI / 10;
    return [x + 2.14 * Math.cos(t), z + 1.69 * Math.sin(t)];
  });
  m.cap(bed, 0.043, "mulch");
  const plinth = (r, s) => [[x - r, z - s + 0.34], [x - r, z + s - 0.34],
    [x - r + 0.34, z + s], [x + r - 0.34, z + s], [x + r, z + s - 0.34],
    [x + r, z - s + 0.34], [x + r - 0.34, z - s], [x - r + 0.34, z - s]];
  box(m, plinth(1.68, 1.02), 0.037, 0.21, "footing");
  box(m, plinth(1.59, 0.96), 0.21, 0.99, "granite");
  box(m, plinth(1.72, 1.07), 0.99, 1.135, "granite", "grey");
  const front = m.face([x - 1.59, z - 0.62], [x - 1.59, z + 0.62]);
  front.panel(0.066, 1.174, 0.303, 0.878, "plaque", 0.028);
  for (const i of [1, 7]) {
    const ring = plinth(1.59, 0.96);
    m.face(ring[i], ring[(i + 1) % 8]).panel(0.023, 0.454, 0.38, 0.811, "poppy", 0.027);
  }
  m.collision([x - 0.88, z], [x + 0.9, z], 1.1, -0.1, 3.81);

  // The bronze group narrows and rises away from the inscription.
  const relief = [
    [-1.35, 0.34, 1.135, 1.41], [-0.87, 0.62, 1.135, 1.54],
    [-0.51, 0.61, 1.135, 1.89], [-0.13, 0.61, 1.135, 2.39],
    [0.44, 0.57, 1.135, 2.69], [0.93, 0.51, 1.135, 2.92],
    [1.24, 0.44, 1.54, 2.95], [1.43, 0.39, 1.96, 3.08],
    [2.16, 0.29, 2.47, 3.21], [3.02, 0.13, 3.03, 3.42], [3.66, 0.026, 3.52, 3.59],
  ];
  for (let i = 1; i < relief.length; i++) {
    const [a, w, l, t] = relief[i - 1], [b, d, h, u] = relief[i];
    const nw = [x + a, z - w], sw = [x + a, z + w];
    const ne = [x + b, z - d], se = [x + b, z + d];
    m.wall(sw, se, [l, h], [u, t], "bronze");
    m.wall(ne, nw, [h, l], [t, u], "bronze");
    m.quad(nw, sw, se, ne, t, u, "patina");
    if (h > 1.135) m.quad(sw, nw, ne, se, l, h, "patina");
    if (i === 1) m.wall(nw, sw, l, t, "patina");
    if (i === relief.length - 1) m.wall(se, ne, h, u, "patina");
  }
  function casting(cx, cz, sections) {
    let last, base;
    for (const [y, r, s, offset] of sections) {
      const rim = Array.from({ length: 6 }, (_, j) => {
        const t = -j * Math.PI / 3;
        return [x + cx + offset + Math.cos(t) * r, z + cz + Math.sin(t) * s];
      });
      if (last) for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        m.quad(last[i], last[j], rim[j], rim[i], base, y, "patina");
      }
      last = rim;
      base = y;
    }
    m.cap(last, base, "patina");
  }
  for (const [dx, dz, y, scale] of [[-1.13, -0.13, 2.2, 1.03], [-0.74, 0.36, 2.51, 1],
    [-0.51, -0.38, 2.61, 0.95], [-0.23, 0.01, 2.79, 0.92], [0.12, 0.34, 2.91, 0.86],
    [0.51, -0.28, 3.06, 0.82], [1.09, 0.22, 3.13, 0.71], [1.63, -0.12, 3.29, 0.65]]) {
    const s = scale;
    casting(dx, dz, [[y - 1.04 * s, 0.33 * s, 0.29 * s, -0.11 * s],
      [y - 0.39 * s, 0.25 * s, 0.36 * s, 0], [y - 0.25 * s, 0.13 * s, 0.14 * s, -0.06],
      [y - 0.08 * s, 0.17 * s, 0.153 * s, -0.1], [y, 0.08 * s, 0.09 * s, -0.083]]);
    if (dx > -1) casting(dx, dz, [[y - 0.11 * s, 0.21 * s, 0.215 * s, -0.09],
      [y - 0.04 * s, 0.157 * s, 0.144 * s, -0.09], [y + 0.032, 0.075 * s, 0.07 * s, -0.08]]);
  }
  for (const side of [-1, 1]) {
    casting(-1.4, side * 0.16 - 0.13, [[1.135, 0.2, 0.18, 0], [1.52, 0.16, 0.17, 0.02],
      [1.65, 0.25, 0.16, 0.14], [1.73, 0.19, 0.12, 0.24]]);
    casting(-1.09, side * 0.31 - 0.13, [[1.6, 0.12, 0.13, -0.38],
      [1.74, 0.17, 0.14, -0.14], [1.95, 0.14, 0.13, 0.03]]);
  }
  const marker = m.face([1393.46, 145.82], [1393.46, 146.6]);
  marker.box(0, 0.78, -0.03, 1.19, -0.48, 0, "marker", "granite", true);
  marker.stop(0.15, 0.64, -0.24, 0.235, -0.13, 1.19);
  for (const [a, b] of [[[1393.51, 152.28], [1392.77, 150.42]],
    [[1403.01, 149.31], [1403.06, 147.31]]]) {
    const f = m.face(a, b), l = f.length;
    f.box(0, l, 0.404, 0.47, -0.24, 0.25, 0x333638, 0x302f30, true);
    f.box(0, l, 0.48, 0.88, -0.27, -0.194, "vents", 0x343432, true);
    for (const u of [0.18, l - 0.18]) f.box(u - 0.046, u + 0.046, -0.034, 0.41, -0.21, 0.17, slate, slate, true);
    f.stop(0.13, l - 0.13, -0.025, 0.264, -0.12, 0.87);
  }
  hedge(m, m.face([1401.34, 143.85], [1399.84, 141.28]), 0, 2.56, 0.38, 0.69, 0.98);
}

function hazel245(m, road, path) {
  const a = [1323.61, 143.88], b = [1323.89, 153.54], c = [1334.43, 153.27], d = [1334.14, 143.61];
  shell(m, [a, b, c, d], 5.69, (f, i, w) => {
    if (i === 1) {
      f.panel(0, 3.78, -0.06, 2.93, "hazelWindow");
      f.panel(3.78, 6.55, -0.06, 2.93, "stucco");
      f.panel(6.55, w, -0.06, 2.93, "hazelWindow");
      f.panel(4.67, 5.83, 0.026, 2.28, "porch", 0.04);
      f.panel(6.04, 6.42, 1.51, 1.74, "no245", 0.048);
      f.box(3.98, 6.57, 2.41, 2.59, 0, 0.96, "awning", ivory);
      f.bays(0, w, 2.93, 5.69, 3, 1, "hazelWindow");
      ridged(m, f, 9.66, 5.69, 7.39, "shingle", "siding");
    } else {
      f.bays(0, w, -0.06, 5.69, 3, 2, "hazelWindow", 0, tones);
      if (i === 2) {
        f.box(1.12, 5.93, 0, 2.71, 0, 1.83, "lobby", "stucco");
        f.stop(1.12, 5.93, 1.76, 0.08, -0.13, 2.71);
        for (const u of [1.12, 5.93]) m.collision(f.point(u), f.point(u, 1.82), 0.04, -0.13, 2.71);
      }
    }
  });
  path.polygon([[1328.54, 157], [1328.51, 161.941], [1329.7, 161.9446], [1329.72, 157]], 0.019);
  path.polygon([[1336.08, 147.3], [1336.24, 152.15], [1336.29, 153.9965],
    [1337.65, 153.9895], [1337.47, 147.3]], 0.019);
  road.polygon([[1311.51, 144], [1311.6, 157.95], [1328.534, 157.95], [1328.54, 157], [1328.556, 154.05],
    [1322.94, 154.05], [1322.6, 143.9]], 0.022);
  road.polygon([[1329.7364, 154.03], [1329.72, 157], [1329.7161, 157.97],
    [1347.435, 157.93], [1347.332, 153.94]], 0.022);
}

function stMichael(m, road, path) {
  // The flared roof widens towards University. These sections span both
  // pitches, with the ridge moving east by about a metre along the nave.
  const profile = [[-1, 3.65], [-0.8, 4.54], [-0.62, 5.69], [-0.46, 7.01],
    [-0.32, 8.59], [-0.2, 10.53], [-0.1, 12.68], [-0.044, 14.54], [0, 16.28]];
  for (let i = profile.length - 2; i >= 0; i--) profile.push([-profile[i][0], profile[i][1]]);
  function section(t, s) {
    const x = 1156.94 - 1.01 * t + (13.52 - 4.75 * t) * s;
    const z = 149.76 - t * 45.39 - Math.abs(s) * (3.15 - 4.06 * t);
    return [x, z];
  }
  const height = (h, t) => h + (h - 3.65) * t * 0.087;
  for (let i = 1; i < profile.length; i++) {
    const [a, h] = profile[i - 1], [b, k] = profile[i];
    for (let j = 0; j < 5; j++) {
      const t = j / 5, u = (j + 1) / 5;
      m.quad(section(t, a), section(t, b), section(u, b), section(u, a),
        [height(h, t), height(k, t)], [height(k, u), height(h, u)], "darkRoof");
    }
    const l = section(0.014, a), r = section(0.014, b);
    m.wall(section(0, a), section(0, b), [h - 0.18, k - 0.18], [k, h], ivory);
    m.quad(l, r, section(0, b), section(0, a), [h - 0.18, k - 0.18], [k - 0.18, h - 0.18], bronze);
    m.wall(l, r, 3.19, [k - 0.18, h - 0.18], "diagonal");
    m.wall(section(1, b), section(1, a), 3.62, [height(h, 1), height(k, 1)], "diagonal");
  }
  const crown = m.face([1154.4, 149.23], [1159.48, 149.23]);
  crown.panel(0, 5.08, 3.63, 10.51, "light");
  m.quad(crown.point(0), crown.point(5.08), crown.point(2.63), crown.point(2.45),
    10.51, 15.57, "lancet");
  for (const [u, top] of [[0, 10.53], [1.24, 13.02], [2.54, 15.65], [3.84, 13.02], [5.08, 10.53]])
    crown.box(u - 0.054, u + 0.054, 3.61, top, -0.71, 0.09, steel, steel);
  const front = m.face([1149.76, 147.19], [1164.12, 147.19]);
  front.bays(0, 14.36, -0.1, 3.19, 5, 1, "timber");
  front.stop(0, 14.36, 0, 0.05, -0.1, 16.28);
  for (const u of [2.67, 6.17, 9.67]) {
    front.panel(u, u + 2.03, 0.023, 2.63, "oak", 0.045);
    front.panel(u - 0.11, u + 2.14, 2.68, 2.97, "lancet", 0.037);
  }
  for (const u of [0.38, 4.99, 9.36, 13.95]) post(m, front, u, 3.42, 2.95, 0.235, "stone");
  front.box(-0.17, 14.53, 2.87, 3.06, -0.28, 4.01, bronze, bronze);
  const p = front.point;
  const eaves = [p(-0.23, -0.36), p(-0.23, 4.08), p(14.59, 4.08), p(14.59, -0.36)];
  const top = [p(0.09, -0.24), p(0.09, 3.71), p(14.27, 3.71), p(14.27, -0.24)];
  for (let j = 0; j < 4; j++) {
    const k = (j + 1) % 4;
    m.quad(eaves[j], eaves[k], top[k], top[j], 3.02, 3.72, "copper");
  }
  m.cap(top, 3.72, "roof");
  for (const sign of [-1, 1]) {
    const a = section(0.014, sign), b = section(0.733, sign);
    const f = sign < 0 ? m.face(b, a) : m.face(a, b);
    f.bays(0, f.length, -0.11, 3.65, 9, 1, "stoneBay", 0, tones);
    f.stop(0, f.length, 0, 0.052, -0.1, 3.65);
    const near = sign < 0 ? m.face(a, p(0)) : m.face(p(14.36), a);
    near.bays(0, near.length, -0.09, 3.22, 2, 1, "stone");
    near.stop(0, near.length, 0, 0.045, -0.1, 3.41);
  }
  const hall = [[1142.03, 112], [1141.53, 117.84], section(0.733, -1), section(0.733, 1),
    [1171.36, 116.97], [1170.64, 113.51], [1172.82, 113.08], [1172.21, 109.63],
    [1169.99, 110.02], [1169.07, 103.98], [1161.48, 105.22], [1151.9, 105.93],
    [1151.76, 98.32], [1146.23, 98.48], [1146.31, 102.56], [1143.1, 102.72]];
  for (let i = 0; i < hall.length; i++) {
    if (i === 2 || i === 12) continue;
    const f = m.face(hall[i], hall[(i + 1) % hall.length]), w = f.length;
    f.stop(0, w, 0, 0.042, -0.13, 3.9);
    f.bays(0, w, -0.09, 3.91, Math.max(1, Math.round(w / 3.52)), 1,
      w > 4 && i !== 0 ? "stoneBay" : "stone");
    if (i === 0 || i === 6) f.panel(0.21, 2.06, 0.025, 2.56, "sideDoor", 0.041);
  }
  m.cap(hall, 3.91);
  const annex = [[1142.34, 82.79], [1142.79, 98.58], [1156.35, 98.19], [1155.89, 82.43]];
  const rear = [[1144.06, 68.08], [1144.48, 82.73], [1156.65, 82.39], [1156.28, 67.69]];
  shell(m, annex, 3.57, (f, i, w) => {
    f.bays(0, w, -0.08, 3.56, 4, 1, i === 1 ? "brick" : "annex", 0, tones);
    if (i === 0) f.panel(9.93, 11.72, 0.024, 2.51, "sideDoor", 0.044);
  });
  shell(m, rear, 5.12, (f, i, w) => {
    f.bays(0, w, -0.08, 5.12, 4, 2, i === 1 ? "brick" : "annex", 0, tones);
  });
  ridged(m, m.face(annex[1], annex[2]), 15.77, 3.56, 5.2, "shingle", "brick");
  ridged(m, m.face(rear[1], rear[2]), 14.68, 5.12, 6.69, "shingle", "brick");
  path.polygon([[1148.98, 147.5], [1149.02, 149.7], [1149.54, 149.7], [1149.54, 151.1],
    [1164.3, 151.1], [1164.3, 147.19], [1149.76, 147.19], [1149.1, 147.5]], 0.019);
  path.polygon([[1164.3, 148.4], [1173.65, 148.23], [1173.13, 116.45], [1174.43, 113.12],
    [1175.1388, 113.12], [1175.1, 111.6], [1174.9758, 110.8], [1172.42, 110.8], hall[6],
    [1171.26, 113.49], [1171.94, 146.45], [1164.3, 146.65]], 0.019);
  front.panel(5.29, 9.08, 2.99, 3.69, "church", 4.11);
  hedge(m, front, 14.87, 17.84, 4.08, 0.84, 0.76);
  hedge(m, front, 18.33, 20.84, 4.69, 1.31, 1.19);
}

function university86(m, road, path) {
  const plan = [[1082.42, 135.64], [1082.96, 151.96], [1097.64, 151.76],
    [1097.7, 152.71], [1105.76, 152.38], [1109.03, 149.02], [1108.83, 142.68],
    [1108.72, 133.94], [1099.12, 134.08], [1099.19, 135.63]];
  const roof = 17.86, high = 20.61, base = 3.21;
  shell(m, plan, high, (f, i, w) => {
    const n = Math.max(1, Math.round(w / 3.2));
    if (i === 4) {
      f.panel(0, w, -0.08, base, "grey");
      f.panel(1.02, w - 1.02, 0.025, 2.77, "eightySix", 0.042);
      f.box(0.29, w - 0.29, 2.91, 3.12, 0, 1.61, "timber", bronze);
      f.bays(0, w, base, high - 0.34, 1, 6, "corner", 0, tones);
      f.panel(0, w, high - 0.34, high, "red");
      return;
    }
    const rising = i >= 2 && i <= 5;
    const top = rising ? high : roof;
    f.bays(0, w, -0.08, base, n, 1, w > 2.8 ? "southBay" : "red");
    if (i === 1) f.panel(6.23, 8.47, 0.024, 2.62, "sideDoor", 0.044);
    f.bays(0, w, base, top - 0.31, n, rising ? 6 : 5, w > 2.8 ? "hemlock" : "red", 0, tones);
    f.panel(0, w, top - 0.31, top, "timber", 0, 0x734934);
    if (i === 1 || i === 5) {
      for (let j = 1; j < n; j++)
        f.box(w * j / n - 0.104, w * j / n + 0.104, base, top - 0.32, 0, 0.16, "red", bronze);
    }
  });
  m.cap(plan, roof);
  const tower = [plan[2], plan[3], plan[4], plan[5], plan[6],
    [1103.14, 142.79], [1103.17, 147.23], [1097.5, 147.36]];
  for (let i = 4; i < tower.length; i++)
    m.wall(tower[i], tower[(i + 1) % tower.length], roof, high, "red");
  m.cap(tower, high);
  box(m, [[1099.52, 144.41], [1099.52, 146.59], [1102.23, 146.59], [1102.23, 144.41]],
    roof, 19.42, "vent", steel);
  box(m, [[1098.42, 147.91], [1098.42, 149.97], [1100.18, 149.97], [1100.18, 147.91]],
    high, 21.35, "vent", steel);
  path.polygon([plan[4], [1112.22, 159.18], [1115.58, 159.26], [1115.53, 156.14],
    plan[5]], 0.019);
  path.polygon([[1087.4, 151.91], [1087.4, 158.5852], [1092.28, 158.702], [1092.28, 151.84]], 0.019);
  road.polygon([[1077.16, 137.91], [1077.36, 158.3447], [1082.34, 158.464],
    [1082.17, 137.78]], 0.022);
  const lawn = m.face([1093, 153.05], [1106.86, 152.68]);
  hedge(m, lawn, 0.12, 4, 0.65, 0.84, 0.8);
  hedge(m, lawn, 6.34, 11.1, 0.89, 1.08, 0.79);
}

function albert222(m, path) {
  const podium = [[1038.79, 124.25], [1039.91, 149.92], [1041.5, 150.01],
    [1041.51, 151.58], [1044.36, 151.6], [1044.42, 154.69], [1064.4, 154.22], [1063.72, 123.78]];
  const base = 10.78, rooms = 38.26, lid = 39.62;
  shell(m, podium, base, (f, i, w) => {
    if (i === 0) {
      f.bays(0, w, -0.08, 3.99, 5, 1, "timber");
      f.panel(1.47, 8.18, 0.48, 3.11, "glass", 0.036);
      f.panel(17.33, 20.92, 0.17, 3.26, "cafe", 0.048);
      f.panel(21.45, 23.69, 0.021, 3.28, "albertDoor", 0.051);
      f.bays(0, w, 3.99, base - 0.31, 5, 2, "suite", 0, tones);
      f.box(0.07, w, base - 0.32, base + 0.04, 0, 0.42, ivory, steel);
    } else if (i === 5) {
      f.bays(0, w, -0.09, 4.16, 4, 1, "burgerWindow", 0, tones);
      f.bays(0, w, 4.16, base - 0.29, 4, 2, "glass", 0, tones);
      f.panel(0.86, 3.19, 0.024, 2.97, "shopDoor", 0.054);
      f.panel(16.96, 19.19, 0.024, 2.97, "shopDoor", 0.052);
      f.box(3.26, 12.48, 3.18, 4.51, 0, 0.215, "burger", slate);
      f.box(0, w, base - 0.29, base + 0.04, 0, 0.52, ivory, slate);
      for (let j = 1; j < 4; j++)
        f.box(w * j / 4 - 0.084, w * j / 4 + 0.084, 4.56, base - 0.29, 0, 0.194, steel);
    } else if (i === 6 || i === 7) {
      f.bays(0, w, -0.08, base, i === 6 ? 6 : 5, 3, "wing", 0, tones);
      if (i === 6) f.panel(9.22, 11.47, 0.023, 2.56, "sideDoor", 0.041);
    } else {
      f.bays(0, w, -0.08, base, 1, 2, i === 3 ? "reflect" : "timber");
    }
  });
  m.cap(podium, base);
  const tower = [[1042.72, 125.93], [1043.26, 149.93], [1060.04, 149.57], [1059.62, 125.48]];
  for (let i = 0; i < 4; i++) {
    const f = m.face(tower[i], tower[(i + 1) % 4]);
    if (i === 1 || i === 3) {
      f.bays(0, f.length, base, rooms, 6, 9, i === 1 ? "suite" : "stair", 0, tones);
      f.box(0, f.length, rooms - 0.39, rooms + 0.04, 0, 0.29, ivory, slate);
      continue;
    }

    // The triangular bays face south on both sides of the tower.
    const depth = 1.27, width = f.length / 6, pitch = (rooms - base) / 9;
    for (let j = 0; j < 6; j++) {
      const l = j * width, r = l + width;
      const a = f.point(l, i ? 0 : depth), b = f.point(r, i ? depth : 0);
      const bay = m.face(a, b);
      bay.bays(0, bay.length, base, rooms, 1, 9, i ? "wing" : "albert", 0, tones);
      if (i) m.wall(b, f.point(r), base, rooms, "timber");
      else m.wall(f.point(l), a, base, rooms, "metal");
      m.cap([a, b, f.point(i ? r : l)], rooms, "roof");
      for (let k = j % 2; k < 9; k += 2) {
        const y = base + k * pitch;
        const left = i ? 0.18 : bay.length - 1.99;
        bay.box(left, left + 1.81, y + 0.027, y + 0.174, 0, 0.81, steel, slate);
        bay.panel(left, left + 1.81, y + 0.174, y + 1.23, "screen", 0.807);
        bay.panel(left + 1.81, left, y + 0.174, y + 1.23, "screen", 0.78);
      }
    }
  }
  const canopy = [[1040.68, 124.54], [1041.13, 151.41], [1062.26, 150.88], [1061.68, 124.13]];
  box(m, canopy, lid - 0.4, lid, "metal", "roof");
  m.quad(canopy[0], canopy[3], canopy[2], canopy[1], lid - 0.4, lid - 0.4, "vent");
  for (const i of [0, 1, 2, 3]) m.wall(tower[i], tower[(i + 1) % 4], rooms, lid - 0.4, "vents");
  box(m, [[1045.7, 128.36], [1045.7, 132.25], [1048.08, 132.25], [1048.08, 128.36]],
    lid, 41.03, "vent", slate);
  box(m, [[1050.07, 136.66], [1050.07, 140.66], [1052.83, 140.66], [1052.83, 136.66]],
    lid, 41.21, "vent", steel);
  path.polygon([[1035.9, 126.76], [1037.3, 141.94], [1039.08, 149.8],
    [1040.26, 153.3], [1042.92, 157.52], [1065, 158.049], [1065, 154.21],
    ...podium.slice(1, 7).reverse(), [1038.9, 126.7]], 0.019);
}

export function universityHazelPlanting(spots, limit, tileX) {
  const trees = tileX === 800 ? [
    [1135.4, 143.37, 1.04], [1144.63, 154.76, 0.86], [1172.23, 155.26, 0.91],
    [1134.7, 103.17, 0.97], [1163.1, 84.16, 0.84], [1075.42, 135.4, 0.95],
  ] : [
    [1390.72, 149.42, 0.76], [1404.52, 145.62, 0.81], [1377.5, 127.7, 1.02],
    [1373.39, 117.64, 1.04], [1393.53, 105.74, 1.05], [1383.62, 87.45, 1.16],
    [1458.31, 158.66, 0.94], [1485.89, 155.92, 0.91],
  ];
  for (const [x, z, scale] of trees) {
    if (spots.length >= limit) return;
    if (!spots.some(([u, v]) => (u - x) ** 2 + (v - z) ** 2 < 16)) spots.push([x, z, scale]);
  }
}

export function universityHazelFronts(key, data, group, edges, details, road, path) {
  const ids = key === "3_0" ? hazel : key === "2_0" ? albert : null;
  if (!ids) return data;
  const b = data.b.filter(row => !ids.has(wayID(row)));
  if (b.length === data.b.length) return data;
  if (!material) {
    const map = texture("art/UniversityHazel");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.72, vertexColors: true });
  }
  const m = frontageMesh(group, edges, { images, material });
  if (ids === hazel) {
    hazel245(m, road, path);
    veteranHomes(m, road, path);
    veteransGreen(m, path);
    m.finish("University at Hazel");
  } else {
    stMichael(m, road, path);
    university86(m, road, path);
    albert222(m, path);
    m.finish("University at Albert");
  }
  return { ...data, b };
}
