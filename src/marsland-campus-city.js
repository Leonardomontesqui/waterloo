import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";

export const marslandSite = axes(2510.9, -243.6, 0.1125);
export const marslandBay = (i) => 19.27 + 2.768 * i;

// The two segments of the generated east sidewalk meet at the driveway.
export function walkEdge(v) {
  return v < 16.94 ? -14.10968 + (v - 16.89655) * 0.094965 : -14.10563 + (v - 16.95638) * 0.04018;
}

export const rearCurb = [
  [18.83, -9.61], [76.19, -10.01], [76.19, 1.86], [65.63, 1.86], [65.63, 8.06], [59.99, 8.06], [59.99, 14.09],
  [56.67, 14.09], [50.97, 19.82], [45.29, 19.82], [45.29, 21.27], [43.36, 21.27],
  [43.36, 25.55], [17.82, 25.55], [17.82, 20.97],
];

const court = [3];
for (const [u, v] of [
  [walkEdge(12.75) - 0.00025, 12.75], [11.24, 12.75], [12.56, 12.22], [13.2, 10.89], [13.2, 6.6],
  [14.28, 2.01], [14.28, -1.52], [18.83, -1.52], ...rearCurb,
  [17.3, 20.26], [16.62, 20.06],
  [-2.42, 20.06], [-3.47, 20.5], [-3.94, 21.55], [-3.94, 25.95], [-8.13, 25.95],
  [-8.13, 21.79], [-8.72, 20.72], [-9.74, 20.21], [-12.44, 20.21], [walkEdge(21.2) - 0.00025, 21.2],
  [-14.10588, 16.95638], [-14.19, 16.959], [-14.19, 16.9], [-14.10993, 16.89655],
]) {
  const [x, z] = marslandSite.point(u, v);
  court.push((x - 2400) * 10, (z + 400) * 10);
}

export function marslandCampusTile(key, data) {
  if (key !== "6_-1") return data;
  const r = data.r.filter((row) => {
    const id = wayID(row);
    return id !== 3820824503 && id !== 2540064487;
  });
  const a = data.a.map((row) => wayID(row) === 3104656659 ? court : row);
  return { ...data, r, a };
}

export function marslandCampusLot(x, z) {
  if (x < 2489 || x > 2593 || z < -264 || z > -206) return false;
  const [u, v] = marslandSite.local(x, z);
  if (u < -19.73 || u > 77.11 || v < -11.12) return false;
  return v < (u < 16 ? 36.78 : u < 44 ? 26.58 : u < 60 ? 21.44 : 9.44);
}

export function marslandCampusParking(colors) {
  const groups = [0, 1].map((type) => ({ type, poses: [] }));
  for (const [i, [lane, bay]] of [[0, 4], [0, 8], [0, 9], [1, 5], [1, 15]].entries()) {
    const [x, z] = marslandSite.point(marslandBay(bay + 0.5), lane ? 5.32 : -6.73);
    const angle = marslandSite.angle + (i % 3 === 1 ? Math.PI : 0);
    groups[i % 2].poses.push([Math.fround(x), Math.fround(z), angle, 1, colors[(i * 5 + 2) % colors.length]]);
  }
  return groups;
}
