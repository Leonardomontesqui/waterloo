import { Matrix4, Vector3, DoubleSide, BackSide } from "three";

const defaults = {
  gap: 0.0001,
  angle: 2,
  minArea: 1e-4,
  layers: 0xffffffff,
  hidden: false,
  normals: true,
  occlusion: true,
  clearance: 1,
  reach: 200,
  below: false,
};

const geometryCache = new WeakMap();

function geometryData(geometry) {
  let data = geometryCache.get(geometry);
  if (data) return data;
  const position = geometry.attributes.position;
  const index = geometry.index;
  const count = ((index ? index.count : position.count) / 3) | 0;
  const tris = new Float32Array(count * 9);
  const ids = new Uint32Array(count * 3);
  for (let t = 0; t < count * 3; t++) {
    const v = index ? index.getX(t) : t;
    ids[t] = v;
    tris[t * 3] = position.getX(v);
    tris[t * 3 + 1] = position.getY(v);
    tris[t * 3 + 2] = position.getZ(v);
  }
  const group = new Uint16Array(count);
  for (const { start, count: n, materialIndex } of geometry.groups)
    for (let t = start / 3; t < Math.min(count, (start + n) / 3); t++)
      group[t] = materialIndex;
  data = {
    count,
    tris,
    ids,
    group,
    bvh: bvh(triangleBoxes(tris, count), count),
  };
  geometryCache.set(geometry, data);
  return data;
}

function triangleBoxes(tris, count) {
  const boxes = new Float32Array(count * 6);
  for (let t = 0; t < count; t++)
    for (let k = 0; k < 3; k++) {
      const a = tris[t * 9 + k],
        b = tris[t * 9 + 3 + k],
        c = tris[t * 9 + 6 + k];
      boxes[t * 6 + k] = Math.min(a, b, c);
      boxes[t * 6 + 3 + k] = Math.max(a, b, c);
    }
  return boxes;
}

function bvh(boxes, count) {
  const order = new Uint32Array(count);
  for (let t = 0; t < count; t++) order[t] = t;
  function build(start, end) {
    const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = start; i < end; i++)
      for (let k = 0; k < 3; k++) {
        box[k] = Math.min(box[k], boxes[order[i] * 6 + k]);
        box[3 + k] = Math.max(box[3 + k], boxes[order[i] * 6 + 3 + k]);
      }
    const node = { box, start, end, left: null, right: null };
    if (end - start > 8) {
      let axis = 0;
      for (let k = 1; k < 3; k++)
        if (box[3 + k] - box[k] > box[3 + axis] - box[axis]) axis = k;
      const part = Array.from(order.subarray(start, end)).sort(
        (p, q) =>
          boxes[p * 6 + axis] +
          boxes[p * 6 + 3 + axis] -
          boxes[q * 6 + axis] -
          boxes[q * 6 + 3 + axis],
      );
      order.set(part, start);
      const mid = (start + end) >> 1;
      node.left = build(start, mid);
      node.right = build(mid, end);
    }
    return node;
  }
  const root = count ? build(0, count) : null;
  return { root, order, boxes };
}

function query({ root, order, boxes }, box, out) {
  if (!root) return out;
  const stack = [root];
  while (stack.length) {
    const n = stack.pop();
    if (!overlaps(n.box, box)) continue;
    if (n.left) stack.push(n.left, n.right);
    else
      for (let i = n.start; i < n.end; i++) {
        const t = order[i];
        if (
          boxes[t * 6] <= box[3] &&
          boxes[t * 6 + 3] >= box[0] &&
          boxes[t * 6 + 1] <= box[4] &&
          boxes[t * 6 + 4] >= box[1] &&
          boxes[t * 6 + 2] <= box[5] &&
          boxes[t * 6 + 5] >= box[2]
        )
          out.push(t);
      }
  }
  return out;
}

const overlaps = (a, b) =>
  a[0] <= b[3] &&
  a[3] >= b[0] &&
  a[1] <= b[4] &&
  a[4] >= b[1] &&
  a[2] <= b[5] &&
  a[5] >= b[2];

function transformBox(box, m) {
  const out = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  const v = new Vector3();
  for (let i = 0; i < 8; i++) {
    v.set(
      box[i & 1 ? 3 : 0],
      box[i & 2 ? 4 : 1],
      box[i & 4 ? 5 : 2],
    ).applyMatrix4(m);
    out[0] = Math.min(out[0], v.x);
    out[1] = Math.min(out[1], v.y);
    out[2] = Math.min(out[2], v.z);
    out[3] = Math.max(out[3], v.x);
    out[4] = Math.max(out[4], v.y);
    out[5] = Math.max(out[5], v.z);
  }
  return out;
}

function pathOf(o) {
  const names = [];
  for (let p = o; p; p = p.parent) if (p.name) names.unshift(p.name);
  return names.join(" > ") || o.type;
}

