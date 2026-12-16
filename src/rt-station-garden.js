import * as T from "three";
import { texture, textures } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";
import { benches, gardenTrees, hummock, stones } from "./rt-station-site.js";

const images = {
  pale: [0, 2, 12, 9], stone: [12, 2, 5, 9], wall: [17, 2, 10, 9], bronze: [27, 2, 5, 9],
  mulch: [0, 11, 16, 16], leaf0: [16, 11, 8, 8], leaf1: [24, 11, 8, 8], leaf2: [16, 19, 8, 8],
  panel: [24, 19, 8, 8], lamp: [0, 27, 4, 5], zinc: [4, 27, 3, 5], steel: [7, 27, 3, 5],
  white: [10, 27, 1, 1], seat: [11, 27, 20, 5],
};
const segment = (32 - 0.125) / 6;
for (let i = 0; i < 6; i++) images["sign" + i] = [i * segment, 0, segment + 0.125, 2];

function plaza(mesh, path) {
  // Fit the two shoulders between the ION plaza and the two branches of the evolv1 walk.
  path.polygon([
    [375.9, -1072.487], [375.94, -1073.25], [381.67, -1074.93], [387.5, -1075.76],
    [391.19084, -1075.63689], [384.46695, -1073.37312], [378.9122, -1071.62916],
  ], 0.019);
  path.polygon([[376.75, -1067.987], [379.23332, -1069.18976], [380.72002, -1066.5481]], 0.019);

  // Exposed aggregate bands crossing the existing pale ribbon, clear of the bike trail.
  for (const ring of [
    [[379.79, -1072.96], [381.92, -1073.21], [382.46, -1069.75], [380.13, -1069.33]],
    [[384.21, -1073.5], [386.88, -1074.04], [387.96, -1070.63], [385.38, -1070.21]],
    [[399.75, -1073.75], [402.29, -1073.33], [401.58, -1069.79], [399.33, -1070.21]],
    [[405.12, -1072.54], [406.87, -1071.96], [406.58, -1070.31], [405.47, -1068.96], [404.17, -1069.25]],
  ]) mesh.cap(ring, 0.034, "panel");
  mesh.cap([[391.19, -1070.67], [396.49, -1070.48], [395.64, -1063.79], [392.56, -1064.17]], 0.027, "pale");
}

function mound(group) {
  const { frame, width, depth, slices, profile } = hummock;
  const scale = textures.grass.userData.scale;
  const position = [], uv = [], index = [];
  for (let i = 0; i < profile.length; i++) {
    const [r, y] = profile[i];
    for (let j = 0; j < (i ? slices : 1); j++) {
      const t = -2 * Math.PI * j / slices;
      const [x, z] = frame.point(width * r * Math.cos(t), depth * r * Math.sin(t));
      const a = position.length / 3, b = j + 1 === slices ? a - j : a + 1;
      if (i === 1) index.push(0, a, b);
      if (i > 1) index.push(a - slices, a, b, a - slices, b, b - slices);
      position.push(x, y, z);
      uv.push(x / scale, z / scale);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const turf = new T.Mesh(geometry, textures.grass);
  turf.name = "R+T Park station lawn";
  turf.receiveShadow = true;
  group.add(turf);
}

function smoothStones({ attributes: { position, normal } }) {
  const p = new T.Vector3(), n = new T.Vector3();
  const byPoint = new Map();
  const centers = stones.map(f => f.point(0, 0));
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    if (p.y > 0.49 || p.y < 0) continue;
    if (!centers.some(([x, z]) => (p.x - x) ** 2 + (p.z - z) ** 2 < 1)) continue;
    const key = p.x + "/" + p.y + "/" + p.z;
    if (!byPoint.has(key)) byPoint.set(key, []);
    byPoint.get(key).push(i);
  }
  for (const points of byPoint.values()) {
    p.setScalar(0);
    for (const i of points) p.add(n.fromBufferAttribute(normal, i));
    p.normalize();
    for (const i of points) normal.setXYZ(i, p.x, p.y, p.z);
  }
}

function address(mesh) {
  const spine = [
    [386.78, -1101.01], [385.12, -1099.77], [383.35, -1098.64], [381.49, -1097.64],
    [379.62, -1096.81], [377.68, -1096.04], [375.74, -1095.35],
  ];
  const side = d => spine.map(([x, z], i) => {
    const [a, b] = spine[i - 1] ?? spine[i], [c, e] = spine[i + 1] ?? spine[i];
    const f = d / Math.hypot(c - a, e - b);
    return [x - (e - b) * f, z + (c - a) * f];
  });
  const front = side(0.234), back = side(-0.234);
  for (let i = 0; i < 6; i++) {
    mesh.wall(front[i], front[i + 1], 0.012, 0.664, "sign" + i);
    mesh.wall(back[i + 1], back[i], 0.012, 0.664, "wall");
    mesh.quad(front[i], front[i + 1], back[i + 1], back[i], 0.664, 0.664, "seat");
    mesh.collision(spine[i], spine[i + 1], 0.236, -0.04, 0.664);
  }
  mesh.wall(back[0], front[0], 0.012, 0.664, "stone");
  mesh.wall(front[6], back[6], 0.012, 0.664, "stone");
}

function join(mesh, a, b, y, h, skin, tint) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    mesh.quad(a[i], a[j], b[j], b[i], y, h, skin, tint);
  }
}

