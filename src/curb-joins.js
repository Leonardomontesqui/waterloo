import { textures as t } from "./build.js";
import { halves } from "./paving.js";

const grids = new WeakMap();

function triangle(p, index, i) {
  const a = p[index[i]],
    b = p[index[i + 1]],
    c = p[index[i + 2]];
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2];
  const u = c[0] - a[0],
    v = c[1] - a[1],
    w = c[2] - a[2];
  const x = dy * w - dz * v,
    y = dz * u - dx * w,
    z = dx * v - dy * u;
  const length = Math.sqrt(x * x + y * y + z * z);
  if (length < 1e-7) return null;
  const normal = [x / length, y / length, z / length];
  let axis = Math.abs(x) > Math.abs(y) ? 0 : 1;
  if (Math.abs(z) > Math.abs(normal[axis]) * length) axis = 2;
  return { points: [a, b, c], normal, axis };
}

function area(a, b, c, axis) {
  const u = (axis + 1) % 3,
    v = (axis + 2) % 3;
  return (b[u] - a[u]) * (c[v] - a[v]) - (b[v] - a[v]) * (c[u] - a[u]);
}

// Subtract only the common surface. Where grades cross, retain both slopes
// outside a quarter millimetre of the first face. UVs follow the cut vertices.
function clip(poly, { points, normal: n, axis }) {
  let inside = poly;
  const outside = [];
  function split(distance) {
    const [a, b] = halves(inside, distance);
    if (a.length < 3) return false;
    inside = a;
    if (b.length >= 3) outside.push(b);
    return true;
  }
  const a = points[0],
    side = Math.sign(n[axis]);
  const offset = (p) =>
    (p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1] + (p[2] - a[2]) * n[2];
  for (let i = 0; i < 3; i++) {
    const x = points[i],
      y = points[(i + 1) % 3];
    if (!split((p) => side * area(x, y, p, axis))) return null;
  }
  if (!split((p) => 0.00025 + offset(p)) || !split((p) => 0.00025 - offset(p)))
    return null;
  for (let i = 2; i < inside.length; i++)
    if (Math.abs(area(inside[0], inside[i - 1], inside[i], axis)) > 1e-7)
      return outside;
  return null;
}

function trim(b, p, uv, index, others) {
  const parts = [];
  let changed = false;
  for (let i = 0; i < 6; i += 3) {
    const tri = triangle(p, index, i);
    if (!tri) continue;
    const { points, normal: n, axis } = tri;
    const pieces = [points.map((q, j) => q.concat(uv[index[i + j]]))];
    for (const face of others) {
      if (!face) continue;
      const v = face.normal;
      if (Math.abs(v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) < 0.999) continue;
      for (let j = pieces.length - 1; j >= 0; j--) {
        const outside = clip(pieces[j], face);
        if (!outside) continue;
        pieces.splice(j, 1, ...outside);
        changed = true;
      }
    }
    for (const piece of pieces) parts.push([piece, axis]);
  }
  if (!changed) return b.face(p, t.stone, uv, index);
  for (const [piece, axis] of parts) {
    const indices = [];
    for (let j = 2; j < piece.length; j++)
      if (Math.abs(area(piece[0], piece[j - 1], piece[j], axis)) > 1e-7)
        indices.push(0, j - 1, j);
    if (indices.length)
      b.face(
        piece.map((q) => q.slice(0, 3)),
        t.stone,
        piece.map((q) => [q[3], q[4]]),
        indices,
      );
  }
}

// Consecutive panels already share a mitre. Index whole panels so only
// intersecting returns and separate runs need triangle clipping.
export function curbRun(b, forward) {
  const index = forward ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
  let grid = grids.get(b.faces);
  if (!grid) {
    grid = new Map();
    grids.set(b.faces, grid);
    b.beforeFinish.push(() => grids.delete(b.faces));
  }
  let previous;
  return (faces) => {
    let left = Infinity,
      right = -Infinity,
      top = Infinity,
      bottom = -Infinity;
    const quads = [];
    for (const [points] of faces) {
      quads.push(points);
      for (const p of points) {
        left = Math.min(left, p[0]);
        right = Math.max(right, p[0]);
        top = Math.min(top, p[2]);
        bottom = Math.max(bottom, p[2]);
      }
    }
    const panel = { left, right, top, bottom, quads, index, seen: null };
    let others;
    for (let x = Math.floor(left / 5); x <= Math.floor(right / 5); x++)
      for (let z = Math.floor(top / 5); z <= Math.floor(bottom / 5); z++) {
        const key = 2048 * x + z;
        let bin = grid.get(key);
        if (!bin) grid.set(key, (bin = []));
        for (const q of bin) {
          if (
            q === previous ||
            q.seen === panel ||
            left > q.right ||
            right < q.left ||
            top > q.bottom ||
            bottom < q.top
          )
            continue;
          q.seen = panel;
          others ??= [];
          for (const p of q.quads)
            others.push(triangle(p, q.index, 0), triangle(p, q.index, 3));
        }
        bin.push(panel);
      }
    previous = panel;
    for (const [p, uv] of faces) {
      if (others) trim(b, p, uv, index, others);
      else b.face(p, t.stone, uv, index);
    }
  };
}