function shown(o, options) {
  if (!(o.layers.mask & options.layers)) return false;
  if (options.hidden) return true;
  for (let p = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}

const label = (m) =>
  m.name ||
  m.map?.name?.split("/").pop() ||
  m.type.replace("Material", "") +
    (m.color ? " #" + m.color.getHexString() : "");
const drawn = (m) =>
  m && m.visible !== false && m.depthTest !== false && m.colorWrite !== false;
const maps = [
  "map",
  "normalMap",
  "bumpMap",
  "roughnessMap",
  "metalnessMap",
  "aoMap",
  "lightMap",
  "emissiveMap",
  "alphaMap",
  "specularMap",
];

function attributeAt(unit, tri, p, point, name, size) {
  const attribute = unit.mesh.geometry.attributes[name];
  if (!attribute) return null;
  const ux = p[3] - p[0],
    uy = p[4] - p[1],
    uz = p[5] - p[2];
  const vx = p[6] - p[0],
    vy = p[7] - p[1],
    vz = p[8] - p[2];
  const wx = point[0] - p[0],
    wy = point[1] - p[1],
    wz = point[2] - p[2];
  const uu = ux * ux + uy * uy + uz * uz,
    uv = ux * vx + uy * vy + uz * vz,
    vv = vx * vx + vy * vy + vz * vz;
  const wu = wx * ux + wy * uy + wz * uz,
    wv = wx * vx + wy * vy + wz * vz;
  const det = uu * vv - uv * uv;
  const s = (vv * wu - uv * wv) / det,
    t = (uu * wv - uv * wu) / det;
  const weights = [1 - s - t, s, t];
  const out = new Array(size).fill(0);
  for (let v = 0; v < 3; v++) {
    const id = unit.data.ids[tri * 3 + v];
    for (let k = 0; k < size; k++)
      out[k] += attribute.getComponent(id, k) * weights[v];
  }
  return out;
}

function colourAt(unit, tri, p, point) {
  const colour = attributeAt(unit, tri, p, point, "color", 3) ?? [1, 1, 1];
  const ic = unit.mesh.instanceColor;
  if (ic && unit.instance >= 0)
    for (let k = 0; k < 3; k++) colour[k] *= ic.array[unit.instance * 3 + k];
  return colour;
}

const near = (x, y, e) =>
  !x || !y || x.every((v, k) => Math.abs(v - y[k]) <= e);

function sameLook(A, B, a, b, points) {
  if (a.material !== b.material) return false;
  const textured = maps.some((k) => a.material[k]);
  for (const point of points) {
    if (!near(colourAt(A, a.t, a.p, point), colourAt(B, b.t, b.p, point), 2e-3))
      return false;
    if (
      textured &&
      !near(
        attributeAt(A, a.t, a.p, point, "uv", 2),
        attributeAt(B, b.t, b.p, point, "uv", 2),
        1e-3,
      )
    )
      return false;
  }
  return true;
}

const offsetOf = (m) =>
  m.polygonOffset ? m.polygonOffsetFactor + "," + m.polygonOffsetUnits : "0,0";

function rayBox(box, o, inv) {
  let t0 = 0,
    t1 = Infinity;
  for (let k = 0; k < 3; k++) {
    let a = (box[k] - o[k]) * inv[k],
      b = (box[3 + k] - o[k]) * inv[k];
    if (a > b) [a, b] = [b, a];
    if (a > t0) t0 = a;
    if (b < t1) t1 = b;
    if (t0 > t1) return Infinity;
  }
  return t0;
}

function rayTriangle(p, i, o, d) {
  const ax = p[i],
    ay = p[i + 1],
    az = p[i + 2];
  const e1x = p[i + 3] - ax,
    e1y = p[i + 4] - ay,
    e1z = p[i + 5] - az;
  const e2x = p[i + 6] - ax,
    e2y = p[i + 7] - ay,
    e2z = p[i + 8] - az;
  const hx = d[1] * e2z - d[2] * e2y,
    hy = d[2] * e2x - d[0] * e2z,
    hz = d[0] * e2y - d[1] * e2x;
  const det = e1x * hx + e1y * hy + e1z * hz;
  if (Math.abs(det) < 1e-12) return Infinity;
  const f = 1 / det;
  const sx = o[0] - ax,
    sy = o[1] - ay,
    sz = o[2] - az;
  const u = f * (sx * hx + sy * hy + sz * hz);
  if (u < 0 || u > 1) return Infinity;
  const qx = sy * e1z - sz * e1y,
    qy = sz * e1x - sx * e1z,
    qz = sx * e1y - sy * e1x;
  const v = f * (d[0] * qx + d[1] * qy + d[2] * qz);
  if (v < 0 || u + v > 1) return Infinity;
  const t = f * (e2x * qx + e2y * qy + e2z * qz);
  return t > 0 ? t : Infinity;
}

function sceneIndex(list) {
  const boxes = new Float32Array(list.length * 6);
  list.forEach((u, i) => boxes.set(u.box, i * 6));
  return { list, tree: bvh(boxes, list.length) };
}

function walkRay({ list, tree }, origin, dir, far, onHit) {
  let best = far;
  const inv = dir.map((v) => 1 / v);
  const stack = tree.root ? [tree.root] : [];
  while (stack.length) {
    const n = stack.pop();
    if (rayBox(n.box, origin, inv) >= best) continue;
    if (n.left) {
      stack.push(n.left, n.right);
      continue;
    }
    for (let i = n.start; i < n.end; i++) {
      const unit = list[tree.order[i]];
      if (rayBox(unit.box, origin, inv) >= best) continue;
      const e = unit.inverse.elements;
      const o = [
        e[0] * origin[0] + e[4] * origin[1] + e[8] * origin[2] + e[12],
        e[1] * origin[0] + e[5] * origin[1] + e[9] * origin[2] + e[13],
        e[2] * origin[0] + e[6] * origin[1] + e[10] * origin[2] + e[14],
      ];
      const d = [
        e[0] * dir[0] + e[4] * dir[1] + e[8] * dir[2],
        e[1] * dir[0] + e[5] * dir[1] + e[9] * dir[2],
        e[2] * dir[0] + e[6] * dir[1] + e[10] * dir[2],
      ];
      const li = d.map((v) => 1 / v);
      const { bvh: local, tris, group } = unit.data;
      const inner = local.root ? [local.root] : [];
      while (inner.length) {
        const m = inner.pop();
        if (rayBox(m.box, o, li) >= best) continue;
        if (m.left) {
          inner.push(m.left, m.right);
          continue;
        }
        for (let j = m.start; j < m.end; j++) {
          const t = local.order[j];
          const material = unit.materials[group[t]] ?? unit.materials[0];
          if (
            !drawn(material) ||
            material.transparent ||
            material.alphaTest > 0
          )
            continue;
          const hit = rayTriangle(tris, t * 9, o, d);
          if (hit < best) best = onHit(hit, unit, t, best);
        }
      }
    }
  }
}

function describeHit(t, unit, tri) {
  const p = unit.data.tris.subarray(tri * 9, tri * 9 + 9);
  const v = [0, 3, 6].map((i) =>
    new Vector3(p[i], p[i + 1], p[i + 2]).applyMatrix4(unit.matrix),
  );
  const front = new Vector3()
    .crossVectors(v[1].clone().sub(v[0]), v[2].clone().sub(v[0]))
    .normalize();
  const material = unit.materials[unit.data.group[tri]] ?? unit.materials[0];
  if (unit.flip !== (material.side === BackSide)) front.negate();
  return { t, front, material, unit };
}

function castRay(index, origin, dir, far = Infinity) {
  let found = null;
  walkRay(index, origin, dir, far, (t, unit, tri) => {
    found = [t, unit, tri];
    return t;
  });
  return found && describeHit(...found);
}

export function sceneRays(root, settings = {}) {
  const index = sceneIndex(units(root, { ...defaults, ...settings }));
  return {
    first: (origin, dir, far) => castRay(index, origin, dir, far),
    all(origin, dir, far = Infinity) {
      const hits = [];
      walkRay(index, origin, dir, far, (t, unit, tri, best) => {
        hits.push(describeHit(t, unit, tri));
        return best;
      });
      return hits.sort((p, q) => p.t - q.t);
    },
  };
}

function cone(n) {
  const normal = new Vector3(...n);
  const u = new Vector3(
    Math.abs(n[0]) < 0.9 ? 1 : 0,
    Math.abs(n[0]) < 0.9 ? 0 : 1,
    0,
  )
    .cross(normal)
    .normalize();
  const v = new Vector3().crossVectors(normal, u);
  const out = [normal];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    out.push(
      normal
        .clone()
        .multiplyScalar(Math.cos(0.9))
        .addScaledVector(u, Math.sin(0.9) * Math.cos(a))
        .addScaledVector(v, Math.sin(0.9) * Math.sin(a)),
    );
  }
  return out;
}

