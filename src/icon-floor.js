import { axes, floorWalls } from "./plan.js";
import { iconFrame, iconFloor } from "./icon-grade.js";
import { amenityHeight } from "./icon-amenity-floor.js";

// u runs south along Phillip and positive v points out across the street.
// Levels are absolute. Keep the offset between the shopfronts at each end
// and the inner row flanking the arch.
export { iconFrame };
export const galleryRise = 3.529;
export const lobbyDepth = 10.26;
export const galleryHeight = iconFloor + galleryRise;
export const iconEntries = [-59.305, 58.095].map((u, i) => {
  const [x, z] = iconFrame.point(u, 26.817);
  const side = i ? 1 : -1;
  const frame = axes(
    ...iconFrame.point(u - 0.2215 * side, 26.817 - lobbyDepth),
    iconFrame.angle,
  );
  return {
    x,
    z,
    u,
    side,
    frame,
    id: i ? "ICON-S" : "ICON-N",
    y: iconFloor,
    angle: iconFrame.angle,
    tower: i ? "south" : "north",
    arrival: iconFrame.point(u, 28.617),
  };
});
export const units = [
  // id, left, right, storefront, back, entrance
  ["icon-ohime", -44.31, -35.13, 27.611, 18.314, -39.763],
  ["icon-citystyle", -35.13, -25.816, 27.611, 18.314, -30.322],
  ["icon-hotpot", -25.816, -17.207, 25.572, 13.132, -20.994],
  ["icon-dental", -13.471, -7.814, 25.572, 21.454, -12.314],
  ["icon-popularpizza", 11.508, 17.584, 25.572, 15.744, 16.061],
  ["icon-tsujiri", 17.584, 23.764, 25.572, 15.744, 22.011],
  ["icon-optical", 33.812, 43.074, 27.611, 18.314, 38.011],
];
export const iconDoors = units.map(([id, , , front, , u]) => ({
  ...iconFrame.door(id, u, front, 0, 2.029, iconFloor),
  u,
  kind: "shop",
  head: 2.461,
  finish: 0x292829,
  swing: 1,
}));
for (const { u, id } of iconEntries) {
  iconDoors.push(
    {
      ...iconFrame.door(id, u, 26.78, 0, 2.157, iconFloor),
      kind: "shop",
      head: 2.307,
      finish: 0x26262c,
    },
    {
      ...iconFrame.door(id, u, 24.015, 0, 1.71, iconFloor, true),
      kind: "slide",
      vestibule: 0,
    },
  );
}
export const iconRegisters = {
  "icon-ohime": [-39.123, 24.202, 0],
  "icon-citystyle": [-32.872, 24.334, Math.PI / 2],
  "icon-hotpot": [-23.112, 23.222, Math.PI / 2],
  "icon-dental": [-10.482, 22.544, 0],
  "icon-popularpizza": [15.028, 20.788, 0],
  "icon-tsujiri": [20.721, 19.889, 0],
  "icon-optical": [35.778, 24.119, Math.PI / 2],
};
export function iconAt(x, z) {
  if (x < 606 || x > 636 || z < -370 || z > -273) return;
  const [u, v] = iconFrame.local(x, z);
  // The clinic turns right after the glass vestibule. The hall directly
  // behind it leads to staff rooms and stays outside the playable area.
  if (u > -13.471 && u < -11.305 && v < 23.111) return;
  return units.find(([, l, r, d, b]) => u > l && u < r && v > b && v <= d)?.[0];
}
export function lobbyAt(x, z, y) {
  if (
    x < 610 ||
    x > 637 ||
    z < -388 ||
    z > -256 ||
    (z > -373 && z < -271) ||
    y > 11.36
  )
    return;
  const tower = iconEntries[z > -322 ? 1 : 0];
  const [u, v] = tower.frame.local(x, z);
  if (Math.abs(u) <= 6.27 && Math.abs(v) <= lobbyDepth) return tower;
}

export function iconLevel(x, z, y) {
  if (y > 22.4) return amenityHeight(x, z, y);
  if (iconAt(x, z)) return iconFloor;
  const tower = lobbyAt(x, z, y);
  if (!tower) return;
  const [u, v] = tower.frame.local(x, z);
  if (Math.abs(u + tower.side * 5.305) < 0.766 && v >= 3.651 && v < 9.161)
    return iconFloor + galleryRise * Math.min(1, (9.161 - v + 0.145) / 5.51);
  if (y > galleryHeight - 0.72 && v < 3.661) return galleryHeight;
  return iconFloor;
}
export function iconFront(id) {
  const p = units.find(([unit]) => unit === id);
  if (!p) return;
  const [, l, r, d, , u] = p;
  const [x, z] = iconFrame.point(u, d);
  return {
    x,
    z,
    angle: iconFrame.angle,
    width: r - l,
    walkIn: iconFrame.point(u, d - 1.776),
    walkHeight: iconFloor,
  };
}
export const iconSite = (name, p) =>
  name === "Icon" && p.length > 0 && p[0][0] > 600 && p[0][1] < -252;
