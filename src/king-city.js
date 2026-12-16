import { trimTile } from "./city-overlap.js";

// Keep the source footprints on the map. Trim only the replacements in
// the 3D city, matching the first vertex in the original decimetre data.
export function kingTile(key, data) {
  if (key === "2_4")
    return trimTile(key, data, {
      buildings: [
        [1212.2, 1697.5], // 136 King
        [1099.7, 1725], // First United and the parish hall
        [1079.2, 1761.4], // 20 William
      ],
      areas: [[1076.9, 1715.2]], // church parking
      roads: [
        [1187, 1724.6], // corner walk
        [1179.2, 1714],
        [1168.8, 1711.3],
        [1164.7, 1739.2], // church walks
        [1063.1, 1717.8],
        [1081, 1716.8], // parking aisles
      ],
    });
  if (key === "2_3") return trimTile(key, data, { roads: [[1196.5, 1430.4]] });
  if (key === "3_4")
    return trimTile(key, data, {
      areas: [
        [1211.1, 1695.1], // parking behind 136
        [1372.7, 1600], // City Hall gardens and William verge
        [1357.8, 1600],
        [1366.1, 1605.9],
        [1370, 1612.6],
        [1347.5, 1649.2],
      ],
      roads: [
        [1310.6, 1648.2], // Regina corner
        [1348, 1654.2],
      ],
      buildings: [
        [1255.2, 1607.7], // Sweet and Savoury and Words Worth
        [1358.6, 1582.4], // Waterloo City Centre
        [1242.8, 1616], // 100 King
        [1240.1, 1626], // Arthur Murray
        [1240.7, 1640.3], // 108–112 King
        [1232.5, 1656.6], // Pilot and Luna
        [1235.8, 1664.5], // 120 King
        [1226.9, 1674.8], // 130 King
        [1234.3, 1693.5], // Coach House
      ],
    });
  if (key !== "3_3") return data;
  return trimTile(key, data, {
    areas: [
      [1200, 1431.5], // north parking lot behind 3 and 15 King
      [1382.6, 1600], // City Hall gardens
      [1359.6, 1594],
      [1362.4, 1583.7],
    ],
    buildings: [
      [1263.7, 1366.4], // former Molsons Bank
      [1221.9, 1397.7], // TD and 15 King
      [1318.9, 1381.4], // Commercial Block, 2–10 King Street South
      [1316.9, 1388.6],
      [1315.1, 1395.3],
      [1313.2, 1402.2],
      [1310.8, 1410.9], // Central Block
      [1306.5, 1426.5], // 22 King
      [1303.1, 1439.3],
      [1300.8, 1447.4],
      [1298.8, 1454.8], // Letter Block
      [1290.1, 1468.1], // Harmony
      [1281, 1472.7], // McCabe's
      [1304.7, 1481], // Button Factory
      [1264.2, 1488.7], // Uptown Parkade
      [1280.2, 1525.7], // Royal Bank
      [1269.5, 1549.8], // 80 King
      [1259.9, 1596.7], // The Works
    ],
    roads: [
      [1325.7, 1556.6], // Willis Way east of King
      [1377.4, 1587.4], // City Hall entrance and raised crossing
      [1360.9, 1578.7],
      [1332.1, 1566.3],
      [1333.6, 1560.8],
    ],
  });
}
