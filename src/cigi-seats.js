import { cigi } from "./cigi-floor.js";

const seats = [];
function chair(u, v, angle, y, rear = false) {
  seats.push([u, v, angle, y, rear]);
}

for (const v of [-9.46, -7.74, -5.88, -4.24, 4.72, 6.46, 8.04, 9.8, 11.47])
  chair(-19.56, v, Math.PI / 2, 0.178);
for (const v of [-4.47, 0.23, 5.03]) {
  chair(10.47, v - 0.857, 0, 0.178, true);
  chair(10.47, v + 0.857, Math.PI, 0.178, true);
}
for (const v of [-14.52, -11.46, -8.43, 2.38, 5.38, 8.38, 11.38]) {
  for (const u of [17.921, 19.206]) {
    chair(u, v - 0.792, 0, 0.49, true);
    chair(u, v + 0.792, Math.PI, 0.49, true);
  }
}
for (const u of [-19.96, -12.49, -5.18]) {
  for (const x of [u + 0.733, u + 2.26, u + 3.781]) {
    chair(x, -22.32, 0, 0.49);
    chair(x, 23.15, Math.PI, 0.49);
  }
}
for (const v of [-13.25, -4.85, 4.97, 13.76])
  for (const z of [v + 0.678, v + 2.19, v + 3.704])
    chair(-24.99, z, Math.PI / 2, 0.49);

function auditorium(u, v, y) {
  const column = Math.round((u - 24.63) / 0.54);
  if (column < 0 || column > 24) return;
  const first = v < -7.74;
  const row = first
    ? Math.round((v + 11.24) / 1.069)
    : Math.round((v + 5.217) / 1.02);
  if (row < 0 || row > (first ? 2 : 6)) return;
  const z = first ? -10.71 + row * 1.069 : -4.707 + row * 1.02;
  const floor = 0.49 + (first ? 0 : (row + 1) * 0.156);
  if (z - v < 0.407 || z - v > 0.694 || Math.abs(y - floor) > 0.064) return;
  return [
    24.63 + column * 0.54,
    z,
    Math.PI,
    floor,
    (first ? row : row + 3) * 25 + column,
  ];
}

export function cigiSeatNear(x, z, y) {
  if (x < 912 || x > 980 || z < 1375 || z > 1426) return;
  const [u, v] = cigi.local(x, z);
  let target;
  if (u > 22.64 && u < 39.58 && v > -12.12 && v < 1.72) {
    target = auditorium(u, v, y);
  } else {
    let best = 1.215;
    for (let i = 0; i < seats.length; i++) {
      const [a, b, angle, floor, rear] = seats[i];
      if (Math.abs(y - floor) > 0.06) continue;
      const dx = u - a,
        dz = v - b;
      const d = dx * dx + dz * dz;
      if (d >= best) continue;
      const front = angle === 0 ? dz : angle === Math.PI ? -dz : dx;
      const across = angle === Math.PI / 2 ? dz : dx;
      if ((rear ? -front : front) < 0.464 || Math.abs(across) > 0.641) continue;
      best = d;
      target = [a, b, angle, floor, i + 250];
    }
  }
  if (!target) return;
  const [sx, sz] = cigi.point(target[0], target[1]);
  return {
    id: "CIGI/" + target[4],
    x: sx,
    z: sz,
    y: target[3] + (target[4] < 250 ? 0.451 : 0.448),
    angle: cigi.angle + target[2],
    approach: [x, z, y],
  };
}
