import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { eastMarq, westMarq, kTwo, vogue, one28 } from "./king-noecker-towers.js";
import { walks, driveway } from "./king-noecker-walks.js";
import { marshall, sophia, homes } from "./king-noecker-houses.js";

const sites = {
  3368265381: [172, marshall],
  2051476635: [170, marshall],
  4087328039: [168, eastMarq],
  3654779447: [167, westMarq],
  2883724159: [158, kTwo],
  3478179381: [155, vogue],
  1532146743: [156, sophia],
  2638824231: [154, sophia],
  686072487: [150, homes],
  2444195473: [146, homes],
  15268649: [140, homes],
  3940069821: [128, one28],
};

// prettier-ignore
const images = {
  ruby: [0, 0, 4, 4], grey: [4, 0, 4, 4], silver: [8, 0, 4, 4], ice: [12, 0, 4, 4],
  strip: [16, 0, 4, 4], buff: [20, 0, 4, 4], slope2: [24, 0, 4, 4], basalt: [28, 0, 4, 4],
  brick: [0, 4, 4, 4], dark: [4, 4, 4, 4], cream: [8, 4, 4, 4], alum: [12, 4, 4, 4],
  roof: [16, 4, 4, 4], shingle: [20, 4, 4, 4], siding: [24, 4, 4, 4], terra: [28, 4, 4, 4],
  rustPair: [0, 8, 4, 4], sash: [4, 8, 4, 4], slope0: [8, 8, 4, 4], umber: [12, 8, 4, 4],
  bay: [16, 8, 4, 4], cedar: [20, 8, 4, 4], louver: [24, 8, 4, 4], arches: [28, 8, 4, 4],
  door172: [0, 12, 4, 4], door170: [4, 12, 4, 4], door150: [8, 12, 4, 4], door146: [12, 12, 4, 4],
  door140: [16, 12, 4, 4], door156: [20, 12, 4, 4], glass: [24, 12, 4, 4], sophia: [28, 12, 4, 4],
  marq167: [0, 16, 4, 4], marq168: [4, 16, 4, 4], tower: [8, 16, 4, 4], one: [12, 16, 4, 4],
  vogue: [16, 16, 4, 4], kwc: [20, 16, 4, 4], thg: [24, 16, 4, 4], mastis: [28, 16, 4, 4],
  slope1: [0, 20, 4, 4], store: [4, 20, 4, 4], meadow: [8, 20, 4, 4], service: [12, 20, 4, 4],
  stone: [16, 20, 4, 4], slope5: [20, 20, 4, 4], soil: [24, 20, 4, 4], concrete: [28, 20, 4, 4],
  balcony: [0, 24, 5, 2], gold: [5, 24, 2, 2], white: [7, 24, 1, 1], awning: [8, 24, 4, 2],
  stucco: [12, 24, 2, 2], cupola: [14, 24, 2, 2], lancet: [16, 24, 2, 4], keystone: [18, 24, 4, 4],
  spandrel: [22, 24, 3, 4], steel: [25, 24, 3, 4], guard: [28, 24, 4, 4], striped: [0, 28, 6, 4],
  slope3: [6, 28, 4, 4], slope4: [10, 28, 4, 4], stonePair: [14, 28, 4, 4], buffGround: [18, 28, 5, 4],
  buffTop: [0, 26, 5, 2], buffDouble: [5, 26, 5, 2], buffBase: [10, 26, 6, 2],
  kWall: [23, 28, 4, 4], silk: [27, 28, 5, 4], metal: [8, 24, 4, 2],
};

let material;

export function kingNoecker(key, data, group, edges, details, road, path) {
  if (key !== "3_1") return data;
  if (!material) {
    const map = texture("art/KingNoecker");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: .69, vertexColors: true });
  }
  const batch = () => frontageMesh(group, edges, { images, material });
  const mesh = batch(), trim = batch();
  const b = data.b.filter((row) => {
    const lot = sites[wayID(row)];
    if (!lot) return true;
    const [number, build] = lot;
    const first = edges.length;
    build(mesh, trim, number);
    for (const ring of walks[number]) path?.polygon(ring, .019);
    if (number === 146) road?.polygon(driveway, .022);
    mesh.boundLot(first);
    return false;
  });
  mesh.finish("King and Noecker");
  const detail = trim.finish("King and Noecker trim");
  if (detail) {
    detail.geometry.computeBoundingSphere();
    const { center, radius } = detail.geometry.boundingSphere;
    details.push((pos, mobile) => {
      detail.visible = center.distanceToSquared(pos) < (radius + (mobile ? 61 : 112)) ** 2;
    });
  }
  return { ...data, b };
}
