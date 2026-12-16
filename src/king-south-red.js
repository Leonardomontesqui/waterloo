import { balcony, king, site } from "./king-south-kit.js";

const pane = [0xc3cbce, 0xe8e8de, 0xa8b3b4, 0xd1dadd, 0xfcf8f1];
const chalk = 0xdeddd7;
const floors = [4.51, 7.83, 11.15, 14.47];

function shop(kit, fine, a, b, name) {
  const bay = kit.rect(15.54, a, 18.48, b);
  const w = b - a;
  const f = kit.sides(bay, -0.08, 11.88, "wine", 0xfae9e5, true, 2.58, 3)[1];
  for (const h of [4.74, 8.02]) {
    const pitch = (w - 1.84) / 4;
    for (let j = 0; j < 4; j++) {
      const x = 0.92 + (j + 0.5) * pitch;
      f.panel(x - 0.62, x + 0.62, h, h + 2.55, "redSash", 0.061, pane[j % 3]);
    }
  }
  const isDental = name === "smiles";
  const d = isDental ? 0.96 : w - 2.91;
  f.panel(d, d + 1.95, 0.023, 3.35, "agency", 0.073);
  f.bays(isDental ? 2.91 : 0.96, isDental ? w - 0.96 : d, 0.044, 3.35,
    2, 1, "shopWalk", 0.073);
  f.panel(0.95, w - 0.95, 3.35, 4.41, name, 0.071);
  const trim = fine.face(bay[1], bay[2]);
  trim.box(-0.078, w + 0.078, 11.864, 12.02, 0, 0.126, chalk);
}

function westFace(mesh, kit, fine, f) {
  const a = 21.96;
  const cuts = [a, 25.07, 33.87, 43.82, 53.54, 63.27];
  shop(kit, fine, cuts[1], cuts[2], "robins");
  shop(kit, fine, cuts[3], cuts[4], "smiles");
  for (let i = 0; i < 5; i += 2) {
    const l = cuts[i] - a, r = cuts[i + 1] - a;
    const count = i ? 3 : 1;
    f.stop(l, r, 1.91);
    f.bays(l, r, 0.037, 3.62, count, 1, "shopWalk", 1.917, pane);
    f.panel(l, r, 3.62, 4.24, "alum", 1.916);
    for (const h of floors.slice(0, 3))
      f.bays(l, r, h, h + 3.174, count, 1, "glazed", 0.061, pane);
    for (const h of floors.slice(0, 2)) balcony(mesh, f, l + 0.018, r - 0.018, h, 2.87);
  }
  mesh.wall(f.point(f.length, 1.916), f.point(f.length), -0.06, 4.24, "shopWalk");
  mesh.collision(f.point(f.length, 1.916), f.point(f.length));
  for (const h of floors.slice(2)) balcony(mesh, f, 0.03, f.length - 0.03, h, 2.77);
  for (const x of [16.66, 36.25]) {
    f.box(x, x + 0.31, 4.51, 14.38, 0, 2.76, chalk);
  }
}

function corner(mesh, kit, fine, ring, faces) {
  const [north, corner, tower] = faces;
  corner.panel(0.46, corner.length - 0.46, 0.627, 3.55, "redLobby", 0.06);
  corner.panel(0.18, corner.length - 0.18, 3.55, 4.97, "redSign", 0.061);
  for (let i = 0; i < 3; i++) {
    const h = 0.65 - 0.162 * i, depth = 0.91 + 0.336 * i;
    corner.box(0.41, corner.length - 0.41, -0.045, h, i ? depth - 0.336 : 0, depth, "stone");
  }
  corner.stop(0.41, corner.length - 0.41, 1.444, 0.135);
  for (const i of [1, 2]) {
    const f = faces[i];
    f.bays(0.093, f.length - 0.093, 5.02, 14.34, 1, 3, "glazed", 0.057);
  }
  const detail = fine.face(ring[2], ring[3]);
  detail.panel(0.25, tower.length - 0.25, 0.57, 3.71, "screen", 0.078);
  for (let i = 0; i < 3; i++)
    north.bays(0.81, north.length - 0.93, floors[i] + 0.29, floors[i] + 3, 6, 1,
      "glazed", 0.068, pane);
  north.bays(0.42, north.length - 0.42, 0.23, 3.9, 6, 1, "display", 0.061, pane);
}

