import { coraBay, coraRows } from "./cora-city.js";

const steel = 0xd8d8d1, returnEdge = 0x949a9c;
const height = v => 5.54 - v * 0.158;

function truss(mesh, at, x) {
  const p = (u, v) => at(x + u, v);
  const base = mesh.face(p(-0.35, 0), p(0.35, 0));
  base.box(0, 0.7, -0.03, 0.39, -1.55, 1.55, "foot", "concrete", true);
  mesh.collision(p(0, -1.52), p(0, 1.52), 0.33, -0.02, 2.7);
  const a = p(-0.113, -7.77), b = p(0.113, -7.77), c = p(0.113, 7.8), d = p(-0.113, 7.8);
  const low = height(7.8) - 0.41, high = height(-7.77) - 0.41;
  mesh.quad(a, b, c, d, high, low, returnEdge);
  mesh.wall(a, d, [high, low], [low + 0.29, high + 0.29], steel);
  mesh.wall(c, b, [low, high], [high + 0.29, low + 0.29], steel);
  mesh.wall(d, c, low, low + 0.29, steel);
  mesh.wall(b, a, high, high + 0.29, steel);

  function brace(start, bottom, end, top, w) {
    const profile = [[-w, -w], [-w, w], [w, w], [w, -w]];
    for (let i = 0; i < 4; i++) {
      const [u, v] = profile[i], [s, t] = profile[(i + 1) % 4];
      mesh.quad(p(u, start + v), p(s, start + t), p(s, end + t), p(u, end + v), bottom, top, "steel");
    }
  }
  for (const sign of [-1, 1]) {
    const end = sign * 3.58;
    const top = height(end) - 0.39, branch = 0.38 + (top - 0.38) * 0.47;
    const root = sign * (1.07 + (3.58 - 1.07) * 0.47);
    brace(sign * 1.07, 0.38, end, top, 0.111);
    brace(root, branch, sign * 7.18, height(sign * 7.18) - 0.39, 0.075);
    brace(root, branch, sign * 0.075, height(0) - 0.39, 0.071);
  }
}

export function coraSolar(mesh) {
  for (const { point: at } of coraRows) {
    const face = mesh.face(at(-30.58, 0), at(30.58, 0));
    const half = 8.03, north = height(-half), south = height(half);
    for (let i = 0; i < 6; i++) {
      const l = face.length * i / 6, r = face.length * (i + 1) / 6;
      for (const v of [-half, 0]) {
        const w = v + half;
        const a = face.point(l, v), b = face.point(r, v), c = face.point(r, w), d = face.point(l, w);
        mesh.quad(d, c, b, a, height(w), height(v), "pv");
        mesh.quad(a, b, c, d, height(v) - 0.14, height(w) - 0.14, "rack");
      }
    }
    face.panel(0, face.length, south - 0.14, south, steel, half);
    face.panel(face.length, 0, north - 0.14, north, steel, -half);
    mesh.wall(face.point(0, -half), face.point(0, half), [north - 0.14, south - 0.14], [south, north], steel);
    mesh.wall(face.point(face.length, half), face.point(face.length, -half), [south - 0.14, north - 0.14], [north, south], steel);
    face.deck(0, face.length, -1.75, 1.75, 0.025, "bed");
    for (let i = 0; i <= 22; i++) {
      const x = coraBay(i) + 30.58;
      for (const side of [-1, 1]) {
        const end = side * 4.8;
        face.deck(x - 0.045, x + 0.045, end - 2.93, end + 2.93, 0.032, 0xebe7dc);
      }
    }
    for (let i = 0; i < 8; i++) truss(mesh, at, coraBay(i * 3 + 0.5));
  }
}
