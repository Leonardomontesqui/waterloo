import { wayID } from "./city-plan.js";
import { harper } from "./harper-site.js";
import { harperSkate } from "./harper-skate.js";
import { harperMesh } from "./harper-mesh.js";
import { grounds } from "./harper-approach.js";

const tip = [-34.1, -16.3], corner = [-43.76, -1.35], bend = [-74.35, 46.28];
const ridge = 42, west = -71.6;
const folded = (_, z) => 6 + 0.075 * z;
const recreation = (_, z) => 9.15 - 0.05 * (z - ridge);
const branch = (_, z) => 9.15 - 0.155 * (z - ridge);

const parapet = [tip, corner, [west, ridge], bend, [-87, 73], [-87, 75.8], [-67, 75.8], [-67, 73],
  [-12.16, 73], [-12.16, 66], [0, 66], [0, 0]];

function inset(p, fallback) {
  const i = parapet.findIndex(([x, z]) => x === p[0] && z === p[1]);
  if (i < 0) return fallback;
  const normal = ([x, z], [u, v]) => {
    const length = Math.hypot(u - x, v - z);
    return [(v - z) / length, (x - u) / length];
  };
  const [x, z] = normal(parapet[(i + parapet.length - 1) % parapet.length], p);
  const [u, v] = normal(p, parapet[(i + 1) % parapet.length]);
  const radius = 0.096 / (1 + x * u + z * v);
  return [p[0] + (x + u) * radius, p[1] + (z + v) * radius];
}

function exterior(mesh, a, b, y, roof, solid = true) {
  const f = mesh.face(a, b), one = roof(...a), two = roof(...b);
  const count = Math.ceil(f.w / 6.6);
  f.bays(y, [one + 0.32, two + 0.32], count, "steel");
  f.bays([one + 0.32, two + 0.32], [one + 0.415, two + 0.415], count, 0x45484b);
  const l = inset(a, f.point(0, -0.096)), r = inset(b, f.point(f.w, -0.096));
  mesh.wall(r, l, [two - 0.01, one - 0.01], [two + 0.415, one + 0.415], 0x686864);
  mesh.sheet([a, b, r, l], (x, z) => roof(x, z) + 0.415, 0x797c7f);
  if (solid) mesh.edge(a, b);
  return f;
}

function front(mesh) {
  const height = 3.57;
  const soffit = [corner, tip, [0, 0], [0, 10.6], [-0.83, 9.31], [-0.83, 1.12], [-26.69, -11.49],
    [-26.69, 7.23], [-32.05, 7.23], [-32.05, 5.83]];
  const opening = [[-41.26, -0.98], [-35.57, -11.88], [-33.54, 3.9]];
  const skylight = [[-37.76, -5.57], [-36.73, -8.31], [-36.58, -5.32]];
  mesh.sheet(soffit, height, "ceiling", false, [opening]);
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    mesh.sheet([[...opening[i], height], [...opening[j], height], [...skylight[j], 5.28],
      [...skylight[i], 5.28]], 0, [0x911138, 0xd6265b, 0xb01249][i], false);
  }
  mesh.sheet(skylight, 5.28, 0xd5e7ed, false);
  for (let i = 0; i < 3; i++) {
    const p = skylight[(i + 1) % 3], q = skylight[i];
    mesh.wall(p, q, 5.34, 5.91, "silver");
  }
  mesh.sheet(skylight, 5.91, 0x435160);
  exterior(mesh, tip, corner, height, folded, false);
  exterior(mesh, [0, 0], tip, height, folded, false);
  exterior(mesh, [0, 10.6], [0, 0], height, folded, false);

  const glazing = [
    [[0, 10.6], [-0.83, 9.31], 1, "silver"],
    [[-0.83, 9.31], [-0.83, 1.12], 1, "stacks"],
    [[-0.83, 1.12], [-26.69, -11.49], 4, ["reading", "stacks"]],
    [[-26.69, -11.49], [-26.69, 7.23], 3, ["reading", "stacks"]],
    [[-26.69, 7.23], [-32.05, 7.23], 1, "plaza"],
    [[-32.05, 7.23], [-32.05, 5.83], 1, "silver"],
    [[-32.05, 5.83], corner, 2, "pool"],
  ];
  for (const [a, b, n, texture] of glazing) {
    const f = mesh.face(a, b);
    f.bays(-0.035, height, n, texture);
    mesh.edge(a, b);
  }
}

