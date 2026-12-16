import * as T from "three";
import { texture } from "./build.js";
import { trimTile } from "./city-overlap.js";
import { frontageMesh } from "./king-student-mesh.js";
import { frame, glazing, shell, service, storefront } from "./king-bridge-fronts-shell.js";
import { bridgePaving, parkingBays } from "./king-bridge-fronts-lots.js";
import { plaza, wing } from "./king-bridge-fronts-plaza.js";
import { starbucks, wendys, dollarama, northgate } from "./king-bridge-fronts-mall.js";

const images = {
  brick: [0, 0, 6, 6], buff: [6, 0, 6, 6], gableL: [12, 0, 6, 6],
  gableR: [18, 0, 6, 6], felt: [24, 0, 5, 5], seam: [24, 5, 5, 5],
  bay: [0, 6, 4, 5], auto: [4, 6, 4, 5], door: [8, 6, 4, 5],
  entry: [12, 6, 4, 5], sushiDoor: [16, 6, 4, 5], javaDoor: [20, 6, 4, 5],
  fastDoor: [24, 10, 4, 5], market: [0, 11, 7, 4], window: [7, 11, 6, 4],
  dark: [13, 11, 6, 4], blue: [0, 15, 6, 4], glass: [6, 15, 6, 4],
  dining: [12, 15, 6, 4], brickGlass: [18, 15, 6, 4], concrete: [28, 10, 4, 4],
  roof: [19, 11, 4, 4], panels: [28, 14, 4, 4], bayGlass: [24, 15, 4, 4],
  bucks: [28, 18, 4, 4], nour: [29, 0, 3, 4], service: [29, 4, 2, 4],
  cedar: [0, 19, 4, 3], collect: [4, 19, 4, 3], smooth: [8, 19, 3, 3],
  rib: [11, 19, 3, 3], fan: [14, 19, 3, 3], wendys: [17, 19, 6, 2],
  chicken: [23, 19, 5, 2], blueFabric: [17, 21, 4, 2], louvre: [29, 8, 3, 2],
  ac: [21, 21, 3, 2], access: [24, 21, 2, 2], coffee: [0, 22, 7, 1],
  dollar: [7, 22, 7, 1], tq: [26, 22, 6, 1], voila: [0, 23, 5, 1],
  bioped: [5, 23, 5, 1], edible: [10, 23, 5, 1], heer: [15, 23, 5, 1],
  laundry: [20, 23, 5, 1], halibut: [25, 23, 5, 1], mad: [0, 24, 5, 1],
  retail: [5, 24, 5, 1], address: [14, 22, 3, 1], white: [31, 4, 1, 1],
};

function colby(mesh) {
  const p = frame(2073.1, -3330.3, 0.975738, -0.218941);
  const [back, king, front, end] = shell(mesh, p, [
    [-39.95, -8.01], [40.06, -7.75], [40.02, 8.01], [-39.99, 7.75],
  ], 5.56, 5.82, "panels", 0x5e635f);
  for (const f of [front, back, king, end]) {
    f.bays(0, f.length, 3.28, 5.69, Math.round(f.length / 5), 1, "rib", 0.034, 0xc7c9c4);
    f.panel(0, f.length, 0.02, 0.4, "concrete", 0.03, 0xb6b5b5);
  }
  for (const x of [2.6, 14.8, 27.1, 39.7, 52.1, 64.4]) {
    glazing(front, x, x + 3.92, 0.97, 2.61, "blue");
    front.panel(x + 4.13, x + 6.01, 0.02, 2.6, "entry", 0.074);
    glazing(front, x + 6.14, x + 10.3, 0.97, 2.61, "blue");
    back.panel(x + 0.22, x + 3.78, 0.02, 3.83, "bay", 0.092);
    service(back, x + 5.91);
    back.panel(x + 2, x + 3.4, 3.84, 4.47, "louvre", 0.081);
    front.box(x, x + 1.22, 5.45, 6.27, -10.36, -9.34, "ac", "rib", true);
    front.box(x + 1.59, x + 2.11, 5.45, 6.01, -10.15, -9.63, "louvre", "ac", true);
  }
  front.deck(0.18, 36.92, -15.56, -0.22, 5.62, "roof", 0xc7c8c9);
  front.box(73.98, 79.92, 5.41, 6.05, -15.64, -0.09, "rib", "felt", true);
  storefront(front, 75.17, 79.58, 77.36, "entry", "dark", 2.74);
  king.panel(6.18, 9.51, 1.44, 5.31, "nour", 0.101);
  front.panel(76.33, 78.42, 3.21, 3.91, "address", 0.094);
  end.panel(2.2, 4.76, 3.71, 4.56, "louvre", 0.079);
}

const sites = {
  "5_-9": [[2112.1, -3347.7, colby]],
  "5_-7": [[2245.1, -2707.6, plaza], [2242.1, -2705.3], [2188.9, -2782.2, wing]],
  "5_-6": [[2399.5, -2405.7, starbucks]],
  "6_-6": [[2401.3, -2366.4, wendys], [2471.4, -2382.9, dollarama]],
  "6_-7": [[2455.8, -2428.7, northgate]],
};

let material, markings;
export function kingBridgeFronts(key, data, group, edges, details, road, path) {
  const lots = sites[key];
  if (!lots) return data;
  if (road && path) bridgePaving(key, road, path);
  if (!material) {
    const map = texture("art/KingBridge");
    map.flipY = false;
    material = new T.MeshStandardMaterial({ map, roughness: 0.74, vertexColors: true });
    markings = material.clone();
    markings.polygonOffset = true;
    markings.polygonOffsetUnits = -10;
  }
  const mesh = frontageMesh(group, edges, { images, material });
  const buildings = [];
  for (const [x, z, draw] of lots) {
    buildings.push([x, z]);
    if (draw) {
      const first = edges.length;
      draw(mesh);
      mesh.boundLot(first);
    }
  }
  mesh.finish("King Bridge " + key);
  if (details) {
    const paint = frontageMesh(group, edges, { images, material: markings });
    parkingBays(key, paint);
    const stripes = paint.finish("King Bridge parking " + key);
    if (stripes) {
      stripes.castShadow = false;
      stripes.geometry.computeBoundingSphere();
      const { center, radius } = stripes.geometry.boundingSphere;
      details.push((p, phone) => {
        stripes.visible = center.distanceToSquared(p) < (radius + (phone ? 48 : 87)) ** 2;
      });
    }
  }
  return trimTile(key, data, { buildings });
}
