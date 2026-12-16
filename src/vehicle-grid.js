// Broad phase for parked vehicles. Reuse one neighbourhood until the player
// changes cells or a vehicle is picked up or parked. Callers check exact range.
const size = 160;
export function vehicleGrid() {
  const cells = new Map();
  const membership = new WeakMap();
  let cached;
  function remove(item) {
    const key = membership.get(item);
    if (key === undefined) return;
    const bucket = cells.get(key);
    bucket.delete(item);
    if (!bucket.size) cells.delete(key);
    membership.delete(item);
    cached = undefined;
  }
  function add(item) {
    const key = Math.floor(item.x / size) + "_" + Math.floor(item.z / size);
    if (membership.get(item) === key) return;
    remove(item);
    if (!cells.has(key)) cells.set(key, new Set());
    cells.get(key).add(item);
    membership.set(item, key);
    cached = undefined;
  }
  function near({ x, z }, radius = size) {
    const i = Math.floor(x / size), j = Math.floor(z / size);
    const r = Math.ceil(radius / size);
    if (cached && cached.i === i && cached.j === j && cached.r === r)
      return cached.items;
    const items = [];
    for (let a = i - r; a <= i + r; a++)
      for (let b = j - r; b <= j + r; b++) {
        const group = cells.get(a + "_" + b);
        if (group) items.push(...group);
      }
    cached = { i, j, r, items };
    return items;
  }
  return { add, remove, near, has: (item) => membership.has(item) };
}

export const scooterGrid = vehicleGrid();
