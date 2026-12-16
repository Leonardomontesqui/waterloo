import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { princessTwin } from "./king-uptown-twin.js";
import { huether } from "./king-uptown-huether.js";
import { danceStudio } from "./king-uptown-bridgeport.js";
import { waterlooGarage } from "./king-uptown-garage.js";

const sites = {
  "3_2": [
    [1333.7, 1106.2, danceStudio],
    [1293.6, 1139.4, huether],
    [1379.7, 1168.5, waterlooGarage],
  ],
  "3_3": [[1363.8, 1219.7, princessTwin]],
};

const images = {
  sail: [0, 0, 32, 3],
  truth: [0, 3, 8, 2],
  cafe: [8, 3, 10, 1],
  striped: [8, 4, 10, 1],
  marquee: [18, 3, 9, 2],
  pickup: [27, 3, 5, 2],
  movieA: [0, 5, 2, 3],
  movieB: [2, 5, 2, 3],
  movieC: [4, 5, 2, 3],
  movieD: [6, 5, 2, 3],
  cafeGlass: [8, 5, 9, 4],
  beautyGlass: [17, 5, 9, 4],
  ticketDoor: [26, 5, 3, 4],
  exitDoor: [29, 5, 3, 4],
  limestone: [0, 9, 4, 3],
  block: [4, 9, 2, 2],
  roof: [6, 9, 3, 3],
  slate: [9, 9, 2, 2],
  render: [11, 9, 2, 2],
  vents: [13, 9, 2, 1],
  awning: [15, 9, 2, 2],
  metal: [17, 9, 2, 2],
  walnut: [19, 9, 2, 2],
  sidewalk: [21, 9, 2, 2],
  tickets: [23, 9, 6, 2],
  number: [29, 9, 3, 1],
  lobbyTile: [0, 8, 3, 1],
  cafeWindow: [3, 8, 5, 1],
  white: [31, 10, 1, 1],
  oldFace: [0, 12, 8, 2],
  oldBlade: [8, 12, 5, 2],
  oldPier: [13, 12, 1, 5],
  oldDoor: [14, 12, 4, 5],
  buff: [18, 12, 4, 3],
  paleBrick: [22, 12, 5, 3],
  creamBrick: [27, 12, 4, 3],
  shingles: [0, 14, 4, 3],
  brewSign: [4, 14, 9, 1],
  sash: [4, 15, 2, 3],
  sash2: [6, 15, 2, 3],
  windowPair: [8, 15, 4, 3],
  archedPair: [18, 15, 4, 4],
  shutter: [22, 15, 2, 3],
  archedTall: [24, 15, 2, 4],
  dormer: [26, 15, 2, 3],
  hotelDoor: [28, 15, 2, 3],
  pubDoor: [30, 15, 2, 3],
  brewDoor: [0, 18, 5, 3],
  frieze: [5, 18, 4, 1],
  canopy: [9, 18, 2, 1],
  barley: [11, 18, 4, 1],
  jazz: [15, 18, 2, 2],
  notice: [17, 19, 6, 3],
  wallSign: [23, 18, 1, 6],
  cafe1842: [26, 18, 2, 2],
  lion: [28, 18, 2, 2],
  cloth: [30, 18, 2, 1],
  red: [0, 23, 4, 3],
  steelGlass: [4, 23, 3, 3],
  steelShade: [7, 23, 3, 3],
  frost: [10, 23, 8, 3],
  monogram: [18, 23, 3, 3],
  studioDoor: [21, 23, 2, 3],
  dispensary: [23, 24, 9, 1],
  underdog: [23, 25, 7, 1],
  frostPair: [24, 20, 3, 3],
  sideDoor: [27, 20, 5, 3],
  rollUp: [8, 20, 3, 3],
  sideNumber: [11, 20, 1, 1],
  doorDisc: [12, 20, 1, 1],
  clubGlass: [0, 26, 4, 3],
  crown: [4, 26, 5, 3],
  warehouse: [9, 26, 5, 3],
  archExit: [14, 26, 2, 3],
  factoryGlass: [16, 26, 3, 3],
  clubDoor: [19, 26, 4, 3],
  herb: [23, 26, 3, 3],
  cast: [26, 26, 3, 3],
  star: [29, 26, 3, 3],
  solar: [0, 21, 4, 2],
  table: [4, 21, 4, 2],
  granite: [11, 21, 3, 2],
};

const pane = (images.sail[2] - 0.125) / 12;
for (let i = 0; i < 12; i++) images["sail" + i] = [i * pane, 0, pane + 0.125, 3];

let material;
export function kingUptown(key, data, group, edges, details) {
  if (!sites[key]) return data;
  if (!material) {
    const map = texture("art/KingPrincess");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.72 });
  }
  const block = frontageMesh(group, edges, { images, material });
  const trim = frontageMesh(group, edges, { images, material });
  const result = kingLots(key, data, sites, (draw, ring) => draw(block, trim, ring));
  block.finish("King North at Princess " + key);
  const detail = trim.finish("Princess storefront trim " + key);
  if (detail) {
    detail.geometry.computeBoundingSphere();
    const { center, radius } = detail.geometry.boundingSphere;
    details.push((pos, phone) => {
      detail.visible = center.distanceToSquared(pos) < (radius + (phone ? 54 : 102)) ** 2;
    });
  }
  return result;
}
