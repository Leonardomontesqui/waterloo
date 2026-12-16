import { atBoardwalk, boardwalkAngle, onBoardwalk } from "./boardwalk-plan.js";
import { onPlan } from "./plan.js";

export const apron = 0.038;
export const splash = [-38.75, -0.91, 8.84];
export const lawns = [
  [-42.02, -22.37, 6.99],
  [-41.83, 20.9, 6.98],
];

// The eastern edge is the back of the sidewalk around the transit circle.
// The other three approaches meet the retained parking-lot paths.
export const plaza = [
  [-11.72, -21.01],
  [-26.833, -21.046],
  [-26.904, -40.108],
  [-31.91, -40.108],
  [-31.91, -35.79],
  [-46.4, -35.79],
  [-49.28, -38.31],
  [-50.68708, -35.65592],
  [-52.84681, -36.07491],
  [-62.61, -19.1],
  [-63.04, -16.96],
  [-63.04, -2.56],
  [-64.55117, -2.56],
  [-64.59785, 0.12],
  [-63.04, 0.12],
  [-63.04, 15.41],
  [-62.58, 17.53],
  [-52.54354, 33.42916],
  [-50.34754, 33.29659],
  [-47, 31.2],
  [-45.11, 30.94],
  [-32.04, 30.94],
  [-31.81, 47.006],
  [-25.989, 47.062],
  [-25.882, 21.311],
  [-11.36, 21.44],
  [-14.44, 16.04],
  [-18.44, 13.26],
  [-21.31, 6.25],
  [-21.99, -1.07],
  [-20.38, -9.81],
  [-15.04, -15.36],
];
export const aisle = [
  [-70.87757, -2.28998],
  [-71.36228, -0.14404],
  [-69.09854, 0.12],
  [-69.05186, -2.56],
];

export function boardwalkPlazaTile(key, data) {
  if (key !== "-8_6" && key !== "-8_7") return data;
  const north = key === "-8_6";
  const point = (x, z) => onBoardwalk(x / 10 - 3200, z / 10 + (north ? 2400 : 2800));
  const areas = data.a.filter(([kind, x, z]) => {
    if (kind !== 2) return true;
    const [u, v] = point(x, z);
    return u < -50 || u > -34 || Math.abs(v) > 31;
  });
  const paths = [];
  for (const row of data.r) {
    if (row[0] !== 7) {
      paths.push(row);
      continue;
    }
    const [u, v] = point(row[1], row[2]);
    if (north && row[1] === 1871 && row[2] === 3532) paths.push(row.slice(0, -2));
    else if (!north && row[1] === 1479 && row[2] === 54 && row.length > 5) paths.push([7, ...row.slice(-4)]);
    else if (u < -71.2 || u > -16 || v < -36 || v > 41) paths.push(row);
  }
  return { ...data, a: areas, r: paths };
}

export function boardwalkPlazaLevel(x, z) {
  if (x < -3063 || x > -2995 || z < 2776 || z > 2869) return;
  const [u, v] = onBoardwalk(x, z);
  if (onPlan(u, v, plaza) || onPlan(u, v, aisle)) return apron;
}

export function radial(angle, radius, origin = splash) {
  return [origin[0] + Math.cos(angle) * radius, origin[1] + Math.sin(angle) * radius];
}

export const chairs = [];
export const parasols = [
  [-46.58, -12.28, -0.02],
  [-49.12, -9.74, 0.03],
  [-49.03, 7.47, 0.045],
  [-46.59, 10.14, -0.026],
];
for (const sign of [-1, 1]) {
  for (let i = -4; i <= 4; i++) {
    if (!i) continue;
    const a = (sign * Math.PI) / 2 + (i - Math.sign(i) * 0.5) * 0.087;
    chairs.push([...radial(a, 11.79), a]);
  }
}

export function boardwalkPlazaSeat(x, z, y) {
  if (x < -3044 || x > -3016 || z < 2807 || z > 2839 || Math.abs(y - apron) > 0.16) return;
  const [u, v] = onBoardwalk(x, z);
  for (let i = 0; i < chairs.length; i++) {
    const [a, b, angle] = chairs[i];
    const du = u - a,
      dv = v - b;
    const front = -du * Math.cos(angle) - dv * Math.sin(angle);
    if (front < 0.54 || front > 1.27 || Math.abs(du * Math.sin(angle) - dv * Math.cos(angle)) > 0.48) continue;
    const [sx, sz] = atBoardwalk(a, b);
    return {
      id: "Boardwalk/Circle/" + i,
      x: sx,
      y: apron + 0.446,
      z: sz,
      angle: boardwalkAngle - angle - Math.PI / 2,
      approach: [x, z, y],
    };
  }
  for (const [i, [a, b, rotation]] of parasols.entries()) {
    const r = Math.hypot(u - a, v - b);
    if (r < 1.07 || r > 1.692) continue;
    const k = Math.round(((Math.atan2(v - b, u - a) - rotation) * 2) / Math.PI);
    const angle = (k * Math.PI) / 2 + rotation;
    const p = radial(angle, 0.852, [a, b]);
    if (Math.hypot(u - p[0], v - p[1]) > 0.856) continue;
    const [sx, sz] = atBoardwalk(...p);
    return {
      id: "Boardwalk/Tables/" + i + "/" + ((k + 4) % 4),
      x: sx,
      y: apron + 0.444,
      z: sz,
      angle: boardwalkAngle - angle - Math.PI / 2,
      approach: [x, z, y],
    };
  }
}

const trees = [
  [-25.3, -10.38, 0.74],
  [-23.48, -10.18, 0.72],
  [-24.34, -7.53, 0.74],
  [-25.14, 6.93, 0.71],
  [-23.52, 7.77, 0.67],
  [-25.31, 9.26, 0.76],
  [-54.18, -24.26, 0.79],
  [-52.29, -28.6, 0.77],
  [-54.66, 21.34, 0.77],
  [-51.68, 26.52, 0.74],
];

export function boardwalkPlazaPlanting(spots, limit) {
  for (const [u, v, size] of trees) {
    if (spots.length >= limit) return;
    spots.push([...atBoardwalk(u, v), size, false]);
  }
}
