import { BufferGeometry, Float32BufferAttribute, Mesh } from "three";
import {
  joint,
  weberPoint,
  weberPanels,
  weberSections,
} from "./weber-bridge.js";
import { weberStructure } from "./weber-structure.js";

const concrete = [2.31, 2.43, 2.68],
  granite = [1.89, 1.97, 2.14],
  white = [4.38, 4.96, 5.88],
  yellow = [4.49, 3.02, 0.63];
const lift = ([d, t, y], h) => [d, t, y + h];
const along = (a, b, u) => a.map((n, i) => n + (b[i] - n) * u);

function paint(face) {
  for (let i = 1; i < weberSections.length; i++) {
    const p = weberSections[i - 1],
      q = weberSections[i];
    if (p.d < -175 || q.d > 155) continue;
    const bridge = p.d >= -25.3 && q.d <= 25.3;
    const start = p.d + (Math.abs(p.d) === joint ? 0.22 : 0);
    const end = q.d - (Math.abs(q.d) === joint ? 0.22 : 0);
    function stripe(a, b, c, d, lo, hi, tint) {
      const u = (lo - p.d) / (q.d - p.d),
        v = (hi - p.d) / (q.d - p.d);
      face(
        along(a, c, u),
        along(b, d, u),
        along(b, d, v),
        along(a, c, v),
        tint,
      );
    }
    for (let k = 0; k < 2; k++) {
      const half = (section, m, h = 0.014) =>
        lift(along(section.crown, section.sides[k].curb, m), h);
      function band(l, r, tint, lo = start, hi = end) {
        stripe(half(p, l), half(p, r), half(q, l), half(q, r), lo, hi, tint);
      }
      band(0, 0.0083, yellow);
      band(0.967, 1, granite);
      for (
        let dash = Math.floor((start - 2.7) / 9) * 9;
        dash < end;
        dash += 9
      ) {
        const a = Math.max(start, dash),
          b = Math.min(end, dash + 2.7);
        if (b > a) band(0.492, 0.508, white, a, b);
      }
      const path = (section, f) =>
        lift(along(section.sides[k].front, section.sides[k].back, f), 0.012);
      if (!bridge)
        stripe(
          path(p, 0.484),
          path(p, 0.516),
          path(q, 0.484),
          path(q, 0.516),
          start,
          end,
          yellow,
        );
      stripe(
        path(p, 0),
        path(p, 0.063),
        path(q, 0),
        path(q, 0.063),
        start,
        end,
        concrete,
      );
      if (!bridge) continue;
      function jointStrip(lo, hi, tint) {
        stripe(half(p, 0), half(p, 1), half(q, 0), half(q, 1), lo, hi, tint);
        stripe(path(p, 0), path(p, 1), path(q, 0), path(q, 1), lo, hi, tint);
      }
      if (end !== q.d) {
        jointStrip(end, q.d - 0.053, [0.98, 1.03, 1.13]);
        jointStrip(q.d - 0.053, q.d, [0.22, 0.24, 0.28]);
      }
      if (start !== p.d) {
        jointStrip(p.d, p.d + 0.053, [0.22, 0.24, 0.28]);
        jointStrip(p.d + 0.053, start, [1.03, 1.09, 1.18]);
      }
      for (let d = Math.ceil(start / 2.14) * 2.14; d < end - 0.024; d += 2.14)
        stripe(
          path(p, 0.063),
          path(p, 0.86),
          path(q, 0.063),
          path(q, 0.86),
          d,
          d + 0.024,
          [0.79, 0.85, 0.92],
        );
    }
  }
}

export function weberCycles() {
  const stamps = [];
  for (const section of weberSections) {
    if (Math.abs(section.d) !== 31) continue;
    for (const { front, back } of section.sides) {
      const edge = section.d < 0 ? -1 : 1;
      for (const direction of [-1, 1]) {
        const [x, z] = weberPoint([
          section.d + edge * 3.1,
          (front[1] + back[1]) / 2 + direction * 0.66,
        ]);
        stamps.push([x * 100, z * 100, 30.4 * direction, 22.3 * direction]);
      }
    }
  }
  return stamps;
}

export function weberBridge(road, grass, path, ballast, material, edges) {
  const position = [],
    uv = [],
    color = [],
    index = [];
  const scale = material.userData.scale ?? 2.4;
  function face(a, b, c, d, tint) {
    const n = position.length / 3;
    for (const p of [a, b, c, d]) {
      const [x, z] = weberPoint(p);
      position.push(x, p[2], z);
      uv.push((p[0] + p[2] * 0.53) / scale, (p[1] + p[2] * 0.86) / scale);
      color.push(...tint);
    }
    index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  function paving(a, b, c, d, tint) {
    const side = b[1] - a[1] || c[1] - d[1] || a[1];
    if (side < 0) face(a, d, c, b, tint);
    else face(a, b, c, d, tint);
  }
  const surfaces = { road, grass, concrete: path, bank: ballast };
  for (const { kind, a, b, c, d } of weberPanels) {
    const surface = surfaces[kind];
    if (!surface) {
      paving(a, b, c, d, kind === "path" ? [1.12, 1.1, 1.12] : concrete);
      continue;
    }
    const n = surface.position.length / 3;
    for (const p of [a, b, c, d]) {
      const [x, z] = weberPoint(p);
      surface.point(x, p[2], z);
    }
    surface.index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  paint(paving);
  weberStructure(face, edges);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const bridge = new Mesh(geometry, material);
  bridge.name = "Weber Street North over the Waterloo Spur";
  bridge.castShadow = bridge.receiveShadow = true;
  bridge.matrixAutoUpdate = false;
  return bridge;
}
