import * as T from "three";
import { drawJets } from "./park-finish.js";
import { atBoardwalk as at } from "./boardwalk-plan.js";
import { apron, radial, splash } from "./boardwalk-plaza-plan.js";

const tau = 2 * Math.PI;
let enamel;

// Swept rings give the arched tubes continuous normals without a cylinder
// cap and a separate transformation at every bend.
export function fittings(group) {
  const positions = [],
    normals = [],
    colors = [],
    index = [];
  const tone = new T.Color();
  const vertex = (p, n) => {
    positions.push(p.x, p.y, p.z);
    normals.push(n.x, n.y, n.z);
    colors.push(tone.r, tone.g, tone.b);
  };
  function join(i, count) {
    for (let k = 0; k < count; k++) {
      const a = i + k,
        b = i + ((k + 1) % count);
      index.push(a, b, b + count, a, b + count, a + count);
    }
  }
  function tube(path, radius, tint, sides = 5) {
    tone.setHex(tint);
    const points = path.map(([u, v, y]) => {
      const [x, z] = at(u, v);
      return new T.Vector3(x, y, z);
    });
    const side = new T.Vector3(0, 1, 0),
      normal = new T.Vector3();
    for (let i = 0; i < points.length; i++) {
      const dir = points[Math.min(i + 1, points.length - 1)]
        .clone()
        .sub(points[Math.max(0, i - 1)])
        .normalize();
      if (i === 0 && Math.abs(dir.y) > 0.95) side.set(1, 0, 0);
      const cross = new T.Vector3().crossVectors(dir, side).normalize();
      side.crossVectors(cross, dir);
      const r = Array.isArray(radius) ? radius[i] : radius;
      if (i) join(positions.length / 3 - sides, sides);
      for (let k = 0; k < sides; k++) {
        const a = (k * tau) / sides;
        normal.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(cross, Math.sin(a));
        vertex(points[i].clone().addScaledVector(normal, r), normal);
      }
    }
  }
  function orb(u, v, y, r, height, tint, segments = 16, tilt = 0) {
    const [x, z] = at(u, v);
    const center = new T.Vector3(x, y, z);
    const rotate = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), tilt);
    const rings = Math.ceil(segments * 0.625);
    tone.setHex(tint);
    for (let i = 0; i <= rings; i++) {
      const a = (Math.PI * i) / rings;
      const start = positions.length / 3;
      if (i > 1 && i < rings) join(start - segments, segments);
      const pole = i === 0 || i === rings;
      for (let k = 0; k < (pole ? 1 : segments); k++) {
        const b = (k * tau) / segments;
        const ray = new T.Vector3(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b));
        const point = ray
          .clone()
          .multiply(new T.Vector3(r, height, r))
          .applyQuaternion(rotate)
          .add(center);
        ray
          .divide(new T.Vector3(r, height, r))
          .normalize()
          .applyQuaternion(rotate);
        vertex(point, ray);
      }
      if (i === 1 || i === rings) {
        for (let k = 0; k < segments; k++) {
          const offset = i === 1 ? start : start - segments;
          const j = offset + k,
            l = offset + ((k + 1) % segments);
          if (i === 1) index.push(start - 1, l, j);
          else index.push(j, l, start);
        }
      }
    }
  }
  function finish() {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(index);
    enamel ??= new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.36 });
    const mesh = new T.Mesh(geo, enamel);
    mesh.name = "Central Village play equipment";
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
  return { tube, orb, finish };
}

export function sprayCircle({ tube, orb, stop, pole }, group) {
  const drops = [],
    speeds = [],
    points = [];
  const stream = (u, v, y, angle, length, rise, count) => {
    const [x, z] = at(u, v),
      [u1, v1] = at(...radial(angle, length, [u, v]));
    const azimuth = Math.atan2(v1 - z, u1 - x);
    const height = y - apron;
    const time = Math.sqrt(rise / 4.905) + Math.sqrt((height + rise) / 4.905);
    for (let j = 0; j < count; j++) {
      const fuzz = Math.sin(j * 1.824 + angle);
      points.push(x, y, z);
      speeds.push(
        j / count + angle,
        time * (1 + 0.021 * fuzz),
        azimuth + fuzz * 0.034,
        length * (1 + Math.cos(j * 4.5) * 0.062),
      );
      drops.push(height);
    }
  };
  for (let i = 0; i < 4; i++) {
    const [u, v] = i ? radial(((i - 1) * tau) / 3 - Math.PI / 2, 5.17) : splash;
    const r = i ? 0.468 : 0.637;
    orb(u, v, apron + r * 0.95, r, r, 0xf9b326, i ? 16 : 20);
    stop([u, v], [u, v], r, 2 * r + apron);
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6 + 0.37 * i;
      stream(...radial(a, 0.27 * r, [u, v]), apron + 1.916 * r, a, r * 1.18, 0.094, 14);
    }
  }
  for (const side of [-1, 1]) {
    const u = splash[0] + side * 4.855,
      v = splash[1] - 2.8;
    pole(u, v, apron - 0.015, 0.68, 0.198, side < 0 ? 0x414647 : 0x42baba);
    orb(
      u,
      v,
      0.735,
      side < 0 ? 0.213 : 0.32,
      side < 0 ? 0.211 : 0.142,
      side < 0 ? 0x42c3d1 : 0xae263a,
      14,
      side > 0 ? -0.3 : 0,
    );
    stop([u, v], [u, v], 0.222, 0.91);
    for (let j = 0; j < 3; j++) {
      const a = (side > 0 ? Math.PI : 0) + (j - 1) * 0.88;
      stream(...radial(a, 0.2, [u, v]), 0.722, a, 1.12, 0.047, 24);
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6;
    const r = i % 2 ? 2.62 : 3.79;
    const height = i % 2 ? 3.04 : 3.38;
    const path = [];
    for (const side of [-1, 1]) {
      for (let j = side < 0 ? 0 : 1; j <= 8; j++) {
        const t = side < 0 ? j / 8 : 1 - j / 8;
        const leaf = radial(a, 2.19 - 0.45 * t + (r - 1.74) * t * t);
        const w = 0.27 * (1 - t) + Math.sin(t * Math.PI) * 0.277;
        path.push([...radial(a + (side * Math.PI) / 2, w, leaf), apron - 0.015 + t * height]);
      }
    }
    tube(path, 0.049, i % 2 ? 0x657036 : 0x757e42, 7);
    stop(path[0], path.at(-1), 0.13, 2.41);
    for (let j = 0; j < 4; j++) {
      const p = path[5 + j * 2];
      stream(...p, a + Math.PI + (j - 1.5) * 0.38, 1.56, 0.012, 20);
    }
  }
  for (let i = -1; i <= 1; i++) {
    const u = -38.71 + i * 1.38,
      v = 4.38 - 0.092 * i * i;
    const path = [];
    for (let j = 0; j <= 16; j++) {
      const a = (j / 16 - 0.5) * 4.07;
      path.push([u, v + Math.sin(a) * 1.01, apron + (Math.cos(a) + 0.44) * 1.01]);
    }
    tube(path, 0.048, 0x653955, 8);
    stop(path[0], path.at(-1), 0.059, 1.51);
    for (let j = -1; j <= 1; j++) stream(...path[8 + j * 2], (j * Math.PI) / 2, 0.44, 0, 17);
  }
  drawJets(group, "Boardwalk spray", points, speeds, drops);
}
