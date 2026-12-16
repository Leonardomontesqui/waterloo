import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { marketFrame } from "./westside-market-parking.js";
import { shopRow } from "./westside-market-shops.js";
import { marketLot } from "./westside-market-lot.js";
import { furniture } from "./westside-market-furniture.js";
import { grocer } from "./westside-market-grocer.js";

const images = {
  mulch: [0, 31, 8, 1],
  pier: [0, 7, 2.25, 2.65],
  reveal: [0, 7, 0.94, 6],
  flank: [0, 7, 0.85, 1.32],
  veneer: [0.2, 0.1, 3.4, 6.75],
  white: [31, 31, 1, 1],
  wordmark: [0, 0, 16, 7],
  four: [16, 0, 10, 7],
  two: [26, 0, 6, 7],
  brick: [0, 7, 8, 6],
  entry: [8, 7, 6, 7],
  shop: [14, 7, 8, 7],
  cafe: [22, 7, 6, 6],
  lamp: [28, 7, 4, 6],
  slogan: [0, 13, 8, 1],
  stucco: [0, 14, 8, 5],
  roof: [8, 14, 7, 5],
  rock: [15, 14, 4, 5],
  cream: [19, 14, 6, 5],
  louvre: [25, 14, 3, 3],
  service: [28, 14, 4, 5],
  fan: [25, 17, 3, 2],
  dentist: [0, 19, 6, 3],
  pilates: [6, 19, 8, 3],
  education: [14, 19, 6, 3],
  nails: [20, 19, 6, 3],
  pizza: [26, 19, 6, 3],
  hyderabad: [0, 22, 7, 3],
  easy: [7, 22, 8, 3],
  marquee: [15, 22, 8, 5],
  screen: [23, 22, 4, 4],
  frost: [27, 22, 5, 5],
  pallet: [0, 25, 6, 2],
  stock: [6, 25, 5, 2],
  metal: [11, 25, 4, 2],
  trash: [0, 27, 3, 4],
  slab: [3, 27, 4, 4],
  wood: [7, 27, 5, 4],
  access: [12, 27, 4, 4],
  fabric: [16, 27, 3, 4],
  narrow: [19, 27, 5, 4],
  solid: [24, 27, 5, 4],
  doorLamp: [29, 27, 3, 4],
};

const { point, angle } = marketFrame;
const [x, z] = point(0, 0);
let material;
function parts(m, edges) {
  function stop(a, b, h = 8, r = 0.04) {
    edges.push([...point(...a), ...point(...b), r, -0.2, h]);
  }
  function side(a, b, y, h, skin, n = 1, rows = 1, tint) {
    const f = m.face(a, b);
    f.bays(0, f.length, y, h, n, rows, skin, 0, tint);
  }
  function deck(l, t, r, b, h, skin, n = 1, rows = 1, tint) {
    const dx = (r - l) / n,
      dz = (b - t) / rows;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < rows; j++) {
        const a = l + i * dx,
          c = t + j * dz;
        m.quad([a, c + dz], [a + dx, c + dz], [a + dx, c], [a, c], h, h, skin, tint);
      }
  }
  function block(l, t, r, b, y, h, skin, cap = skin, tint) {
    m.wall([l, t], [l, b], y, h, skin, tint);
    m.wall([l, b], [r, b], y, h, skin, tint);
    m.wall([r, b], [r, t], y, h, skin, tint);
    m.wall([r, t], [l, t], y, h, skin, tint);
    deck(l, t, r, b, h, cap, 1, 1, tint);
  }
  function unit(x, z, y, len = 2.83, d = 1.89, h = 1.03) {
    block(x - len / 2, z - d / 2, x + len / 2, z + d / 2, y, y + h, "louvre", "fan");
  }
  return { ...m, stop, side, deck, block, unit };
}
export function westsideMarket(key, data, group, edges, details, road, path) {
  if (key !== "-9_3") return data;
  if (!material) {
    const map = texture("art/WestsideMarket");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.72, vertexColors: true });
  }
  const g = parts(frontageMesh(group, edges, { images, material }), edges);
  grocer(g);
  shopRow(g);
  furniture(g);
  marketLot(g, point, road, path);
  const obj = g.finish("Westside Marketplace");
  obj.position.set(x, 0, z);
  obj.rotation.y = angle;
  obj.updateMatrix();
  obj.matrixAutoUpdate = false;
  return { ...data, b: data.b.filter((row) => ![762160023, 688047299].includes(wayID(row))) };
}
