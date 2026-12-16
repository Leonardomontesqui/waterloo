import { onPlan } from "./plan.js";
import paving from "./farmers-market-paving.json" with { type: "json" };

export const marketHeight = 0.032;
const angle = 0.613, c = Math.cos(angle), s = Math.sin(angle);

export function marketPoint(u, v) {
  return [1198.65 + u * c - v * s, -4355.85 + u * s + v * c];
}

export function marketLocal(x, z) {
  return [(x - 1198.65) * c + (z + 4355.85) * s, (z + 4355.85) * c - (x - 1198.65) * s];
}

export function farmersMarketLevel(x, z) {
  if (x < 1057 || x > 1264 || z < -4538 || z > -4286) return;
  const [u, v] = marketLocal(x, z);
  for (const ring of paving) if (onPlan(u, v, ring)) return marketHeight;
}

export const marketSails = [[-17.95, 47.1], [-7.43, -61.35], [-7.43, -51.4]];
export const marketTables = [];
for (const [left, top] of marketSails) {
  const across = top > 0;
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 4; i++) {
      marketTables.push([left + 1.93 + i * 3.86, top + 1.94 + j * 3.88, across ? 0 : 1]);
    }
  }
}
for (const v of [-92.37, -89.56, -86.73, -75.36, -72.32, -69.33])
  marketTables.push([-29.98, v, 0]);

export function farmersMarketSeat(x, z, y) {
  if (Math.abs(y) > 0.25 || x < 1130 || x > 1270 || z < -4460 || z > -4300) return;
  const [a, b] = marketLocal(x, z);
  let nearest = 1.38, seat;
  for (let i = 0; i < marketTables.length; i++) {
    const [u, v, turn] = marketTables[i];
    const along = turn ? b - v : a - u, front = turn ? u - a : b - v;
    if (Math.abs(along) > 1.16 || Math.abs(front) < 0.88) continue;
    const side = front < 0 ? -1 : 1, pos = along < 0 ? -0.49 : 0.49;
    const d = (along - pos) ** 2 + (front - side * 0.66) ** 2;
    if (d > nearest) continue;
    nearest = d;
    const [sx, sz] = turn ? marketPoint(u - side * 0.66, v + pos) : marketPoint(u + pos, v + side * 0.66);
    seat = {
      id: "SJM/" + i + "/" + ((along < 0 ? 0 : 2) + (side < 0 ? 0 : 1)),
      x: sx, z: sz, y: 0.495,
      angle: -angle - turn * Math.PI / 2 + (side > 0 ? Math.PI : 0),
      approach: [x, z, y],
    };
  }
  return seat;
}

export const farmersMarketWalks = [
  [-19.12, 101.3, -25.61, 95.4], [-29.3, 64.21, -24.96, 50.3],
  [-24.9, 49.8, -24.9, 29.7], [-24.6, 26.1, -24.6, 6.5],
  [-25.3, -8.6, -25.3, -31.4], [-24.7, -35.2, -24.7, -55.5],
  [-25.5, -59.9, -25.5, -82.7], [-24.8, -86.8, -24.8, -105.6],
  [-22.9, -53.2, -42.1, -57.4], [-44.5, -59.7, -64.8, -59.7],
  [-69.5, -60.2, -88.4, -60.2], [-92.5, -59.2, -115.6, -59.2],
  [-27.7, 0.54, -49.4, 0.54], [-52.1, 1.27, -73.5, 1.27],
  [-76.1, 0.27, -97.7, 0.27], [-100.5, -0.43, -121.7, -0.43],
  [-56.1, -6.5, -56.1, -29.6], [-57.5, -31.6, -57.5, -54.5],
  [-57.4, 4.86, -57.4, 26.7], [-56.6, 32.72, -56.6, 54.1],
  [-91.8, -6.4, -91.8, -27.2], [-90.1, -33.3, -90.1, -54.2],
  [-109.3, -99.4, -86.8, -99.4], [-81.7, -100.1, -61.3, -100.1],
  [-54.2, -99.1, -32.3, -99.1], [-20.9, 43.88, 0.85, 43.88],
  [-14.17, 57.8, 8.78, 57.8], [3.37, 41, 3.37, 60.41],
].map(([u, v, a, b]) => [...marketPoint(u, v), ...marketPoint(a, b)]);
