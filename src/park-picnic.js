import { axes } from "./plan.js";
import { parkGrade } from "./park-grade.js";

const frame = axes(823.629, 835.215, -Math.PI / 2 - 0.011);
const swings = [-2.641, -0.952, 0.952, 2.641].map((u, i) => {
  const [x, z] = frame.point(u, 0);
  return {
    id: "swing/" + i,
    x,
    z,
    y: 2.983,
    angle: frame.angle,
    approach: [...frame.point(u, 0.674), [2.525, 2.52, 2.52, 2.514][i]],
  };
});

// prettier-ignore
const tables = [
  [838.53,770.77,-1.35], [841.99,771.77,-1.351],
  [838.58,766.38,-1.351], [842.41,766.724,0.185],
  [845.81,768.04,-1.526], [849.149,767.147,-1.561],
  [844.215,762.626,-1.508], [843.71,758.371,-1.486],
  [848.1,763.013,0.185], [847.216,758.391,-1.351],
  [849.29,771.22,-1.281], [841.97,753.756,0.044],
  [845.819,753.564,-0.034], [842.23,778.904,0.108],
  [845.916,778.971,0.113], [841.907,782.482,0.11],
  [845.55,782.612,0.105], [837.656,785.975,-1.489],
  [842.636,786.519,0.065], [846.794,786.004,0.079],
  [851.224,783.148,-1.486], [849.857,790.136,0.186],
  [846.54,794.082,-0.117], [854.321,795.046,-1.43],
  [854.432,809.754,0.15], [860.971,799.762,0.144],
  [973.506,987.365,-0.394],
].map(([x, z, a], i) => ({ x, z, i, frame: axes(x, z, a), seats: [] }));

function tableSeat(x, z, y) {
  for (const table of tables) {
    if (Math.abs(x - table.x) > 2 || Math.abs(z - table.z) > 2) continue;
    const { frame, seats } = table;
    const [u, v] = frame.local(x, z);
    const du = Math.abs(u) - 0.568;
    const dv = Math.abs(v) - 1.283;
    if (du * du + dv * dv > 0.42 ** 2) continue;
    const slot = (u > 0 ? 1 : 0) + (v > 0 ? 2 : 0);
    if (!seats[slot]) {
      const side = v > 0 ? 1 : -1;
      const position = u > 0 ? 0.568 : -0.568;
      const [a, b] = frame.point(position, 0.69 * side);
      const approach = frame.point(position, 1.283 * side);
      seats[slot] = {
        id: "picnic/" + (table.i * 4 + slot),
        x: a,
        z: b,
        y: parkGrade(a, b) + 0.454,
        angle: frame.angle + (side > 0 ? Math.PI : 0),
        approach: [...approach, parkGrade(...approach)],
      };
    }
    if (Math.abs(y - seats[slot].approach[2]) < 0.25) return seats[slot];
  }
}

export function picnicSeatNear(x, z, y) {
  if (x > 971 && x < 976 && z > 985 && z < 990) return tableSeat(x, z, y);
  if (x < 822 || x > 863 || z < 751 || z > 839) return;
  if (z < 812) return tableSeat(x, z, y);
  if (x > 824 || z < 832) return;
  for (const seat of swings) {
    const [a, b, h] = seat.approach;
    if (Math.abs(y - h) < 0.28 && (x - a) ** 2 + (z - b) ** 2 < 0.49 ** 2)
      return seat;
  }
}
