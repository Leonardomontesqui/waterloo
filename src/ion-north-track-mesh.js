import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  Uint8BufferAttribute,
} from "three";

// Keep short spans of both running lines in the same draw. Sleepers,
// fittings and droppers disappear before the rail and pole silhouettes do.
export function trackMesh(world) {
  const color = new Color();
  const material = new MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.14,
    roughness: 0.66,
    polygonOffset: true,
    polygonOffsetUnits: -10,
  });
  const groups = new Map();
  function quad(a, b, c, d, tint, detail = false) {
    const key =
      Math.floor(a[0] / 128) * 128 + Math.floor(a[2] / 128) * 2 + +detail;
    if (!groups.has(key))
      groups.set(key, { positions: [], colors: [], index: [], detail });
    const { positions, colors, index } = groups.get(key);
    const start = positions.length / 3;
    positions.push(...a, ...b, ...c, ...d);
    index.push(start, start + 1, start + 2, start, start + 2, start + 3);
    color.setHex(tint);
    const r = Math.round(color.r * 255);
    const g = Math.round(color.g * 255);
    const v = Math.round(color.b * 255);
    for (let j = 0; j < 4; j++) colors.push(r, g, v);
  }
  function finish() {
    for (const { positions, colors, index, detail } of groups.values()) {
      const geometry = new BufferGeometry();
      geometry.setAttribute(
        "position",
        new Float32BufferAttribute(positions, 3),
      );
      geometry.setAttribute("color", new Uint8BufferAttribute(colors, 3, true));
      geometry.setIndex(index);
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      const mesh = new Mesh(geometry, material);
      mesh.name = detail
        ? "ION sleepers and fittings"
        : "Waterloo Spur and Northfield guideway";
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      const { center, radius } = geometry.boundingSphere;
      mesh.userData.center = center;
      mesh.userData.range = (detail ? 119 : 365) + radius;
      world.group.add(mesh);
    }
    groups.clear();
  }
  return { quad, finish };
}

export function railSection(line, d) {
  const p = line.sample(d);
  const delta = line.sample(d + 0.14).sub(line.sample(d === 0 ? 0 : d - 0.14));
  const span = Math.hypot(delta.x, delta.z);
  const x = delta.z / span;
  const z = -delta.x / span;
  return {
    d,
    p,
    x,
    z,
    at: (r, h, along = 0) => [
      p.x + x * r - z * along,
      p.y + h + (delta.y * along) / span,
      p.z + z * r + x * along,
    ],
  };
}

export function nearest(line, x, z, lo = line.king, hi = 0) {
  for (let i = 0; i < 24; i++) {
    const d = (lo + hi) / 2;
    const p = line.sample(d);
    const q = line.sample(d + 0.1);
    if ((q.x - p.x) * (x - p.x) + (q.z - p.z) * (z - p.z) > 0) lo = d;
    else hi = d;
  }
  return (lo + hi) / 2;
}