function exposed(index, sample, options) {
  for (const [bit, sign] of [
    [1, 1],
    [2, -1],
  ]) {
    if (!(sample.sides & bit)) continue;
    const n = sample.n.map((v) => v * sign);
    const origin = sample.at.map((v, k) => v + n[k] * (options.gap * 2 + 5e-4));
    let view = null;
    for (const dir of cone(n)) {
      const hit = castRay(index, origin, dir.toArray(), options.reach);
      if (hit && hit.front.dot(dir) > 0) {
        view = null;
        break;
      }
      if (view) continue;
      if (hit ? hit.t >= options.clearance : dir.y > -0.1 || options.below)
        view = {
          at: sample.at,
          from: dir.toArray().map((v) => Math.round(v * 100) / 100),
          open: hit ? hit.t : null,
        };
    }
    if (view) return view;
  }
  return null;
}

function units(root, options) {
  root.updateMatrixWorld(true);
  const list = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || !o.geometry?.attributes.position)
      return;
    if (o.geometry.morphAttributes?.position?.length) return;
    if (options.filter && !options.filter(o)) return;
    if (!shown(o, options)) return;
    const materials = Array.isArray(o.material) ? o.material : [o.material];
    if (!materials.some(drawn)) return;
    const data = geometryData(o.geometry);
    if (!data.count) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const { min, max } = o.geometry.boundingBox;
    const local = [min.x, min.y, min.z, max.x, max.y, max.z];
    const add = (matrix, instance) => {
      if (Math.abs(matrix.determinant()) < 1e-12) return;
      list.push({
        mesh: o,
        instance,
        materials,
        data,
        matrix,
        inverse: matrix.clone().invert(),
        flip: matrix.determinant() < 0,
        box: transformBox(local, matrix),
        name: pathOf(o) + (instance >= 0 ? "[" + instance + "]" : ""),
      });
    };
    if (o.isInstancedMesh) {
      const m = new Matrix4();
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m);
        add(new Matrix4().multiplyMatrices(o.matrixWorld, m), i);
      }
    } else add(o.matrixWorld.clone(), -1);
  });
  return list;
}

