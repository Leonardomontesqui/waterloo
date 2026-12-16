import { BufferGeometry, Float32BufferAttribute, Mesh } from "three";
import {
  banks, roads, ramps, highwayFaces, deckFaces, walks, worldPoint,
  westEnd, eastEnd, northEdge, southEdge,
} from "./northfield-bridge.js";

const concrete = [2.12, 2.22, 2.37], shaded = [1.08, 1.22, 1.42];
const steel = [2.83, 3.09, 3.34], girder = [0.75, 0.86, 0.94];
const white = [4.09, 4.46, 5.37], amber = [4.4, 2.88, 0.52];
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const lift = ([x, d, y], h) => [x, d, y + h];
const across = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

export function northfieldBridge(road, grass, path, material, edges) {
  const position = [], uv = [], color = [], index = [];
  const scale = material.userData.scale ?? 3;
  const sheets = { road, grass, slope: path, walk: path };
  for (const { type, a, p, q } of [...highwayFaces, ...deckFaces]) {
    const sheet = sheets[type], start = sheet.position.length / 3;
    for (const v of [a, p, q]) {
      const [x, z] = worldPoint(v);
      sheet.point(x, v[2], z);
    }
    sheet.index.push(start, start + 1, start + 2);
  }

  // All markings, concrete, piers and rails share the street aggregate.
  function face(points, tint, axis) {
    const [a, b, c] = points;
    const i = Math.abs(axis) - 1, j = (i + 1) % 3, k = (i + 2) % 3;
    const n = (b[j] - a[j]) * (c[k] - a[k]) - (b[k] - a[k]) * (c[j] - a[j]);
    if (n * axis > 0) points.reverse();
    const start = position.length / 3;
    for (const p of points) {
      const [x, z] = worldPoint(p);
      position.push(x, p[2], z);
      uv.push((x + 0.73 * p[2]) / scale, (z + p[2]) / scale);
      color.push(...tint);
    }
    index.push(start, start + 1, start + 2);
    if (points.length === 4) index.push(start, start + 2, start + 3);
  }
  const horizontal = (x, u, d, t, y, tint, down = false) =>
    face([[x, d, y], [u, d, y], [u, t, y], [x, t, y]], tint, down ? -3 : 3);
  function wall([x, d], [u, t], lo, hi, tint, axis) {
    face([[x, d, lo], [u, t, lo], [u, t, hi], [x, d, hi]], tint, axis);
  }
  function box(x, u, d, t, lo, hi, tint, top = true, bottom = false) {
    wall([x, d], [u, d], lo, hi, tint, -2);
    wall([x, t], [u, t], lo, hi, tint, 2);
    wall([x, d], [x, t], lo, hi, tint, -1);
    wall([u, d], [u, t], lo, hi, tint, 1);
    if (top) horizontal(x, u, d, t, hi, tint);
    if (bottom) horizontal(x, u, d, t, lo, girder, true);
  }

  function stripe(p, q, f, g, tint = white, dash = 0, begin = 0, length = 0) {
    const w = across(...p), v = across(...q);
    const at = (pair, s) => lift(mix(...pair, s), 0.012);
    const from = [f - 0.067 / w, f + 0.067 / w];
    const to = [g - 0.067 / v, g + 0.067 / v];
    const [a, b] = from.map((s) => at(p, s)), [c, d] = to.map((s) => at(q, s));
    if (dash) {
      for (let m = Math.floor(begin / dash) * dash; m < begin + length; m += dash) {
        const lo = Math.max(0, (m - begin) / length);
        const hi = Math.min(1, (m + 3 - begin) / length);
        if (hi > lo) face([mix(a, c, lo), mix(b, d, lo), mix(b, d, hi), mix(a, c, hi)], tint, 3);
      }
    } else {
      // Follow the pavement diagonal through the curves, including the gore.
      const [i, j] = from.map((s, k) => at([p[0], q[1]], s / (1 + s - to[k])));
      face([a, b, j, i], tint, 3);
      face([i, j, d, c], tint, 3);
    }
  }
  for (const { sign, main } of roads) {
    for (let i = 1; i < main.length; i++) {
      const a = main[i - 1], b = main[i];
      const fraction = (r, offset) => (r.mid - r.pair[0][0] - sign * offset) / (r.pair[1][0] - r.pair[0][0]);
      const mark = (left, right = left, tint, pitch) =>
        stripe(a.pair, b.pair, fraction(a, left), fraction(b, right), tint, pitch, a.u, b.u - a.u);
      mark(-3.67, -3.67, amber);
      mark(0, 0, white, 12);
      mark(3.67, 3.67, white, a.u >= -103 && a.u < -45 ? 6 : 0);
      if (a.u >= 0 && b.u <= 45)
        mark(4.03 + 2.785 * a.u / 45, 4.03 + 2.785 * b.u / 45);
      if (a.u >= -103 && b.u <= 45) {
        const margin = (r) => r.u === -103 ? 4.23 : r.u === -78 ? 6.37 :
          r.u <= -45 ? 7.23 : r.u <= 15 ? 8.12 : 10.42;
        mark(margin(a), margin(b));
      }
    }
  }
  for (const run of ramps)
    for (let i = 1; i < run.length; i++) {
      const a = run[i - 1], b = run[i];
      for (const offset of [-1.81, 1.81])
        stripe(a, b, 0.5 + offset / across(...a), 0.5 + offset / across(...b));
    }

  // Northfield's westbound cycle lane crosses the ramp mouth in green.
  horizontal(1580, 1695, -13.44, -11.86, 0.034, [0.82, 2.67, 0.98]);
  for (const d of [-13.51, -11.79])
    for (let x = 1580; x < 1695; x += 2.37)
      horizontal(x, Math.min(1695, x + 1.13), d - 0.054, d + 0.054, 0.034, white);
  horizontal(1580, 1695, 11.34, 11.47, 0.034, white);
  for (const side of [-1, 1]) {
    for (let x = 1583.6; x < 1695; x += 11.73)
      horizontal(x, Math.min(1695, x + 3.05), side * 8.04, side * 8.17, 0.034, white);
    for (const x of [1604.15, 1670.74]) {
      const t = side > 0 ? 12.1 : -15.7;
      horizontal(x - 0.28, x + 0.28, side * 4.64, t, 0.028, concrete);
      horizontal(x - 0.045, x + 0.045, side * 4.64, t, 0.03, [0.35, 0.32, 0.33]);
    }
    box(1580, 1695, side < 0 ? -4.64 : 4.4, side < 0 ? -4.4 : 4.64, 0, 0.173, concrete);
    const path = walks[side < 0 ? 0 : 1];
    for (let i = 1; i < path.length; i++) {
      for (const j of [0, 1]) {
        const a = path[i - 1][j], b = path[i][j];
        face([[a[0], a[1], -0.018], [b[0], b[1], -0.018], b, a],
          concrete, 2 * (j ? side : -side));
      }
    }
  }

  const x = westEnd, u = eastEnd, d = northEdge, t = southEdge;
  horizontal(x, u, d, t, -0.78, shaded, true);
  wall([x, d], [u, d], -0.78, -0.018, concrete, -2);
  wall([x, t], [u, t], -0.78, -0.018, concrete, 2);
  wall([x, d], [x, t], -1.36, -0.78, shaded, 1);
  wall([u, d], [u, t], -1.36, -0.78, shaded, -1);
  for (let i = 0; i < 13; i++) {
    const z = d + 1.25 + i * 2.5;
    box(x + 0.04, u - 0.04, z - 0.31, z + 0.31, -1.36, -0.78, girder, false, true);
  }
  for (const span of banks) {
    // Close both sides of the banks where the sloping ground runs out
    // of standing room under the beams. The upper walk remains unobstructed.
    const stops = span.map(([p, q]) => mix(p, q, 0.54));
    for (const i of [0, 2]) {
      const [p, q] = span[i];
      const high = [q[0], q[1], -0.018];
      const rim = mix(high, p, (-0.78 - high[2]) / (p[2] - high[2]));
      face([p, q, [q[0], q[1], -0.78], rim], shaded, p[1] < 0 ? 2 : -2);
      edges.push([...worldPoint(stops[i]), ...worldPoint(q), 0.08, -7, -0.77]);
    }
    for (let i = 1; i < stops.length; i++)
      edges.push([...worldPoint(stops[i - 1]), ...worldPoint(stops[i]), 0.08, -7, -1.36]);
  }
  box(1636.03, 1638.96, d + 0.3, t - 0.3, -1.82, -1.36, shaded, false, true);
  for (const station of [-14.65, -6.25, 2.42, 10.89]) {
    const a = [1637.5, station - 1.48], b = [1637.5, station + 1.48];
    box(1636.48, 1638.52, a[1], b[1], -7.1, -1.82, concrete, false);
    edges.push([...worldPoint(a), ...worldPoint(b), 1.02, -7.1, -1.82]);
  }

  for (const side of [-1, 1]) {
    const z = side > 0 ? t - 0.18 : d + 0.18;
    box(x, u, z - 0.18, z + 0.18, 0.147, 0.964, concrete);
    box(x, u, z - 0.065, z + 0.065, 1.102, 1.201, steel, true, true);
    for (let i = 0; i <= 22; i++) {
      const at = x + 0.25 + (u - x - 0.5) * i / 22;
      box(at - 0.055, at + 0.055, z - 0.051, z + 0.051, 0.964, 1.102, steel, false);
    }
    edges.push([...worldPoint([x, z]), ...worldPoint([u, z]), 0.18, -0.77, 1.2]);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(position, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new Float32BufferAttribute(color, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  const mesh = new Mesh(g, material);
  mesh.name = "Northfield Drive over Highway 85";
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  return mesh;
}
