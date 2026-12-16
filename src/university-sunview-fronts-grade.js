export const porch = {
  left: 898.03,
  right: 907.19,
  rear: 160.31,
  front: 161.54,
  deck: 5.26,
  west: 901.63,
  east: 903.55,
  count: 8,
  tread: 0.3,
  rise: 0.165,
};

export function universitySunviewLevel(x, z) {
  const p = porch;
  if (x < p.left || x > p.right || z < p.rear) return;
  if (z <= p.front) return p.deck;
  if (x < p.west || x > p.east || z >= p.front + p.count * p.tread) return;
  return p.deck - p.rise * (1 + Math.floor((z - p.front) / p.tread));
}
