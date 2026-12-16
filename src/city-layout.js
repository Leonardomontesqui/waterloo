import { marslandCampusTile } from "./marsland-campus-city.js";
import { tibbitsTile } from "./tibbits-city.js";
import { hagey300Tile } from "./hagey-300-city.js";
import { wesGrahamTile } from "./wes-graham-city.js";
import { columbiaHallTile } from "./columbia-hall-city.js";
import { harperTile } from "./harper-site.js";
import { northVillageTile } from "./clvn-city.js";
import { northfieldTile } from "./northfield-city.js";
import { midtownHospitalTile } from "./midtown-hospital-city.js";
import { kciTile } from "./kci-grade.js";
import { kingUniversityTile } from "./king-university.js";
import { conestogaTile } from "./conestoga-city.js";
import { trimTile } from "./city-overlap.js";
import { villageTile } from "./village-city.js";
import { westmountTile } from "./westmount-city.js";
import { universityTile } from "./university-city.js";
import { townSquareTile } from "./uptown-city.js";
import { boardwalkMedicalTile } from "./boardwalk-medical-city.js";
import { laurelShoppingTile } from "./laurel-shopping-city.js";
import { kingTile } from "./king-city.js";
import { uptownTile } from "./ion-uptown-city.js";
import { bridgeportTile } from "./bridgeport-city.js";
import { weberTile } from "./weber-city.js";

// Keep the map footprints available for navigation. These features have
// surveyed replacements in the Community Centre and townhouse models.
function lakeTile(key, raw) {
  const data = northVillageTile(key, raw);
  if (key === "-3_-2")
    return trimTile(key, data, {
      buildings: [
        [-1172.2, -524.7],
        [-1166.3, -582.7],
        [-1136.7, -577.3],
      ],
      areas: [[-1200, -502]],
      roads: [
        [-1195.6, -587.6],
        [-1168.9, -526.8],
        [-1159.4, -569.7],
      ],
    });
  if (key !== "-4_-2") return data;
  return trimTile(key, data, {
    buildings: [
      [-1372, -645.2],
      [-1292.1, -538.8],
      [-1287.2, -586.4],
      [-1264.2, -603.1],
      [-1240.3, -569.6],
      [-1385, -522.7],
      [-1393.6, -570.1],
      [-1392.1, -594.2],
      [-1345, -587.9],
      [-1495.1, -524.4],
      [-1496.9, -573.7],
      [-1464.8, -583.8],
    ],
    areas: [
      [-1423.5, -671.7],
      [-1380, -668.9],
      [-1227, -586.4],
      [-1445, -591.6],
    ],
    roads: [
      [-1323.1, -617.6],
      [-1321.7, -470.5, (row) => row[0] === 4],
      [-1422.9, -642.1],
      [-1367.3, -619.5],
      [-1337.2, -633.5],
      [-1422.9, -585.6],
      [-1386.5, -638.6],
      [-1227.7, -521.9],
      [-1205.5, -582.7],
      [-1478.1, -530.3],
      [-1387.5, -578.8],
      [-1282.9, -544.4],
      [-1275.1, -579.4],
      [-1253.1, -574.5],
      [-1368.3, -579.4],
      [-1423, -580.3],
      [-1218.4, -588.7],
    ],
  });
}

