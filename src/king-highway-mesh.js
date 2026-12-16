import { BufferGeometry, Float32BufferAttribute, Mesh } from "three";
import { roads, banks, abutments, highwayPoint } from "./king-highway.js";

const concrete = [1.89, 2.02, 2.26],
  girder = [1.12, 1.23, 1.44],
  shade = [0.61, 0.69, 0.79];
const aluminium = [2.87, 3.15, 3.57],
  stripe = [4.12, 4.56, 5.31],
  amber = [4.2, 2.95, 0.62];
const lift = ([d, t, y], h) => [d, t, y + h];
const blend = (a, b, f) => a.map((v, i) => v + f * (b[i] - v));
function pair(strip, draw) {
  for (let i = 1; i < strip.length; i++) draw(strip[i - 1], strip[i], i);
}

export function kingHighway(road, grass, path, material, edges) {
  const position = [],
    uv = [],
    color = [],
    index = [];
  const scale = material.userData.scale ?? 3;
  function face(a, b, c, d, tint) {
    const start = position.length / 3;
    for (const p of [a, b, c, d]) {
      const [x, z] = highwayPoint(p);
      position.push(x, p[2], z);
      uv.push((x + p[2] * 0.7) / scale, (z + p[2]) / scale);
      color.push(...tint);
    }
    index.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  function sheet(surface, p, q) {
    const base = surface.position.length / 3;
    for (const v of [p.a, p.b, q.b, q.a]) {
      const [x, z] = highwayPoint(v);
      surface.point(x, v[2], z);
    }
    surface.index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  function strip(p, q, left, right, tint = stripe, pitch = 0) {
    const section = ({ a, b }, offset) => {
      const width = Math.hypot(a[0] - b[0], a[1] - b[1]);
      return [-0.068, 0.068].map((d) =>
        lift(blend(a, b, (offset + d) / width), 0.012),
      );
    };
    const [a, b] = section(p, left),
      [c, d] = section(q, right);
    if (!p.mid) {
      // The ramp turns as it climbs. Cut each stripe at the same diagonal
      // as the pavement so neither half passes through the road.
      const cross = (delta) => {
        const u = (left + delta) / Math.hypot(p.a[0] - p.b[0], p.a[1] - p.b[1]);
        const v =
          (right + delta) / Math.hypot(q.a[0] - q.b[0], q.a[1] - q.b[1]);
        return lift(blend(p.a, q.b, u / (1 + u - v)), 0.012);
      };
      const i = cross(-0.068),
        j = cross(0.068);
      face(a, b, j, i, tint);
      return face(i, j, d, c, tint);
    }
    if (!pitch) return face(a, b, d, c, tint);
    for (let u = Math.floor(p.u / pitch) * pitch; u < q.u; u += pitch) {
      const start = Math.max(0, (u - p.u) / (q.u - p.u));
      const end = Math.min(1, (u + 3 - p.u) / (q.u - p.u));
      if (end > start)
        face(
          blend(a, c, start),
          blend(b, d, start),
          blend(b, d, end),
          blend(a, c, end),
          tint,
        );
    }
  }
  function paint(p, q) {
    const width = ({ a, b }) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (!p.mid) {
      strip(p, q, 2.4, 2.4);
      strip(p, q, width(p) - 2.05, width(q) - 2.05);
      return;
    }
    const a = p.mid - Math.abs(p.a[1]),
      b = q.mid - Math.abs(q.a[1]);
    strip(p, q, a - 3.7, b - 3.7, amber);
    strip(p, q, a, b, stripe, 12);
    strip(p, q, a + 3.7, b + 3.7, stripe, p.u >= 55 ? 6 : 0);
    if (p.merge && q.merge)
      strip(p, q, p.merge - Math.abs(p.a[1]), q.merge - Math.abs(q.a[1]));
    if (p.merge || p.u >= 55) strip(p, q, width(p) - 2.05, width(q) - 2.05);
  }
  function edge(a, b, span) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const inward = Math.sign(a[0] - b[0]);
    const at = ([d, t, h], offset, y) => [d, t + inward * offset, h + y];
    function rail(p, q, outer, inner, low, high, tint) {
      const i = at(p, outer, low),
        j = at(q, outer, low),
        k = at(q, outer, high),
        l = at(p, outer, high);
      const m = at(p, inner, low),
        n = at(q, inner, low),
        o = at(q, inner, high),
        r = at(p, inner, high);
      face(i, j, k, l, tint);
      face(m, r, o, n, tint);
      face(l, k, o, r, tint);
      if (low > 0.55) face(i, m, n, j, girder);
      if (low === 0.55 || Math.abs(p[0]) === 55) face(i, l, r, m, tint);
      if (low === 0.55 || Math.abs(q[0]) === 55) face(j, n, o, k, tint);
    }
    if (span) face(lift(a, -1.23), lift(b, -1.23), b, a, girder);
    rail(a, b, 0, 0.36, 0, 0.55, concrete);
    for (const h of [0.684, 0.898])
      rail(a, b, 0.138, 0.222, h, h + 0.076, aluminium);
    const count = Math.ceil(length / 3.8);
    for (let i = 0; i < count; i++) {
      const p = blend(a, b, (i + 0.5) / count - 0.044 / length),
        q = blend(a, b, (i + 0.5) / count + 0.044 / length);
      rail(p, q, 0.066, 0.16, 0.55, 0.944, concrete);
    }
    edges.push([
      ...highwayPoint(a),
      ...highwayPoint(b),
      0.34,
      Math.min(a[2], b[2]) - 0.28,
      Math.max(a[2], b[2]) + 0.98,
    ]);
  }
  for (const run of roads)
    pair(run, (p, q) => {
      sheet(road, p, q);
      paint(p, q);
      if (p.u >= -55 && q.u <= 55) {
        const span = p.u >= -44 && q.u <= 44;
        if (span)
          face(...[p.a, q.a, q.b, p.b].map((v) => lift(v, -1.23)), shade);
        edge(p.b, q.b, span);
        edge(q.a, p.a, span);
      }
    });
  for (const run of banks) pair(run, (p, q) => sheet(grass, p, q));
  for (const run of abutments)
    pair(run, (p, q) => {
      sheet(path, p, q);
      // Stop below the soffit where there is no longer headroom on the bank.
      const a = blend(p.a, p.b, 0.51),
        b = blend(q.a, q.b, 0.51);
      if (p.a[1] * q.a[1] > 0)
        edges.push([...highwayPoint(a), ...highwayPoint(b), 0.08, -0.1, 5.2]);
    });
  for (const x of [-11.4, 11.95]) {
    for (const t of [-22.1, -15.55, -8.8, 7.4, 14.3, 20.75]) {
      const d = (x + 0.30285 * t) / 0.95304;
      const xy = highwayPoint([d, t]);
      edges.push([...xy, ...xy, 0.72, -0.2, 5.71 + 0.0075 * d]);
      const ring = Array.from({ length: 12 }, (_, i) => [
        d + 0.72 * Math.cos((i * Math.PI) / 6),
        t + 0.72 * Math.sin((i * Math.PI) / 6),
        0,
      ]);
      const top = (v) => lift(v, 5.71 + 0.0075 * v[0]);
      for (let i = 0; i < 12; i++) {
        const a = ring[i],
          b = ring[(i + 1) % 12];
        face(a, top(a), top(b), b, concrete);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const bridge = new Mesh(geometry, material);
  bridge.name = "Conestoga Parkway over King";
  bridge.castShadow = bridge.receiveShadow = true;
  bridge.matrixAutoUpdate = false;
  return bridge;
}
