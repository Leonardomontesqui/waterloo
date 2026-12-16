import { axes } from "./plan.js";

export const king = axes(1267.6, 1966.6, Math.atan2(113.4, 241.5));
export const union = axes(...king.point(22.48, 357.89), king.angle + Math.atan(0.246));

export function site(mesh, frame) {
  const p = frame.point;
  function rect(l, t, r, b) {
    return [p(r, t), p(l, t), p(l, b), p(r, b)];
  }
  // Rectangles run north, west, south, east. Each face reads left to right
  // from outside, even on the rotated portion of King below John.
  function sides(ring, y, top, skin, tint, solid = false, step = 0, open = -1) {
    return ring.map((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const f = mesh.face(a, b);
      if (i === open) return f;
      if (solid) mesh.collision(a, b);
      if (step) f.bays(0, f.length, y, top, Math.max(1, Math.round(f.length / step)),
        Math.max(1, Math.round((top - y) / step)), skin, 0, tint);
      else mesh.wall(a, b, y, top, skin, tint);
      return f;
    });
  }
  function block(l, t, r, b, y, top, skin, tint, roof = "roof", solid = false, open = -1) {
    const ring = rect(l, t, r, b);
    const faces = sides(ring, y, top, skin, tint, solid, 0, open);
    if (roof) mesh.cap(ring, top, roof);
    return faces;
  }
  function pitch(l, t, r, b, y, top, run, color, gable, eave = 0.36) {
    const base = rect(l, t, r, b);
    const edge = rect(l - eave, t - eave, r + eave, b + eave);
    const x = (l + r) / 2, z = (t + b) / 2;
    const north = run < 0;
    const ridge = north
      ? rect(x - 0.035, z + run, x + 0.035, z - run)
      : rect(x - run, z - 0.035, x + run, z + 0.035);
    sides(edge, y, y + 0.16, "metal", 0xada197);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const end = gable && (north ? i % 2 === 0 : i % 2 !== 0);
      if (eave) mesh.quad(edge[j], edge[i], base[i], base[j], y, y, 0xb3a696);
      mesh.quad(edge[i], edge[j], ridge[j], ridge[i], y + 0.16, top,
        end ? "brick" : "shingle", end ? gable : color);
    }
    mesh.cap(ridge, top, "shingle", color);
  }
  return { p, rect, sides, block, pitch };
}

export function balcony(mesh, face, a, b, h, depth) {
  face.box(a, b, h - 0.272, h, 0, depth, "alum", 0xdeddd7);
  face.bays(a, b, h, h + 1.057, Math.ceil((b - a) / 5), 1, "balcony", depth - 0.046);
  for (const x of [a, b]) {
    const low = face.point(x, x === a ? 0 : depth - 0.046);
    const end = face.point(x, x === a ? depth - 0.046 : 0);
    mesh.wall(low, end, h, h + 1.057, "balcony", 0xc9d0d3);
  }
}