const onIcon = ([x, z]) => x >= 600 && x <= 681 && z >= -390 && z <= -252;
export function iconLots(p) {
  return p.length > 0 && p.every(onIcon);
}
export function iconWalks(t, p) {
  return (
    (t === "footway" || t === "service") &&
    p.some(([x]) => x > 612) &&
    p.every(onIcon)
  );
}
export const iconPiers = [
  [-44.137, 28.214],
  [-35.118, 28.214],
  [-25.849, 28.214],
  [-17.211, 26.521],
  [-9.249, 26.541],
  [8.036, 26.531],
  [17.594, 26.539],
  [23.781, 28.213],
  [33.809, 28.213],
  [42.917, 28.213],
];
// Passage through the arched gateway. The station at either end of
// each walk is independent of the line of the vehicle bollards.
export const portal = -0.605;
export function iconWalls(walls) {
  const f = floorWalls(walls.between(-Infinity, 22.9), iconFrame);
  const wall = (l, d, r, v) => f.add([l, d], [r, v], 0.045);
  for (const [, l, r, d, b, u] of units) {
    wall(l, d, u - 1.0145, d);
    wall(u + 1.0145, d, r, d);
    wall(l, d, l, b);
    wall(r, d, r, b);
    wall(l, b, r, b);
  }
  wall(-11.305, 23.111, -13.471, 23.111);
  wall(-11.305, 23.664, -11.305, 21.454);
  // Counter runs, banquettes and waiting seats stop short of each entry.
  for (const [u, v, w, d] of [
    [-40.831, 23.201, 4.611, 0.827],
    [-40.855, 18.883, 6.372, 0.738],
    [-36.456, 25.428, 0.716, 1.736],
    [-36.456, 22.763, 0.716, 1.736],
    [-33.988, 24.021, 0.831, 2.839],
    [-34.613, 20.082, 0.722, 2.539],
    [-26.383, 22.641, 0.794, 7.861],
    [-24.272, 22.873, 0.961, 2.483],
    [-24.979, 16.618, 0.813, 5.943],
    [-10.253, 21.715, 2.104, 0.522],
    [-8.252, 23.111, 0.756, 1.681],
    [-8.315, 24.424, 0.425, 0.425],
    [-9.153, 23.251, 0.655, 0.879],
    [-9.161, 25.053, 0.841, 0.721],
    [-9.063, 21.861, 0.455, 0.475],
    [14.574, 19.584, 5.371, 0.779],
    [14.527, 16.281, 5.602, 0.838],
    [12.494, 22.882, 1.407, 3.976],
    [20.709, 18.743, 5.388, 0.786],
    [20.56, 16.219, 5.351, 0.687],
    [18.672, 21.917, 0.762, 4.057],
    [23.534, 22.054, 0.269, 6.62],
    [34.762, 23.54, 0.818, 3.628],
    [39.714, 24.818, 3.403, 0.772],
    [38.618, 18.673, 8.154, 0.581],
  ])
    f.rect(u, v, w, d, false);
  for (const v of [19.747, 21.73, 23.713, 25.696])
    f.rect(-27.746, v, 1.114, 0.706, false);
  for (const v of [15.338, 18.812, 22.132])
    f.rect(-19.584, v, 2.376, 2.543, false);
  for (const pts of [
    [
      [-44.31, 27.611],
      [-52.812, 27.611],
      [-52.812, 26.817],
      [-58.2265, 26.817],
    ],
    [
      [-60.3835, 26.817],
      [-65.355, 26.817],
      [-65.355, -14.001],
      [-64.493, -14.001],
      [-64.493, -32.141],
      [-63.417, -32.141],
      [-63.417, -35.496],
      [-44.293, -35.496],
      [-44.293, -7.303],
      [-41.667, -7.303],
      [-41.667, 16.521],
      [-35.624, 16.521],
      [-35.624, 5.502],
      [-25.195, 5.502],
      [-25.195, 6.547],
      [-7.421, 6.547],
      [-7.421, 25.572],
      [-7.814, 25.572],
    ],
    [
      [-13.471, 25.572],
      [-17.207, 25.572],
    ],
    [
      [11.508, 25.572],
      [6.211, 25.572],
      [6.211, 6.547],
      [24.142, 6.547],
      [24.142, 5.502],
      [34.418, 5.502],
      [34.418, 16.521],
      [40.457, 16.521],
      [40.457, -7.303],
      [43.083, -7.303],
      [43.083, -35.496],
      [62.207, -35.496],
      [62.207, -32.141],
      [63.283, -32.141],
      [63.283, -14.001],
      [64.145, -14.001],
      [64.145, 26.817],
      [59.1735, 26.817],
    ],
    [
      [57.0165, 26.817],
      [51.602, 26.817],
      [51.602, 27.611],
      [43.074, 27.611],
    ],
    [
      [23.764, 25.572],
      [23.764, 27.611],
      [33.812, 27.611],
    ],
  ])
    for (let j = 1; j < pts.length; j++) f.add(pts[j - 1], pts[j], 0.046);
  for (const [u, v] of iconPiers) f.rect(u, v, 0.418, 0.417);
  for (const [u, side] of [
    [-7.421, -1],
    [6.211, 1],
  ])
    for (const [a, z] of [
      [25.572, 26.841],
      [6.178, 6.547],
    ])
      f.rect(u + side * 0.106, (a + z) / 2, 0.212, z - a);
  for (const u of [-4.563, 3.353])
    for (const v of [6.872, 11.345, 16.003, 20.653, 25.444])
      f.rect(u, v, 0.821, 0.871);
  for (const u of [-64.969, -53.474, 52.264, 63.759])
    f.rect(u, 29.331, 0.725, 0.718);
}
