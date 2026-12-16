import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { waxonomy, optical, roost, pub } from "./king-young-west.js";
import { mcphails, caesarBar, midnightRun, rebel } from "./king-young-east.js";

const sites = new Map([
  [2275863591, waxonomy], [228582079, optical], [3682581563, roost], [3752081815, pub],
  [287727783, mcphails], [638773085, caesarBar], [1390951999, midnightRun], [2619948535, rebel],
]);

const images = {
  buff: [0, 0, 4, 3], red: [4, 0, 4, 3], whiteBrick: [8, 0, 4, 3], stone: [12, 0, 4, 3],
  render: [16, 0, 3, 3], timber: [19, 0, 3, 3], roof: [22, 0, 3, 3], cedar: [25, 0, 4, 3],
  siding: [29, 0, 3, 3], walk: [0, 3, 3, 3], slate: [3, 3, 3, 3], deck: [6, 3, 3, 3],
  asphalt: [9, 3, 3, 3], white: [12, 3, 1, 1], steel: [13, 3, 2, 2], vents: [15, 3, 2, 1],
  orange: [17, 3, 4, 3], stucco: [21, 3, 3, 3], black: [24, 3, 4, 3], shingles: [28, 3, 4, 3],
  sashPair: [0, 6, 4, 4], sash: [4, 6, 2, 4], arch: [6, 6, 3, 4], service: [9, 6, 2, 4],
  house: [11, 6, 3, 4], office: [14, 6, 3, 4], shopDoor: [17, 6, 2, 4], double: [19, 6, 3, 4],
  bay: [22, 6, 4, 4], clerestory: [26, 6, 6, 4],
  cafe: [0, 10, 6, 4], pizza: [6, 10, 5, 4], pubGlass: [11, 10, 4, 4], pubEntry: [15, 10, 4, 4],
  gilded: [19, 10, 4, 4], woodDoor: [23, 10, 3, 4], transom: [26, 10, 3, 4], wax: [29, 10, 3, 4],
  mcShow: [0, 14, 6, 4], barRoll: [6, 14, 7, 4], optical: [13, 14, 5, 4], barber: [18, 14, 4, 4],
  frost: [22, 14, 3, 4], smoke: [25, 14, 4, 4], darkDoor: [29, 14, 3, 4],
  porch: [0, 18, 3, 4], ventWindow: [3, 18, 2, 4], studio: [5, 18, 4, 4], pubBlade: [9, 18, 4, 4],
  roost: [13, 18, 5, 4], rebel: [18, 18, 4, 4], record: [22, 18, 4, 4], barEntry: [26, 18, 3, 4],
  divider: [29, 18, 3, 4], mc: [0, 22, 16, 2], pub: [16, 22, 10, 2], stripe: [26, 22, 6, 2],
  caesar: [0, 24, 10, 2], midnight: [10, 24, 6, 2], fratello: [16, 24, 6, 2],
  waxonomy: [22, 24, 6, 2], headline: [28, 24, 4, 2],
  art: [0, 26, 7, 2], bright: [7, 26, 7, 2], super: [14, 26, 8, 2], smokeTime: [22, 26, 6, 2],
  piercd: [28, 26, 4, 2], ribbon: [0, 28, 10, 2], accent: [10, 28, 5, 2],
  tattoo: [15, 28, 4, 2], salad: [19, 28, 6, 2], canopy: [25, 28, 4, 2], barrel: [29, 28, 3, 2],
  valance: [0, 30, 16, 2], lattice: [16, 30, 4, 2], solar: [20, 30, 4, 2],
  awning: [24, 30, 4, 2], number: [28, 30, 2, 2], lamp: [30, 30, 2, 2],
};

let material;
export function kingYoung(key, data, group, edges, details) {
  if (key !== "3_2") return data;
  if (!material) {
    const map = texture("art/KingYoung");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.72 });
  }
  const g = frontageMesh(group, edges, { images, material });
  const trim = frontageMesh(group, edges, { images, material });
  const b = data.b.filter((row) => {
    const draw = sites.get(wayID(row));
    if (!draw) return true;
    const start = edges.length;
    draw(g, trim);
    g.boundLot(start);
    return false;
  });
  g.finish("King from Young to Bridgeport");
  const near = trim.finish("Young Street shop detail");
  if (near) {
    near.geometry.computeBoundingSphere();
    const { center, radius } = near.geometry.boundingSphere;
    details.push((p, phone) => {
      near.visible = center.distanceToSquared(p) < (radius + (phone ? 52 : 101)) ** 2;
    });
  }
  return { ...data, b };
}
