import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";

export const harper = axes(-1783.804465, -1360.703873, 0.2248709443);

// The drop-off and parking aisles straddle the southern tile boundary.
const drives = new Set([
  290957355, 4161538287, 673201407, 4229093811, 523166147, 867225231, 2960008587, 1378799811, 2461127099,
  4128331551, 3186741815, 944782595, 1118628451, 863232675, 1807486695, 2791530547, 1347080683, 3262403087,
  2314269967, 3414058235,
]);
const lots = new Set([1400613743, 1613974663, 2335713699, 2601718079, 3642874951, 227114663, 2447570223]);

export function harperTile(key, data) {
  if (key !== "-5_-4" && key !== "-5_-3") return data;
  return {
    ...data,
    a: data.a.filter((row) => !lots.has(wayID(row))),
    r: data.r.filter((row) => !drives.has(wayID(row))),
  };
}

export function harperLot(x, z) {
  if (x < -1906 || x > -1667 || z < -1418 || z > -1148) return false;
  const [u, v] = harper.local(x, z);
  if (v > 177 || u > 67 || u < -111) return false;
  if (v > 72) return true;
  return v > -15 + u * 0.37 && u > -54 - v * 0.64;
}

export const harperBenches = [
  [-27.88, -7.39, -1], [-27.88, -3.73, -1], [-38.63, 76.99, 0], [-42.47, 76.99, 0],
  [-46.31, 76.99, 0], [10.12, 45.99, -1],
];

export function harperSeat(x, z, y) {
  if (x < -1833 || x > -1757 || z < -1372 || z > -1264 || Math.abs(y) > 0.15) return;
  const [u, v] = harper.local(x, z);
  for (let i = 0; i < harperBenches.length; i++) {
    const [a, b, side] = harperBenches[i];
    const front = side ? a - u : v - b;
    const along = side ? v - b : u - a;
    if (front < 0.57 || front > 1.26 || Math.abs(along) > 1.36) continue;
    const seat = Math.max(-1, Math.min(1, Math.round(along / 0.87)));
    const [sx, sz] = harper.point(a + (side ? 0 : seat * 0.87), b + (side ? seat * 0.87 : 0));
    return {
      id: "Harper/" + i + "/" + (seat + 1), x: sx, y: 0.474, z: sz,
      angle: harper.angle + side * Math.PI / 2, approach: [x, z, y],
    };
  }
}

export const harperRows = [
  [-94.5, -83, 96.1, 20], [-76.6, -65.1, 99.7, 18], [-59, -47.5, 99.7, 21],
  [-40.75, -35.2, 100.35, 20], [-29.64, -24.1, 100.35, 20], [-17.67, -6.17, 99.7, 20],
  [0.34, 5.94, 100.35, 21], [7.94, 13.54, 100.35, 21], [21.11, 32.61, 112.65, 17],
  [39.31, 50.81, 112.65, 17], [56.33, 61.93, 100.35, 22],
];

export function harperParking(colors) {
  const groups = [0, 1].map((type) => ({ type, poses: [] }));
  let n = 0;
  function park(u, v, angle) {
    const [x, z] = harper.point(u, v);
    const paint = colors[(n * 11 + Math.round(v)) % colors.length];
    groups[n++ % 2].poses.push([x, z, harper.angle + angle, 0.988, paint, 0.04]);
  }
  park(-65.09, 82.64, Math.PI);
  park(-62.27, 82.58, -0.014);
  park(-26.98, 82.69, 0.012);
  park(-12.57, 82.68, Math.PI);
  park(24.77, 62.96, -1.09);
  park(27.85, 69.41, -1.104);
  for (const [row, slots] of [
    [1, [1, 7]], [2, [0, 1, 9]], [3, [1, 3, 8, 11]], [4, [0, 2, 4, 8, 13]],
    [5, [1, 3, 4, 9]], [6, [1, 8]], [7, [3, 4]], [8, [0, 2]], [9, [4]],
  ]) {
    const [a, b, z] = harperRows[row];
    for (const i of slots) {
      const x = b - a > 7 && i % 3 !== 0 ? b - 2.86 : a + 2.82;
      park(x, z + (i + 0.5) * 2.77, (n % 3 === 1 ? -1 : 1) * 1.572 + Math.sin(n * 42) * 0.018);
    }
  }
  return groups;
}
