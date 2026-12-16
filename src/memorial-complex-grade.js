import { axes } from "./plan.js";

// Arena east and south axes from the 2018 Lake Erie survey.
const x = 447, z = 1038;
export const memorial = { x, z, base: -6.2, ...axes(x, z, 0.0719) };
export const entranceSteps = [
  [78.1, 78.55, 0.3],
  [78.55, 79, 0.2],
  [79, 79.45, 0.1],
];
export const entranceSpan = [32.2, 50.15];

export function memorialHeight(x, z) {
  const [u, v] = memorial.local(x, z);
  if (v < entranceSpan[0] || v > entranceSpan[1]) return;
  for (const [a, b, h] of entranceSteps)
    if (u >= a && u < b) return memorial.base + h;
}
