// King at Pine. Distances increase toward Fairway from the northern
// yellow strip. The four dark boarding fields centre on the glass canopy.
const x = 1602.72,
  z = 2484.5;
const angle = 0.68458;
const dx = Math.sin(angle),
  dz = Math.cos(angle);
const deck = 0.362,
  edge = 2.24;
const length = 81.6;
const slab = 0.024,
  lip = 0.037;
const eps = 1e-8;

export const hospital = {
  name: "Grand River Hospital",
  x,
  z,
  angle,
  dx,
  dz,
  length,
  centre: 60.42,
  edge,
  width: 2 * edge,
  offset: 3.75,
  deck,
  point: (s, r = 0) => [x + s * dx + r * dz, z + s * dz - r * dx],
  location: (u, v) => [
    (u - x) * dx + (v - z) * dz,
    (u - x) * dz - (v - z) * dx,
  ],
  rise(s) {
    if (s < -eps || s > length + eps) return slab;
    const t = Math.max(0, Math.min(1, s / 12, (length - s) / 5.1));
    return lip + (deck - lip) * t;
  },
};

// The north and south refuge noses sit across a flush strip at track grade.
export const refuges = [
  [
    [-4.76, 0.58],
    [-4.48, 1.36],
    [-3.99, 1.98],
    [-3.4, edge],
    [-2.6, edge],
  ],
  [
    [84.75, edge],
    [85.9, edge],
    [86.57, 1.98],
    [87.13, 1.37],
    [87.4, 0.58],
  ],
];

export function hospitalHeight(u, v) {
  if (u < 1597 || u > 1661 || v < 2479 || v > 2555) return;
  const [s, r] = hospital.location(u, v);
  if (Math.abs(r) > edge + eps || s < -4.76 - eps || s > 87.4 + eps) return;
  if (s >= -eps && s <= length + eps) return hospital.rise(s);
  const nose = refuges[s < 0 ? 0 : 1];
  if (s < nose[0][0] - eps || s > nose.at(-1)[0] + eps)
    return Math.abs(r) >= edge - 0.58 - eps ? lip : slab;
  for (let i = 1; i < nose.length; i++) {
    const [a, l] = nose[i - 1],
      [b, h] = nose[i];
    if (s <= b + eps)
      return Math.abs(r) <= l + ((h - l) * (s - a)) / (b - a) + eps ? 0.16 : slab;
  }
}