function triSet(unit, ids, gap) {
  const n = ids.length;
  const set = {
    unit,
    t: ids,
    p: new Float64Array(n * 9),
    n: new Float64Array(n * 3),
    box: new Float64Array(n * 6),
    bin: new Int16Array(n),
  };
  const e = unit.matrix.elements;
  const src = unit.data.tris;
  const p = set.p;
  for (let r = 0; r < n; r++) {
    const t = ids[r];
    const material = unit.materials[unit.data.group[t]] ?? unit.materials[0];
    set.bin[r] = -1;
    if (!drawn(material)) continue;
    const o = r * 9;
    for (let v = 0; v < 3; v++) {
      const x = src[t * 9 + v * 3],
        y = src[t * 9 + v * 3 + 1],
        z = src[t * 9 + v * 3 + 2];
      p[o + v * 3] = e[0] * x + e[4] * y + e[8] * z + e[12];
      p[o + v * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
      p[o + v * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    }
    const ux = p[o + 3] - p[o],
      uy = p[o + 4] - p[o + 1],
      uz = p[o + 5] - p[o + 2];
    const vx = p[o + 6] - p[o],
      vy = p[o + 7] - p[o + 1],
      vz = p[o + 8] - p[o + 2];
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-9) continue;
    const s = unit.flip ? -1 / len : 1 / len;
    set.n[r * 3] = nx * s;
    set.n[r * 3 + 1] = ny * s;
    set.n[r * 3 + 2] = nz * s;
    for (let k = 0; k < 3; k++) {
      set.box[r * 6 + k] = Math.min(p[o + k], p[o + 3 + k], p[o + 6 + k]) - gap;
      set.box[r * 6 + 3 + k] =
        Math.max(p[o + k], p[o + 3 + k], p[o + 6 + k]) + gap;
    }
    set.bin[r] = bin(nx * s, ny * s, nz * s);
  }
  return set;
}

function trianglesIn(unit, region, gap) {
  const local = transformBox(region, unit.inverse);
  const pad = gap * 4 + 1e-6;
  for (let k = 0; k < 3; k++) {
    local[k] -= pad;
    local[3 + k] += pad;
  }
  const ids = query(unit.data.bvh, local, []);
  let set, rows;
  if (unit.instance < 0) {
    set = unit.cache ??= triSet(
      unit,
      Uint32Array.from({ length: unit.data.count }, (_, i) => i),
      gap,
    );
    rows = ids;
  } else {
    set = triSet(unit, ids, gap);
    rows = ids.map((_, i) => i);
  }
  const box = set.box;
  let w = 0;
  for (const r of rows) {
    if (set.bin[r] < 0) continue;
    if (
      box[r * 6] <= region[3] &&
      box[r * 6 + 3] >= region[0] &&
      box[r * 6 + 1] <= region[4] &&
      box[r * 6 + 4] >= region[1] &&
      box[r * 6 + 2] <= region[5] &&
      box[r * 6 + 5] >= region[2]
    )
      rows[w++] = r;
  }
  rows.length = w;
  return { set, rows };
}

function bin(x, y, z) {
  const ax = Math.abs(x),
    ay = Math.abs(y),
    az = Math.abs(z);
  const lead = ax >= ay && ax >= az ? x : ay >= az ? y : z;
  const s = lead < 0 ? -10 : 10;
  return (
    (Math.round(x * s) + 11) * 529 +
    (Math.round(y * s) + 11) * 23 +
    (Math.round(z * s) + 11)
  );
}

function nearBins({ set, rows }) {
  const seen = new Set();
  for (const r of rows) seen.add(set.bin[r]);
  const keys = new Set();
  for (const key of seen) {
    const x = Math.floor(key / 529),
      y = Math.floor(key / 23) % 23,
      z = key % 23;
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 1; k++)
          keys.add((x + i) * 529 + (y + j) * 23 + (z + k));
  }
  return keys;
}