// North of the ION platform the older Allen sidewalk is 16 cm high.
// The lower promenade starts where the city pavement takes over.
function pavement(mesh, fine, kit) {
  const { p, block } = kit;
  const lip = [
    [22, 13.14], [22, 7.785], [18.602, 7.817], [16.82, 8.659], [14.851, 10.235],
    [13.664, 12.161], [13.166, 13.898], [12.944, 20.828],
    [12.91378, 20.82344], [12.81586, 31.00752], [12.59689, 42.814], [12.22, 63.24],
    [16.59, 63.24], [16.59, 21.96], [16.02, 21.96], [16.02, 17.58], [20.46, 13.14],
  ];
  mesh.cap(lip.map(([x, z]) => p(x, z)), 0.019, "pavers", 0xc8c5c1);
  for (const [a, b] of [[22.48, 24.74], [36.44, 41.31]]) {
    block(13.08, a, 13.96, b, -0.08, 0.505, "stone", 0xe1d4bc, "garden", true);
    const f = fine.face(p(13.08, a), p(13.08, b));
    f.box(-0.041, b - a + 0.041, 0.47, 0.555, -0.05, 0.06, 0xb8ac99);
    const count = Math.round((b - a) / 1.14);
    for (let i = 0; i < count; i++) {
      const z = a + i * (b - a) / count, next = a + (i + 1) * (b - a) / count;
      fine.wall(p(13.18, z), p(13.84, next), 0.49, 1.1, "petunia", 0xb5d589);
      fine.wall(p(13.18, next), p(13.84, z), 0.49, 1.04, "petunia", 0xbad7a0);
    }
  }
  const bench = fine.face(p(13.71, 56.17), p(13.71, 58.12));
  bench.box(0, 1.95, 0.388, 0.456, -0.26, 0.25, 0x564638, 0x282929, true);
  bench.box(0.024, 1.926, 0.426, 0.886, -0.31, -0.234, 0x3c3431, 0x292929, true);
  for (const x of [0.21, 1.74])
    bench.box(x - 0.042, x + 0.042, 0.018, 0.417, -0.253, 0.238, 0x292b2b, 0x292b2b, true);
  bench.stop(0.14, 1.81, -0.018, 0.275);
}

export function redCondo(mesh, fine) {
  const kit = site(mesh, king);
  const { rect, p, sides, block } = kit;
  const plan = [
    p(46.96, 13.14), p(20.46, 13.14), p(16.02, 17.58), p(16.02, 21.96),
    p(18.48, 21.96), p(18.48, 63.27), p(46.96, 63.27),
  ];
  const faces = sides(plan, -0.086, 14.54, "alum", 0xebeae8, false, 4);
  for (let i = 0; i < faces.length; i++) {
    if (i === 4) continue;
    const f = faces[i];
    f.stop(0, f.length);
    if (i < 5) continue;
    f.bays(0.41, f.length - 0.41, 0.04, 14.51, i === 5 ? 8 : 14, 4, "wine", 0.036);
    const n = i === 5 ? 7 : 13;
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) * f.length / n;
      if (i === 5 && j === 3) {
        f.panel(x - 1.29, x + 1.29, 0.024, 3.18, "redLobby", 0.071);
        continue;
      }
      f.bays(x - 1.03, x + 1.03, 1.15, 13.77, 1, 4, "redSash", 0.088, pane);
    }
  }
  westFace(mesh, kit, fine, faces[4]);
  corner(mesh, kit, fine, plan, faces);
  mesh.cap(plan, 14.54, "roof");
  const setback = rect(18.82, 14.32, 44.41, 62.58);
  const top = sides(setback, 14.54, 21.03, "wine", 0xefd8ce, false, 2.73);
  for (const [i, f] of top.entries()) {
    const n = i % 2 === 1 ? 12 : 6;
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) * f.length / n;
      f.bays(u - 1.48, u + 1.48, 14.72, 20.49, 1, 2, "glazed", 0.062, pane);
      if (i === 1 && j % 3 !== 0)
        balcony(mesh, f, u - 1.69, u + 1.69, 17.71, 1.02);
    }
  }
  const coping = rect(18.13, 13.77, 44.89, 63.1);
  sides(coping, 21.03, 21.51, "alum");
  mesh.cap(coping, 21.51, "roof");
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    mesh.quad(coping[j], coping[i], setback[i], setback[j], 21.03, 21.03, chalk);
  }
  block(25.04, 16.4, 32.61, 35.55, 21.51, 24.76, "pier", null, "metal");
  block(32.61, 21.1, 34.96, 27.04, 21.51, 24.24, "vent", null, "metal", false, 1);
  pavement(mesh, fine, kit);
}
