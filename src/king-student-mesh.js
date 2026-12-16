import * as T from "three";
import { texture } from "./build.js";

// Atlas coordinates are in 64 px cells. Each island has an extruded gutter.
const studentImages = {
  white: [0, 0, 1, 1], metal: [1, 0, 2, 2], concrete: [3, 0, 2, 2],
  paving: [5, 0, 4, 4], soil: [9, 0, 2, 2], roof: [11, 0, 2, 2],
  brick: [13, 0, 3, 3], louvers: [0, 1, 1, 1], base: [0, 2, 3, 2],
  cladding: [3, 2, 2, 2], guard: [9, 2, 4, 1], soffit: [9, 3, 4, 1],
  blue: [0, 4, 3, 4], whiteGlass: [3, 4, 2, 4], pale: [5, 4, 2, 4],
  ribbon: [7, 4, 2, 4], kingDoor: [9, 4, 4, 5], kingSign: [13, 3, 3, 1],
  kingDouble: [13, 4, 3, 5], balcony: [0, 8, 4, 2], silver: [4, 8, 3, 2],
  kingShop: [7, 9, 5, 3], kingCorner: [12, 9, 4, 3], copper: [7, 8, 2, 1],
  stone: [16, 0, 3, 4], pair: [19, 0, 2, 4], preston: [21, 0, 3, 4],
  cream: [24, 0, 3, 4], lime: [27, 0, 3, 4], spandrel: [30, 0, 2, 4],
  luxe: [16, 4, 3, 4], charcoal: [19, 4, 3, 4], glassFin: [22, 4, 3, 4],
  court: [25, 4, 3, 4], grey: [28, 4, 3, 4], cap: [31, 4, 1, 4],
  double: [16, 8, 4, 4], wood: [20, 8, 3, 4], gate: [23, 8, 3, 4],
  prestonDoor: [26, 8, 3, 4], landing: [29, 8, 3, 4],
  asphalt: [0, 12, 4, 4], retaining: [0, 16, 4, 2], office: [4, 12, 4, 3],
  silverOffice: [4, 15, 4, 3], directory: [8, 12, 5, 10], shop: [13, 12, 4, 4],
  food: [17, 12, 4, 4], takeout: [21, 12, 3, 4], yellow: [24, 12, 3, 3],
  storeBrick: [27, 12, 3, 3], bmo: [0, 18, 4, 1], eleven: [30, 12, 2, 3],
  tattoo: [0, 19, 4, 2], parlour: [4, 18, 4, 4], studio: [13, 16, 3, 4],
  pizza: [16, 16, 7, 4], kim: [23, 16, 2, 3], bank: [25, 16, 4, 3],
  gyubee: [13, 20, 7, 1], gyuDoor: [20, 20, 4, 4], market: [29, 16, 3, 2],
  vr: [29, 18, 3, 3], seven: [24, 19, 5, 1], open: [0, 21, 4, 1],
  lobby: [0, 22, 4, 4], marqGlass: [4, 22, 4, 4], standing: [8, 22, 3, 4],
  landingEnd: [11, 22, 2, 4], silvery: [13, 21, 3, 4], fluted: [16, 21, 4, 4],
  marq: [24, 20, 3, 7], marqRows: [27, 20, 2, 4], marqStone: [29, 21, 3, 4],
  arches: [20, 24, 2, 3], logo: [22, 24, 2, 2], prestonID: [0, 26, 6, 1],
  courtID: [6, 26, 4, 1], mcd: [10, 26, 5, 1], mattress: [15, 26, 5, 1],
  marqID: [27, 26, 5, 1], address345: [13, 25, 3, 1], address333: [16, 25, 2, 1],
  landingID: [18, 25, 2, 1], ilex: [27, 24, 2, 1], embody: [27, 25, 5, 1],
  gino: [0, 28, 4, 1], penny: [4, 28, 4, 1], sultan: [8, 28, 4, 1], bowl: [12, 28, 4, 1],
  dice: [16, 28, 4, 1], boys: [20, 28, 4, 1], kitchen: [24, 28, 4, 1], number: [28, 28, 4, 1],
  dental: [0, 27, 6, 1], health: [6, 27, 5, 1], esc: [11, 27, 5, 1], perfect: [16, 27, 6, 1],
  bankID: [22, 27, 3, 1], pizzaID: [25, 27, 4, 1], address: [29, 27, 3, 1],
  wine: [0, 30, 4, 1], melt: [4, 30, 4, 1], poke: [8, 30, 4, 1], sub: [12, 30, 4, 1],
  fresh: [16, 30, 4, 1], burrito: [20, 30, 4, 1], kajun: [24, 30, 4, 1], tea: [28, 30, 4, 1],
  chef: [0, 29, 4, 1], owl: [4, 29, 4, 1], loop: [8, 29, 4, 1], thai: [12, 29, 4, 1],
  lazeez: [16, 29, 4, 1], smoke: [20, 29, 4, 1], commons: [24, 29, 6, 1],
  gc: [0, 31, 4, 1], tut: [4, 31, 4, 1], aisle: [8, 31, 4, 1], shelby: [12, 31, 4, 1],
  egg: [16, 31, 4, 1], ice: [20, 31, 4, 1], aca: [24, 31, 4, 1], puff: [28, 31, 4, 1],
};

