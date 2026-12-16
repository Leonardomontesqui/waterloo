import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { twentyUniversity } from "./university-regina-fronts-twenty.js";
import { autoCare, frankGies, buddies, strip, williams } from "./university-regina-fronts-shops.js";

import {
  offCampus, universityPlace, collegeResidence, brickFlats, clapboardHouse,
} from "./university-regina-fronts-flats.js";

const images = {
  paan: [0, 0, 8, 5], vape: [8, 0, 8, 5], egg: [16, 0, 8, 5], cafe: [24, 0, 8, 5],
  buddies: [0, 5, 9, 5], mural: [9, 5, 10, 5], bay: [19, 5, 5, 5],
  office: [24, 5, 4, 5], dealer: [28, 5, 4, 5],
  sand: [0, 10, 4, 5], brown: [4, 10, 4, 5], slider: [8, 10, 6, 5],
  pair: [14, 10, 5, 5], clap: [19, 10, 4, 5], house: [23, 10, 5, 5], exit: [28, 10, 4, 5],
  tower: [0, 15, 5, 5], spine: [5, 15, 4, 5], loft: [9, 15, 5, 5],
  garage: [14, 15, 9, 5], lobby: [23, 15, 5, 5], door: [28, 15, 4, 5],
  roof: [0, 20, 6, 4], bricks: [6, 20, 5, 4], pale: [11, 20, 5, 4],
  block: [16, 20, 5, 4], cafeSide: [21, 20, 6, 4], frame: [27, 20, 5, 4],
  blank: [0, 24, 5, 4], back: [5, 24, 6, 4], slit: [11, 24, 3, 4],
  curtain: [14, 24, 5, 4], store: [19, 24, 7, 4], sky: [26, 24, 4, 4],
  gate: [30, 24, 2, 4], white: [31, 31, 1, 1],
  bud: [0, 28, 6, 2], frank: [6, 28, 6, 2], tq: [12, 28, 6, 2],
  williams: [18, 28, 7, 2], louvre: [25, 28, 4, 2], twenty: [29, 28, 3, 2],
  rail: [0, 30, 6, 2], greyRail: [6, 30, 6, 2], coping: [12, 30, 6, 2],
  slates: [18, 30, 6, 2], shade: [24, 30, 5, 2], number: [29, 30, 2, 2],
};

const sites = new Map([
  [2240395467, autoCare], [3930211571, buddies], [735624049, frankGies],
  [1036707341, strip], [1836625273, williams], [2650106903, offCampus],
  [1075984549, universityPlace], [1084135213, collegeResidence],
  [1177794691, brickFlats], [2715478303, clapboardHouse],
]);
let material;

export function universityReginaFronts(key, data, group, edges, details, road, path) {
  if (key !== "4_0" && key !== "5_0") return data;
  if (!material) {
    const map = texture("art/UniversityRegina");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.65 });
  }
  const m = frontageMesh(group, edges, { material, images });
  const trim = frontageMesh(group, edges, { material, images });
  const b = data.b.filter(row => {
    const id = wayID(row);
    if (id === 3825118723 || id === 935045583) return false;
    const site = sites.get(id);
    if (!site) return true;
    const first = edges.length;
    site(m, trim, path, road);
    m.boundLot(first);
    return false;
  });
  if (key === "4_0") {
    const first = edges.length;
    twentyUniversity(m, trim, path, road);
    m.boundLot(first);
  }
  m.finish("University East");
  const close = trim.finish("University East trim");
  if (close) {
    close.geometry.computeBoundingSphere();
    const { center, radius } = close.geometry.boundingSphere;
    details.push((pos, phone) => {
      close.visible = center.distanceToSquared(pos) < (radius + (phone ? 54 : 104)) ** 2;
    });
  }
  return { ...data, b };
}
