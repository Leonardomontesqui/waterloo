import * as T from "three";
import { texture } from "./build.js";
import { asphalt } from "./king-weber-lots.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { columbiaPlace, bianca } from "./king-weber-columbia.js";
import { billiards, sleepCountry, curex } from "./king-weber-shops.js";
import { assembly, ennios, timHortons } from "./king-weber-assembly.js";
import { kingPot, dollar, strip, harvey, dulux, station } from "./king-weber-corner.js";
import { farm, goodwill, office, wildcraft } from "./king-weber-springs.js";
import { columbiaEight, highNine, highFive } from "./king-weber-homes.js";

// prettier-ignore
const images = {
  white:[0,0,1,1], metal:[0,1,1,1], concrete:[1,0,2,2], paving:[3,0,4,4],
  soil:[0,2,3,2], roof:[7,0,2,2], brick:[9,0,3,3], cladding:[7,2,2,2],
  asphalt:[12,0,4,4], grass:[16,0,4,4], panels:[20,0,3,2],
  stripe:[23,0,4,2], ribbon:[27,0,3,2], recess:[20,2,3,2], guard:[23,2,3,1],
  flutes:[26,2,3,2], core:[29,2,3,2], glass:[0,4,4,3],
  entry:[4,4,2,3], wood:[6,4,3,1], bakery:[6,5,4,2], pizza:[10,5,6,1],
  convenience:[10,6,4,1], boutique:[16,5,3,1], drinks:[14,6,3,2],
  pool:[19,4,4,3], poolDoor:[23,4,2,3], poolLight:[25,4,2,2], poolWindow:[27,4,2,2],
  shingles:[29,4,3,2], siding:[25,6,2,2], shutter:[27,6,2,2], poolBand:[19,7,4,1],
  sleep:[0,8,6,1], physio:[6,8,5,1], cheez:[11,8,5,1],
  clinic:[16,8,6,3], slats:[22,8,3,3], health:[25,8,4,1], restore:[25,9,4,1],
  dessert:[25,10,4,1], poolID:[29,6,2,1],
  tim:[0,11,5,2], timGlass:[5,11,4,2], timWall:[9,11,3,3], stone:[12,11,3,2],
  ennios:[15,11,4,2], patio:[19,11,4,2], cross:[23,11,3,3], pale:[26,11,3,3],
  wpa:[15,13,4,2], herring:[19,13,3,3], darkBrick:[29,8,3,3],
  pot:[0,16,6,4], potLogo:[6,16,5,2], potDoor:[11,16,3,4],
  twice:[14,16,5,1], pizzaDoor:[14,17,5,3], subway:[19,16,4,1],
  urwa:[19,17,4,1], signature:[19,18,4,1], harvey:[23,16,5,1],
  harveyWindow:[23,17,5,3], circle:[28,16,4,1], esso:[28,17,2,2], timPost:[30,17,2,2],
  forecourt:[0,20,4,3], fuel:[4,20,2,3], wash:[6,20,3,3],
  dulux:[9,20,4,1], dollar:[9,21,5,1], rowHome:[15,20,3,3],
  drive:[6,18,4,2], dark:[18,20,3,2], brickShop:[21,20,3,2],
  farm:[0,23,5,5], farmDoor:[5,23,3,4], coursed:[8,23,2,3], timber:[10,23,1,3],
  produce:[11,23,3,2], goodwill:[14,23,5,2], goodGlass:[19,23,4,2], trim:[23,23,3,2],
  goodPost:[26,23,3,4], donation:[29,23,3,2],
  wild:[0,28,6,2], wildGlass:[6,28,3,3], limestone:[9,28,3,3], slatted:[12,28,3,2],
  office:[15,28,4,2], grey:[19,28,3,2], one:[22,28,2,2], atrium:[24,28,4,2],
  ga:[14,25,1,2], gb:[15,25,1,2], gc:[16,25,1,2], gd:[17,25,1,2], ge:[18,25,1,2],
  wildSign:[19,25,5,2],
  bay:[0,13,3,3], bayDoor:[3,13,3,3], buff:[6,13,3,3],
  brown:[0,9,3,2], whiteWindow:[3,9,2,2], balcony:[5,9,2,2], landing:[7,9,2,2],
  smallWindow:[9,9,2,2], painted:[11,9,2,2], porchDoor:[13,9,2,2],
  door:[17,6,2,2], id375:[30,0,2,2], louver:[23,3,3,1],
};

const sites = {
  "4_-2": [
    [1773.8, -482.4, columbiaEight],
    [1785.9, -579.1, highNine],
    [1857, -741.5, highFive],
    [1806.2, -496.3, bianca],
    [1821.3, -538.6, columbiaPlace],
    [1901.3, -467.5, sleepCountry],
    [1906.5, -496.7, billiards],
    [1921.2, -555.9, curex],
    [1917.7, -594.1, ennios],
    [1946.2, -617.4, timHortons],
    [1851.7, -686.1, assembly],
    [1946.6, -668.7, kingPot],
    [1893.8, -710.1, dollar],
    [1964.2, -703.7, strip],
    [1961.2, -729.7, harvey],
    [2004.4, -737.6, dulux],
    [1865.5, -790.6, station],
  ],
  "4_-3": [
    [1893.1, -841, farm],
    [1984.7, -984.7, wildcraft],
  ],
  "5_-3": [
    [2025.8, -845.2, goodwill],
    [2060.4, -960.3, office],
  ],
};

let material;

export function kingWeber(key, data, group, edges, details, road) {
  if (!sites[key]) return data;
  if (!material) {
    const map = texture("art/KingWeber");
    map.flipY = false;
    material = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.73 });
  }
  const batch = () => frontageMesh(group, edges, { images, material });
  const main = batch(), detail = batch();
  main.lot = (ring) => {
    if (road) road.polygon(ring, asphalt);
    else main.cap(ring, asphalt, "asphalt");
  };
  const result = kingLots(key, data, sites, (build, ring) => build(main, detail, ring));
  main.finish("King and Weber");
  const trim = detail.finish("King and Weber trim");
  if (trim) {
    trim.geometry.computeBoundingSphere();
    const { center, radius } = trim.geometry.boundingSphere;
    details.push((pos, phone) => {
      trim.visible = center.distanceToSquared(pos) < (radius + (phone ? 62 : 121)) ** 2;
    });
  }
  return result;
}
