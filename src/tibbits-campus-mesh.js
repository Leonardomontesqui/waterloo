import { MeshStandardMaterial, Vector3 } from "three";
import { texture } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import { tibbits } from "./tibbits-campus-plan.js";
import { images } from "./tibbits-campus-images.js";

const { point } = tibbits;
export const whites = [0xffffff, 0xf9f9fb, 0xf5f6f8, 0xf9fafb];
export const glass = [0xf6f8fa, 0xf1f6fb, 0xe1ecef, 0xffffff, 0xf0f5f8];
let material;
export function campusMesh(group, edges) {
  if (!material) {
    const map = texture("art/TibbitsCampus");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.64 });
  }
  const mesh = frontageMesh(group, edges, { images, material });
  const face = (a, b) => mesh.face(point(...a), point(...b));
  const side = (x, z, u, v) => face([x, z], [u, v]);
  const cap = (ring, h, skin, tint) => mesh.cap(ring.map((p) => point(...p)), h, skin, tint);
  const rect = (x, z, u, v, h, skin, tint) => side(x, z, u, z).deck(0, u - x, 0, v - z, h, skin, tint);

  function boundary(ring, ceiling) {
    return ring.map((a, i) => {
      const f = face(a, ring[(i + 1) % ring.length]);
      f.stop(0, f.length, 0, 0.045, -0.18, Array.isArray(ceiling) ? ceiling[i] : ceiling);
      return f;
    });
  }
  function shell(x, z, u, v, base, top, walls, roof, tint) {
    const corners = [[x, z], [x, v], [u, v], [u, z]];
    for (let i = 0; i < 4; i++) {
      const f = face(corners[i], corners[(i + 1) % 4]);
      f.panel(0, f.length, base, top, walls, 0, tint);
    }
    rect(x, z, u, v, top, roof, tint);
  }
  function post(x, z, r, foot, top, skin, n = 10) {
    const ring = [];
    for (let i = 0; i < n; i++) {
      const a = -2 * Math.PI * i / n;
      ring.push([x + r * Math.cos(a), z + r * Math.sin(a)]);
    }
    for (let i = 0; i < n; i++) {
      const f = face(ring[i], ring[(i + 1) % n]);
      f.panel(0, f.length, foot, top, skin);
    }
    cap(ring, top, skin);
  }
  function beam(a, b, r, skin) {
    const axis = new Vector3(...b).sub(new Vector3(...a)).normalize();
    const h = new Vector3(0, 1, 0);
    if (Math.abs(axis.y) > 0.98) h.set(1, 0, 0);
    const cross = new Vector3().crossVectors(axis, h).normalize();
    h.crossVectors(cross, axis);
    const corners = [];
    for (let i = 0; i < 3; i++) {
      const t = 2 * Math.PI * i / 3;
      const v = h.clone().multiplyScalar(Math.cos(t) * r).addScaledVector(cross, Math.sin(t) * r);
      corners.push([point(a[0] + v.x, a[2] + v.z), point(b[0] + v.x, b[2] + v.z), v.y]);
    }
    for (let i = 0; i < 3; i++) {
      const [p, q, y] = corners[i], [s, t, dy] = corners[(i + 1) % 3];
      mesh.quad(p, s, t, q, [a[1] + y, a[1] + dy], [b[1] + dy, b[1] + y], skin);
    }
  }
  return { ...mesh, face, side, cap, rect, boundary, shell, post, beam };
}