function inBins(part, keys) {
  part.rows = part.rows.filter((r) => keys.has(part.set.bin[r]));
  return part.rows.length;
}

function clip(poly, nx, ny, nz, d) {
  const out = [];
  const n = poly.length / 3;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ax = poly[i * 3],
      ay = poly[i * 3 + 1],
      az = poly[i * 3 + 2];
    const bx = poly[j * 3],
      by = poly[j * 3 + 1],
      bz = poly[j * 3 + 2];
    const da = nx * ax + ny * ay + nz * az - d;
    const db = nx * bx + ny * by + nz * bz - d;
    if (da >= 0) out.push(ax, ay, az);
    if (da >= 0 !== db >= 0) {
      const f = da / (da - db);
      out.push(ax + (bx - ax) * f, ay + (by - ay) * f, az + (bz - az) * f);
    }
  }
  return out;
}

function overlapArea(a, i, b, j, gap) {
  const nx = a.n[i * 3],
    ny = a.n[i * 3 + 1],
    nz = a.n[i * 3 + 2];
  const p = a.p.subarray(i * 9, i * 9 + 9);
  const plane = nx * p[0] + ny * p[1] + nz * p[2];
  let poly = Array.from(b.p.subarray(j * 9, j * 9 + 9));
  const sign = a.unit.flip ? -1 : 1;
  for (let e = 0; e < 3 && poly.length >= 9; e++) {
    const f = (e + 1) % 3;
    const ex = p[f * 3] - p[e * 3],
      ey = p[f * 3 + 1] - p[e * 3 + 1],
      ez = p[f * 3 + 2] - p[e * 3 + 2];
    const cx = (ny * ez - nz * ey) * sign,
      cy = (nz * ex - nx * ez) * sign,
      cz = (nx * ey - ny * ex) * sign;
    poly = clip(
      poly,
      cx,
      cy,
      cz,
      cx * p[e * 3] + cy * p[e * 3 + 1] + cz * p[e * 3 + 2],
    );
  }
  if (poly.length >= 9) poly = clip(poly, -nx, -ny, -nz, -plane - gap);
  if (poly.length >= 9) poly = clip(poly, nx, ny, nz, plane - gap);
  if (poly.length < 9) return null;
  let sx = 0,
    sy = 0,
    sz = 0,
    cx = 0,
    cy = 0,
    cz = 0,
    apart = 0;
  const n = poly.length / 3;
  for (let k = 0; k < n; k++)
    apart = Math.max(
      apart,
      Math.abs(
        nx * poly[k * 3] + ny * poly[k * 3 + 1] + nz * poly[k * 3 + 2] - plane,
      ),
    );
  for (let k = 0; k < n; k++) {
    const l = (k + 1) % n;
    sx += poly[k * 3 + 1] * poly[l * 3 + 2] - poly[k * 3 + 2] * poly[l * 3 + 1];
    sy += poly[k * 3 + 2] * poly[l * 3] - poly[k * 3] * poly[l * 3 + 2];
    sz += poly[k * 3] * poly[l * 3 + 1] - poly[k * 3 + 1] * poly[l * 3];
    cx += poly[k * 3];
    cy += poly[k * 3 + 1];
    cz += poly[k * 3 + 2];
  }
  const at = [cx / n, cy / n, cz / n];
  const corner = [0, 1, 2].map((k) => at[k] * 0.9 + poly[k] * 0.1);
  return {
    area: Math.abs(sx * nx + sy * ny + sz * nz) / 2,
    at,
    corner,
    apart,
    n: [nx, ny, nz],
  };
}

function sides(material, facing) {
  const side = material.side;
  if (side === DoubleSide) return 3;
  return (side === BackSide ? -facing : facing) > 0 ? 1 : 2;
}

function sweep(A, B, same, axis, visit) {
  const all = [];
  for (const r of A.rows) all.push(r);
  if (!same) for (const r of B.rows) all.push(~r);
  const ba = A.set.box,
    bb = B.set.box;
  const [u, v] = [0, 1, 2].filter((k) => k !== axis);
  const lo = new Float64Array(all.length);
  all.forEach(
    (x, i) => (lo[i] = x >= 0 ? ba[x * 6 + axis] : bb[~x * 6 + axis]),
  );
  const order = Uint32Array.from(all.keys()).sort((p, q) => lo[p] - lo[q]);
  const active = [[], []];
  for (const i of order) {
    const x = all[i];
    const from = same || x >= 0 ? 0 : 1;
    const r = from ? ~x : x,
      c = from ? bb : ba;
    const other = active[same ? 0 : 1 - from];
    const ob = same ? c : from ? ba : bb;
    const start = lo[i];
    let w = 0;
    for (const o of other) {
      if (ob[o * 6 + 3 + axis] < start) continue;
      other[w++] = o;
      if (
        ob[o * 6 + u] <= c[r * 6 + 3 + u] &&
        ob[o * 6 + 3 + u] >= c[r * 6 + u] &&
        ob[o * 6 + v] <= c[r * 6 + 3 + v] &&
        ob[o * 6 + 3 + v] >= c[r * 6 + v]
      )
        from === 0 && !same ? visit(r, o) : visit(o, r);
    }
    other.length = w;
    active[from].push(r);
  }
}

