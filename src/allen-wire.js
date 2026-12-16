import { allenHeight } from "./allen-platform.js";
import { wireBuilder, offset } from "./king-wire.js";

// Lake Erie 2018 LiDAR mast stations on the King South survey. The arm
// reaches fit the two modelled rails, including their stagger on the bend.
// v, u, cross slope, west reach, east reach, height of twin lights.
const supports = [
  [47.75, 0.87, -0.009, -3.8, 3.15],
  [110.11, 0.03, -0.009, -3.36, 3.25],
  [140.91, -0.26, -0.012, -3.51, 3.04],
  [178.69, -0.67, 0.002, -2.72, 2.65, 10.12],
  [205.98, -0.65, 0.003, -2.66, 2.66, 10.12],
  [237.61, -0.63, 0.007, -2.7, 2.37, 10.12],
  [262.49, 0.37, 0.106, -2.75, 2.29],
  [278.98, 3.25, 0.224, -2.72, 2.33, 10.12],
  [310.22, 10.88, 0.246, -2.64, 2.64, 10.12],
  [341.92, 18.65, 0.246, -2.49, 2.58, 11.71],
  [373.33, 26.17, 0.246, -2.53, 2.52, 11.74],
  [406.6, 34.26, 0.246, -2.35, 2.36],
];
const king = Math.atan2(113.4, 241.5);

export function unionContacts() {
  const [v, u, slope, west, east] = supports.at(-1);
  const p = offset([1267.6, 1966.6], king, u, v);
  return [west, east].map((r) => offset(p, king + Math.atan(slope), r));
}

function overhead(kit) {
  const last = [
    [1273.9452, 1986.4792],
    [1279.5961, 1983.8562],
  ];
  const poles = [];
  for (const [v, u, slope, west, east, height] of supports) {
    const p = offset([1267.6, 1966.6], king, u, v),
      yaw = king + Math.atan(slope);
    const base = allenHeight(...p);
    kit.carry(last, p, yaw, west, east, height, base);
    poles.push(p);
  }
  return poles;
}

// Pole positions at the two ends of each curb return, then the reaches
// over King and the cross street. Union turns with the southern tangent.
const john = [
  [-13.1, -12.83, -18.1, -5.45, 3.1, 5.4],
  [13.48, -12.68, 15.7, -7.78, 5.72, 6.65],
  [-12.86, 14.43, -17.45, 8.39, 4.96, 3.82],
  [12.52, 12.85, 17.24, 7.2, 1.75, 4.86],
];
const union = [
  [-12.72, -14.27, -17.92, -9.07, 3.38, 5.8],
  [13.77, -18.25, 17.8, -14.25, 7.2, 5.16],
  [-12.72, 15.3, -17.89, 8.49, 4.95, 4.31],
  [11.51, 11.97, 17.94, 6.88, 2.8, 6.37],
];

export function allenWire(group, edges, map) {
  const kit = wireBuilder(group, edges, map);
  const poles = overhead(kit);
  const johnPost = offset([1267.6, 1966.6], king, -0.52, 144.74);
  kit.mast(johnPost, 5.53, 0.122, allenHeight(...johnPost));
  kit.junction("kingJohn", offset([1267.6, 1966.6], king, 0, 160), king, john, johnPost, poles[3]);
  kit.junction("kingUnion", [1440.065, 2280.998], king + Math.atan(0.246), union, poles[9], poles[10]);
  kit.finish("Allen overhead and King South signals");
}
