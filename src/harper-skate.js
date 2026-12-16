import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshStandardMaterial } from "three";
import { texture, textures } from "./build.js";
import { harper } from "./harper-site.js";
import { harperSkateSurface } from "./harper-skate-grade.js";

const shades = {
  deck: 0xf4f5f4, ramp: 0xd6c9c6, bank: 0xd5cbca, steel: 0xffffff,
  floor: 0xedf4fc, sand: 0xffedd6, rim: 0xddd5d3, trim: 0xb8aead, wall: 0xe5d8ca,
};
let concrete;

function batch() {
  const positions = [], colors = [], uv = [], index = [];
  function vertex([x, z, y], color, u, v) {
    const [a, b] = harper.point(x, z);
    positions.push(a, y, b);
    if (color) colors.push(color.r, color.g, color.b);
    uv.push(u, v);
    return positions.length / 3 - 1;
  }
  function finish(group, name, material) {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(positions, 3));
    g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    if (colors.length) g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    const mesh = new Mesh(g, material);
    mesh.name = name;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return { vertex, index, finish };
}

function fixtures(body, edges) {
  function seat(x, z, y, angle, bin) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const local = (u, v, h) => [x + c * u - s * v, z + s * u + c * v, y + h];
    const dark = 0x23272a;
    function block(a, b, back, front, bottom, top, tone = dark, slats = false) {
      const color = new Color(tone);
      const p = [[a, back], [b, back], [b, front], [a, front]].map(([u, v]) => local(u, v, bottom));
      for (const [u, v] of [[a, back], [b, back], [b, front], [a, front]]) p.push(local(u, v, top));
      function side(i, j, k, l, slotted = false) {
        const head = body.vertex(p[i], color, slotted ? 0.007 : 0.82, 0.96);
        body.vertex(p[j], color, slotted ? 0.007 : 0.82, 0.99);
        body.vertex(p[k], color, slotted ? 0.4 : 0.82, 0.99);
        body.vertex(p[l], color, slotted ? 0.4 : 0.82, 0.96);
        body.index.push(head, head + 1, head + 2, head, head + 2, head + 3);
      }
      side(4, 7, 6, 5, slats);
      side(0, 1, 2, 3);
      side(0, 4, 5, 1, slats);
      side(1, 5, 6, 2);
      side(7, 3, 2, 6, slats);
      side(3, 7, 4, 0);
    }
    for (const u of [-0.8, 0.8]) {
      block(u - 0.09, u + 0.09, -0.12, 0.12, -0.01, 0.03, 0x55595b);
      block(u - 0.042, u + 0.042, -0.05, 0.05, 0.024, 0.421);
      block(u - 0.035, u + 0.035, -0.26, 0.25, 0.361, 0.432);
      for (const v of [-0.229, 0.213]) block(u - 0.02, u + 0.02, v - 0.024, v + 0.024, 0.43, 0.635);
      block(u - 0.026, u + 0.026, -0.26, 0.246, 0.626, 0.661);
    }
    block(-0.975, 0.975, -0.223, 0.252, 0.419, 0.467, 0xffffff, true);
    block(-0.973, 0.973, -0.292, -0.215, 0.416, 0.473);
    const steel = new Color(0xffffff);
    for (let i = 0; i < 28; i++) {
      const a = i * 0.07 - 0.966;
      const head = body.vertex(local(a, -0.268, 0.46), steel, 0.004, 0.96);
      body.vertex(local(a + 0.042, -0.268, 0.46), steel, 0.012, 0.96);
      body.vertex(local(a + 0.042, -0.371, 0.94), steel, 0.012, 0.99);
      body.vertex(local(a, -0.371, 0.94), steel, 0.004, 0.99);
      body.index.push(head, head + 1, head + 2, head, head + 2, head + 3);
    }
    block(-0.983, 0.983, -0.406, -0.337, 0.927, 0.965);
    function obstacle(a, b, r, height) {
      edges.push([...harper.point(...local(a, 0, 0)), ...harper.point(...local(b, 0, 0)), r, y - 0.12, y + height]);
    }
    obstacle(-0.82, 0.82, 0.31, 0.94);
    if (!bin) return;
    block(1.266, 1.853, -0.294, 0.294, -0.01, 0.092);
    block(1.289, 1.83, -0.281, 0.281, 0.087, 0.928, 0x848883);
    for (const v of [-0.278, 0.278]) {
      block(1.252, 1.868, v - 0.022, v + 0.022, 0.074, 1.066);
      block(1.387, 1.733, v - 0.027, v + 0.027, 0.28, 0.764, 0x356554);
    }
    block(1.255, 1.863, -0.247, 0.247, 0.925, 1.07, 0x121516);
    block(1.207, 1.913, -0.356, 0.356, 1.06, 1.141, 0x373b40);
    obstacle(1.56, 1.56, 0.375, 1.14);
  }
  seat(16.78, 22.34, 0.509, -0.556, true);
  seat(46.04, 20.28, 0.022, Math.PI / 2, false);
}

export function harperSkate(group, edges) {
  concrete ??= new MeshStandardMaterial({
    map: texture("art/HarperSkate"), vertexColors: true, side: DoubleSide, roughness: 0.82,
  });
  const { faces } = harperSkateSurface();
  const body = batch(), grass = batch(), cache = {}, scale = textures.grass.userData.scale;
  for (const [a, b, c, kind] of faces) {
    const turf = kind === "turf", part = turf ? grass : body;
    const { ids, color } = cache[kind] ??= { ids: new Map(), color: turf ? null : new Color(shades[kind]) };
    for (const p of [a, b, c]) {
      if (!ids.has(p)) {
        let u = ((p[0] - 7) * 23 - 64) / 896, v = 1 - ((p[1] - 3) * 23 - 96) / 716.8;
        if (turf) {
          const [x, z] = harper.point(...p);
          u = x / scale;
          v = z / scale;
        } else if (kind === "steel") {
          v = cache.ramp.ids.has(p) ? 0.053 : 0.012;
          u = 0.5 + Math.sin(0.82 * p[0] + 0.56 * p[1]) * 0.48;
        }
        ids.set(p, part.vertex(p, color, u, v));
      }
      part.index.push(ids.get(p));
    }
  }
  fixtures(body, edges);
  body.finish(group, "Harper skate bowls and benches", concrete);
  grass.finish(group, "Harper skate bank", textures.grass);
}
