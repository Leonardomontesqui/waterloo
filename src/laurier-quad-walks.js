import { smoothstep } from "./ease.js";
import { delta } from "./motion.js";
import { fnccDoors } from "./fred-nichols.js";
import { diningDoors } from "./laurier-dining.js";
import { lazaridisWalks } from "./lazaridis-walks.js";

const sill = (door, offset = 0) => [door.x, door.z + offset];
const front = sill(diningDoors[0]),
  north = sill(diningDoors[1]);
const centre = sill(fnccDoors[0], -1.14),
  south = sill(fnccDoors[0], 1.14);
const terrace = sill(fnccDoors[1], -1.14);
const doors = new Set([front, north, centre, south, terrace]);

const walks = [
  ...lazaridisWalks(doors),
  {
    counter: Math.PI,
    points: [
      [1257, 239.05],
      [1264.55, 239.06],
      [1265.83, 240.78],
      [1266.076, 243],
      front,
      [1266.076, 247.6],
      [1266.84, 250.3],
      [1270, 251.4],
      [1274.2, 252.05],
      [1295.5, 252.02],
      [1300, 252],
      [1304.72, 251.8],
    ],
  },
  {
    points: [
      [1264.32, 233.82],
      [1266, 233.82],
      [1266.076, 243],
      front,
      [1266.076, 247.6],
      [1267.1, 251.35],
      [1267.6, 255.4],
      [1270.65, 259.4],
      [1272, 263.9],
      [1272.4, 268],
      [1271.2, 274],
      [1272, 282],
      [1271.15, 288.3],
      [1266.1, 288.9],
      [1261.85, 289.38],
      [1260.9, 291.35],
      [1250, 291.3],
      [1245, 290.895],
      centre,
      [1238.9, 290.895],
    ],
  },
  {
    points: [
      [1274.8, 289.05],
      [1271.58, 287],
      [1270.88, 275.2],
      [1271.6, 267.6],
      [1275.4, 263.2],
      [1280, 260.4],
      [1286.72, 260.55],
      [1292, 260.54],
      [1297, 264.46],
      [1300.85, 268.5],
      [1301.04, 281.56],
      [1300.96, 286.52],
      [1299.95, 288.62],
      [1296, 289.05],
    ],
  },
  {
    drink: true,
    points: [
      [1236.52, 315.05],
      [1236.5, 312],
      [1236.5, 306],
      [1237.2, 303.75],
      [1241.3, 303.49],
      [1248.35, 303.54],
      [1249.78, 302.912],
      terrace,
      [1253.43, 302.912],
      [1255, 301.92],
      [1255.05, 297.98],
      [1255.47, 297.18],
      [1255.84, 296.77],
      [1256.38, 295.72],
      [1260.36, 294.77],
      [1261.26, 290.59],
      [1261.68, 289.78],
      [1265.9, 288.7],
      [1270.4, 288.8],
      [1272, 286],
      [1278.3, 284],
      [1282.5, 282.88],
      [1289, 283.7],
    ],
  },
  {
    counter: 0,
    points: [
      [1221.3, 315.2],
      [1222.27, 314.4],
      [1222.27, 303.26],
      [1224.1, 301.45],
      [1235.5, 301.15],
      [1237.93, 301],
      [1238.38, 298.69],
      [1238.39, 296.15],
      [1240.41, 294.61],
      [1241.3, 293.175],
      south,
      [1252.95, 293.175],
      [1255, 291.95],
      [1258.82, 291.55],
      [1261, 291.21],
      [1262, 289.43],
      [1265.14, 288.7],
      [1267, 288.1],
    ],
  },
  {
    counter: Math.PI,
    points: [
      [1261.07, 239.09],
      [1262.69, 239.025],
      [1264.58, 236.15],
      [1264.9, 230.27],
      [1266, 228.67],
      [1275.72, 228.66],
      [1277.5, 227.8],
      [1277.61, 218],
      [1277.43, 207.6],
      north,
      [1277.43, 197.2],
    ],
  },
  {
    h: 4.177,
    points: [
      [1220.58, 317.11],
      [1220.39, 315.8],
      [1219.87, 307.4],
      [1220.41, 304.15],
      [1221.29, 303.07],
      [1226.07, 303],
      [1227.17, 302.64],
      [1227.21, 300.02],
      [1225.4, 298.33],
      [1217, 298.39],
      [1203, 298.28],
      [1196.4, 298.05],
      [1196.35, 300.64],
    ],
  },
  {
    h: 4.177,
    points: [
      [1206.75, 303.86],
      [1206.75, 299.7],
      [1209.98, 298.8],
      [1224, 298.75],
      [1226, 299.07],
      [1228.7, 299.33],
      [1231.76, 299.1],
      [1235.6, 295.8],
      [1238.58, 292.76],
    ],
  },
  {
    drink: true,
    points: [
      [1231.17, 315.22],
      [1230.87, 314],
      [1230.87, 303.97],
      [1228.7, 301.88],
      [1215.84, 301.84],
      [1209.03, 302.12],
      [1209.22, 305.53],
      [1209.14, 315.18],
    ],
  },
  {
    h: 4.162,
    points: [
      [1232.26, 242.42],
      [1232.26, 237.5],
      [1241.3, 237.5],
      [1245.35, 237.5],
      [1246.54, 235.2],
      [1246.64, 228.2],
      [1268.9, 228.03],
    ],
  },
];

