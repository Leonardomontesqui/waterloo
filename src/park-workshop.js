import { axes } from "./plan.js";
import { planWalls } from "./plan-walk.js";

const frame = axes(882.67, 839.43, 0.142);
const { point, local, door } = frame;
const floor = 2.029,
  turn = Math.PI / 2;

export const potteryDoors = [
  ["Waterloo Potters’ Workshop", -7.96, -3.837, -turn, 1.298],
  ["Veranda", 8.829, 3.352, turn, 1.218],
].map(([name, u, v, angle, width]) => ({
  ...door("FARM", u, v, angle, width, floor),
  name,
  single: true,
  clear: width - 0.078,
  hinge: -1,
  swing: angle > 0 ? -1 : undefined,
}));

function room(x, z) {
  if (x < 873 || x > 895 || z < 831 || z > 849) return;
  const [u, v] = local(x, z);
  if (v < -6.068 || v > 7.737) return;
  if (v < -1.642) {
    if (u >= -7.96 && u <= 8.829) return 4.112;
  } else if (u >= -2.39 && (u <= 8.829 || (v > -1.061 && u <= 10.81)))
    return u > 8.55 ? 4.012 : 4.55;
}

export function workshopLevel(x, z) {
  if (room(x, z) !== undefined) return floor;
}
export function workshopCeiling(x, z, y) {
  if (y > floor - 0.37) return room(x, z);
}

const wheels = [2.611, 4.432, 6.232];
const stools = [4.634, 6.045];
const tables = [
  [-11.762, 2.42, 1.994, [1.993, 1.992], [1.993, 1.993]],
  [-1.688, 14.59, 1.205, [1.44, 1.373], [0.93, 0.922]],
];
const seats = [];
function seat(u, v, angle, height, stand) {
  const [x, z] = point(u, v);
  seats.push({
    id: "FARM/" + seats.length,
    x,
    z,
    y: height,
    angle: frame.angle + angle,
    approach: [
      ...point(u - 0.592 * Math.sin(angle), v - 0.592 * Math.cos(angle)),
      stand,
    ],
  });
}
for (const v of wheels) seat(-0.469, v, -turn, floor + 0.453, floor);
for (const u of stools) seat(u, 4.71, Math.PI, floor + 0.453, floor);
for (const [u, v, h, n, s] of tables)
  for (const [i, x] of [u - 0.54, u + 0.54].entries()) {
    seat(x, v - 0.707, 0, h + 0.464, n[i]);
    seat(x, v + 0.707, Math.PI, h + 0.464, s[i]);
  }

export function workshopSeatNear(x, z, y) {
  if (x < 869 || x > 891 || z < 840 || z > 857) return;
  let closest,
    range = 0.56 ** 2;
  for (const s of seats) {
    const [a, b, h] = s.approach;
    if (Math.abs(y - h) > 0.32) continue;
    const d = (x - a) ** 2 + (z - b) ** 2;
    if (d < range) {
      range = d;
      closest = s;
    }
  }
  return closest;
}

export function potteryWorkshop(b) {
  // prettier-ignore
  planWalls(b.walls, [
    [0.76, 6.78, 0.104, 1, [
      [-7.96,-4.49, -7.96,-6.068, 5.51,-6.068, 5.51,-8.19, 8.66,-8.19, 8.66,-6.068, 8.829,-6.068, 8.829,2.742],
      [8.829,3.961, 8.829,7.737, -2.39,7.737, -2.39,-1.642, -7.96,-1.642, -7.96,-3.188],
    ]],
    [1.351, 4.79, 0.103, 1, [
      [-2.39,-1.642, -0.518,-1.642], [1.283,-1.642, 4.441,-1.642], [6.187,-1.642, 8.829,-1.642],
      [2.23,2.685, 2.23,7.737],
    ]],
    [-1.79, 2.76, 0.251, 1, [
      [10.65,-8.99, 10.65,-1.054], [10.65,7.856, 10.65,18.94],
    ]],
    [-1.47, 1.984, 0.112, 1, [
      [8.827,-1.062, 10.85,-1.062, 10.85,7.87, 8.827,7.87],
    ]],
    [1.36, 3.75, 0.091, 1, [
      [8.823,-1.061, 10.813,-1.061], [8.823,7.844, 10.813,7.844],
    ]],
    [1.407, 3.318, 0.087, 0, [[10.804,-1.061, 10.804,7.869]]],
    [1.603, 3.08, 0.346, 0, [
      [-6.391,-2.148, -3.526,-2.148], [8.262,-4.758, 8.262,-2.561],
      [8.264,6.144, 8.264,7.29], [-1.719,0.083, -1.037,0.083],
    ]],
    [1.637, 3.131, 0.421, 0, [[1.692,-3.744, 4.708,-3.744]]],
    [1.463, 3.99, 0.26, 1, [[4.347,-5.653, 8.014,-5.653]]],
    [1.412, 3.074, 0.589, 0, [[4.274,3.688, 6.47,3.688]]],
    [1.382, 2.972, 0.294, 0, wheels.map(v => [-1.197,v, -0.568,v])],
    [1.405, 2.776, 0.204, 0, stools.map(x=>[x,4.71, x,4.71])],
    ...tables.map(([u,v,h]) => [h-0.87,h+1.09,0.13,0,[
      [u-0.99,v-0.71, u+0.99,v-0.71, u+0.99,v+0.71, u-0.99,v+0.71, u-0.99,v-0.71],
    ]]),
  ],point);
  const [x, z] = point(5.372, 2.648);
  b.actions.push({
    building: "FARM",
    name: "Study pottery",
    x,
    z,
    y: floor,
    reach: 1.07,
  });
}
