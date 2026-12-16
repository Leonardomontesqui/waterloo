import { axes } from "./plan.js";

export const stationFrame = axes(912.35, 1265.03, -0.757);
export const platform = -3.72;

// The park's original lawn climbed across the station to the rail bed.
// Split it on the platform edge, retaining the surrounding path and lot nodes.
const boundary = [
  10072, 10181, 10203, 10268, 10270, 10273, 10276, 10279, 10437, 10953,
  10981, 10982, 10983, 13580, 13581,
];
const levels = [
  [10071, -4.175], [10072, -4.03], [10073, -3.86], [10181, -3.648],
  [10182, -3.036], [10185, -2.901], [10199, -2.97], [10200, -3.64],
  [10201, platform], [10202, platform], [10203, platform], [10267, -5.37],
  [10268, -5.33], [10271, -7.269], [10270, platform], [10873, -2.96], [10906, -2.803],
  [10954, -2.745], [10984, -2.56], [13580, -4.566], [13581, -3.87],
  [13582, -2.38],
];
const apron = [
  [11.47, -1.58], [10.05, -1.12], [9.82, 0.265], [-8.13, 0.06],
  [-8.13, 2.88], [-20.19, 2.88], [-20.84, 2.38], [-20.84, -1.98],
  [-19.48, 4, -4.129], [-9.09, 4, -4.12], [-8.94, 6.29, -4.18],
  [-1, 6.65, -4.12], [10.58, 6.35, -4.07],
];
const walk = [
  7,5,6, 10270,3,4, 10203,1,2, 10203,10181,0, 3,10270,10203,
  10270,7,10072, 4,5,10270, 0,1,10203, 5,7,10270, 2,3,10203,
];
const lawn = [
  10276,10273,10, 10276,10,10437, 10437,10,11, 10437,11,13580,
  13580,11,12, 13580,12,13581, 13581,12,2, 13581,2,0, 13581,0,10181,
  10072,7,6, 10072,6,10268, 10268,6,5, 10268,5,8, 10268,8,10273,
  10273,8,10, 10,8,9, 10,9,4, 10,4,11, 11,4,3, 11,2,12, 2,1,0,
  3,2,11, 5,4,9, 5,9,8,
];

export function visitorSurface(kind, points, row) {
  if (kind !== "grass" && kind !== "walk") return row;
  const grass = kind === "grass";
  if (grass) {
    for (const [id, y] of levels) points[id][2] = y;
    for (const [u, v, y = platform] of apron)
      points.push([...stationFrame.point(u, v), y]);
  }
  const base = points.length - apron.length;
  const patch = grass ? lawn : walk;
  const faces = new Uint16Array(row.length + patch.length);
  let count = 0;
  if (grass) {
    const replace = new Set(boundary);
    for (let i = 0; i < row.length; i += 3) {
      if (replace.has(row[i]) && replace.has(row[i + 1]) && replace.has(row[i + 2]))
        continue;
      faces[count++] = row[i];
      faces[count++] = row[i + 1];
      faces[count++] = row[i + 2];
    }
  } else {
    faces.set(row);
    count = row.length;
  }
  for (const id of patch) faces[count++] = id < apron.length ? base + id : id;
  return faces.subarray(0, count);
}
