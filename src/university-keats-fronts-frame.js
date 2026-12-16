// Metres from the northwest wall of 303 Westcourt, in the surveyed building frame.
export function p(x, z) {
  return [-243.12834 + 0.884494 * x - 0.467522 * z, 890.83062 + 0.467472 * x + 0.8846 * z];
}
export const base = 3.04;
export const roof = 17.56;
export const terracotta = 0xc5765c;
export const metal = 0xbec3bf;
export const trim = 0xe8e4d8;
export const westBays = [
  [3.98, 10.72],
  [19.99, 26.73],
  [43.15, 49.89],
  [58.99, 65.73],
];
export const eastBays = [
  [3.82, 10.56],
  [19.84, 26.58],
  [43.0, 49.74],
];

export function box(g, x, z, w, d, low, high, skin, cap, radius) {
  const f = g.face(p(x - w / 2, z), p(x + w / 2, z));
  f.box(0, w, low, high, -d / 2, d / 2, skin, cap, true);
  if (radius) f.stop(w / 2, w / 2, 0, radius, low, high);
}