function seating(mesh) {
  for (const [i, { point: p }] of stones.entries()) {
    let lower, y;
    for (const [r, h] of [[0.69, 0.015], [0.89, 0.096], [1, 0.273], [0.974, 0.401], [0.865, 0.481]]) {
      const ring = [];
      for (let j = 0; j < 15; j++) {
        const a = -2 * Math.PI * j / 15;
        const t = r * (1 + 0.095 * Math.cos(3 * a + i));
        ring.push(p(0.846 * t * Math.cos(a), 0.762 * t * Math.sin(a)));
      }
      if (lower) join(mesh, lower, ring, y, h, "stone", h < 0.2 ? 0xbdbcb7 : 0xffffff);
      lower = ring;
      y = h;
    }
    mesh.cap(lower, y, "pale");
    mesh.collision(p(0, 0), p(0, 0), 0.777, -0.03, y);
  }
  for (const { point: p } of benches) {
    const rect = w => [p(-0.98, w), p(0.98, w), p(0.98, -w), p(-0.98, -w)];
    const top = rect(0.284);
    join(mesh, rect(0.178), top, 0.012, 0.481, "seat");
    mesh.quad(...top, 0.481, 0.481, "pale");
    mesh.collision(p(-0.773, 0), p(0.773, 0), 0.286, -0.03, 0.481);
  }
}

function rack(mesh, p) {
  const half = [[-0.684, 0.024], [-0.49, 0.663], [-0.43, 0.754], [-0.342, 0.785],
    [-0.254, 0.754], [-0.195, 0.663], [-0.079, 0.143]];
  const line = [...half, [0, 0.083], ...half.reverse().map(([u, h]) => [-u, h])];
  let prev;
  for (let i = 0; i < line.length; i++) {
    const [x, y] = line[i];
    const [a, b] = line[i - 1] ?? line[i], [c, d] = line[i + 1] ?? line[i];
    const length = Math.hypot(c - a, d - b);
    const tube = [];
    for (const t of [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2]) {
      const r = 0.024 * Math.cos(t) / length;
      tube.push([p(x + (d - b) * r, Math.sin(t) * 0.024), y - (c - a) * r]);
    }
    if (prev) for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      mesh.quad(prev[j][0], prev[k][0], tube[k][0], tube[j][0],
        [prev[j][1], prev[k][1]], [tube[k][1], tube[j][1]], k > 1 ? "zinc" : "steel");
    }
    prev = tube;
  }
  const face = mesh.face(p(0, 0), p(1, 0));
  for (const u of [-0.684, 0.684]) face.box(u - 0.064, u + 0.064, 0.01, 0.036, -0.052, 0.052, "zinc", "zinc", true);
  mesh.collision(p(-0.666, 0), p(0.666, 0), 0.058, -0.04, 0.803);
}

function lamps(mesh) {
  for (const [x, z, angle] of [
    [361.1, -1081.4, 0.6], [363.25, -1057.66, 2.3], [377.83, -1066.9, 1.39],
    [398.47, -1075.98, -1.34], [411.1, -1086.9, 2.75], [420.38, -1111.05, 3.04],
    [412.73, -1139.65, -2.61],
  ]) {
    const p = axes(x, z, angle).point, face = mesh.face(p(0, 0), p(1, 0));
    face.box(-0.236, 0.236, -0.02, 0.122, -0.236, 0.236, "wall", "wall", true);
    face.box(-0.134, 0.134, 0.114, 0.189, -0.134, 0.134, "lamp", "lamp", true);
    face.box(-0.058, 0.058, 0.18, 5.19, -0.058, 0.058, "lamp", "lamp", true);
    face.box(0.038, 0.336, 4.938, 4.996, -0.032, 0.032, "lamp", "lamp", true);
    face.box(0.32, 0.807, 4.901, 5.028, -0.128, 0.128, "lamp", "lamp", true);
    face.box(0.36, 0.78, 4.886, 4.912, -0.105, 0.105, 0xc7c9bf, 0xc7c9bf, true);
    mesh.collision([x, z], [x, z], 0.213, -0.04, 5.19);
  }
}

