import { axes } from "./plan.js";

export const coraRows = [axes(-126.63, -974.37, -0.007), axes(-126.88, -933.73, -0.007)];
export const coraBay = i => (i - 11) * 2.78;

export function coraLot(x, z) {
  if (x < -159 || x > -4 || z < -1066 || z > -924) return false;
  if (x > -100 && z > -1065 && z < -1003) return true;
  if (x > -13 && z >= -1003 && z < -996) return true;
  if (x > -49 && z >= -1003 && z < -997) return true;
  return x < -94 && (Math.abs(z + 974.37) < 8.85 || Math.abs(z + 933.73) < 8.85);
}

export function coraParking(colors) {
  const groups = [0, 1].map(type => ({ type, poses: [] }));
  function add([x, z], angle, n) {
    groups[n % 2].poses.push([Math.fround(x), Math.fround(z), angle, 1, colors[(5 * n + 4) % colors.length]]);
  }
  for (const [n, row, i, side] of [
    [0, 0, 2, -1], [1, 0, 5, 1], [2, 0, 10, 1], [3, 0, 14, -1], [4, 0, 19, -1],
    [5, 1, 7, -1], [6, 1, 13, 1], [7, 1, 20, 1],
  ]) {
    const frame = coraRows[row];
    add(frame.point(coraBay(i + 0.5), side * 4.84), frame.angle + (side === 1 ? Math.PI : 0), n);
  }
  add([-21.92, -1000.1], Math.PI, 8);
  add([-16.57, -1000.1], 0, 9);
  return groups;
}