// Share the exact road cuts with the street compiler. The navigation map
// keeps its own copy of the source footprints and continuous road lines.
export function cityLayout(key, raw) {
  let data = universityTile(key, raw);
  data = westmountTile(key, data);
  data = lakeTile(key, data);
  if (key === "0_-3") data = trimTile(key, data, { roads: [[3.5, -1036]] });
  if (key === "6_-6")
    data = trimTile(key, data, {
      buildings: [
        [2420.4, -2245.7], [2423.7, -2207.1], [2415.9, -2194.5],
        [2462.3, -2132.7], [2446.9, -2140.7], [2431.6, -2148.8],
      ],
    });
  data = villageTile(key, data);
  // Keep the map outlines, but use the surveyed Laurier buildings in 3D.
  if (key === "2_0")
    data = trimTile(key, data, {
      buildings: [[1124.5, 300.1], [1071.6, 201.6], [1137.2, 219.2], [1095.3, 261.8], [1151.8, 284.2]],
      // Schlegel includes the parking surface under its painted bays.
      areas: [[1066.1, 261.2]],
      // Only replace the six-point switchback. The campus walk starts here too.
      roads: [[1137.8, 319.8, (row) => row[0] === 7 && row.length === 13]],
    });
  if (key === "3_0") {
    data = trimTile(key, data, {
      buildings: [[1298, 85], [1515.4, 209.9], [1301.1, 206.5], [1338.7, 247.3], [1289.6, 298.9], [1264.2, 245.7], [1229.5, 286.1], [1249.7, 227.6], [1241.9, 236.1]],
      // The former lot extended under the new music lobby. Its depth bias
      // brought asphalt through the terrace on phones. SCM includes the retained bays.
      areas: [[1277.4, 186.2], [1440.6, 302.1], [1273.3, 266.7]],
      // The quad supplies its own recessed lawn, rim paths and Dining Hall
      // approach. The southern campus crossing stays at street level.
      roads: [
        [1569.3, 388, (row) => row[0] === 5],
        [1272.4, 265, (row) => row[0] === 7],
        [1302.2, 294.7, (row) => row[0] === 7],
        [1290.1, 256.1, (row) => row[0] === 7],
      ],
    });
    // Alumni Field supplies the route around the new bleachers and scoreboard.
    // Preserve the western path to its meeting point with the south apron.
    data.r = data.r.map((r) => {
      if (r[0] !== 7) return r;
      if (r[1] === 2203 && r[2] === 3118 && r.length === 25) return r.slice(0, 17);
      if (r[1] === 3250 && r[2] === 3140 && r.length === 9) return r.slice(0, 5);
      return r;
    });
  }
  if (key === "3_1")
    data = trimTile(key, data, {
      areas: [[1514.9, 400]],
      buildings: [[1430.1, 407.3], [1317.6, 455.7], [1600.8, 418.7]],
      // These short walk segments crossed the sunken Bricker floor.
      roads: [[1389.3, 459.7], [1384.3, 449.2], [1336.5, 449], [1353.3, 449.1]],
    });
  if (key === "4_0") {
    data = trimTile(key, data, { buildings: [[1644.5, 344.2], [1695.1, 294.9], [1664.2, 271.2], [1614, 141.7], [1675, 194.3], [1732.8, 25.4], [1719.6, 51.1], [1642.6, 315.3]] });
    // Move only the north edge of the plaza lot to the foot of the modelled
    // bank. Keeping the old asphalt here would cap the descending shop walk.
    data.a = data.a.map((row) =>
      row[0] === 3 && row[1] === 175 && row[2] === 2881 && row.length === 39
        ? [...row.slice(0, 25), 989, 3154, 507, 3084, ...row.slice(31)]
        : row,
    );
  }
  data = conestogaTile(key, data);
  data = midtownHospitalTile(key, data);
  data = kciTile(key, data);
  data = harperTile(key, data);
  data = columbiaHallTile(key, data);
  data = kingUniversityTile(key, data);
  data = northfieldTile(key, data);
  data = boardwalkMedicalTile(key, data);
  data = laurelShoppingTile(key, data);
  data = wesGrahamTile(key, data);
  data = hagey300Tile(key, data);
  data = tibbitsTile(key, data);
  data = marslandCampusTile(key, data);
  data = kingTile(key, data);
  if (key === "1_-3")
    data = trimTile(key, data, {
      buildings: [[426.1, -1092.3]],
      // The island slab, both crossings and the Laurel Trail forks.
      roads: [
        [408.3, -1069.5], [427.3, -1058.2], [460.9, -1136],
        [410.8, -1165.4], [440.5, -1143.1], [418, -1117],
      ],
    });
  data = bridgeportTile(key, data);
  data = uptownTile(key, data);
  data = weberTile(key, data);
  return townSquareTile(key, data);
}