function bronze(mesh) {
  const p = axes(393.13, -1070.17, 1.08).point;
  function form(n, profile, tint) {
    let lower, h;
    for (const [u, v, y, w, d] of profile) {
      const ring = [];
      for (let i = 0; i < n; i++) {
        const a = -2 * Math.PI * i / n;
        ring.push(p(u + w * Math.cos(a), v + d * Math.sin(a)));
      }
      if (lower) join(mesh, lower, ring, h, y, "bronze", tint);
      else if (y > 0.2) mesh.cap(ring, y, "bronze", 0x928c83);
      lower = ring;
      h = y;
    }
    mesh.cap(lower, h, "bronze", tint);
  }
  for (const s of [-1, 1]) {
    const a = 0.15 * s, b = 0.069 * s;
    form(6, [[a, b + 0.045, 0.014, 0.064, 0.156], [a, b + 0.045, 0.071, 0.061, 0.151],
      [a, b - 0.02, 0.134, 0.045, 0.074]], 0xcac6bd);
    form(6, [[a, b - 0.02, 0.102, 0.072, 0.086], [0.136 * s, b, 0.45, 0.058, 0.078],
      [0.1 * s, b * 0.5, 0.751, 0.089, 0.096]]);
  }
  form(9, [[0, -0.012, 0.65, 0.237, 0.157], [0, 0, 1.072, 0.189, 0.131],
    [0, 0.012, 1.362, 0.214, 0.149], [0, 0.014, 1.45, 0.193, 0.108],
    [0, 0.011, 1.524, 0.086, 0.082]]);
  form(5, [[-0.266, 0.06, 0.805, 0.026, 0.045], [-0.263, 0.038, 0.916, 0.044, 0.056],
    [-0.269, -0.011, 1.084, 0.058, 0.07], [-0.199, 0, 1.385, 0.073, 0.09],
    [-0.154, 0.025, 1.454, 0.057, 0.062]]);
  form(6, [[0.11, 0.194, 0.973, 0.063, 0.045], [0.184, 0.148, 1.066, 0.091, 0.08],
    [0.269, 0.013, 1.165, 0.062, 0.096], [0.204, 0, 1.383, 0.068, 0.096],
    [0.143, 0.026, 1.454, 0.048, 0.063]]);
  form(7, [[0, 0.065, 1.423, 0.069, 0.094], [-0.026, 0.074, 1.56, 0.116, 0.147],
    [0.018, 0.064, 1.68, 0.119, 0.097], [0, 0.064, 1.742, 0.086, 0.098]], 0xdbd4c7);
  form(7, [[0, 0.058, 1.674, 0.132, 0.144], [-0.018, 0.055, 1.714, 0.134, 0.131],
    [0, 0.04, 1.752, 0.099, 0.118]]);
  form(5, [[0, 0.024, 1.72, 0.04, 0.059], [0.057, 0.014, 1.796, 0.039, 0.055],
    [0.055, 0.091, 1.852, 0.024, 0.032], [0.046, 0.114, 1.885, 0.013, 0.037]]);
  for (const s of [-1, 1]) {
    mesh.quad(p(-0.013, 0.164), p(s * 0.164, 0.129), p(s * 0.09, 0.13), p(s * 0.082, 0.11),
      [1.23, 1.386], [1.462, 1.51], "bronze", 0xd1c8c0);
  }
  mesh.collision(p(0, 0), p(0, 0), 0.326, -0.03, 1.89);
}