function comparePair(A, B, options, record) {
  const same = A === B;
  const region = same
    ? A.box.slice()
    : [
        Math.max(A.box[0], B.box[0]) - options.gap,
        Math.max(A.box[1], B.box[1]) - options.gap,
        Math.max(A.box[2], B.box[2]) - options.gap,
        Math.min(A.box[3], B.box[3]) + options.gap,
        Math.min(A.box[4], B.box[4]) + options.gap,
        Math.min(A.box[5], B.box[5]) + options.gap,
      ];
  if (region[0] > region[3] || region[1] > region[4] || region[2] > region[5])
    return;
  const a = trianglesIn(A, region, options.gap);
  if (!a.rows.length) return;
  const b = same ? a : trianglesIn(B, region, options.gap);
  if (!b.rows.length) return;
  if (!same && (!inBins(a, nearBins(b)) || !inBins(b, nearBins(a)))) return;
  const cos = Math.cos((options.angle * Math.PI) / 180);
  const sa = a.set,
    sb = b.set;
  const extent = [0, 1, 2].map((k) => region[3 + k] - region[k]);
  const axis = extent.indexOf(Math.max(...extent));
  sweep(a, b, same, axis, (i, j) => {
    if (same && i === j) return;
    const dot =
      sa.n[i * 3] * sb.n[j * 3] +
      sa.n[i * 3 + 1] * sb.n[j * 3 + 1] +
      sa.n[i * 3 + 2] * sb.n[j * 3 + 2];
    if (Math.abs(dot) < cos) return;
    const ti = sa.t[i],
      tj = sb.t[j];
    const ma = A.materials[A.data.group[ti]] ?? A.materials[0];
    const mb = B.materials[B.data.group[tj]] ?? B.materials[0];
    if (offsetOf(ma) !== offsetOf(mb)) return;
    if (!ma.depthWrite && !mb.depthWrite) return;
    const both = sides(ma, 1) & sides(mb, dot > 0 ? 1 : -1);
    if (!both) return;
    const hit = overlapArea(sa, i, sb, j, options.gap);
    if (!hit || hit.area < 1e-6) return;
    const ta = { t: ti, p: sa.p.subarray(i * 9, i * 9 + 9), material: ma };
    const tb = { t: tj, p: sb.p.subarray(j * 9, j * 9 + 9), material: mb };
    if (sameLook(A, B, ta, tb, [hit.at, hit.corner])) return;
    hit.sides = both;
    record(A, B, ta, tb, dot > 0 ? "coplanar" : "back-to-back", hit);
  });
}

function unitPairs(list, visit) {
  const sorted = list.slice().sort((a, b) => a.box[0] - b.box[0]);
  const active = [];
  for (const u of sorted) {
    let w = 0;
    for (const a of active) if (a.box[3] >= u.box[0]) active[w++] = a;
    active.length = w;
    for (const a of active) if (overlaps(a.box, u.box)) visit(a, u);
    active.push(u);
  }
}

function windingIssues(unit, options, report) {
  const { data, materials, mesh } = unit;
  const normal = mesh.geometry.attributes.normal;
  const weld = new Map();
  const vid = (t, v) => {
    const i = t * 9 + v * 3;
    const key =
      Math.round(data.tris[i] * 1e4) +
      "," +
      Math.round(data.tris[i + 1] * 1e4) +
      "," +
      Math.round(data.tris[i + 2] * 1e4);
    let id = weld.get(key);
    if (id === undefined) weld.set(key, (id = weld.size));
    return id;
  };
  const edges = new Map();
  let flipped = 0,
    flippedAt = null,
    flippedArea = 0;
  const n = new Vector3(),
    u = new Vector3(),
    w = new Vector3(),
    c = new Vector3();
  for (let t = 0; t < data.count; t++) {
    const material = materials[data.group[t]] ?? materials[0];
    if (!drawn(material)) continue;
    const p = data.tris.subarray(t * 9, t * 9 + 9);
    u.set(p[3] - p[0], p[4] - p[1], p[5] - p[2]);
    w.set(p[6] - p[0], p[7] - p[1], p[8] - p[2]);
    c.crossVectors(u, w);
    const area = c.length() / 2;
    if (area < 1e-9) continue;
    if (normal) {
      n.set(0, 0, 0);
      for (let v = 0; v < 3; v++) {
        const id = data.ids[t * 3 + v];
        n.x += normal.getX(id);
        n.y += normal.getY(id);
        n.z += normal.getZ(id);
      }
      if (n.dot(c) < -0.5 * n.length() * c.length()) {
        flipped++;
        flippedArea += area;
        flippedAt ??= [
          (p[0] + p[3] + p[6]) / 3,
          (p[1] + p[4] + p[7]) / 3,
          (p[2] + p[5] + p[8]) / 3,
        ];
      }
    }
    if (material.side === DoubleSide) continue;
    const ids = [vid(t, 0), vid(t, 1), vid(t, 2)];
    for (let v = 0; v < 3; v++) {
      const a = ids[v],
        b = ids[(v + 1) % 3];
      if (a === b) continue;
      const key = a < b ? a * 2 ** 26 + b : b * 2 ** 26 + a;
      const e = edges.get(key) ?? { forward: 0, backward: 0, t, v };
      if (a < b) e.forward++;
      else e.backward++;
      edges.set(key, e);
    }
  }
  if (flipped) {
    const area = flippedArea * Math.abs(unit.matrix.determinant()) ** (2 / 3);
    if (area >= options.minArea)
      report({
        kind: "flipped-normals",
        a: unit,
        triangles: flipped,
        area,
        at: toWorld(flippedAt, unit),
      });
  }
  let bad = 0,
    badAt = null;
  for (const e of edges.values())
    if (e.forward + e.backward === 2 && (e.forward === 2 || e.backward === 2)) {
      bad++;
      if (!badAt) {
        const i = e.t * 9 + e.v * 3;
        badAt = [data.tris[i], data.tris[i + 1], data.tris[i + 2]];
      }
    }
  if (bad)
    report({
      kind: "inconsistent-winding",
      a: unit,
      edges: bad,
      area: 0,
      at: toWorld(badAt, unit),
    });
}

