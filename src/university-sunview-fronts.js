import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { albert } from "./university-sunview-fronts-albert.js";
import { lester, house, vip, cottage } from "./university-sunview-fronts-west.js";
import { sunview, apartments, corner } from "./university-sunview-fronts-east.js";

const sites = new Map([
  [3960862591, lester],
  [855397487, house],
  [4093886383, vip],
  [1571227597, cottage],
  [2899959965, sunview],
  [3879274475, apartments],
  [2858181975, corner],
  [275403633, albert],
]);

const images = {
  red: [0, 0, 4, 3],
  pale: [4, 0, 4, 3],
  salmon: [8, 0, 4, 3],
  stone: [12, 0, 4, 3],
  siding: [16, 0, 4, 3],
  ribs: [20, 0, 3, 3],
  stucco: [23, 0, 3, 3],
  roof: [26, 0, 3, 3],
  plinth: [29, 0, 3, 3],
  shingles: [0, 3, 4, 3],
  slab: [4, 3, 4, 3],
  timber: [8, 3, 4, 3],
  white: [12, 3, 1, 1],
  vents: [13, 3, 2, 2],
  steel: [15, 3, 2, 2],
  guard: [17, 3, 5, 2],
  sash: [22, 3, 2, 3],
  cottage: [24, 3, 2, 3],
  house: [26, 3, 2, 3],
  transom: [28, 3, 4, 3],
  loft: [0, 6, 4, 4],
  loftLight: [4, 6, 4, 4],
  fire: [8, 6, 2, 4],
  row: [10, 6, 4, 4],
  entry: [14, 6, 4, 4],
  service: [18, 6, 2, 4],
  patio: [20, 6, 4, 4],
  cottageDoor: [24, 6, 2, 4],
  houseDoor: [26, 6, 2, 4],
  vipDoor: [28, 6, 4, 4],
  blue: [0, 10, 6, 4],
  cloudy: [6, 10, 6, 4],
  tower: [12, 10, 6, 4],
  lounge: [18, 10, 6, 4],
  stair: [24, 10, 2, 4],
  column: [26, 10, 2, 4],
  smoked: [28, 10, 4, 4],
  shop: [0, 14, 6, 6],
  door: [6, 14, 4, 6],
  retail: [10, 14, 6, 6],
  lobby: [16, 14, 4, 6],
  cafe: [20, 14, 6, 6],
  mocha: [26, 14, 6, 6],
  lester: [0, 20, 5, 4],
  vipRed: [5, 20, 5, 4],
  vipPale: [10, 20, 5, 4],
  vipStair: [15, 20, 3, 4],
  vipSide: [18, 20, 4, 4],
  dark: [22, 20, 4, 4],
  brass: [26, 20, 3, 4],
  chamfer: [29, 20, 3, 4],
  lightBrick: [0, 24, 4, 4],
  brick: [4, 24, 4, 4],
  small: [8, 24, 4, 4],
  wide: [12, 24, 5, 4],
  lower: [17, 24, 4, 4],
  garage: [21, 24, 6, 4],
  mirror: [27, 24, 5, 4],
  address: [0, 28, 7, 2],
  chick: [7, 28, 7, 2],
  dough: [14, 28, 8, 2],
  shawarma: [22, 28, 7, 2],
  vip: [29, 28, 3, 2],
  rail: [12, 30, 6, 2],
  n116: [18, 30, 2, 2],
  n114: [20, 30, 2, 2],
  n110: [22, 30, 2, 2],
  n108: [24, 30, 2, 2],
  n104: [26, 30, 2, 2],
  n100: [28, 30, 2, 2],
  n96: [30, 30, 2, 2],
};

let material;

export function universitySunviewFronts(key, data, group, edges, details, road, path) {
  if (key !== "2_0") return data;
  if (!material) {
    const map = texture("art/UniversitySunview");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.65 });
  }
  const g = frontageMesh(group, edges, { images, material });
  const detail = frontageMesh(group, edges, { images, material });
  const b = data.b.filter((row) => {
    const draw = sites.get(wayID(row));
    if (!draw) return true;
    const first = edges.length;
    draw(g, detail, path, road);
    g.boundLot(first);
    return false;
  });
  g.finish("University at Sunview");
  const near = detail.finish("University stoops and trim");
  if (near) {
    near.geometry.computeBoundingSphere();
    const { center, radius } = near.geometry.boundingSphere;
    details.push((p, phone) => {
      near.visible = center.distanceToSquared(p) < (radius + (phone ? 48 : 92)) ** 2;
    });
  }
  return { ...data, b };
}
