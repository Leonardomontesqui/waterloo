import { king, site, union } from "./king-south-kit.js";
import { porches, tread } from "./king-allen-fronts-grade.js";

export function frontage(mesh, fine, south) {
  const kit = site(mesh, south ? union : king);
  const { rect, p, sides, block } = kit;
  const trim = site(fine, south ? union : king);
  // Match the outer vertices of the compiled sidewalk and path tails.
  function paving(skin, ...ring) {
    mesh.cap(ring.map(([u, v]) => p(u, v)), 0.019, skin, skin === "stone" ? 0xe7e3d8 : 0xffffff);
  }

  function handrail(a, v, color) {
    const { front, steps, rise, y } = a;
    const l = front - (steps - 0.5) * tread, r = front - 0.5 * tread;
    const low = y - rise * (steps - 1);
    for (const [u, h] of [[l, low], [r, y]])
      trim.block(u - 0.022, v - 0.022, u + 0.022, v + 0.022, h, h + 0.88, color, null, null);
    const rail = rect(l - 0.058, v - 0.026, r + 0.058, v + 0.026);
    const height = [y + 0.898, low + 0.842, low + 0.842, y + 0.898];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      fine.wall(rail[i], rail[j], [height[i], height[j]], [height[j] + 0.056, height[i] + 0.056], color);
    }
    fine.quad(...rail, [height[0] + 0.056, height[1] + 0.056],
      [height[2] + 0.056, height[3] + 0.056], color);
    fine.quad(...rail.toReversed(), [height[3], height[2]], [height[1], height[0]], color);
    mesh.collision(p(l, v), p(r, v), 0.035, 0, y + 0.95);
  }

  function landing(id) {
    const { front, wall, t, b, y, left, right, steps, rise } = porches[id];
    if (["afya", "cortes", "cortesNorth", "salon"].includes(id)) {
      const steel = id === "afya" ? 0x302d2c : 0xbcb8b3;
      handrail(porches[id], left + 0.05, steel);
      handrail(porches[id], right - 0.05, steel);
    }
    const sign = Math.sign(wall - front);
    const a = (u, v) => p(u, sign === 1 ? v : left + right - v);
    const core = rect(Math.min(front, wall), t, Math.max(front, wall), b);
    const step = front - sign * tread;
    const plan = [p(wall, t)];
    if (left > t) plan.push(p(front, t), p(front, left));
    plan.push(p(step, left), p(step, right));
    if (right < b) plan.push(p(front, right), p(front, b));
    plan.push(p(wall, b));
    mesh.cap(plan, y, "stone", 0xe4ded5);
    for (const i of [0, 2]) {
      if (id === "cortes" || (id === "cortesNorth" && i === 2)) continue;
      const j = i + 1;
      mesh.wall(core[i], core[j], -0.04, y, "base", 0xb3a69a);
      mesh.collision(core[i], core[j], 0.03, -0.04, y);
    }
    for (const [start, stop] of [[t, left], [right, b]]) {
      if (stop <= start) continue;
      const f = p(front, sign === 1 ? start : stop);
      const g = p(front, sign === 1 ? stop : start);
      mesh.wall(f, g, -0.04, y, "base", 0xb3a69a);
      mesh.collision(f, g, 0.038, -0.04, y);
    }
    for (let i = 0; i < steps; i++) {
      const u = front - sign * i * tread, v = u - sign * tread;
      const top = y - rise * i;
      const back = a(u, left), edge = a(v, left), close = a(v, right), far = a(u, right);
      if (i) mesh.quad(back, edge, close, far, top, top, "stone", 0xd0c7b8);
      mesh.wall(back, edge, -0.051, top, "stone");
      mesh.wall(close, far, -0.051, top, "stone");
      mesh.wall(edge, close, i === steps - 1 ? -0.045 : top - rise, top, "stone", 0xb1aca4);
    }
  }

  function shell(l, t, r, b, h, skin, tint, flat = false) {
    const corners = rect(l, t, r, b);
    sides(corners, -0.09, 0.32, "base", 0xa79b91, true);
    const faces = sides(corners, 0.32, h, skin, tint, false, skin === "plaster" ? 6 : 4.1);
    if (flat) {
      sides(corners, h, h + 0.16, "metal", 0xada59d);
      mesh.cap(corners, h + 0.16);
    }
    return faces;
  }

  function windows(face, cols, y, top, width, type, sill = false) {
    const f = sill && fine.face(face.point(0), face.point(face.length));
    for (const [i, x] of cols.entries()) {
      const l = x - width / 2, r = x + width / 2;
      face.panel(l, r, y, top, type ?? "sash" + (i % 4), 0.043);
      if (sill) f.box(l - 0.072, r + 0.072, y - 0.119, y - 0.004, 0, 0.16, 0xb4a596);
    }
  }

  function board(u, v, width, high, skin, tint = 0x3e3b39) {
    const body = block(u - width / 2, v - 0.133, u + width / 2, v + 0.133,
      -0.05, high, tint, null, tint);
    for (const j of [0, 2]) body[j].panel(0, width, 0.034, high - 0.022, skin, 0.023);
    body[0].stop(0, width, -0.133, 0.141, 0, high);
  }

  function canopy(face, l, r, h, depth, fall, color) {
    const a = face.point(l), b = face.point(l, depth);
    const c = face.point(r, depth), d = face.point(r);
    mesh.quad(b, c, d, a, h, h + fall, "shingle", color);
    mesh.quad(c, b, a, d, h - 0.11, h + fall - 0.11, 0x827767);
    mesh.wall(b, c, h - 0.11, h, color);
    mesh.wall(a, b, [h + fall - 0.11, h - 0.11], [h, h + fall], color);
    mesh.wall(c, d, [h - 0.11, h + fall - 0.11], [h + fall, h], color);
  }
  return { ...kit, mesh, fine, trim, paving, landing, shell, windows, board, canopy };
}