const toWorld = (p, unit) =>
  new Vector3(...p).applyMatrix4(unit.matrix).toArray();

export function findOverlaps(root, settings = {}) {
  const options = { ...defaults, ...settings };
  const list = units(root, options);
  const issues = [];
  const pairs = new Map();
  const ownerOf = (u) => (u.instance >= 0 ? u : u.mesh);
  const record = (A, B, a, b, kind, hit) => {
    const sameObject = A === B;
    const key = [A.name, B.name, kind, a.material.uuid, b.material.uuid].join(
      "|",
    );
    let issue = pairs.get(key);
    if (!issue) {
      issue = {
        kind: sameObject ? kind + " (same mesh)" : kind,
        a: A,
        b: sameObject ? null : B,
        materials: [label(a.material), label(b.material)],
        triangles: 0,
        area: 0,
        largest: 0,
        at: null,
        samples: [],
        apart: Infinity,
        sum: [0, 0, 0],
      };
      pairs.set(key, issue);
    }
    issue.triangles++;
    issue.area += hit.area;
    issue.apart = Math.min(issue.apart, hit.apart);
    for (let k = 0; k < 3; k++) issue.sum[k] += hit.at[k] * hit.area;
    issue.samples.push(hit);
    if (issue.samples.length > 12) {
      issue.samples.sort((p, q) => q.area - p.area);
      issue.samples.length = 6;
    }
    if (hit.area > issue.largest) {
      issue.largest = hit.area;
      issue.at = hit.at;
    }
  };
  const checked = new Set();
  for (const u of list) {
    const seen = checked.has(u.mesh.geometry);
    if (u.instance >= 0 && seen) continue;
    checked.add(u.mesh.geometry);
    comparePair(u, u, options, record);
    if (options.normals && !seen)
      windingIssues(u, options, (i) => issues.push(i));
  }
  unitPairs(list, (A, B) => {
    if (ownerOf(A) === ownerOf(B)) return;
    comparePair(A, B, options, record);
  });
  const index = options.occlusion ? sceneIndex(list) : null;
  for (const issue of pairs.values()) {
    if (issue.area < options.minArea) continue;
    if (index) {
      const view = issue.samples
        .sort((p, q) => q.area - p.area)
        .reduce((v, s) => v ?? exposed(index, s, options), null);
      if (!view) continue;
      issue.at = view.at;
      issue.view = view;
    }
    issues.push(issue);
  }
  return issues
    .map((i) => ({
      kind: i.kind,
      a: i.a.name,
      b: i.b?.name ?? null,
      materials: i.materials ?? [label(i.a.materials[0])],
      triangles: i.triangles,
      edges: i.edges,
      area: i.area,
      apart: i.apart,
      at: i.at?.map((v) => Math.round(v * 1000) / 1000),
      center: (i.sum ? i.sum.map((v) => v / i.area) : i.at).map(
        (v) => Math.round(v * 100) / 100,
      ),
      view: i.view && { from: i.view.from, open: i.view.open },
    }))
    .sort((p, q) => q.area - p.area || (p.a + p.b < q.a + q.b ? -1 : 1));
}

const plain = (name) => name?.replace(/\[\d+\]/g, "") ?? null;
const entry = (i) => [
  i.kind,
  plain(i.a),
  plain(i.b),
  i.materials.join(" / "),
  ...i.center,
];

