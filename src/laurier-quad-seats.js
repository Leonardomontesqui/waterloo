import { fncc } from "./fred-nichols.js";
import { dining } from "./laurier-dining.js";
import { quad } from "./laurier-quad.js";
import { benchRuns } from "./laurier-quad-walls.js";
import { roomSeats } from "./room-seats.js";

const benches = benchRuns.map(([u, v, s, t]) => {
  const [x, z] = quad.point((u + s) / 2, (v + t) / 2);
  const angle = Math.atan2(v - t, s - u) + Math.PI;
  return { x, z, angle, sin: Math.sin(angle), cos: Math.cos(angle) };
});

function lawnBench(x, z, y) {
  if (Math.abs(y - 0.112) > 0.045) return;
  for (let i = 0; i < benches.length; i++) {
    const b = benches[i];
    const dx = x - b.x,
      dz = z - b.z;
    const front = dx * b.sin + dz * b.cos;
    const across = dx * b.cos - dz * b.sin;
    if (front < 0.49 || front > 1.17 || Math.abs(across) >= 1.08) continue;
    const spot = Math.round(across / 0.72);
    return {
      id: "WQD/" + i + "/" + (spot + 1),
      x: b.x + spot * 0.72 * b.cos,
      z: b.z - spot * 0.72 * b.sin,
      y: 0.601,
      angle: b.angle,
      approach: [x, z, y],
    };
  }
}

const terrace = [],
  concourse = [],
  middle = [],
  wilfs = [],
  hall = [],
  solarium = [];

function table(frame, chairs, top, u, v, half, depth) {
  for (const side of [-1, 1]) {
    for (const end of half ? [-1, 1] : [1]) {
      const [x, z] = frame.point(u + end * half, v + side * depth);
      chairs.push([x, z, top, side < 0 ? 0 : Math.PI, side !== end]);
    }
  }
}

for (const u of [
  -12.64, -8.68, -4.72, -0.76, 4.86, 8.82, 12.78, 19.02, 22.31, 25.6,
])
  for (const v of [2.791, 7.852])
    table(fncc, terrace, 0.564, u, v, 0.483, 0.817);
for (const u of [-12.412, -7.658, -2.902])
  for (const v of [-14.102, -10.449])
    table(fncc, terrace, 0.564, u, v, 0.614, 0.764);
for (const u of [-11.279, -6.732, -2.183, 2.365, 6.913])
  table(fncc, terrace, 0.564, u, -6.752, 0, 0.922);
for (const u of [-26.481, -20.816])
  for (const v of [-14.483, -10.446, -1.272, 3.345, 7.962]) {
    table(fncc, concourse, 4.647, u, v, 1.084, 0.933);
    middle.push(fncc.point(u, v - 0.933), fncc.point(u, v + 0.933));
  }
for (const u of [1.92, 5.138, 8.354, 11.571])
  for (const v of [2.017, 6.68, 11.371])
    table(fncc, wilfs, 4.722, u, v, 0.456, 0.867);

for (const u of [5.792, 8.732, 14.132, 17.786]) {
  for (const v of [-19.756, -16.623, -13.488, -9.411, -6.214, -3.091]) {
    if (u > 6 && (v === -16.623 || v === -6.214)) {
      for (let i = 0; i < 6; i++) {
        const a = 0.296 + (i * Math.PI) / 3;
        const [x, z] = dining.point(
          u + 1.009 * Math.sin(a),
          v + 1.009 * Math.cos(a),
        );
        hall.push([x, z, 0.637, a - Math.PI, true]);
      }
    } else {
      const small = u < 6 && (v === -19.756 || v === -3.091);
      table(dining, hall, 0.637, u, v, small ? 0 : 0.336, 0.672);
    }
  }
}
for (const u of [4.752, 7.918, 13.186])
  for (const v of [4.191, 7.645])
    table(dining, hall, 0.637, u, v, 0.336, 0.672);
for (const u of [-13.223, -10.182, -7.051, -3.796])
  for (const v of [12.535, 15.286])
    table(dining, hall, 0.637, u, v, 0.336, 0.672);
for (const u of [4.858, 8.163, 11.788])
  for (const v of [11.842, 15.143])
    table(dining, hall, 0.637, u, v, u === 8.163 ? 0.672 : 0.336, 0.672);
table(dining, solarium, 4.645, -32.993, 16.285, 2.451, 0.825);

const campusCentre = roomSeats(
  "FNCC",
  [
    ["Terrace", 1204.1, 286.2, 0.094, 1249.1, 315],
    ["Concourse", 1190, 286.8, 4.177, 1204, 315],
    ["Wilfs", 1210, 300.8, 4.192, 1236.8, 317.2],
  ],
  [...terrace, ...concourse, ...wilfs],
);
const diningHall = roomSeats(
  "WDH",
  [
    ["Hall", 1251, 205.9, 0.154, 1285.7, 245.1],
    ["Solarium", 1226.8, 239.9, 4.162, 1239.2, 249.6],
  ],
  [...hall, ...solarium],
);

export function quadSeatNear(x, z, y) {
  if (x < 1190 || x > 1305 || z < 205 || z > 318) return;
  if (z < 250) return diningHall(x, z, y);
  return x > 1260 ? lawnBench(x, z, y) : campusCentre(x, z, y);
}

export function foodCourtChairs(walls) {
  for (const seats of [terrace, concourse, middle]) {
    const base = seats === terrace ? 0.094 : 4.177;
    const layer = walls.between(base - 0.46, base + 0.916);
    for (const [x, z] of seats) layer.add([x, z], [x, z], 0.205, false);
  }
}
