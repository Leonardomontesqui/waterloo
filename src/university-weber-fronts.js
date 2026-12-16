import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { axes } from "./plan.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { site } from "./king-south-kit.js";
import { weberShops, popeyes, istanbul } from "./university-weber-fronts-food.js";
import { offices, habilitation, university119, marsland } from "./university-weber-fronts-east.js";
import { forecourts } from "./university-weber-fronts-lots.js";

const images = {
  door0: [0, 0, 3, 5], door1: [3, 0, 3, 5], floats: [6, 0, 3, 5], turkish: [9, 0, 8, 4],
  brick: [17, 0, 4, 4], clinker: [21, 0, 4, 4], shingle: [25, 0, 4, 4], roof: [9, 4, 4, 4],
  buff: [13, 4, 4, 4], double: [17, 4, 4, 4], shop: [21, 4, 4, 4], awning: [25, 4, 4, 4],
  garage: [0, 5, 4, 4], offer: [4, 5, 4, 4], paired0: [29, 0, 3, 4], postwar: [29, 4, 3, 4],
  cafeWindow: [8, 8, 3, 4], tire: [11, 8, 8, 3], loftOffice: [19, 8, 5, 3], glazed: [24, 8, 4, 3],
  office: [28, 8, 4, 3], glass: [0, 9, 4, 3], dq: [4, 9, 4, 3], panel: [11, 11, 4, 3],
  stone: [15, 11, 3, 3], entry: [18, 11, 2, 3], fresco: [20, 11, 9, 2], popeyes: [0, 12, 9, 2],
  queen: [20, 13, 8, 2], pitas: [0, 14, 6, 2], pup: [6, 14, 6, 2], school: [12, 14, 6, 2],
  ribbon: [29, 11, 3, 2], recess: [28, 13, 3, 2], core: [18, 15, 3, 2], metal: [9, 12, 2, 2],
  vent: [21, 15, 2, 2], base: [23, 15, 2, 2], garden: [25, 15, 2, 2], siding: [27, 15, 2, 2],
  yoko: [0, 16, 6, 1], toyo: [6, 16, 5, 1], wood: [29, 15, 3, 1], n240: [18, 14, 2, 1],
  n85: [11, 16, 2, 1], n91: [13, 16, 2, 1], n105: [15, 16, 2, 1], n115: [29, 16, 2, 1],
  n119: [0, 17, 2, 1], n136: [2, 17, 2, 1], n140: [4, 17, 2, 1], white: [8, 5, 1, 1],
};

const sites = {
  "5_0": [
    [2150.5, 220.2, 0], [2190.1, 198, 1], [2224.1, 198.7, 2],
    [2319.9, 207.1, 3], [2366.8, 211.8, 4],
  ],
  "6_0": [[2422.1, 194.1, 5], [2521.8, 113.1, 6]],
};

const buildings = [
  [2150.8, 201.3, -0.017, weberShops],
  [2180.6, 201.1, 0.327, popeyes],
  [2210.4, 204, 0.369, istanbul],
  [2280.8, 205.7, -0.035, offices],
  [2365.5, 201.2, 0.118, habilitation],
  [2397.9, 199.9, 0.235, university119],
  [2463.1, 121, 0.132, marsland],
];

let material;
export function universityWeberFronts(key, data, group, edges, details, road, path) {
  if (!sites[key]) return data;
  if (!material) {
    const map = texture("art/UniversityWeberFronts");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.73 });
  }
  const mesh = frontageMesh(group, edges, { material, images });
  const rest = kingLots(key, data, sites, (id) => {
    const first = edges.length;
    const [x, z, angle, draw] = buildings[id];
    const kit = site(mesh, axes(x, z, angle));
    draw({ mesh, ...kit });
    forecourts(id, mesh, kit, path, road);
    mesh.boundLot(first);
  });
  mesh.finish("University East shops");
  return rest;
}
