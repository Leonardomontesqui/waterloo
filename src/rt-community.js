import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";
import { rtPatio, rtPicnic, rtTables } from "./rt-community-city.js";

const images = {
  sand: [0, 0, 32, 18], net: [0, 18, 8, 8], band: [26, 18, 5, 2], sleeve: [24, 18, 2, 6],
  planks: [8, 18, 16, 6], board: [8, 24, 16, 2], slats: [8, 26, 16, 3], sail: [24, 24, 8, 8],
  weave: [0, 26, 8, 6], brick: [8, 29, 16, 3], white: [31, 18, 1, 1],
};
const dark = 0x363838, steel = 0x747879;

function post(mesh, [x, z], radius, base, height, skin, count = 8) {
  const rim = [];
  for (let j = 0; j < count; j++) {
    const a = -2 * Math.PI * j / count;
    rim.push([x + radius * Math.cos(a), z + radius * Math.sin(a)]);
  }
  for (let j = 0; j < count; j++) mesh.wall(rim[j], rim[(j + 1) % count], base, height, skin);
  mesh.cap(rim, height, dark);
}

function volleyball(mesh) {
  const p = axes(-132, -1065, 0.511).point;
  mesh.quad(p(-11, 6.1875), p(11, 6.1875), p(11, -6.1875), p(-11, -6.1875), 0.02, 0.02, "sand");

  // The net is skewed slightly relative to the edge of the sand.
  const along = t => p(0.42 + 0.057 * t, t - 0.14);
  const top = t => 2.405 + 0.066 * (t / 4.5) ** 2;
  for (let i = 0; i < 9; i++) {
    const t = i - 4.5, a = along(t), b = along(t + 1);
    const l = top(t), r = top(t + 1);
    mesh.wall(a, b, [l - 1, r - 1], [r - 0.05, l - 0.05], "net");
    mesh.wall(a, b, [l - 0.05, r - 0.05], [r, l], "band");
    mesh.wall(a, b, [l - 1.034, r - 1.034], [r - 1, l - 1], "band");
  }
  for (const s of [-1, 1]) {
    const center = along(s * 4.96), end = along(s * 4.5);
    post(mesh, center, 0.068, -0.04, 2.61, "sleeve");
    mesh.collision(center, center, 0.083, -0.04, 2.61);
    mesh.wall(end, along(s * 4.54), 1.437, 2.471, "band");
    for (const y of [1.45, 2.45]) {
      post(mesh, center, 0.082, y - 0.036, y + 0.036, steel);
      mesh.wall(along(s * 4.54), center, y - 0.009, y + 0.009, dark);
    }
  }
  mesh.collision(along(-4.96), along(4.96), 0.025, -0.05, 2.46);
}

function patio(mesh, path) {
  const { point: p } = rtPatio;
  const slab = (a, b, l, r) => path.polygon([p(a, l), p(b, l), p(b, r), p(a, r)], 0.019);
  slab(-32.09, -20.99, 5.6, 12.54);
  slab(-20.01, -12.05, 3.6, 14.46);
  slab(-10.98, -3.02, 5.41, 16.48);
  slab(-3.02, -1.1, 10.1, 14.9);

  // Terminate on the two sloping edges of the existing Cora landing.
  path.polygon([p(1.1, 7.4), p(1.1, 6.38), p(9.22, 6.38), [-97, -1039.04]], 0.019);
  path.polygon([p(1.1, 15.1), p(1.1, 18.96), [-94.61, -1031.61]], 0.019);
  for (const [a, b, l, r] of [[-20.99, -20.01, 6.14, 12.35], [-12.05, -10.98, 5.61, 13.9]]) {
    mesh.quad(p(a, l), p(a, r), p(b, r), p(b, l), 0.019, 0.019, "brick");
  }
}

function surface(mesh, point, x, z, y, h, top, trim) {
  const ring = [point(-x, z), point(x, z), point(x, -z), point(-x, -z)];
  mesh.quad(...ring, y, y, top);
  for (let i = 0; i < 4; i++) mesh.wall(ring[i], ring[(i + 1) % 4], y - h, y, trim);
}

