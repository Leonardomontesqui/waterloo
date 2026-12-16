import * as T from "three";
import { texture } from "./build.js";
import { harper } from "./harper-site.js";

const images = {
  steel: [0, 0, 6, 6], deck: [6, 0, 5, 6], green: [11, 0, 5, 6], ceiling: [16, 0, 7, 6],
  silver: [23, 0, 4, 4], concrete: [27, 0, 5, 4], white: [23, 4, 1, 1], vent: [24, 4, 4, 2],
  fans: [28, 4, 4, 2], reading: [0, 6, 9, 6], stacks: [9, 6, 9, 6], pool: [18, 6, 9, 6],
  office: [27, 6, 5, 6], plaza: [0, 12, 10, 7], parking: [10, 12, 10, 7],
  gym: [20, 12, 7, 7], hall: [27, 12, 5, 7], upper: [0, 19, 9, 4], sky: [9, 19, 8, 4],
  returns: [17, 19, 5, 6], exit: [22, 19, 5, 6], service: [27, 19, 5, 6],
  planter: [0, 23, 5, 5], wood: [5, 23, 5, 3], handicap: [10, 23, 3, 3], louver: [13, 23, 4, 3],
};
let material, detail;

export function harperMesh(group, edges) {
  const position = [], uv = [], color = [], index = [];
  const tone = new T.Color();

  // Project folded panels in their own elevations. This keeps the glazing
  // vertical through the raked openings without stretching the mullions.
  function polygon(vertices, flat, skin, reverse, holes = []) {
    const solid = typeof skin === "number";
    const [x, y, w, h] = images[solid ? "white" : skin];
    const start = position.length / 3;
    const rect = new T.Box2().setFromPoints(flat);
    const size = rect.getSize(new T.Vector2());
    tone.setHex(solid ? skin : 0xffffff).multiplyScalar(255);
    const points = holes.length ? flat.concat(...holes) : flat;
    for (let i = 0; i < vertices.length; i++) {
      const [u, v, height] = vertices[i];
      const [a, b] = harper.point(u, v);
      position.push(a, height, b);
      const q = points[i];
      uv.push(
        (x + 0.0625 + (w - 0.125) * (q.x - rect.min.x) / size.x) / 32,
        (y + 0.0625 + (h - 0.125) * (rect.max.y - q.y) / size.y) / 32,
      );
      color.push(Math.round(tone.r), Math.round(tone.g), Math.round(tone.b));
    }
    for (const [a, b, c] of T.ShapeUtils.triangulateShape(flat, holes)) {
      index.push(start + a, start + (reverse ? c : b), start + (reverse ? b : c));
    }
  }

  const xy = (pts) => pts.map(([x, y]) => new T.Vector2(x, y));

  function sheet(outline, height, skin, up = true, holes = []) {
    const pts = outline.concat(...holes).map(([x, z, h]) =>
      [x, z, h ?? (typeof height === "function" ? height(x, z) : height)]);
    polygon(pts, xy(outline), skin, up, holes.map(xy));
  }

  function edge(a, b, radius = 0.04, top = 300) {
    edges.push([...harper.point(...a), ...harper.point(...b), radius, -0.1, top]);
  }

  function face(a, b) {
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const c = (b[0] - a[0]) / w, s = (b[1] - a[1]) / w;
    const point = (u, d) => [a[0] + c * u - s * d, a[1] + s * u + c * d];
    function cut(points, skin, d = 0) {
      polygon(points.map(([x, y]) => [...point(x, d), y]), xy(points), skin, false);
    }
    function panel(l, r, y, h, skin, d = 0) {
      cut([[l, y[0] ?? y], [r, y[1] ?? y], [r, h[1] ?? h], [l, h[0] ?? h]], skin, d);
    }
    function bays(y, h, count, skins) {
      const at = (v, i) => typeof v === "number" ? v : v[0] + (v[1] - v[0]) * i / count;
      for (let i = 0; i < count; i++) {
        panel(i * w / count, (i + 1) * w / count, [at(y, i), at(y, i + 1)], [at(h, i), at(h, i + 1)],
          Array.isArray(skins) ? skins[i % skins.length] : skins);
      }
    }
    return { w, point, cut, panel, bays };
  }

  function wall(a, b, y, h, skin) {
    const f = face(a, b);
    f.panel(0, f.w, y, h, skin);
  }

  function box(l, r, back, front, y, h, skin, lid = skin) {
    const p = [[l, back], [l, front], [r, front], [r, back]];
    for (let i = 0; i < 4; i++) wall(p[i], p[(i + 1) % 4], y, h, skin);
    sheet(p, h, lid);
  }

  function finish(name, paint = false) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(position, 3));
    g.setAttribute("color", new T.Uint8BufferAttribute(color, 3, true));
    g.setAttribute("uv", new T.Uint16BufferAttribute(uv.map((x) => Math.round(x * 65535)), 2, true));
    g.setIndex(index);
    g.computeVertexNormals();
    if (!material) {
      const map = texture("art/HarperLibrary");
      map.flipY = false;
      material = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.63 });
    }
    if (paint && !detail) {
      detail = material.clone();
      detail.polygonOffset = true;
      detail.polygonOffsetUnits = -9;
    }
    const mesh = new T.Mesh(g, paint ? detail : material);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }

  return { face, wall, sheet, edge, box, finish };
}
