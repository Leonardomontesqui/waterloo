import { axes } from "./plan.js";

export const tobySite = axes(88.1, -965.6, -0.0064);
export const tobyBay = (i) => 74.66 + 2.732 * i;

export function tobyJenkinsLot(x, z) {
  return x > 34.25 && x < 155.3 && z > -991.83 && z < -934;
}

export function tobyJenkinsPlanting(spots, limit) {
  for (const [u, v, size] of [
    [-48.43, -19.52, 0.52], [-48.89, -11.88, 0.47], [-48.81, -3.92, 0.38],
    [-49.26, 4.54, 0.48], [26.28, 18.32, 0.38], [32.1, 18.74, 0.31], [36.2, 17.81, 0.42],
  ]) {
    if (spots.length >= limit) return;
    spots.push([...tobySite.point(u, v), size]);
  }
}

export function tobyJenkinsParking(colors) {
  const groups = [0, 1].map((type) => ({ type, poses: [] }));
  for (const [i, bay] of [1, 2, 7, 11, 15, 18].entries()) {
    const x = tobyBay(bay + 0.5), z = -937.09 - (x - 75) * 0.0018;
    const angle = i === 0 || i === 3 ? Math.PI : 0;
    groups[i % 2].poses.push([Math.fround(x), Math.fround(z), angle, 1, colors[(i * 5 + 3) % colors.length]]);
  }
  return groups;
}
