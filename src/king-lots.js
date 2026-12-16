import { tileSize } from "./city-plan.js";

// Use the first vertex in the source tile, independent of row order.
export function kingLots(key, data, sites, draw) {
  const lots = sites[key];
  if (!lots) return data;
  const [x, z] = key.split("_").map((v) => +v * tileSize * 10);
  const b = data.b.filter((row) => {
    const lot = lots.find(
      ([u, v]) => (x + row[1]) / 10 === u && (z + row[2]) / 10 === v,
    );
    if (!lot) return true;
    const ring = [];
    for (let i = 1; i < row.length; i += 2)
      ring.push([(x + row[i]) / 10, (z + row[i + 1]) / 10]);
    return draw(lot[2], ring, row) === false;
  });
  return { ...data, b };
}
