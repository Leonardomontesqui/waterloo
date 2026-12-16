import { CubicBezierCurve3, Vector3 } from "three";
import { square, willis, streetTrack } from "./ion-uptown.js";
import {
  displacement,
  cruise,
  halfLength,
  parkDwell,
  trackSampler,
} from "./rail.js";

// These are the control points for the rail heads in the street meshes.
// Each line starts at the end of the Silver Lake curve. Pairs are straight
// runs. Two control points and a final pair describe a cubic turn. The
// station centres are exact samples, so the sills land on the black bands.
const caroline = [
  [1010.97209, 1337.6636],
  [1022.02255, 1347.95424, 1030.91846, 1357.95583, 1031.67271, 1368.62921],
  [willis.x, willis.z],
  [1058.31846, 1745.69273],
  [1059.48156, 1762.15168, 1063.08187, 1779.24673, 1070.45, 1795.12],
  [1090.65972, 1838.65811],
  [1109.4295, 1879.09413, 1130.43796, 1926.19789, 1156.868, 1983.7381],
  [1162.84523, 1996.75098, 1177.93495, 2001.97244, 1191.0211, 1996.1083],
  [1239.9739, 1974.168],
  [1253.3247, 1968.18527, 1268.05912, 1973.79872, 1273.9452, 1986.4792],
];
const king = [
  [1029.59912, 1346.12787],
  [1038.96639, 1354.85106, 1053.96983, 1368.29253, 1061.6602, 1375.1444],
  [1074.20372, 1386.32027, 1086.33501, 1399.37986, 1097.6693, 1406.8961],
  [1111.83717, 1416.2914, 1127.78044, 1422.82533, 1143.94095, 1427.41639],
  [square.x, square.z],
  [1227.44056, 1451.13788],
  [1243.79346, 1455.78359, 1251.69819, 1468.38054, 1247.7586, 1482.9611],
  [1185.5897, 1713.0043],
  [1179.04111, 1737.24086, 1173.9342, 1749.53375, 1186.86, 1777.38],
  [1206.64868, 1820.01107],
  [1224.24798, 1857.92551, 1239.29559, 1890.89138, 1254.0117, 1924.5117],
  [1267.96594, 1956.39146, 1272.17324, 1967.86501, 1279.5961, 1983.8562],
];

export function streetLine(base, south) {
  const points = [base.sample(base.length)],
    distances = [base.length];
  const station = south ? willis : square;
  let length = base.length,
    uptown;
  const add = (point) => {
    const previous = points.at(-1);
    length += previous.distanceTo(point);
    distances.push(length);
    points.push(point);
  };
  for (const row of south ? caroline : king) {
    const p = points.at(-1);
    if (row.length === 2) {
      // The paved sections are level. Only the first 32 m of ballast
      // need height samples to match the fall from the park grade.
      const [x, z] = row;
      const end = new Vector3(x, streetTrack, z);
      if (points.length === 1) {
        const span = Math.hypot(x - p.x, z - p.z);
        for (let i = 1; i <= 32; i++) {
          const q = new Vector3().lerpVectors(p, end, i / span);
          const t = i / 32;
          q.y = streetTrack * t * t * (3 - 2 * t);
          add(q);
        }
      }
      add(end);
      if (x === station.x && z === station.z) uptown = length;
    } else {
      const [a, b, c, d, x, z] = row;
      const bend = new CubicBezierCurve3(
        p,
        new Vector3(a, streetTrack, b),
        new Vector3(c, streetTrack, d),
        new Vector3(x, streetTrack, z),
      );
      const n = Math.ceil(6 * bend.getLength());
      for (let i = 1; i <= n; i++) add(bend.getPoint(i / n));
    }
  }
  const sample = trackSampler(points, distances);
  return {
    ...base,
    length,
    uptown,
    junction: base.length,
    sample(d, out) {
      return d <= base.length ? base.sample(d, out) : sample(d, out);
    },
  };
}

export const uptownDwell = 25;

export function streetRun(line, south, parkTime, end) {
  // June 2026 trips 168 and 299 take 170 and 140 s respectively
  // between the platforms. Keep campus timings through the park gates.
  const departure = parkTime + parkDwell / 2;
  const time = departure + (south ? 170 : 140) + uptownDwell / 2;
  const leave = time + uptownDwell / 2;
  const start = departure + 22;
  // Each row fixes time, distance and speed at a point along the track.
  const stops = [
    [start, line.park + displacement(start - parkTime, parkDwell), cruise],
    // Ease through the sharper Caroline switch and the Erb road crossing.
    [departure + (south ? 112 : 96), line.junction + 32, south ? 4.2 : 6.5],
    [
      departure + (south ? 127 : 108),
      line.junction + (south ? 96 : 116),
      south ? 4.2 : 6.2,
    ],
    [time - uptownDwell / 2, line.uptown, 0],
    [leave, line.uptown, 0],
  ];
  // Northbound reads these points in reverse, slowing into the King curve.
  // The city service picks up these final speeds on the Allen approach.
  if (south) {
    stops.push([leave + 12.5, line.uptown + 65.625, 10.5]);
    stops.push([leave + 38, line.uptown + 333.375, 10.5]);
    stops.push([end, line.uptown + 403, 4.2]);
  } else {
    stops.push([leave + 10, line.uptown + 28, 4.7]);
    stops.push([leave + 23, line.uptown + 84, 4.1]);
    stops.push([leave + 32, line.uptown + 149.25, 10.4]);
    stops.push([leave + 46, line.uptown + 294.85, 10.4]);
    stops.push([leave + 52, line.uptown + 350.05, 8]);
    stops.push([leave + 58, line.uptown + 404.65, 10.2]);
    stops.push([leave + 70, line.uptown + 527.05, 10.2]);
    stops.push([end, line.length - halfLength - 0.5, 6.2]);
  }
  // Interpolate distance with the specified velocities and zero
  // acceleration at each join. The timetable is independent of FPS.
  function distance(phase) {
    let i = 1;
    while (i < stops.length - 1 && phase > stops[i][0]) i++;
    const [from, a, u] = stops[i - 1],
      [to, b, v] = stops[i];
    const span = to - from,
      t = (phase - from) / span;
    const eased = t * t * t * (1 - t / 2);
    const correction = t * t * t * (10 + t * (6 * t - 15));
    return (
      a +
      span * (u * t + (v - u) * eased) +
      (b - a - (span * (u + v)) / 2) * correction
    );
  }
  return { start, time, distance };
}