function steelTable(mesh, frame) {
  const p = frame.point;
  surface(mesh, p, 0.405, 0.405, 0.76, 0.051, "weave", dark);
  post(mesh, p(0, 0), 0.084, 0.016, 0.726, dark, 6);
  mesh.collision(p(0, 0), p(0, 0), 0.48, -0.04, 0.76);
  for (let i = 0; i < 4; i++) {
    const q = axes(...p(0, 0), frame.angle + i * Math.PI / 2).point;
    surface(mesh, (x, z) => q(x, z + 0.71), 0.335, 0.144, 0.474, 0.049, "weave", dark);
    const beam = mesh.face(q(0, 0), q(0, 0.71));
    beam.box(0.054, 0.74, 0.23, 0.306, -0.034, 0.034, dark, dark, true);
    beam.box(0.666, 0.733, 0.305, 0.443, -0.031, 0.031, dark, dark, true);
    mesh.collision(q(-0.212, 0.71), q(0.212, 0.71), 0.161, -0.04, 0.474);
  }
}

function parasol(mesh, p) {
  mesh.face(p(0, 0), p(1, 0)).box(-0.215, 0.215, -0.02, 0.034, -0.215, 0.215, dark, dark, true);
  post(mesh, p(0, 0), 0.023, 0.016, 2.637, dark);
  mesh.collision(p(0, 0), p(0, 0), 0.026, 0.76, 2.637);
  function at(i, r) {
    const a = i * Math.PI / 4 + 0.13;
    return p(r * Math.cos(a), r * Math.sin(a));
  }
  for (let i = 0; i < 8; i++) {
    const end = at(i, 1.45);
    mesh.quad(at(i + 1, 1.45), end, at(i, 0.018), at(i + 1, 0.018), 2.126, 2.61, "sail");
    mesh.wall(at(i, 0.015), end, [2.584, 2.108], [2.126, 2.61], dark);
    mesh.wall(at(i, 0.018), at(i, 0.669), [2.129, 2.342], [2.367, 2.149], dark);
  }
}

function picnicTable(mesh, { point: p }) {
  surface(mesh, p, 0.93, 0.357, 0.786, 0.047, "planks", "board");
  mesh.collision(p(-0.68, 0), p(0.68, 0), 0.325, -0.04, 0.786);
  for (const s of [-1, 1]) {
    const x = 0.643 * s;
    surface(mesh, (u, v) => p(u, v + 0.687 * s), 0.93, 0.146, 0.464, 0.046, "slats", "board");
    mesh.collision(p(-0.794, 0.677 * s), p(0.794, 0.677 * s), 0.16, -0.04, 0.464);
    const beam = mesh.face(p(x, 0), p(x, 1));
    beam.box(-0.782, 0.782, 0.31, 0.42, -0.022, 0.022, "board", "board", true);
    for (const side of [-1, 1]) {
      const foot = 0.57 * side, upper = 0.228 * side;
      const ring = [[-0.026, -0.064], [-0.026, 0.064], [0.026, 0.064], [0.026, -0.064]];
      for (let i = 0; i < 4; i++) {
        const [u, v] = ring[i], [a, b] = ring[(i + 1) % 4];
        const leg = x + s * 0.046;
        mesh.quad(p(leg + u, foot + v), p(leg + a, foot + b),
          p(leg + a, upper + b), p(leg + u, upper + v), -0.01, 0.752, "board");
      }
    }
  }
  parasol(mesh, p);
}

let material;
export function rtCommunity(key, data, group, edges, details, road, path) {
  if (key !== "-1_-3") return data;
  if (!material) {
    const map = texture("art/RTCommunity");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, side: DoubleSide, roughness: 0.87, vertexColors: true, alphaTest: 0.26 });
  }
  const mesh = frontageMesh(group, edges, { images, material });
  volleyball(mesh);
  patio(mesh, path);
  for (const frame of rtTables) steelTable(mesh, frame);
  for (const frame of rtPicnic) picnicTable(mesh, frame);
  const court = mesh.finish("R+T Park volleyball, Cora patio and picnic tables");
  details.push((p, phone) => {
    court.visible = (p.x + 85) ** 2 + (p.z + 1020) ** 2 < (phone ? 231 : 356) ** 2;
  });
  return data;
}
