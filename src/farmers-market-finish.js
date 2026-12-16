import { DoubleSide, MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { frontageMesh } from "./king-student-mesh.js";
import { marketPoint } from "./farmers-market-seats.js";

const images = {
  rasp: [0, 0, 4, 4], blueberry: [4, 0, 4, 4], tomato: [8, 0, 4, 4], peach: [12, 0, 4, 4],
  broccoli: [16, 0, 4, 4], pepper: [20, 0, 4, 4], beans: [24, 0, 4, 4], pear: [28, 0, 4, 4],
  squash: [0, 4, 4, 4], flowers: [4, 4, 4, 4], market: [8, 4, 5, 4], jam: [13, 4, 6, 4],
  pickles: [19, 4, 5, 4], peaches: [24, 4, 4, 4], cucumber: [28, 4, 4, 4], fabric: [0, 8, 7, 5],
  sail: [7, 8, 6, 5], roof: [13, 8, 6, 5], shingle: [19, 8, 5, 5], plank: [24, 8, 5, 5],
  wood: [29, 8, 3, 5], mustard: [0, 13, 6, 6], ivory: [6, 13, 6, 6], cider: [12, 13, 6, 6],
  wall: [18, 13, 5, 6], awning: [23, 13, 5, 6], brown: [28, 13, 4, 6], booth: [0, 19, 7, 5],
  facing: [7, 19, 5, 5], wardrobe: [12, 19, 4, 5], crate: [16, 19, 5, 3], punnet: [21, 19, 4, 3],
  sack: [25, 19, 4, 3], grate: [29, 19, 3, 3], timber: [16, 22, 6, 2], scuff: [22, 22, 5, 2],
  steel: [27, 22, 4, 2], white: [31, 22, 1, 1], bake: [0, 24, 5, 3], redsign: [5, 24, 9, 2],
  metal: [14, 24, 4, 3], cap: [18, 24, 5, 3], bin: [23, 24, 4, 4], gingham: [27, 24, 5, 4],
  counter: [0, 27, 7, 3], valance: [7, 26, 7, 2], striped: [7, 28, 7, 2], trailer: [14, 27, 4, 3],
  dirt: [18, 27, 5, 3], roller: [23, 28, 5, 4], wheel: [28, 28, 4, 4], tag0: [0, 30, 4, 2],
  tag1: [4, 30, 4, 2], tag2: [8, 30, 4, 2], tag3: [12, 30, 4, 2], tag4: [16, 30, 4, 2],
  tag5: [20, 30, 3, 2],
};

let finish, paint;

export function marketBatch(group, edges, stripes = false) {
  if (!finish) {
    const map = texture("art/FarmersMarket");
    map.flipY = false;
    finish = new MeshStandardMaterial({ map, side: DoubleSide, roughness: 0.87, vertexColors: true });
    paint = finish.clone();
    paint.polygonOffset = true;
    paint.polygonOffsetUnits = -10;
  }
  const mesh = frontageMesh(group, edges, { images, material: stripes ? paint : finish });
  mesh.at = (u, v, turn = 0) =>
    mesh.face(marketPoint(u, v), marketPoint(u + Math.cos(turn * Math.PI / 2), v + Math.sin(turn * Math.PI / 2)));
  return mesh;
}

export function sides(mesh, f, l, r, y, h, back, front, skin, color) {
  f.panel(l, r, y, h, skin, front, color);
  f.panel(r, l, y, h, skin, back, color);
  mesh.wall(f.point(l, back), f.point(l, front), y, h, skin, color);
  mesh.wall(f.point(r, front), f.point(r, back), y, h, skin, color);
}

export function post(mesh, f, x, d, half, y, h, skin, color) {
  sides(mesh, f, x - half, x + half, y, h, d - half, d + half, skin, color);
}

export function canopy(mesh, f, l, r, back, front, high, low, skin, color) {
  mesh.quad(f.point(l, front), f.point(r, front), f.point(r, back), f.point(l, back),
    low, high, skin, color);
}
