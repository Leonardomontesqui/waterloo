import { trimTile } from "./city-overlap.js";
import { tileSize } from "./city-plan.js";
import { inUptown } from "./uptown-floor.js";

// Keep the OSM plan for the atlas. The buildings, lot outlines and
// services within this parcel now have their own ground and walls.
const overlap = {
  "2_2": {},
  "3_2": {
    areas: [
      [1200.5, 1149.9],
      [1223.7, 1156.7],
    ],
  },
  "2_3": {
    buildings: [
      [943.4, 1365.3],
      [1010.5, 1349.8],
      [983.9, 1212.4],
      [1126.6, 1189.4],
      [1076.7, 1274],
      [1198.9, 1283],
      [1117.4, 1258.4],
      [1199.3, 1550],
      [1098.8, 1421.6],
      [1149.5, 1553.1],
      [1161.3, 1343.2],
      [1122.8, 1343.4],
      [1058.6, 1377.9],
    ],
    areas: [
      [1109.1, 1294.8],
      [1144.1, 1600],
      [1156.6, 1567.3],
      [1051, 1407.6],
      [1062.1, 1347.6],
    ],
  },
  "2_4": {
    buildings: [[1188.5, 1629.8]],
    areas: [
      [1064, 1605.3],
      [1155.5, 1600],
      [1136.2, 1668.8],
    ],
  },
  "3_3": { areas: [[1205.9, 1200]] },
  "3_4": {},
};

export function townSquareTile(key, raw) {
  if (!overlap[key]) return raw;
  const data = trimTile(key, raw, overlap[key]);
  const [x, z] = key.split("_").map((v) => +v * tileSize);
  const roads = [];
  for (const row of data.r) {
    // These long ways come from north of Dupont. Their midpoints are
    // outside the site, so end them at the actual curb returns.
    if (key === "3_2") {
      if (row[0] === 3 && row[1] === 21 && row[2] === 3967) {
        roads.push([3, -67, 3409, ...row.slice(3)]);
        continue;
      }
      if (row[0] === 7 && row[1] === 34 && row[2] === 3771) {
        roads.push([7, -6, 3405, ...row.slice(5)]);
        continue;
      }
      if (row[0] === 7 && row[1] === 116 && row[2] === 3989) {
        roads.push([7, 285, 3518, ...row.slice(3)]);
        continue;
      }
    }
    // Trim the two long paths to the south edge of the CIGI terrace.
    if (key === "2_3" && row[0] === 7) {
      if (Math.round(row[1]) === 896 && Math.round(row[3]) === 852) {
        roads.push([7, 933.38, 2491.771, ...row.slice(-2)]);
        continue;
      }
      if (Math.round(row[1]) === 1904 && Math.round(row[2]) === 2511) {
        roads.push([7, row[1], row[2], 1895.707, 2419.413]);
        continue;
      }
    }
    if (row[0] < 3 || row[0] > 7) {
      roads.push(row);
      continue;
    }
    // A service lane or footway can continue outside the site. Discard
    // only the run through the parcel and preserve the external segments.
    let run;
    for (let j = 1; j + 3 < row.length; j += 2) {
      const midX = x + (row[j] + row[j + 2]) / 20;
      const midZ = z + (row[j + 1] + row[j + 3]) / 20;
      if (inUptown(midX, midZ)) {
        run = undefined;
      } else {
        if (!run) {
          run = [row[0], row[j], row[j + 1]];
          roads.push(run);
        }
        run.push(row[j + 2], row[j + 3]);
      }
    }
  }
  return { ...data, r: roads };
}