const borders = [
  [[358.18, -1056.19, 357.66, -1056.13], [361.96, -1061.74, 357.86, -1061.6],
    [366.37, -1065.54, 358.33, -1065.32], [363.07, -1071.38, 358.24, -1071.08],
    [360.09, -1076.3, 358.07, -1076.31], [359.43, -1081.64, 357.92, -1081.7]],
  [[395.07, -1057.93, 395.18, -1055.65], [388.04, -1057.38, 388.22, -1054.77],
    [382.1, -1057.96, 381.6, -1055.48], [374.53, -1060.28, 373.8, -1058.1],
    [368.97, -1063.11, 367.8, -1061.1]],
  [[396.78, -1076.01, 398.24, -1077.91], [401.13, -1075.23, 402.51, -1079.93],
    [404.44, -1074.33, 405.79, -1082.63], [407.14, -1073.58, 406.57, -1079.49]],
  [[419.56, -1107.71, 421.37, -1106.58], [415.19, -1099.24, 418.92, -1098.24],
    [413.65, -1094.76, 418.39, -1093.71], [411.45, -1087.3, 413.51, -1087.47]],
  [[409.04, -1123.68, 414.41, -1126.93], [410.46, -1120.18, 415.63, -1124.39],
    [412.22, -1116.37, 416.21, -1119.95], [414.3, -1111.49, 415.71, -1112.38]],
  [[403.24, -1131.21, 406.66, -1136.32], [407.84, -1127.72, 411.21, -1133.39],
    [409.93, -1128.82, 413.03, -1130.69]],
  [[408.74, -1148.16, 410.14, -1149.27], [412.09, -1140.69, 414.35, -1142.47],
    [416.96, -1132.85, 419.88, -1134.19]],
  [[419.35, -1129.88, 423.36, -1131.72], [421.09, -1121.84, 425.89, -1123.01],
    [423.86, -1116.06, 428.48, -1119.39], [427.82, -1109.6, 431.03, -1112.56]],
  [[424.73, -1150.55, 425.62, -1151.81], [429.58, -1143.77, 434.4, -1145.19],
    [432.61, -1140.34, 435.6, -1142.79]],
];

function shrub(mesh, x, z, k) {
  const p = axes(x, z, 2.4 * k).point;
  const w = 0.63 + 0.093 * Math.cos(3.4 * k);
  const h = 0.68 + 0.18 * Math.sin(k * 1.47);
  const tint = [0xbcc4a2, 0xeed694, 0xa7b496, 0xc5c2aa][k % 4];
  mesh.wall(p(-w, 0), p(w, 0), -0.04, h, "leaf0", tint);
  mesh.wall(p(0, w), p(0, -w), -0.04, h * 1.07, "leaf1", tint);
  mesh.quad(p(-w, w), p(w, w), p(w, -w), p(-w, -w), h * 0.35, h * 0.6, "leaf2", tint);
}

function planting(mesh) {
  let k = 0;
  for (const bed of borders) for (let i = 1; i < bed.length; i++) {
    const [x, z, a, b] = bed[i - 1], [u, v, c, d] = bed[i];
    mesh.quad([x, z], [u, v], [c, d], [a, b], 0.015, 0.015, "mulch");
    const n = Math.round(Math.hypot(x + a - u - c, z + b - v - d) / 3.6);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      const l = x + (u - x) * t, m = z + (v - z) * t;
      const dx = a + (c - a) * t - l, dz = b + (d - b) * t - m;
      const rows = Math.max(1, Math.round(Math.hypot(dx, dz) / 1.9));
      for (let row = 0; row < rows; row++) {
        const s = (row + 0.5 + 0.11 * Math.sin(k)) / rows;
        const px = l + dx * s, pz = m + dz * s;
        if ((px - 398.47) ** 2 + (pz + 1075.98) ** 2 < 0.8 || (px - 412.73) ** 2 + (pz + 1139.65) ** 2 < 0.8) continue;
        if (gardenTrees.some(([tx, tz]) => (tx - px) ** 2 + (tz - pz) ** 2 < 0.9)) continue;
        shrub(mesh, px, pz, ++k);
      }
    }
  }
  for (const [x, z] of gardenTrees) {
    if (x > 400) continue;
    const ring = [];
    for (let i = 0; i < 9; i++) {
      const a = 2 * Math.PI * i / 9;
      ring.push([x + 0.87 * Math.cos(a), z + 0.87 * Math.sin(a)]);
    }
    mesh.cap(ring, 0.021, "mulch", 0xe7cdbc);
  }
}

let material;
export function rtStationGarden(key, data, group, edges, details, road, path) {
  if (key !== "0_-3") return data;
  if (!material) {
    const map = texture("art/RTStationGarden");
    map.flipY = false;
    material = new T.MeshStandardMaterial({ map, side: T.DoubleSide, vertexColors: true, roughness: 0.83, alphaTest: 0.32 });
  }
  const mesh = frontageMesh(group, edges, { images, material });
  plaza(mesh, path);
  mound(group);
  address(mesh);
  seating(mesh);
  rack(mesh, axes(390.96, -1066.13, -0.13).point);
  rack(mesh, axes(397.3, -1065.72, -0.24).point);
  lamps(mesh);
  bronze(mesh);
  planting(mesh);
  const garden = mesh.finish("R+T Park station garden");
  smoothStones(garden.geometry);
  details.push((p, phone) => {
    garden.visible = (p.x - 394) ** 2 + (p.z + 1099) ** 2 < (phone ? 197 : 310) ** 2;
  });
  return data;
}
