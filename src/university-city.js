import { columbiaTile } from "./columbia-city.js";
import { lesterTile } from "./lester-sites.js";
import { trimTile } from "./city-overlap.js";
// Two streamed city tiles overlap the eastern edge of campus. Keep their
// road lines for the map. Trim the visual ribbons at each measured opening
// before generating the street trees or building collision edges.
// prettier-ignore
const roads = [
  // UW Place parking aisles and the return through Grand Commons.
  [767.2,320.7],[747.4,322.3],[783.4,319.2],[728.8,323.7],
  [648.3,390.2],[593.8,313.4],[639.1,389.8],[650.5,317.3],[801.4,385.4],
  // Walks in the gardens at Waterloo and Woolwich.
  [614.2,360.2],[642.1,360.3],[647.5,346.8],[645.8,378.1],
  [708.1,377.3],[784.2,385.6],[774.8,384.3],
  // The old east sidewalk crossed nine curb cuts on the wrong alignment.
  [825.2,165.1],[815.9,125.2],[816.4,140.6],[814,62.7],[813.3,39.9],[764.6,135.1],
  // Plaza walk, Lester corner and both cycle lanes.
  [788.3,165.6],[782.3,165.6],[736.4,163.9],[623.2,183.8],[802.2,158.8],
  [809.2,165.2],[812.2,184.9,row=>row.length===5],[817.1,187.5],
  [830.2,187.7],[915.2,165.7],[823,165.6],[811.8,183.8],[830.3,169],
  [884.9,163.9],[899.7,165.9],
  // Back lanes and both entrances into the two Lester parking lots.
  // Campus Court delivery spur and walk through the market clock.
  [755.4,88.5],[730.9,143.2],
  [785.2,199],[799,265.5],[823.1,260.8],
  // Through street and the driveway beside University Place.
  [652.9,175.7],[777.9,176.3],
  [743.8,175.8],[715.2,175.6],[716.3,220],[722.6,254.3],
];

// [old first point, number of old points removed, new end of road].
// Coordinates are in campus metres. The tile format uses local decimetres.
const tie = new Map([
  ["704.4,175.5", [3, 703.26, 189.03]],
  // Take over on the measured 17.14 m end section just west of Sunview.
  ["809.7,177.5", [2, 913.72, 177.37]],
  ["831,187.7", [2, 827.43, 194.71]],
  ["817.2,161.9", [4, 826.49, 219.8]],
  ["834.1,183.6", [1, 913.01, 184.24]],
]);

export function universityTile(key, data) {
  data = columbiaTile(key, data);
  data = lesterTile(key, data);
  if (key === "2_1")
    return trimTile(key,data,{areas:[[800,423.8]]});
  if (key === "1_1")
    return trimTile(key, data, {
      buildings: [[582.2, 405.7], [709.9, 396.1]],
      areas: [
        [561.5,475.1],[658.4,400],[795.1,400],[637.3,471.3],[567,464.1],[643.6,400],
      ],
      roads: [
        [588.3,489.2],[642.9,406.7],[676.4,438.8],[681.2,457.7],[592.8,496.1],
        [625.5, 411], [617.3, 443.2], [652.7, 404],
        [714.3, 402.1], [726.9, 417.8], [752.1, 415.7], [617.3, 413.2],
        [718.6, 427.9],
      ],
    });
  if (key === "2_-1") {
    // Keep Hickory Street beyond the new stop line and corner radii.
    // Local units are decimetres from x800,z−400.
    const tile = trimTile(key, data, { roads: [[815.6, -90.9]] });
    return {
      ...tile,
      r: tile.r.map((r) => {
        if (r[1] === 51 && r[2] === 2116) return [r[0], ...r.slice(3)];
        if (r[1] === 129 && r[2] === 2038)
          return [r[0], 1164, 2042, ...r.slice(5)];
        return r;
      }),
    };
  }
  if (key !== "1_0" && key !== "2_0") return data;
  const west = key === "1_0" ? 4000 : 8000;
  const tile = trimTile(key, data, {
    roads,
    buildings: [
      [666.8, 344.8], // Beck Hall now shares the Grand Commons gallery.
      [756.2, 98.3], // 140 University, replaced by the measured supermarket.
      // 140 University, the three roofs up to Lester Street.
      [748.1, 138.6], [782.6, 139.2], [801.6, 139.3],
      [699.9, 200.5],
      [767.8, 264.9],
      [759.2, 195.7],
      // U Style, 250 and the LINQ.
      [859.9,90.1], [851,52.2], [855.1,4.5],
      // 203, 202 Lester and the four houses east of the intersection.
      [811.2, 195],
      [866.7, 218.2],
      [853.6, 193.7],
      [874.8, 195.8],
      [891.2, 194.4],
      [910.5, 190.7],
    ],
    areas: [
      [658.3,399.6],[788.1,365.5],[658.9,383.2],[633.7,330.5],[638.3,375.7],
      [804,400],[800,361.3],
      [763.2, 118.7], [721.2, 155.6],
      [754.2, 233],
      [776.6, 199.5],
      [800, 275.7],
      [868.6, 222.6],
    ],
  });
  const ribbons = [];
  for (const road of tile.r) {
    const [kind, ...line] = road;
    const k = (west + line[0]) / 10 + "," + line[1] / 10;
    if (kind === 7 && k === "812.2,184.9" && line.length > 4) {
      // Southbound pedestrian path continues beside the Lester residences.
      ribbons.push([7, 145, 1949, ...line.slice(4)]);
    } else if (kind === 7 && k === "1011.9,165.7") {
      ribbons.push([7, ...line.slice(0, 4), 1130, 1703]);
    } else if (tie.has(k)) {
      const [n, x, z] = tie.get(k);
      const next = line.slice(2 * n);
      if (x !== undefined)
        next.unshift(Math.round(x * 10) - west, Math.round(z * 10));
      if (next.length >= 4) ribbons.push([kind, ...next]);
    } else ribbons.push(road);
  }
  return { ...tile, r: ribbons };
}
