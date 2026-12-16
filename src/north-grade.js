import { ridgeX, ridge } from "./north-ridge.js";
import { clubLandingY } from "./north-boarding.js";
// Relative to the local landing at Federation Hall. Along the road the
// LiDAR datum tapers to the one used by the Health Expansion at Lot M.
export const northX = [
  -169.52,
  -157.4,
  -147.8,
  -136.84,
  -125.7,
  -103.55,
  -90.02,
  -85.7,
  -81.11,
  -73.47,
  -60.4,
  -40.526,
  -21.0,
  // West path, west bed, curb edges and the two median widths at Hagey.
  -13.161,
  -9.087,
  -3.672,
  1.304,
  8.653,
  11.635,
  14.288,
  17.98,
  23.356,
  28.72,
  33.453,
  38.481,
  45.782,
  50.373,
  ...ridgeX,
];
// Rows follow the crest north of R, the parking island, each gutter,
// the two knolls framing the M drive, then the cross aisles. Keep a
// level strip along Hallman North, where the entrance has its own grade.
// prettier-ignore
const lotRows = [
 [-441.17,0,0,0,0,0,0,0,0,0,0,0,0,0],
 // The bank breaks at the back of the Route 31 shelter.
 [-438.248,0,1.247,1.353,1.447,1.392,1.375,1.341,1.34,1.343,1.306,1.273,1.11,0],
 [-436.8, 0,1.87,2.03,2.17,2.088,2.063,2.011,2.01,2.015,1.959,1.91,1.833,.714],
 [-432.9, 0,2.46,2.85,2.79,2.553,2.44,2.404,2.391,2.389,2.333,2.287,2.171,1.832],
 [-426.3, 0,2.79,2.994,2.307,.916,.856,.942,.927,.905,.838,.817,.762,.68],
 [-422.5, 0,2.93,2.89,2.058,.709,.687,.705,.688,.683,.672,.664,.611,.555],
 [-404.1, 0,2.63,2.297,1.548,.402,.419,.481,.461,.446,.412,.366,.256,.238],
 [-393.7, 0,1.27,1.201,.83,.331,.27,.229,.212,.213,.216,.194,.16,.157],
 [-386.5, 0,.952,.94,.722,.239,.214,.151,.138,.16,.231,.211,.108,.106],
 [-382.3, 0,.718,.67,.481,.2,.138,.113,.109,.101,.087,.056,.064,.053],
 [-379.9, 0,.586,.5,.224,.14,.097,.077,.079,.063,.032,.004,.005,.002],
 [-375.6, 0,.517,.344,.118,.145,.121,.101,.094,.078,.053,.018,.012,.009],
 [-371.84,0,.118,.113,.142,.128,.091,.082,.085,.068,.036,.007,.003,.004],
 [-370.01,0,.077,.096,.125,.131,.138,.089,.076,.072,.069,0,0,0],
 [-368.29,0,.069,.126,.136,.155,.145,.091,.081,.079,.084,0],
 [-364.67,0,.086,.141,.31,.548,.58,.176,.079,.111,.51,0],
 [-360.18,0,.084,.481,.48,.649,.725,.216,.063,.212,.555,0],
 [-355.2, 0,.461,.358,-.055,-.053,.015,.11,.036,.121,.017,0],
 [-349.59,0,-.092,-.117,-.105,-.109,-.121,-.074,-.051,-.062,-.107,0],
 [-345.5, 0,-.139,-.157,-.144,-.153,-.162,-.108,-.096,-.099,-.122,0],
 [-334.7, 0,-.268,-.292,-.286,-.319,-.309,-.316,-.289,-.31,-.239,0],
 [-324.3, 0,-.342,-.394,-.422,-.456,-.447,-.476,-.451,-.456,-.308,0],
 [-316.5, 0,-.277,-.334,-.425,-.478,-.518,-.504,-.472,-.428,-.281,0],
 [-306.9, 0,-.112,-.168,-.252,-.304,-.351,-.343,-.318,-.287,-.144,0],
 [-302.07,0,-.042,-.093,-.157,-.228,-.244,-.22,-.183,-.132,-.055,0],
 [-296.21,0,0,0,-.042,-.063,-.068,-.047,-.036,-.026,0,0],
 [-292.8, 0,0,0,0,0,0,0,0,0,0,0],
];
// The crest between R and the west path falls away before Ring Road.
// The two short outer ridges follow the planted beds. Keep the west
// paint on the crown of the approach where the extra lane was removed.
// prettier-ignore
const hagey = [
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,.151,.203,.063,.032,.104,.164,.041,.03,.029,.173,.085,.345,0],
  [.259,.227,.304,.094,.048,.156,.246,.062,.045,.043,.259,.128,.517,0],
  [1.006,.349,.482,.206,.153,.416,.568,.187,.127,.097,.439,.262,1.053,0],
  [1.097,.394,.561,.299,.247,.523,.691,.271,.199,.19,.594,.371,1.313,0],
  [1.2,.442,.646,.365,.289,.459,.689,.263,.213,.233,.657,.428,1.337,0],
  [1.281,.461,.532,.268,.232,.168,.446,.187,.131,.222,.638,.45,1.272,0],
  [.992,.386,.422,.138,.091,.07,.389,.104,.051,.179,.624,.402,1.067,0],
  [.357,.237,.265,.096,.046,.041,.158,.031,.022,.1,.544,.298,.734,0],
  [.121,.067,.063,.038,.021,.021,.024,.017,.013,.028,.234,.134,.42,0],
  [.004,.009,.007,.012,.009,.006,.004,.003,.006,.005,.009,.004,.027,0],
  [.012,.023,.018,.024,.022,.021,.022,.023,.021,.02,.016,.018,.017,0],
  [.004,.009,.006,.007,.006,.007,.006,.005,.005,.004,.004,.004,.003,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
];
const eastEdge = 76.52,
  eastFoot = -302.07;