const white = 0xffffff;
let studentMaterial;

function defaultMaterial() {
  if (!studentMaterial) {
    const map = texture("art/KingStudent");
    map.flipY = false;
    studentMaterial = new T.MeshStandardMaterial({ map, roughness: 0.68, vertexColors: true });
  }
  return studentMaterial;
}

export function frontageMesh(group, edges, { images = studentImages, material } = {}) {
  const positions = [], uv = [], index = [], colors = [], normals = [];
  const tone = new T.Color();
  const normal = new T.Vector3(), diagonal = new T.Vector3();
  const left = new T.Vector3(), right = new T.Vector3();

  function shade(hex, count) {
    tone.setHex(hex).multiplyScalar(65535);
    const r = Math.round(tone.r), g = Math.round(tone.g), b = Math.round(tone.b);
    for (let j = 0; j < count; j++) colors.push(r, g, b);
  }

  function direction(n, count) {
    const scale = 32767 / (n.length() || 1);
    const x = Math.round(n.x * scale), y = Math.round(n.y * scale), z = Math.round(n.z * scale);
    for (let j = 0; j < count; j++) normals.push(x, y, z);
  }

  function quad(a, b, c, d, y, top, skin, tint, v = 1) {
    const solid = typeof skin === "number";
    const [x, z, w, h] = images[solid ? "white" : skin];
    const l = (x + 0.0625) / 32, r = (x + w - 0.0625) / 32;
    const t = (z + 0.0625) / 32, bottom = t + ((h - 0.125) * v) / 32;
    const i = positions.length / 3;
    const ya = Array.isArray(y) ? y[0] : y, yb = Array.isArray(y) ? y[1] : y;
    const yc = Array.isArray(top) ? top[0] : top, yd = Array.isArray(top) ? top[1] : top;
    positions.push(a[0], ya, a[1], b[0], yb, b[1], c[0], yc, c[1], d[0], yd, d[1]);
    uv.push(l, bottom, r, bottom, r, t, l, t);
    index.push(i, i + 1, i + 2, i, i + 2, i + 3);
    shade(solid ? skin : tint ?? white, 4);
    diagonal.set(c[0] - a[0], yc - ya, c[1] - a[1]);
    if ((a === d && b === c) || y === top) {
      normal.set(d[0] - b[0], yd - yb, d[1] - b[1]);
      direction(normal.crossVectors(diagonal, normal), 4);
    } else {
      // Sloping roofs and embankments can twist across the shared diagonal.
      left.set(b[0] - a[0], yb - ya, b[1] - a[1]).cross(diagonal);
      right.set(d[0] - a[0], yd - ya, d[1] - a[1]);
      right.crossVectors(diagonal, right);
      normal.addVectors(left, right);
      direction(normal, 1);
      direction(left, 1);
      direction(normal, 1);
      direction(right, 1);
    }
  }

  function wall(a, b, y, top, skin, tint, v) {
    quad(a, b, b, a, y, top, skin, tint, v);
  }

  function cap(ring, y, skin = "roof", tint) {
    const p = ring.map(([x, z]) => new T.Vector2(x, z));
    const triangles = T.ShapeUtils.triangulateShape(p, []);
    const i = positions.length / 3;
    const solid = typeof skin === "number";
    const [u, v, w, h] = images[solid ? "white" : skin];
    const rect = new T.Box2().setFromPoints(p);
    const { x, y: z } = rect.min, size = rect.getSize(new T.Vector2());
    direction(normal.set(0, 1, 0), p.length);
    shade(solid ? skin : tint ?? white, p.length);
    for (const point of p) {
      positions.push(point.x, y, point.y);
      uv.push(
        (u + 0.0625 + (w - 0.125) * (point.x - x) / size.x) / 32,
        (v + 0.0625 + (h - 0.125) * (point.y - z) / size.y) / 32,
      );
    }
    for (const [a, b, c] of triangles) index.push(i + c, i + b, i + a);
  }

  const unbounded = 300;
  function collision(a, b, r = 0.04, foot = -0.2, ceiling = unbounded) {
    edges.push([...a, ...b, r, foot, ceiling]);
  }

  // Read each elevation left to right from the street. A positive
  // projection comes towards the viewer, including on a skewed footprint.
  function face(a, b) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / length, dz = (b[1] - a[1]) / length;
    function point(u, d = 0) {
      return [a[0] + u * dx - d * dz, a[1] + u * dz + d * dx];
    }
    function panel(l, r, y, top, skin, d = 0, tint, v) {
      wall(point(l, d), point(r, d), y, top, skin, tint, v);
    }
    function deck(l, r, back, front, y, skin, tint) {
      quad(point(l, back), point(l, front), point(r, front), point(r, back), y, y, skin, tint);
    }
    function box(l, r, y, top, back, front, skin, trim = skin, closed = false) {
      panel(l, r, y, top, skin, front);
      wall(point(l, back), point(l, front), y, top, trim);
      wall(point(r, front), point(r, back), y, top, trim);
      deck(l, r, back, front, top, trim);
      deck(l, r, front, back, y, trim);
      if (closed) panel(r, l, y, top, trim, back);
    }
    function bays(l, r, y, top, n, rows, skin, d = 0, tint) {
      const w = (r - l) / n, h = (top - y) / rows;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < rows; j++) {
          const color = Array.isArray(tint) ? tint[(i * 13 + j * 7) % tint.length] : tint;
          panel(l + w * i, l + w * (i + 1), y + h * j, y + h * (j + 1), skin, d, color);
        }
      }
    }
    function stop(l, r, d = 0, radius, foot, ceiling) {
      collision(point(l, d), point(r, d), radius, foot, ceiling);
    }
    return { point, panel, deck, box, bays, stop, length };
  }

  let nextY = 1;
  function boundLot(firstEdge) {
    let top = -Infinity;
    for (; nextY < positions.length; nextY += 3)
      top = Math.max(top, positions[nextY]);
    if (top <= 0) return;
    for (let i = firstEdge; i < edges.length; i++)
      if (edges[i][6] === unbounded) edges[i][6] = top;
  }

  function finish(name) {
    if (!index.length) return;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geometry.setAttribute("color", new T.Uint16BufferAttribute(colors, 3, true));
    geometry.setAttribute("normal", new T.Int16BufferAttribute(normals, 3, true));
    geometry.setIndex(index);
    const mesh = new T.Mesh(geometry, material ?? defaultMaterial());
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
  return { wall, cap, face, collision, boundLot, finish, quad };
}
