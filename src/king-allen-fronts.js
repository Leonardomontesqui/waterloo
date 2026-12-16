import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { frontage } from "./king-allen-fronts-kit.js";
import { resident, twinPorch } from "./king-allen-fronts-houses.js";
import { cornerShops, cortes, salon } from "./king-allen-fronts-john.js";

const images = {
  white: [0, 0, 1, 1], brick: [1, 0, 4, 4], clinker: [5, 0, 4, 4], shingle: [9, 0, 4, 4],
  roof: [13, 0, 4, 4], buff: [17, 0, 4, 4], stone: [21, 0, 3, 3], metal: [24, 0, 2, 2],
  vent: [26, 0, 2, 2], base: [28, 0, 2, 2], asphalt: [30, 0, 2, 2], sash0: [0, 4, 2, 4],
  sash1: [2, 4, 2, 4], sash2: [4, 4, 2, 4], sash3: [6, 4, 2, 4], pair0: [8, 4, 4, 4],
  pair1: [12, 4, 4, 4], pair2: [16, 4, 4, 4], woodDoor: [20, 4, 2, 4], glassDoor: [22, 4, 2, 4],
  ironDoor: [24, 4, 2, 4], officeDoor: [26, 4, 3, 4], cleanersDoor: [29, 4, 3, 4],
  whiteBoard: [0, 8, 3, 3], buffMortar: [3, 8, 3, 3], stoneBlock: [6, 8, 3, 3],
  ventBrick: [9, 8, 2, 2], planks: [11, 8, 3, 3], redScreen: [14, 8, 4, 4],
  redHouse: [18, 8, 3, 3], shake: [21, 8, 3, 3], louvre: [24, 8, 4, 3], apron: [28, 8, 4, 4],
  bay0: [0, 12, 4, 4], bay1: [4, 12, 4, 4], bay2: [8, 12, 4, 4], bay3: [12, 12, 4, 4],
  shop0: [16, 12, 5, 4], shop1: [21, 12, 5, 4], heritage: [26, 12, 3, 4],
  darkSash: [29, 12, 2, 4], awning: [20, 26, 6, 2], carve: [0, 17, 2, 5], afya: [2, 17, 4, 2],
  dental: [6, 16, 4, 3], montessori: [2, 19, 5, 2], cleaners: [10, 16, 8, 1],
  display: [10, 17, 5, 4], archSash: [15, 17, 5, 4], cortes: [18, 16, 7, 1],
  number: [25, 16, 4, 1], voila: [20, 17, 8, 2], leaf: [28, 17, 3, 3], shopRail: [20, 19, 6, 2],
  plaster: [26, 20, 3, 3], railing: [2, 21, 5, 2], doorPair: [7, 21, 4, 4],
  strip: [11, 21, 5, 3], loft: [16, 21, 5, 4], recess: [21, 21, 5, 4], redDoor: [26, 23, 2, 4],
  green: [28, 23, 3, 3], garage: [20, 28, 6, 4], mulch: [16, 26, 4, 4],
  greenery: [27, 27, 5, 5], high0: [0, 26, 4, 6], high1: [4, 26, 4, 6],
  high2: [8, 26, 4, 6], high3: [12, 26, 4, 6],
};

const sites = {
  "3_5": [
    [1331.8, 2009.9, "afya"],
    [1340.1, 2021.1, "carve"],
    [1339.6, 2037.8, "montessori"],
    [1349.8, 2052.2, "green"],
    [1359.9, 2072.2, "dental"],
    [1304.8, 2082.5, "northShop"],
    [1309.4, 2092.3, "gable"],
    [1313.3, 2101.7, "cleaners"],
    [1381.8, 2124.6, "cream"],
    [1384.8, 2143.9, "john"],
    [1316.2, 2158.3, "rosedene"],
    [1402, 2147.7, "cortes"],
    [1410.1, 2199.1, "salon"],
    [1422.8, 2212.1, "villa"],
    [1503.3, 2310.7, "border"],
  ],
};

let material;

export function kingAllenFronts(key, data, group, edges, details) {
  if (key !== "3_5") return data;
  if (!material) {
    const map = texture("art/KingAllenFronts");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.72, vertexColors: true });
  }
  const batch = () => frontageMesh(group, edges, { images, material });
  const mesh = batch();
  const trim = new Map();
  const rest = kingLots(key, data, sites, (id) => {
    const south = id === "salon" || id === "villa" || id === "border";
    const zone = south || ["cream", "john", "rosedene", "cortes"].includes(id) ? "John" : "Allen";
    if (!trim.has(zone)) trim.set(zone, batch());
    const kit = frontage(mesh, trim.get(zone), south);
    const start = edges.length;
    if (id === "cream" || id === "green") twinPorch(kit, id);
    else if (id === "northShop" || id === "gable" || id === "cleaners") cornerShops(kit, id);
    else if (id === "cortes") cortes(kit);
    else if (id === "salon") salon(kit);
    else resident(kit, id);
    mesh.boundLot(start);
  });
  mesh.finish("King South at John");
  for (const [zone, items] of trim) {
    const part = items.finish(zone + " facade trim");
    if (!part) continue;
    part.geometry.computeBoundingSphere();
    const { center, radius } = part.geometry.boundingSphere;
    details.push((position, phone) => {
      part.visible = center.distanceToSquared(position) < (radius + (phone ? 48 : 92)) ** 2;
    });
  }
  return rest;
}
