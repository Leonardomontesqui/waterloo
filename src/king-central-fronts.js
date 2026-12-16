import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { kingLots } from "./king-lots.js";
import { frontageMesh } from "./king-student-mesh.js";
import { elginApartments, kingHouse, dentistry, applewood } from "./king-central-fronts-elgin.js";
import { central, spring, young } from "./king-central-fronts-houses.js";
import { ethels, coffee, kentucky, barber } from "./king-central-fronts-shops.js";

// prettier-ignore
const images = {
  ethSign:[0,0,8,5], navy:[8,0,4,5], brewDoor:[12,0,3,5],
  blackDoor:[15,0,3,5], panelled:[18,0,3,5], kent:[21,0,9,4],
  bar:[21,4,6,4], frost:[0,5,6,4], ethBoard:[6,5,6,4],
  brick:[27,4,5,4], buff:[12,5,5,4], mottle:[17,8,5,4],
  shingles:[22,8,5,4], glass:[27,8,5,4], store:[0,9,5,4],
  windowPair:[5,9,5,4], red:[10,9,4,4], shop:[14,12,4,4],
  ash:[18,12,4,4], timWindow:[22,12,4,4], toothDoor:[26,12,3,4],
  single:[29,12,3,4], sash:[0,13,3,4], cream:[3,13,3,4],
  timDoor:[6,13,3,4], narrow:[30,0,1,4], ethWall:[9,16,15,3],
  tim:[24,16,8,3], row:[0,17,7,3], apple:[7,19,6,3],
  boarded:[13,19,6,3], ivory:[17,5,4,3], bench:[9,13,4,3],
  mulch:[19,19,4,3], rough:[14,9,3,3], board:[23,19,3,3],
  siding:[26,19,3,3], roof:[29,19,3,3], den:[0,20,3,3],
  multi:[3,20,3,3], blinds:[6,22,3,3], lot:[9,22,3,3],
  canopy:[12,22,3,3], entry:[15,22,3,3], service:[18,22,2,3],
  window:[20,22,2,3], barberDoor:[22,22,2,3], collectDoor:[24,22,2,3],
  kentLong:[0,25,15,2], collect:[15,25,7,2], timCoffee:[22,25,7,2],
  barber:[26,22,6,2], shade:[0,23,4,2], stone:[29,24,3,2],
  cedar:[29,26,3,2], concrete:[0,27,3,2], fan:[3,27,3,2],
  vents:[6,27,3,2], baseBrick:[9,27,3,2], ply:[7,17,2,2],
  small:[4,23,2,2], ethMenu:[12,27,2,2], timCup:[14,27,2,2],
  dentist:[16,27,6,1], plinth:[22,27,4,1], white:[31,0,1,1],
  n99:[31,1,1,1], n108:[31,2,1,1], n113:[31,3,1,1],
  n115:[13,13,1,1], n117:[13,14,1,1], n118:[13,15,1,1],
  n120:[6,20,1,1], n122:[6,21,1,1], n124:[26,24,1,1],
  n109:[27,24,1,1], n114:[28,24,1,1], n103:[26,27,1,1],
};

const sites = {
  "3_2": [
    [1453.6, 845.1, elginApartments],
    [1448.2, 855.4, dentistry],
    [1432.8, 872.1, kingHouse],
    [1400.8, 873.3, central],
    [1392.7, 889.5, spring],
    [1440, 902.5, applewood],
    [1429.8, 926.4, ethels],
    [1380.7, 929.8, coffee],
    [1357.1, 946.4, kentucky],
    [1410.2, 962, barber],
    [1362.8, 977.6, young],
  ],
};

let material;
export function kingCentralFronts(key, data, group, edges, details, road, path) {
  if (!sites[key]) return data;
  if (!material) {
    const map = texture("art/KingCentral");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.72 });
  }
  const batch = () => frontageMesh(group, edges, { images, material });
  const main = batch(),
    north = batch(),
    south = batch();
  const result = kingLots(key, data, sites, (draw, ring) => {
    const first = edges.length;
    const near = ring[0][1] < 917 ? north : south;
    draw(main, near, road, path);
    main.boundLot(first);
  });
  main.finish("King North at Central and Spring");
  for (const [batch, street] of [
    [north, "Central"],
    [south, "Spring"],
  ]) {
    const mesh = batch.finish(street + " frontage trim");
    if (!mesh) continue;
    mesh.geometry.computeBoundingSphere();
    const { center, radius } = mesh.geometry.boundingSphere;
    details.push((pos, phone) => {
      mesh.visible = center.distanceToSquared(pos) < (radius + (phone ? 43 : 86)) ** 2;
    });
  }
  return result;
}
