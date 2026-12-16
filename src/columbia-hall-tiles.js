import * as T from "three";
import { texture } from "./build.js";
import { hallSite } from "./columbia-hall-city.js";
import { roofPlanes } from "./columbia-hall-roof.js";

let clay;
export function hallTiles(group, m) {
  const positions = [], uv = [], index = [];
  function cover(row) {
    const contour = [], base = positions.length / 3;
    for (let i = 0; i < row.length; i += 3) {
      const [x, z] = hallSite.point(row[i], row[i + 1]);
      positions.push(x, row[i + 2], z);
      contour.push(new T.Vector2(row[i], row[i + 1]));
    }
    const faces = T.ShapeUtils.triangulateShape(contour, []);
    const plane = new T.Plane().setFromCoplanarPoints(
      ...faces[0].map((i) => new T.Vector3().fromArray(row, i * 3)),
    );
    const n = plane.normal;
    const length = Math.hypot(n.x, n.y);
    for (let i = 0; i < row.length; i += 3) {
      const across = (row[i] * n.y - row[i + 1] * n.x) / length;
      uv.push(across / 2.6, row[i + 2] / (length * 2.6));
    }
    for (const [a, b, c] of faces) index.push(base + c, base + b, base + a);
  }

  for (const plane of roofPlanes) cover(plane);
  for (const [u, v, eave, peak] of [[-19.69, -11.69, 9.24, 10.13], [0.84, -11.5, 10.06, 10.97]]) {
    const corners = [[-1, -1], [-1, 1], [1, 1], [1, -1]];
    for (let i = 0; i < 4; i++) {
      const [a, b] = corners[i], [c, d] = corners[(i + 1) % 4];
      const x = u + 1.96 * a, z = v + 1.96 * b, l = u + 1.96 * c, r = v + 1.96 * d;
      cover([x, z, eave, l, r, eave, u, v, peak]);
      const f = m.face(hallSite.point(x, z), hallSite.point(l, r));
      f.panel(0, f.length, eave - 0.18, eave, "trim");
      m.quad(f.point(0), f.point(0.2, -0.2), f.point(f.length - 0.2, -0.2), f.point(f.length), eave - 0.18, eave - 0.18, "soffit");
      f.panel(0.2, f.length - 0.2, eave - 2.74, eave - 0.18, "louvre", -0.2);
    }
  }

  if (!clay) clay = new T.MeshStandardMaterial({ map: texture("art/ColumbiaTiles"), roughness: 0.78 });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  const mesh = new T.Mesh(g, clay);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.name = "Columbia fire hall tile roofs";
  group.add(mesh);
}
