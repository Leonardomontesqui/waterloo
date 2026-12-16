import { MeshStandardMaterial, DoubleSide } from "three";
import { texture } from "./build.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { bauerLofts } from "./king-south-lofts.js";
import { bauerMarket } from "./king-south-market.js";
import { burgersPriest } from "./king-south-priest.js";
import { redCondo } from "./king-south-red.js";
import { mutualLife } from "./king-south-mutual.js";
import { unionCorner } from "./king-south-union.js";

const images = {
  white: [0, 0, 1, 1], brick: [1, 0, 4, 4], clinker: [5, 0, 4, 4],
  shingle: [9, 0, 4, 4], roof: [13, 0, 4, 4], buff: [17, 0, 4, 4],
  stone: [21, 0, 3, 3], metal: [24, 0, 2, 2], vent: [26, 0, 2, 2],
  base: [28, 0, 2, 2], asphalt: [30, 0, 2, 2],
  waterloo: [0, 4, 2, 12], city: [2, 4, 3, 2], agency: [2, 6, 3, 4],
  beach: [2, 10, 3, 3], tent: [2, 13, 3, 2], band: [2, 15, 3, 1],
  vision: [5, 4, 5, 2], display: [5, 6, 5, 3], mural: [5, 9, 5, 3],
  agencyWindow: [5, 12, 5, 3], nameplate: [5, 15, 5, 1],
  sash0: [10, 4, 2, 3], sash1: [12, 4, 2, 3], sash2: [14, 4, 2, 3],
  paired0: [10, 7, 3, 4], paired1: [13, 7, 3, 4],
  door0: [10, 11, 3, 5], door1: [13, 11, 3, 5],
  lower: [16, 4, 3, 5], upper: [19, 4, 3, 4], oak: [22, 4, 4, 5],
  arch: [26, 4, 4, 5], quoins: [30, 4, 2, 5], capital: [16, 9, 3, 1],
  fluted: [19, 8, 2, 6], carving: [21, 9, 7, 2], relief: [21, 11, 7, 2],
  balusters: [16, 10, 3, 1], dentil: [16, 11, 3, 1], postwar: [16, 12, 3, 4],
  ribbon: [21, 13, 7, 3], pier: [28, 9, 4, 4], sunLife: [28, 13, 4, 2],
  wreath: [28, 15, 4, 1], railing: [16, 16, 5, 3], gate: [21, 16, 3, 3],
  robins: [0, 16, 6, 1], smiles: [0, 17, 6, 1], redSign: [0, 18, 4, 2],
  wine: [4, 18, 2, 2], redSash: [6, 16, 2, 4], glazed: [8, 16, 4, 3],
  alum: [12, 16, 4, 3], balcony: [8, 19, 4, 1], shopWalk: [0, 20, 4, 4],
  screen: [4, 20, 4, 4], redLobby: [8, 20, 4, 3], pavers: [12, 20, 4, 4],
  mill: [0, 24, 4, 8], cafeWindow: [4, 24, 3, 4], cafeEntry: [7, 24, 3, 4],
  loftOffice: [10, 24, 5, 3], marketCanopy: [10, 27, 5, 1],
  kitchen: [4, 28, 5, 1], vine: [4, 29, 5, 1], gallery: [4, 30, 5, 1],
  bakery: [4, 31, 5, 1], market: [9, 28, 5, 1], shops: [9, 29, 5, 1],
  loftTall: [16, 21, 4, 3], loftThin: [20, 21, 4, 3], loftInset: [24, 21, 4, 3],
  nunes: [9, 30, 5, 1], lofts: [9, 31, 5, 1], clothier: [28, 21, 4, 4],
  priest: [20, 19, 6, 2], standing: [26, 19, 4, 2], pickup: [30, 19, 2, 2],
  dining: [15, 24, 4, 2], reserved: [30, 18, 2, 1],
  petunia: [24, 16, 6, 3], garden: [30, 16, 2, 2], flag: [16, 19, 4, 2],
};

const sites = {
  "3_4": [[1316.1, 1956.9, 188]],
  "3_5": [
    [1260.3, 1980.8, 187], [1215.9, 2001.4, 150], [1282.5, 2027.7, 191],
    [1364.1, 2108, 212], [1294.8, 2235.9, 227],
    [1454.8, 2229.6, 234], [1463.1, 2273.3, 236], [1475.8, 2278.8, 238],
    [1481.6, 2287, 242], [1488.7, 2294.7, 244], [1500.8, 2298.6, 246],
  ],
};

let material, cutouts;
function southMaterial() {
  if (!material) {
    const map = texture("art/KingSouth");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.69, vertexColors: true });
  }
  return material;
}

export function kingSouth(key, data, group, edges, details) {
  if (!sites[key]) return data;
  const skin = { images, material: southMaterial() };
  const mesh = frontageMesh(group, edges, skin);
  const trim = new Map();
  function foliage() {
    cutouts ??= new MeshStandardMaterial({
      map: skin.material.map, side: DoubleSide, alphaTest: 0.39,
      vertexColors: true, roughness: 0.84,
    });
    return { images, material: cutouts };
  }
  function detail(id, options = skin) {
    if (!trim.has(id)) trim.set(id, frontageMesh(group, edges, options));
    return trim.get(id);
  }
  const rest = kingLots(key, data, sites, (id) => {
    const firstEdge = edges.length;
    if (id === 187 || id === 150) bauerMarket(mesh, detail("Bauer"), id);
    else if (id === 191) bauerLofts(mesh, detail("Bauer"));
    else if (id === 188) redCondo(mesh, detail("RED", foliage()));
    else if (id === 212) burgersPriest(mesh);
    else if (id === 227) {
      const iron = frontageMesh(group, edges, foliage());
      mutualLife(mesh, detail("Mutual Life"), iron);
      iron.finish("Mutual Life gates");
    } else unionCorner(mesh, detail("Union"), id);
    mesh.boundLot(firstEdge);
  });
  mesh.finish("King South");
  for (const [name, batch] of trim) {
    const part = batch.finish(name + " trim");
    if (!part) continue;
    part.geometry.computeBoundingSphere();
    const { center, radius } = part.geometry.boundingSphere;
    details.push((pos, phone) => {
      part.visible = center.distanceToSquared(pos) < (radius + (phone ? 56 : 106)) ** 2;
    });
  }
  return rest;
}
