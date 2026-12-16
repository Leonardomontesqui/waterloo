import { axes } from "./plan.js";
import lot from "./northfield-lot.json" with { type: "json" };
import northland from "./northland-lot.json" with { type: "json" };

// Occupied stalls counted away from the entrance on each bank of a row.
const banks = [
  [0, -1, [1, 3, 8, 10, 12, 16, 21, 26, 30]],
  [0, 1, [9, 11, 15, 17, 19, 24, 28]],
  [1, -1, [0, 2, 3, 5, 8, 12, 14, 18]],
  [1, 1, [2, 4, 7, 8, 10, 11, 13, 17]],
  [2, -1, [0, 2, 3, 6, 7, 10]],
  [2, 1, [1, 4, 6, 9]],
  [3, -1, [0, 3, 7, 10, 14, 21, 24, 29]],
  [3, 1, [2, 6, 8, 9, 12, 15, 17, 22, 27, 31]],
  [4, -1, [3, 9]],
  [4, 1, [0, 3, 5, 7, 11]],
  [5, 1, [2, 4]],
  [6, -1, [0, 1]],
  [6, 1, [2, 5, 7, 9]],
  [7, -1, [0, 3]],
  [8, 1, [6, 9, 13, 15, 17, 20]],
  [9, -1, [4, 10]],
  [10, -1, [0, 4, 8]],
];

export function northfieldParking(colors) {
  const batches = [{ type: 0, poses: [] }, { type: 1, poses: [] }];
  const site = axes(...lot.frame);
  for (const [row, side, stalls] of banks) {
    const [u, v, end, count] = lot.rows[row];
    for (const i of stalls) {
      const width = (end - v) / count;
      const n = row * 73 + i * 17 + side + 1;
      const [x, z] = site.point(
        u + side * lot.depth / 2 + (n % 7 - 3) * 0.04,
        v + (i + 0.5) * width + (n % 5 - 2) * 0.03,
      );
      const angle = site.angle + (n % 3 ? -side : side) * Math.PI / 2;
      batches[n % 5 < 2 ? 1 : 0].poses.push([
        Math.fround(x), Math.fround(z), angle, 1, colors[n % colors.length],
      ]);
    }
  }
  return [...batches, ...northlandParking(site, colors)];
}

const occupied = [
  [2, 5, 6, 8, 9, 12, 14], [0, 1, 2, 5, 10, 12, 13], [1, 3, 9],
  [1, 2, 4, 6, 8, 9], [0, 2, 3, 4, 5], [2, 3, 5],
  [0, 2, 5, 8, 12], [0], [4, 7, 10], [3, 6, 8],
  [0], [1, 2, 3], [0, 2], [2, 5, 8], [1, 3, 4, 6, 10], [4], [], [1, 4],
];

function northlandParking(site, colors) {
  const batches = [{ type: 0, poses: [] }, { type: 1, poses: [] }];
  for (const [row, spaces] of occupied.entries()) {
    const [u, v, endU, endV, count, side] = northland.stalls[row];
    const along = v === endV;
    for (const i of spaces) {
      const n = row * 43 + i * 13 + 1;
      const fraction = (i + .5) / count;
      const depth = side * northland.depth / 2 + (n % 7 - 3) * .051;
      const [x, z] = site.point(
        u + (along ? fraction * (endU - u) : depth),
        v + (along ? depth : fraction * (endV - v)),
      );
      const angle = site.angle + (along ? 0 : Math.PI / 2) + ((n % 4 ? side : -side) > 0 ? Math.PI : 0);
      batches[n % 7 < 3 ? 1 : 0].poses.push([
        Math.fround(x), Math.fround(z), angle, 1, colors[n % colors.length],
      ]);
    }
  }
  return batches;
}
