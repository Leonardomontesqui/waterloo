import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { axes } from "./plan.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { site } from "./king-south-kit.js";
import { forecourts } from "./university-carter-fronts-lots.js";
import { macgregor, walkup, mayfield } from "./university-carter-fronts-flats.js";
import { bungalow, carter, fourplex, duplex, royal, garage } from "./university-carter-fronts-homes.js";

const images = {
  door0: [0, 0, 3, 5], door1: [3, 0, 3, 5], garage: [6, 0, 5, 4], brick: [11, 0, 4, 4],
  clinker: [15, 0, 4, 4], shingle: [19, 0, 4, 4], roof: [23, 0, 4, 4], buff: [27, 0, 4, 4],
  double: [6, 4, 4, 4], ivory: [10, 4, 4, 4], paired0: [14, 4, 3, 4], paired1: [17, 4, 3, 4],
  postwar: [20, 4, 3, 4], glazed: [23, 4, 4, 3], alum: [27, 4, 4, 3], silverOffice: [0, 5, 4, 3],
  stone: [23, 7, 3, 3], lap: [26, 7, 3, 3], sash0: [4, 5, 2, 3], entry: [29, 7, 2, 3],
  metal: [0, 8, 2, 2], vent: [2, 8, 2, 2], base: [4, 8, 2, 2], siding: [6, 8, 2, 2],
  balustrade: [8, 8, 5, 1], balcony: [13, 8, 4, 1], n147: [17, 8, 2, 1], n151: [19, 8, 2, 1],
  n155: [21, 8, 2, 1], n159: [8, 9, 2, 1], n161: [10, 9, 2, 1], n239: [12, 9, 2, 1],
  n240: [14, 9, 2, 1], n250: [16, 9, 2, 1], n251: [18, 9, 2, 1], white: [31, 0, 1, 1],
};

const sites = {
  "6_0": [
    [2632.7, 93.4, 0], [2747.1, 156.4, 1], [2713.8, 160.3, 2], [2787.2, 151.7, 3],
    [2643.9, 167.8, 4], [2654.7, 171.2, 5], [2682.5, 166, 6],
  ],
  "7_0": [[2841.4, 90.6, 7], [2845.9, 138.5, 8], [2977.7, 35.5, 9], [2914.7, 69.9, 10]],
};

const buildings = [
  [2632.7, 93.4, -0.618, macgregor],
  [2721, 159.6, 0.122, walkup],
  [2687.3, 163.5, 0.12, walkup],
  [2753.8, 155.5, 0.114, mayfield],
  [2634.6, 169.2, 0.151, bungalow],
  [2650.3, 171.9, 0.153, carter],
  [2668.2, 167.6, 0.113, fourplex],
  [2828.4, 96, 0.188, duplex],
  [2826.3, 141.6, 0.159, mayfield],
  [2959.3, 39, 0.188, royal],
  [2894.3, 73.7, 0.183, garage],
];

let material;
export function universityCarterFronts(key, data, group, edges, details, road, path) {
  if (!sites[key]) return data;
  if (!material) {
    const map = texture("art/UniversityCarterFronts");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.73 });
  }
  const mesh = frontageMesh(group, edges, { material, images });
  const rest = kingLots(key, data, sites, (id) => {
    const first = edges.length;
    const [x, z, angle, draw] = buildings[id];
    const kit = site(mesh, axes(x, z, angle));
    draw({ mesh, ...kit }, id);
    forecourts(id, mesh, kit, path, road);
    mesh.boundLot(first);
  });
  mesh.finish("University East at Carter");
  return rest;
}
