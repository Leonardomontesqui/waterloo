import { hospital } from "./hospital-platform.js";

// King West from Union to the crossover beyond the hospital.
// Each row gives chainage, west rail centre and east rail centre.
export const hospitalRails = [
  [-209.77, -0.18731, 4.69566],
  [-205, -0.16, 4.64],
  [-197, -0.09, 4.43],
  [-189, -0.06, 4.27],
  [-181, -0.05, 4.21],
  [-121, -0.05, 4.19],
  [-111, -0.05, 4.19],
  [-102, -0.12, 4.19],
  [-95, -0.25, 4.19],
  [-89, -0.42, 4.19],
  [-80, -0.8, 4.14],
  [-70, -1.24, 4.03],
  [-60, -1.75, 3.91],
  [-50, -2.27, 3.83],
  [-40, -2.84, 3.78],
  [-35, -3.05, 3.77],
  [-30, -3.23, 3.76],
  [-23, -3.39, 3.76],
  [-17, -3.58, 3.75],
  [-13, -3.75, 3.75],
  [87.4, -3.75, 3.75],
  [99, -3.73, 3.63],
  [110, -3.66, 3.57],
  [120, -3.6, 3.52],
  [130, -3.47, 3.5],
  [140, -3.26, 3.45],
  [150, -3, 3.375],
  [160, -2.75, 3.31],
  [170, -2.44, 3.26],
  [180, -2.14, 3.21],
  [190, -1.9, 3.15],
  [200, -1.7, 3.08],
  [210, -1.53, 3.01],
  [220, -1.44, 2.96],
  [230, -1.41, 2.89],
  [240, -1.41, 2.86],
  [390, -1.41, 2.86],
];

export const crossover = [
  [272, 2.86],
  [276, 2.78],
  [280, 2.57],
  [284, 2.24],
  [288, 1.82],
  [292, 1.36],
  [296, 0.84],
  [300, 0.31],
  [304, -0.18],
  [308, -0.62],
  [312, -0.97],
  [316, -1.23],
  [320, -1.38],
  [322, -1.41],
];

export function hospitalTrack(south) {
  const path = [];
  for (const [s, west, east] of hospitalRails.slice(1, -1))
    path.push(hospital.point(s, south ? west : east));
  if (!south)
    for (const [s, r] of crossover) path.push(hospital.point(s, r));
  const [s, r] = hospitalRails.at(-1);
  path.push(hospital.point(s, r));
  return path;
}