for (const walk of walks) {
  walk.gates = walk.points.filter((p) => doors.has(p));
  walk.back = walk.points.slice().reverse();
}

function distance([x, z], p) {
  return (x - p.x) ** 2 + (z - p.z) ** 2;
}

export function quadWalks(player) {
  if (player.x < 1150 || player.x > 1350 || player.z < 38 || player.z > 360)
    return [];
  const choices = [];
  for (const route of walks) {
    let near = Infinity,
      far = 0;
    for (const point of route.points) {
      const d = distance(point, player);
      near = Math.min(near, d);
      far = Math.max(far, d);
    }
    if (near > 48 ** 2 || far > 91 ** 2) continue;
    choices.push({
      route,
      score: near + 9 * ((player.y ?? 0) - (route.h ?? 0)) ** 2,
    });
  }
  return choices.sort((a, b) => a.score - b.score);
}

export function quadLane(route, stature, player, journey, openDoor) {
  const pace = (1.22 + Math.random() * 0.32) * stature;
  let out = Math.random() < 0.5;
  const leg = (from = 0) =>
    journey(out ? route.points : route.back, pace, {
      from,
      rest: from === 0,
      stop: true,
    });
  let walk = leg();
  for (let i = 0; i < 5; i++) {
    walk = leg(walk.length * Math.random());
    const at = walk.at();
    if (
      Math.hypot(player.x - at.x, player.z - at.z) > 4 &&
      !route.gates.some((gate) => distance(gate, at) < 2 ** 2)
    )
      break;
    if (i === 4) return;
  }
  let wait = 0,
    heading = 0,
    face = 0,
    pause = 0,
    handle = 0;
  return {
    quad: true,
    coffee: true,
    bag: Math.random() < 0.7 ? Math.floor(Math.random() * 6) : -1,
    get cup() {
      return !!route.drink && out;
    },
    h: route.h ?? 0,
    pace,
    step(dt) {
      if (!walk.done) {
        walk.step(dt);
        handle = Math.max(0, handle - dt);
        if (route.gates.length && !handle) {
          const at = walk.at();
          if (route.gates.some((gate) => distance(gate, at) < 1.44 ** 2)) {
            openDoor(at);
            handle = 1.25;
          }
        }
        if (walk.done) {
          wait = pause = 3.4 + Math.random() * 4.5;
          heading = walk.at().angle;
          face = out ? heading : (route.counter ?? heading);
        }
        return;
      }
      wait -= dt;
      if (wait <= 0) {
        out = !out;
        walk = leg();
      }
    },
    at() {
      const at = walk.at();
      if (walk.done)
        at.angle =
          heading +
          delta(heading, face) * smoothstep((pause - wait) / 0.67) +
          delta(face, heading + Math.PI) * smoothstep(1 - wait / 0.88);
      at.stance = 0;
      return at;
    },
    keep(p, x, z) {
      const d = Math.hypot(p.x - x, p.z - z);
      if (d <= 0.14) return;
      p.x = x + ((p.x - x) * 0.14) / d;
      p.z = z + ((p.z - z) * 0.14) / d;
    },
  };
}