function westWing(mesh) {
  const r = [west, ridge];
  const pool = exterior(mesh, corner, r, -0.09, folded);
  pool.cut([[3.4, 0.33], [21.86, 0.33], [21.86, 3.75], [11.72, 3.75]], "pool", 0.038);
  pool.cut([[2.73, 0.1], [3.4, 0.29], [11.72, 3.78], [22.64, 3.78], [22.64, 4.26], [3.4, 3.84]], "silver", 0.05);
  pool.cut([[25.63, 4.89], [34.02, 4.89], [34.02, 6.75], [25.63, 6.41]], "upper", 0.046);
  pool.cut([[36.12, 4.89], [pool.w, 4.89], [pool.w, 7.29], [36.12, 6.82]], "upper", 0.046);
  const turn = exterior(mesh, r, bend, -0.08, recreation);
  turn.panel(0, turn.w, 4.89, 7.29, "hall", 0.04);
  const stair = exterior(mesh, bend, [-87, 73], -0.08, recreation);
  stair.panel(0, 5.05, 4.89, [7.29, 6.91], "hall", 0.043);
  stair.panel(6.03, 10.03, 0.013, [3.04, 2.63], "service", 0.046);
  stair.panel(14.81, 17.27, [4.75, 4.32], 6.31, "office", 0.042);
  stair.panel(24.95, stair.w, 4.22, [6.12, 5.91], "office", 0.042);
  const side = exterior(mesh, [-87, 73], [-87, 75.8], -0.08, recreation);
  side.panel(0, side.w, 4.22, 5.91, "office", 0.041);
  const service = exterior(mesh, [-87, 75.8], [-67, 75.8], -0.08, recreation);
  service.cut([[0, 4.22], [8.31, 4.22], [14.7, 3.03], [19.96, 3.03], [19.96, 4.13],
    [11.8, 5.87], [0, 5.91]], "upper", 0.04);
  service.panel(14.64, 18.71, 0.025, 2.84, "service", 0.043);
  exterior(mesh, [-67, 75.8], [-67, 73], -0.09, recreation);
}

function south(mesh) {
  const gym = exterior(mesh, [-67, 73], [-35.5, 73], -0.075, recreation);
  gym.cut([[0.12, 3.98], [6.84, 3.44], [10.69, 0.03], [18.47, 0.03],
    [18.47, 3.84], [11.76, 6.44], [0.12, 6.96]], "gym", 0.037);
  gym.panel(10.8, 15.7, 0.03, 2.84, "exit", 0.073);
  gym.cut([[19.86, 7.09], [31.5, 7.09], [31.5, 4.47], [26.36, 4.47]], "upper", 0.041);
  gym.cut([[25.1, 0.08], [31.5, 0.08], [31.5, 3.18], [26.42, 3.18]], "hall", 0.043);
  const lintel = exterior(mesh, [-35.5, 73], [-28.94, 73], 3.17, recreation, false);
  lintel.panel(0, lintel.w, 4.47, 7.09, "upper", 0.041);
  lintel.cut([[0, 3.2], [6.56, 3.2], [6.56, 4.39]], 0xa0194d, 0.044);
  mesh.sheet([[-35.5, 73], [-28.94, 73], [-28.94, 70.3], [-35.5, 70.3]], 3.17, "ceiling", false);
  for (const [a, b, skin] of [
    [[-35.5, 73], [-35.5, 70.3], "hall"], [[-35.5, 70.3], [-28.94, 70.3], "parking"],
    [[-28.94, 70.3], [-28.94, 73], "hall"],
  ]) {
    mesh.wall(a, b, -0.025, 3.17, skin);
    mesh.edge(a, b);
  }
  const office = exterior(mesh, [-28.94, 73], [-12.16, 73], -0.05, branch);
  office.panel(0, 5.21, 0.03, 3.19, "office", 0.045);
  office.cut([[11.17, 0.98], [15.72, 0.39], [16.78, 0.39], [16.78, 2.64], [11.17, 2.64]], "office", 0.046);
  const notch = exterior(mesh, [-12.16, 73], [-12.16, 66], -0.05, branch);
  notch.panel(0, 3.09, 0.39, 2.64, "office", 0.046);
  notch.panel(3.61, 5.86, 0.02, 2.57, "exit", 0.041);
  const corner = exterior(mesh, [-12.16, 66], [0, 66], -0.05, branch);
  corner.cut([[0.94, 0.72], [9.85, 0.72], [9.85, 2.8], [2.6, 2.8]], "office", 0.042);
  corner.panel(10.38, 12.1, 0.74, 2.79, "office", 0.042);
}

function east(mesh) {
  const office = exterior(mesh, [0, 66], [0, 55.86], -0.065, branch);
  office.cut([[0, 0.74], [4.7, 0.74], [6.71, 1.64], [6.71, 2.79], [0, 2.79]], "office", 0.042);
  exterior(mesh, [0, 55.86], [0, 42], [4.37, 3.61], branch, false);
  mesh.sheet([[0, 55.86, 4.37], [0, 42, 3.61], [-1.62, 42, 3.61], [-1.62, 55.86, 3.5]],
    0, "ceiling", false);
  const returns = mesh.face([-1.62, 55.86], [-1.62, 42]);
  returns.panel(0, 4.61, -0.045, 3.52, "returns");
  returns.panel(4.61, 13.86, -0.045, [3.52, 3.61], "steel");
  returns.panel(6.3, 10.35, 0.91, 2.63, "office", 0.038);
  mesh.wall([0, 55.86], [-1.62, 55.86], -0.04, [4.37, 3.5], "silver");
  mesh.wall([-1.62, 42], [0, 42], -0.04, 3.61, "silver");
  mesh.edge([0, 55.86], [-1.62, 55.86]);
  mesh.edge([-1.62, 55.86], [-1.62, 42]);
  mesh.edge([-1.62, 42], [0, 42]);
  exterior(mesh, [0, 42], [0, 10.6], 3.61, folded);
  mesh.face([0, 42], [0, 10.6]).bays(-0.042, 3.61, 5, ["stacks", "reading"]);
}

