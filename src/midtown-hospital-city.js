import { axes } from "./plan.js";
import { wayID } from "./city-plan.js";

export const hospitalStreet = axes(1602.72, 2484.5, 0.68458);

// Retire just the drive-throughs, footways and parking patches inside
// the hospital lot. The south garage lane continues beyond the forecourt.
const lotWays = new Set([
  2944519855, 2467252143, 3666555591, 2698770623, 2913928599, 698379175,
  673970723, 3455640063, 1339311367, 1822022371, 1488522627, 2542301355,
  2688849967, 1802670075, 3152551419, 4007311083, 2203109831, 2330913495,
  53433499, 1596165875, 308169931, 1237418823, 529032555, 1544099207,
  3917713339, 1656395611, 1159812667, 2316341159, 1408580743, 264181755,
  3533943027, 3600949651, 3586916783, 2081293895, 871923871, 2959128711,
  51619007, 86515271, 557437327, 3889165951, 2927055987, 2477378955, 566178151,
  785954059, 1137194499, 3892707107, 586894455, 2902187123, 2458090495,
  2809929155, 3612095043,
]);
const patches = new Set([
  160968983, 2083978367, 2744000343, 879557187, 3025635439, 3388927219,
  2914511727,
]);

export function midtownHospitalTile(key, data) {
  if (key !== "3_6" && key !== "4_6") return data;
  const r = [];
  for (const row of data.r) {
    const id = wayID(row);
    if (lotWays.has(id)) continue;
    if (id === 4182848911) {
      r.push(row.slice(0, 5));
    } else if (id === 3558950695) {
      const [x, z] = hospitalStreet.point(-106, 177);
      r.push([5, (x - 1600) * 10, (z - 2400) * 10, ...row.slice(-2)]);
    } else r.push(row);
  }
  return { ...data, r, a: data.a.filter((row) => !patches.has(wayID(row))) };
}

export function midtownHospitalLot(x, z) {
  if (x < 1465 || x > 1715 || z < 2444 || z > 2700) return false;
  const [r, s] = hospitalStreet.local(x, z);
  return r < -11.95 && r > -125 && s > -56 && s < 179;
}

export function midtownPlanting(spots, limit) {
  for (const [r, s, size] of [
    [-91, 133, 1.03],
    [-85, 149, 1.08],
    [-74, 149.6, 0.9],
    [-94.8, 151.5, 0.78],
    [-53, 116.42, 1.18],
    [-43.8, 126.4, 0.94],
    [-40.7, 115.07, 0.71],
    [-41, 139.7, 0.62],
    [-117.6, 105.2, 0.68],
  ]) {
    if (spots.length >= limit) break;
    spots.push([...hospitalStreet.point(r, s), size]);
  }
}

// Bay centres and the progression along each parking row in the King frame.
export const hospitalRows = [
  [-31.5, -35, 0, 2.77, 23],
  [-16.4, -34.5, 0, 2.77, 23],
  [-28.95, 114.7, 0, 2.77, 9],
  [-16.1, 114.7, 0, 2.77, 9],
  [-88.2, 119.65, 2.66, 2.77, 12],
];

export function midtownParking(colors) {
  const batches = [0, 1].map((type) => ({ type, poses: [] }));
  let seed = 835;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (const [r, s, dx, dz, count] of hospitalRows) {
    for (let i = 0; i < count; i++) {
      if (next() > (dx ? 0.82 : 0.59)) continue;
      const [x, z] = hospitalStreet.point(
        r + i * dx + next() * 0.22 - 0.11,
        s + i * dz,
      );
      const yaw =
        hospitalStreet.angle + ((next() < 0.5 ? -1 : 1) * Math.PI) / 2;
      const paint = colors[Math.floor(next() * colors.length)];
      batches[next() < 0.32 ? 1 : 0].poses.push([
        Math.fround(x),
        Math.fround(z),
        yaw,
        1,
        paint,
      ]);
    }
  }
  return batches;
}
