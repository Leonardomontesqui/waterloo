import { axes } from "./plan.js";
import { phillipGrade, phillipX } from "./phillip-grade.js";
import { wcriGrade } from "./wcri-grade.js";

// Absolute metres above Davis. The stores and the two apartment lobbies
// share one floor. The vehicle passage falls gently toward the car park.
export const iconFloor = 4.432;
export const iconFrame = axes(640, -322, 0.03235 - Math.PI / 2);
export const iconEast = (z) => 678 + 0.028 * (z + 390);
// The parking ramp runs north between the long concrete cheeks. The
// upper and lower faces of each concrete wall use independent stations.
export const rampWest = (z) => iconEast(z) - 8.644;
export const rampEast = (z) => iconEast(z) - 1.827;
export const rampNorth = -348.75;

// NRCan ground samples in centimetres. The first three ordinates fit
// the frontage, the next five cross the car park. The last four describe
// the ramp crown, asphalt, outer curb and shared edge with Society.
// prettier-ignore
const rows=[
 //    z       face  mid  rear walk lot    aisle   bay   rim  down base side edge
 [-397.530,    425, 431, 437, 445, 457, 466, 483, 496, 500, 502, 507, 510],
 [-392.141,    427, 433, 438, 445, 458, 467, 481, 497, 502, 502, 502, 505],
 [-389.212,    432, 437, 439, 444, 458, 467, 481, 482, 465, 465, 454, 457],
 [-387.764,    433, 437, 438, 438, 438, 438, 438, 438, 437, 437, 437, 443],
 [-381.018,    435, 437, 438, 438, 438, 438, 438, 438, 438, 438, 433, 418],
 [-373.650,    436, 437, 438, 438, 438, 438, 438, 438, 438, 438, 432, 404],
 [-368.001,    437, 438, 438, 438, 438, 438, 438, 438, 438, 438, 427, 391],
 [-365.000,    437, 438, 438, 438, 437, 436, 432, 429, 427, 427, 419, 385],
 [-362.781,    437, 438, 438, 437, 434, 426, 423, 417, 419, 419, 427, 417],
 [-357.203,    437, 438, 438, 437, 427, 419, 416, 414, 416, 416, 424, 428],
 [-350.563,    437, 438, 438, 437, 426, 417, 417, 416, 418, 418, 424, 417],
 [-349.051,    437, 438, 438, 437, 427, 417, 418, 415, 423, 423, 424, 417],
 [rampNorth,  436, 438, 438, 437, 426, 417, 418, 415, 423, 178, 423, 417],
 [-345.821,    436, 438, 438, 437, 424, 417, 417, 414, 423, 201, 423, 418],
 [-341.055,    436, 438, 438, 437, 423, 417, 413, 413, 422, 247, 423, 421],
 [-335.871,    436, 437, 438, 437, 422, 416, 414, 413, 422, 297, 423, 417],
 [-330.211,    436, 437, 438, 437, 421, 415, 412, 411, 422, 354, 412, 383],
 [-328.140,    435, 437, 437, 436, 420, 414, 413, 412, 422, 374, 398, 376],
 [-326.367,    434, 435, 433, 429, 421, 414, 414, 412, 422, 381, 389, 376],
 [-324.989,    433, 432, 429, 425, 419, 413, 413, 412, 421, 384, 388, 381],
 [-320.789,    433, 432, 428, 424, 419, 415, 414, 413, 417, 395, 395, 395],
 [-318.274,    434, 435, 434, 432, 421, 417, 417, 415, 416, 409, 409, 410],
 [-316.727,    436, 437, 438, 435, 422, 417, 417, 415, 416, 414, 414, 414],
 [-312.344,    438, 438, 438, 437, 425, 418, 415, 413, 421, 421, 421, 418],
 [-305.711,    438, 438, 438, 437, 424, 418, 415, 414, 419, 419, 424, 423],
 [-297.881,    437, 438, 438, 437, 424, 419, 416, 415, 422, 422, 433, 474],
 [-294.000,    437, 438, 438, 437, 423, 418, 414, 413, 422, 422, 436, 519],
 [-288.510,    436, 438, 438, 436, 423, 418, 415, 418, 421, 421, 443, 533],
 [-283.893,    435, 438, 438, 435, 429, 425, 421, 419, 424, 424, 443, 539],
 [-280.622,    435, 438, 438, 437, 437, 438, 436, 436, 436, 436, 443, 546],
 [-275.437,    435, 437, 438, 438, 438, 438, 438, 438, 438, 438, 443, 550],
 [-267.776,    434, 437, 438, 438, 438, 438, 438, 438, 438, 438, 444, 558],
 [-260.488,    432, 437, 438, 438, 438, 438, 438, 438, 438, 438, 444, 571],
 [-257.891,    427, 433, 438, 438, 438, 438, 438, 438, 438, 438, 464, 578],
 [-255.116,    425, 433, 434, 437, 438, 438, 438, 442, 446, 451, 476, 588],
 [-253.617,    421, 425, 432, 439, 449, 451, 458, 464, 484, 496, 511, 597],
 [-251.670],
];
export const iconStations = rows.map(([z, ...h]) => {
  const x = phillipX(z),
    r = iconEast(z);
  const knots = [
    x,
    x + 3.95,
    x + 7.4,
    x + 11,
    x + 18,
    x + 26,
    x + 34,
    x + 41,
    x + 49,
    x + 55,
    rampWest(z) - 0.155,
    rampWest(z) + 0.155,
    rampEast(z) - 0.155,
    rampEast(z) + 0.155,
    r,
  ];
  let heights = [
    phillipGrade(z),
    h[0],
    h[1],
    h[1],
    h[2],
    h[3],
    h[4],
    h[5],
    h[6],
    h[7],
    h[8],
    h[9],
    h[9],
    h[10],
    h[11],
  ];
  const points = knots.map((u, i) => [u, i ? heights[i] * 0.01 : heights[0]]);
  if (!h.length) {
    // The last row shares the WCRI grade across its entire width.
    points[10][0] = x + 62;
    points[12][0] = x + 69;
    for (const p of points) p[1] = wcriGrade(p[0], z);
  }
  return { z, points };
});
export function iconGrade(x, z) {
  if (z < -397.53 || z > -251.67 || x < phillipX(z) || x > iconEast(z)) return;
  let j = 1;
  while (z > iconStations[j].z) j++;
  const { z: a, points: n } = iconStations[j - 1],
    { z: b, points: s } = iconStations[j];
  const t = (z - a) / (b - a);
  const at = (i) => n[i][0] * (1 - t) + s[i][0] * t;
  let i = 1;
  while (i < n.length - 1 && x > at(i)) i++;
  const [l, lf] = n[i - 1],
    [r, rf] = n[i],
    [u, uf] = s[i - 1],
    [v, vf] = s[i];
  const seam = l * (1 - t) + v * t;
  return x < seam
    ? lf * (1 - t) + uf * t + ((vf - uf) * (x - at(i - 1))) / (v - u)
    : lf * (1 - t) + vf * t + ((rf - lf) * (x - seam)) / (r - l);
}