export function newSince(issues, baseline, reach = 0.5) {
  const pool = new Map();
  for (const e of baseline) {
    const key = e.slice(0, 4).join("|");
    pool.set(key, [...(pool.get(key) ?? []), e]);
  }
  const fresh = [];
  for (const i of issues) {
    const [kind, a, b, materials, ...c] = entry(i);
    const list = pool.get([kind, a, b, materials].join("|")) ?? [];
    const k = list.findIndex(
      (e) => Math.hypot(e[4] - c[0], e[5] - c[1], e[6] - c[2]) <= reach,
    );
    if (k < 0) fresh.push(i);
    else list.splice(k, 1);
  }
  const gone = [...pool.values()].reduce((n, l) => n + l.length, 0);
  return { fresh, gone };
}

async function main(argv) {
  const { parseArgs } = await import("node:util");
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      gap: { type: "string" },
      angle: { type: "string" },
      clearance: { type: "string" },
      "min-area": { type: "string" },
      buildings: { type: "string" },
      cars: { type: "boolean" },
      hidden: { type: "boolean" },
      "no-normals": { type: "boolean" },
      "no-occlusion": { type: "boolean" },
      json: { type: "boolean" },
      limit: { type: "string", default: "50" },
      baseline: { type: "string" },
      "write-baseline": { type: "string" },
    },
  });
  const settings = {};
  if (values.gap) settings.gap = Number(values.gap);
  if (values.angle) settings.angle = Number(values.angle);
  if (values.clearance) settings.clearance = Number(values.clearance);
  if (values["min-area"]) settings.minArea = Number(values["min-area"]);
  if (values.hidden) settings.hidden = true;
  if (values["no-normals"]) settings.normals = false;
  if (values["no-occlusion"]) settings.occlusion = false;
  const { Group } = await import("three");
  const { readFileSync, writeFileSync, existsSync } = await import("node:fs");
  const root = new Group();
  if (positionals.length) {
    const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
    const { MeshoptDecoder } =
      await import("three/addons/libs/meshopt_decoder.module.js");
    const { Texture } = await import("three");
    globalThis.self ??= globalThis;
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    loader.setKTX2Loader({ load: (_, done) => done(new Texture()) });
    for (const file of positionals) {
      const buf = readFileSync(file);
      const gltf = await loader.parseAsync(
        buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length),
        "",
      );
      gltf.scene.name = file.split("/").pop();
      root.add(gltf.scene);
    }
  } else {
    const { offlineWorld } = await import("./offline-world.mjs");
    const buildings =
      values.buildings === undefined
        ? true
        : values.buildings === "none"
          ? false
          : values.buildings.split(",");
    const { world } = await offlineWorld({
      withBuildings: buildings,
      withCars: values.cars,
    });
    root.add(world.group);
    settings.layers ??= 0b101;
  }
  const started = performance.now();
  let issues = findOverlaps(root, settings);
  if (values["write-baseline"]) {
    writeFileSync(
      values["write-baseline"],
      "[\n" + issues.map((i) => JSON.stringify(entry(i))).join(",\n") + "\n]\n",
    );
    console.log(
      `Wrote ${issues.length} known issues to ${values["write-baseline"]}`,
    );
    return;
  }
  let gone = 0;
  if (values.baseline && existsSync(values.baseline)) {
    const result = newSince(
      issues,
      JSON.parse(readFileSync(values.baseline, "utf8")),
    );
    issues = result.fresh;
    gone = result.gone;
  }
  if (values.json) console.log(JSON.stringify(issues, null, 1));
  else {
    const limit = Number(values.limit);
    for (const i of issues.slice(0, limit)) {
      const what = i.b ? i.a + "  and  " + i.b : i.a;
      const size =
        i.kind === "inconsistent-winding"
          ? i.edges + " edges"
          : (i.area * 1e4).toFixed(i.area < 0.01 ? 1 : 0) +
            " cm², " +
            i.triangles +
            " triangles";
      console.log(
        `${i.kind}  ${what}\n  ${i.materials.join(" / ")}  ${size}  at ${i.at?.join(", ")}`,
      );
    }
    if (issues.length > limit) console.log(`… ${issues.length - limit} more`);
    const kinds = Object.groupBy(issues, (i) => i.kind);
    console.log(
      `\n${issues.length} issues in ${((performance.now() - started) / 1000).toFixed(1)} s` +
        (issues.length
          ? ": " +
            Object.entries(kinds)
              .map(([k, v]) => v.length + " " + k)
              .join(", ")
          : "") +
        (values.baseline ? ` not in ${values.baseline}` : ""),
    );
    if (gone)
      console.log(
        `${gone} issues in ${values.baseline} are fixed. Run with --write-baseline ${values.baseline} to remove them.`,
      );
  }
  process.exitCode = issues.length ? 1 : 0;
}

if (
  import.meta.url ===
  (await import("node:url")).pathToFileURL(process.argv[1] ?? "").href
)
  await main(process.argv.slice(2));
