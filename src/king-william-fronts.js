import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { king, site } from "./king-south-kit.js";
import { circa, uptown } from "./king-william-fronts-towers.js";
import { erbGood, heritage } from "./king-william-fronts-houses.js";

const images = {
  fluted: [0, 0, 2, 6], garage: [2, 0, 6, 5], oak: [8, 0, 4, 5], yncuDoor: [12, 0, 4, 5],
  door1: [16, 0, 3, 5], kumpfPost: [19, 0, 2, 5], brick: [21, 0, 4, 4], clinker: [25, 0, 4, 4],
  shingle: [21, 4, 4, 4], roof: [25, 4, 4, 4], buff: [2, 5, 4, 4], shopWalk: [6, 5, 4, 4],
  double: [10, 5, 4, 4], shop: [14, 5, 4, 4], siding: [18, 8, 4, 4], highGlass: [22, 8, 4, 4],
  erbBay: [26, 8, 4, 4], paired0: [29, 0, 3, 4], upper: [29, 4, 3, 4], postwar: [0, 9, 3, 4],
  cafeWindow: [3, 9, 3, 4], charcoal: [6, 9, 3, 4], whiteGlass: [30, 8, 2, 4],
  kuntzDoor: [9, 9, 2, 4], greekWindow: [11, 9, 2, 4], kumpfDoor: [13, 9, 2, 4],
  yncuGlass: [15, 12, 7, 3], loftOffice: [22, 12, 5, 3], alum: [27, 12, 4, 3],
  loftTall: [0, 13, 4, 3], loftInset: [4, 13, 4, 3], office: [8, 13, 4, 3],
  labatt: [12, 15, 4, 3], stone: [18, 5, 3, 3], kumpf: [15, 9, 3, 3], sash0: [0, 6, 2, 3],
  sash1: [16, 15, 2, 3], uptownBay: [18, 15, 2, 3], kuntzWindow: [20, 15, 2, 3],
  uptownSingle: [31, 12, 1, 3], uptownCorner: [22, 15, 1, 3], fins: [0, 16, 10, 2],
  coupal: [23, 15, 6, 2], kumpfRail: [23, 17, 5, 2], erb: [28, 17, 4, 2], lattice: [12, 13, 3, 2],
  metal: [29, 15, 2, 2], vent: [10, 16, 2, 2], base: [0, 18, 2, 2], garden: [2, 18, 2, 2],
  cladding: [4, 18, 2, 2], water: [6, 18, 2, 2], machine: [31, 15, 1, 2],
  uptownClay: [8, 18, 1, 2], circa: [9, 18, 6, 1], yncu: [15, 18, 5, 1], guard: [9, 19, 4, 1],
  dentil: [20, 18, 3, 1], n150: [13, 19, 2, 1], n156: [15, 19, 2, 1], n160: [17, 19, 2, 1],
  n172: [19, 19, 2, 1], n168: [21, 19, 2, 1], white: [23, 19, 1, 1],
};

const sites = {
  "2_4": [[1172, 1860.4, 171]],
  "3_4": [
    [1219.3, 1735.8, 150], [1237.6, 1761.3, 156], [1242.4, 1775.9, 160],
    [1245.7, 1808.1, 168], [1260.7, 1865.6, 172], [1210.6, 1893, 181],
  ],
};

let material;
export function kingWilliamFronts(key, data, group, edges, details, road, path) {
  if (!sites[key]) return data;
  if (!material) {
    const map = texture("art/KingWilliamFronts");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.69 });
  }
  const mesh = frontageMesh(group, edges, { material, images });
  const lot = { mesh, ...site(mesh, king) };
  const rest = kingLots(key, data, sites, (id) => {
    const first = edges.length;
    walks(path, lot.p, id);
    if (id === 168) uptown(lot);
    else if (id === 181) circa(lot);
    else if (id === 171) erbGood(lot);
    else heritage(lot, id);
    mesh.boundLot(first);
  });
  mesh.finish("King South at William");
  return rest;
}

// The existing street meshes leave these strips between the backs of the
// sidewalks and the entrances. Keep the George Street walk through the recess.
function walks(path, p, id) {
  function pave(...points) {
    const ring = [];
    for (let i = 0; i < points.length; i += 2) ring.push(p(points[i], points[i + 1]));
    path.polygon(ring, 0.019);
  }
  if (id === 150) pave(44.8985, -222.94, 48.36, -222.94, 48.36, -220.97, 44.8797, -220.97);
  if (id === 156) pave(44.6573, -197.62, 48.4, -197.62, 48.4, -195.82, 44.6401, -195.82);
  if (id === 160) pave(44.5218, -183.4, 47.45, -183.4, 47.45, -175.79, 44.4497, -175.8264);
  if (id === 168) {
    pave(13.889, -155.2, 14.0297, -154.3092, 13.8355, -132.5704, 13.967, -130.573,
      14.7134, -128.6052, 15.7213, -127.4956, 18.2716, -126.8284, 22.2826, -126.8628,
      22.3012, -124.04, 26.5668, -124.04, 26.8429, -133.28, 26.04, -133.28, 26.04, -129.32,
      17.48, -129.32, 17.48, -153.06, 47.4, -153.06, 47.4, -155.2,
      37.8667, -155.2, 36.8318, -154.7597, 35.7377, -154.5001, 34.6305, -154.4013,
      19.2911, -154.5779, 17.6653, -154.8331, 16.9078, -155.2);
    pave(47.4, -129.32, 31.56, -129.32, 31.56, -133.28, 28.017, -133.28, 27.75, -124.04,
      40.2037, -124.04, 40.8853, -124.244, 47.4, -124.185);
  }
  if (id === 171) {
    pave(-23.57, -130.15, -25.7, -132.84, -29.4, -132.84, -29.4, -129.42, -25.1, -129.42,
      -25.1, -122.92, -24.81, -122.92, -20.25, -126.97, -21.0592, -129.4639,
      -22.8268, -127.4773, -24.471, -128.9398, -23.4798, -130.0548);
  }
  if (id === 172) {
    pave(24.51, -96.02, 22.3, -94.79, 20.95, -92.03, 20.01, -84.8, 13.2284, -84.8,
      13.2035, -83.02, 24.63, -83.02, 25.72, -79.28, 27.24, -79.28, 27.24, -87.92,
      25.48, -87.92, 24.63, -84.8, 21.81, -84.8, 22.47, -91.13, 23.41, -93.34,
      25.45, -94.28, 37.7448, -95.3833, 37.8114, -97.2192);
  }
  if (id === 181) {
    pave(-16.7, -87.71, -16.7, -73.08, -14.43, -73.08, -14.43, -62.27, -11.9957, -62.27,
      -11.9838, -63.6756, -10.7433, -72.4541, -11.8509, -72.4446, -11.9887, -87.71);
  }
}