function roofs(mesh) {
  const high = (-34.1 - west) / (ridge + 16.3);
  const split = -34.1 - high * 22.82;
  mesh.sheet([tip, [0, 0], [0, 6.52], [-33.23, 6.52]], folded, "deck");
  mesh.sheet([tip, [-33.23, 6.52], [split, 6.52], corner], folded, "green");
  mesh.sheet([[split, 6.52], [-33.23, 6.52], [-33.23, ridge], [west, ridge]], folded, "deck");
  mesh.sheet([[-18.82, 6.52], [0, 6.52], [0, ridge], [-18.82, ridge]], folded, "deck");

  const shed = (_, z) => z <= 8.6 ? folded(0, z) :
    z <= 22.72 ? 6.645 + (z - 8.6) * 0.27 : 9.15 + (42 - z) * (1.3074 / 19.28);
  for (const [a, b] of [[6.52, 8.6], [8.6, 22.72], [22.72, 42]]) {
    mesh.sheet([[-33.23, a], [-33.23, b], [-18.82, b], [-18.82, a]], shed, "green");
  }
  for (const [x, a, b] of [[-33.23, 8.6, 42], [-18.82, 42, 8.6]]) {
    mesh.face([x, a], [x, b]).cut([[0, folded(0, a)], [33.4, folded(0, b)],
      [Math.abs(22.72 - a), shed(0, 22.72)]], "sky");
  }

  mesh.sheet([[west, ridge], bend, [-87, 73], [-87, 75.8], [-67, 75.8], [-67, 73], [-28.94, 73],
    [-28.94, ridge]], recreation, "deck");
  const step = mesh.face([-28.94, 73], [-28.94, ridge]);
  step.cut([[0, branch(0, 73)], [31, recreation(0, 42)], [0, recreation(0, 73)]], "sky");
  step.cut([[0, recreation(0, 73)], [31, 9.15], [0, recreation(0, 73) + 0.415]], 0x43484c);
  mesh.sheet([[-19.15, 42], [0, 42], [0, 53.84], [-19.15, 53.84]], branch, "green");
  mesh.sheet([[-19.15, 53.84], [0, 53.84], [0, 66], [-12.16, 66], [-12.16, 73], [-19.15, 73]], branch, "deck");
  mesh.sheet([[-28.94, 53.84], [-19.15, 53.84], [-19.15, 73], [-28.94, 73]], branch, "green");

  const courtyard = [[-28.94, 42], [-28.94, 53.84], [-19.15, 53.84], [-19.15, 42]];
  mesh.sheet(courtyard, 0.03, "concrete");
  for (let i = 0; i < courtyard.length; i++) {
    const a = courtyard[(i + 1) % 4], b = courtyard[i];
    const f = mesh.face(a, b);
    f.bays(0.03, 3.54, 2, ["reading", "office"]);
    f.bays(3.54, [branch(...a), branch(...b)], 2, "sky");
  }
}

function plant(mesh) {
  for (const [a, b] of [
    [[-63.71, 41.2], [-63.71, 54.79]], [[-63.71, 54.79], [-32.29, 54.79]],
    [[-32.29, 54.79], [-32.29, 41.2]], [[-32.29, 41.2], [-63.71, 41.2]],
  ]) {
    const f = mesh.face(a, b);
    f.bays(8.43, 11.45, Math.ceil(f.w / 4.5), "louver");
    mesh.face(f.point(f.w, -0.074), f.point(0, -0.074)).bays(8.43, 11.45, Math.ceil(f.w / 4.5), "louver");
  }
  for (const [x, z, w, d, h] of [
    [-51.61, 43.6, 13.71, 4.17, 11.91], [-38.6, 48.48, 5.17, 3.99, 11.18],
    [-48.33, 49.71, 7.12, 2.32, 10.29], [-62.34, 42.73, 4.53, 10.31, 11.57],
    [-56.84, 43.25, 3.05, 5.01, 10.78], [-56.63, 49.51, 6.12, 3.03, 10.16],
  ]) mesh.box(x, x + w, z, z + d, 8.24, h, "vent", "fans");
}

export function harperLibrary(key, data, group, edges, details, road, path) {
  if (key !== "-5_-4") return data;
  const shell = harperMesh(group, edges), fine = harperMesh(group, edges);
  front(shell);
  westWing(shell);
  south(shell);
  east(shell);
  roofs(shell);
  plant(shell);
  grounds(shell, fine, road, path);
  harperSkate(group, edges);
  shell.finish("Harper Branch Library and Stork Family YMCA");
  const close = fine.finish("Harper forecourt fittings", true);
  const [x, z] = harper.point(-22, 72);
  details.push((p, phone) => {
    close.visible = (p.x - x) ** 2 + (p.z - z) ** 2 < (phone ? 135 : 191) ** 2;
  });
  return { ...data, b: data.b.filter((row) => wayID(row) !== 649376987) };
}
