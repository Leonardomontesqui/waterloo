import { axes } from "./plan.js";
import { wayID } from "./city-plan.js";

const king = axes(1602.72, 2484.5, 0.68458);
export const school = axes(...king.point(0, 366.42), king.angle + Math.PI / 2);
export const stairs = {
  width: 5.33, centre: -10.52, inner: 4.14, outer: 7.98,
  bend: 0.993, steps: 15, landing: 2.51, top: 4.25,
};

export function radial(side, i, radius) {
  const a = stairs.bend * i / stairs.steps;
  return [side * (stairs.width + radius * Math.sin(a)), stairs.centre - radius * Math.cos(a)];
}

// Match the exact float vertices used by the treads at each riser.
function line(p, q) {
  const [x, z] = school.point(...p).map(Math.fround);
  const [u, v] = school.point(...q).map(Math.fround);
  return (a, b) => (u - x) * (b - z) > (v - z) * (a - x);
}

const straight = Array.from({ length: 10 }, (_, i) => {
  const v = -18.5 - i * 0.32;
  return line([4.23, v], [-4.23, v]);
});
const curved = [-1, 1].map((side) => Array.from({ length: stairs.steps }, (_, i) => {
  const a = radial(side, stairs.steps - i, stairs.inner);
  const b = radial(side, stairs.steps - i, stairs.outer);
  return side === 1 ? line(b, a) : line(a, b);
}));
const [endX, endZ] = radial(1, stairs.steps, stairs.outer);

function flight(x, z, edges, from, to) {
  let n = 0;
  while (n < edges.length && edges[n](x, z)) n++;
  return from + n * (to - from) / edges.length;
}

export const slope = [
  [-37.35, -35.55, -28.8, -24.8, 0.019, 0.96],
  [-37.35, -33.75, -24.8, -23.05, 0.96, 0.96],
  [-37.35, -35.55, -23.05, -14.38, 0.96, 0.019],
  [-37.35, -35.55, -14.38, -12.84, 0.019, 0.019],
  [-35.55, -33.75, -23.05, -14.38, 0.96, 1.95],
  [-35.55, -31.95, -14.38, -12.84, 1.95, 1.95],
  [-33.75, -31.95, -26.98, -14.38, 2.1, 1.95],
];

const entrance = new Set([882373843, 456308819, 276002115, 172743407, 2172055219, 3121062623]);
export function kciTile(key, data) {
  if (key === "4_6") return { ...data, r: data.r.filter((row) => !entrance.has(wayID(row))) };
  if (key !== "4_7") return data;
  const r = data.r.map((row) => {
    if (wayID(row) !== 2618402607) return row;
    const [x, z] = school.point(-36.45, -28.8);
    return [...row.slice(0, 5), (x - 1600) * 10, (z - 2800) * 10];
  });
  return { ...data, r };
}

export function kciLot(x, z) {
  if (x < 1695 || x > 1853 || z < 2710 || z > 2885) return false;
  const [u, v] = school.local(x, z);
  return u > -38 && u < 59.5 && v > -47 && v < -11.99;
}

export function kciLevel(x, z) {
  if (x < 1740 || x > 1851 || z < 2727 || z > 2830) return;
  const [u, v] = school.local(x, z);
  if (u < -37.35 || u > 58.51 || v < -28.8 || v > -12.75) return;
  if (u < -31.95) {
    for (const [l, r, a, b, y, h] of slope) {
      if (u >= l && u <= r && v >= a && v <= b) return y + (h - y) * (v - a) / (b - a);
    }
    return;
  }
  const a = Math.abs(u);
  if (a <= stairs.width && v >= -18.5) {
    return v <= stairs.centre - stairs.inner ? stairs.landing : 0.019;
  }
  if (a < 4.23 && v < -18.5) return flight(x, z, straight, stairs.landing, stairs.top);
  if (a > stairs.width && a < 13.2 && v >= -18.5) {
    const d = a - stairs.width, r = stairs.centre - v;
    const radius = Math.hypot(r, d);
    if (radius < stairs.inner) return 0.019;
    if (radius < stairs.outer)
      return flight(x, z, curved[+(u > 0)], 0.019, stairs.landing);
    if (a >= endX && v > endZ + (a - endX) * (-12.95 - endZ) / (13 - endX)) return 0.019;
  }
  return v <= (u < -22.28 ? -15.29 : -12.95) ? 2.1 : 0.019;
}