export const northRows = lotRows.map((r, i) => {
  if (i < hagey.length) return [...r, ...hagey[i], ...ridge[i]];
  if (i >= ridge.length) return r;
  const west = r.slice();
  while (west.length <= northX.length - ridgeX.length) west.push(0);
  return [...west, ...ridge[i]];
});
const west = northX[0],
  east = northX.at(-1),
  top = northRows[0][0],
  foot = northRows.at(-1)[0];
export const northCut = [
  [west, top],
  [east, top],
  [east, eastFoot],
  [eastEdge, eastFoot],
  [eastEdge, -370.01],
  [-60.4, -370.01],
  [-60.4, foot],
  [west, foot],
];
export function northSector(x, z) {
  return (
    x >= west &&
    x <= east &&
    z >= top &&
    z <= foot &&
    (z <= -370.01 || x <= -60.4 || (x >= eastEdge && z <= eastFoot))
  );
}
export function northGrade(x, z) {
  return (x < -187 ? clubLandingY(x, z) : undefined) ?? northStreetGrade(x, z);
}
export function northStreetGrade(x, z) {
  // Last eight metres of the west approach before the LiDAR grid.
  // Retain the shallow crown where the two sections meet. The Fed Hall
  // ramp has a separate surface and stays outside this transition.
  if (x < west) {
    if (x < -181.4 || z < -357.6 || z > -346.1) return;
    const dx = x + 178.77,
      dz = z + 353.71;
    const u = 0.8 * dx - 0.6 * dz,
      v = 0.6 * dx + 0.8 * dz;
    if (u < -0.05 || u > 8.22 || v < -3.76 || v > 7.58) return;
    const y =
      v < 0.63
        ? (0.03 * (0.63 - v)) / 4.15
        : v <= 5.05
          ? (0.02 * (v - 0.63)) / 4.42
          : 0.02 - (0.012 * (v - 5.05)) / 2.41;
    return y * Math.max(0, Math.min(1, 1 - u / 8.21, (west - x) / 2.05));
  }
  if (!northSector(x, z)) return;
  let i = 1,
    j = 1;
  while (x > northX[i]) i++;
  while (z > northRows[j][0]) j++;
  const a = northRows[j - 1],
    b = northRows[j];
  const u = (x - northX[i - 1]) / (northX[i] - northX[i - 1]),
    v = (z - a[0]) / (b[0] - a[0]);
  // The same NW to SE diagonal as the surface and the paint.
  return u > v
    ? a[i] * (1 - u) + a[i + 1] * (u - v) + b[i + 1] * v
    : a[i] * (1 - v) + b[i] * (v - u) + b[i + 1] * u;
}
export function northTerrain(b, t) {
  for (let j = 1; j < northRows.length; j++) {
    const a = northRows[j - 1],
      r = northRows[j];
    for (let i = 1; i < r.length - 1; i++) {
      if (r[0] > -370.01 && northX[i] > -60.4 && northX[i] <= eastEdge)
        continue;
      const pts = [
        [northX[i - 1], a[0]],
        [northX[i - 1], r[0]],
        [northX[i], r[0]],
        [northX[i], a[0]],
      ];
      b.face(
        pts.map(([x, z], k) => [
          x,
          [a[i], r[i], r[i + 1], a[i + 1]][k] - 0.018,
          z,
        ]),
        t.grass,
        pts,
      );
    }
  }
}
