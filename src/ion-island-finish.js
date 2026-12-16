import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";

// The enamel wall, frit, signs and fittings use the same padded sheet layout at each stop.
const cells = {
  anchor: [0, 0, 14, 6],
  reverse: [14, 0, 14, 6],
  metal: [28, 0, 2, 6],
  plinth: [30, 0, 2, 6],
  wall: [0, 6, 14, 3],
  back: [0, 9, 14, 3],
  scarlet: [0, 12, 3, 6],
  olive: [3, 12, 3, 6],
  stone: [6, 12, 3, 6],
  apron: [9, 12, 3, 6],
  intercom: [12, 12, 2, 6],
  diagram: [14, 6, 7, 10],
  connections: [21, 6, 7, 10],
  tvm: [28, 6, 4, 10],
  local: [14, 16, 7, 8],
  power: [21, 16, 4, 8],
  reflector: [25, 16, 4, 8],
  waste: [29, 16, 3, 4],
  service: [29, 20, 3, 4],
  name: [0, 18, 14, 2],
  conestoga: [0, 20, 14, 2],
  fairway: [0, 22, 14, 2],
  north: [0, 24, 12, 2],
  south: [0, 26, 12, 2],
  info: [0, 28, 12, 2],
  john: [0, 30, 12, 2],
  strip: [12, 24, 2, 8],
  canopy: [14, 24, 6, 6],
  screen: [20, 24, 6, 6],
  tracks: [26, 24, 6, 2],
  web: [26, 26, 6, 2],
  top: [26, 28, 6, 2],
  msgN: [14, 30, 8, 2],
  msgS: [22, 30, 8, 2],
  foot: [30, 30, 1, 2],
  white: [31, 30, 1, 2],
};

export function islandBatches(asset, at, deck, extras = {}) {
  const images = { ...cells, ...extras };
  let frame, glazing;
  return (group, edges) => {
    if (!frame) {
      const map = texture(asset);
      map.flipY = false;
      frame = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.51, metalness: 0.18 });
      glazing = new MeshStandardMaterial({
        map,
        transparent: true,
        roughness: 0.23,
        side: DoubleSide,
        depthWrite: false,
        forceSinglePass: true,
      });
    }
    const batch = (material) => {
      const mesh = frontageMesh(group, edges, { images, material });
      // Faces are ordered west, east, north, south. Heights start at deck level.
      function box(a, b, l, r, y, h, west, east = west, north = west, south = north, top = north) {
        const nw = at(a, l),
          ne = at(a, r),
          se = at(b, r),
          sw = at(b, l);
        const low = deck + y,
          high = deck + h;
        mesh.wall(nw, sw, low, high, west);
        mesh.wall(se, ne, low, high, east);
        mesh.wall(ne, nw, low, high, north);
        mesh.wall(sw, se, low, high, south);
        mesh.quad(ne, nw, sw, se, high, high, top);
        if (y > 0) mesh.quad(nw, ne, se, sw, low, low, top);
      }
      function panel(a, l, b, r, y, h, skin) {
        mesh.wall(at(a, l), at(b, r), deck + y, deck + h, skin);
      }
      function post(s, r, y, h, radius, skin, sides = 8) {
        const ring = [];
        for (let i = 0; i < sides; i++) {
          const t = (i * Math.PI * 2) / sides;
          ring.push(at(s + Math.sin(t) * radius, r + Math.cos(t) * radius));
        }
        for (let i = 0; i < sides; i++) mesh.wall(ring[(i + 1) % sides], ring[i], deck + y, deck + h, skin);
        mesh.cap(ring, deck + h, skin);
        if (y > 0)
          for (let i = 1; i < sides - 1; i += 2)
            mesh.quad(ring[0], ring[i], ring[i + 1], ring[i + 2], deck + y, deck + y, skin);
      }
      function block(a, b, r, half, h = 2.7, y = 0) {
        mesh.collision(at(a, r), at(b, r), half, deck + y - 0.04, deck + h);
      }
      return { ...mesh, box, panel, post, block };
    };
    return { frame: batch(frame), glass: batch(glazing), detail: batch(frame) };
  };
}
