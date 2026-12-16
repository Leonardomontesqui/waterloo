import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";

export const medicalSite = axes(-3083.19, 2278.53, 0.1916);
export const firstCentre = axes(...medicalSite.point(34.23, 24.52), -0.0129);

function tilePoint(frame, u, v) {
  const [x, z] = frame.point(u, v);
  return [(x + 3200) * 10, (z - 2000) * 10];
}

// Keep the generated way indices. The east wing of 435 replaced a parking
// aisle, while the three paths at 430 now meet the measured front apron.
export function boardwalkMedicalTile(key, data) {
  if (key !== "-8_5") return data;
  const r = data.r.map((row) => {
    const id = wayID(row);
    if (id === 2860893987) return row.slice(0, 5);
    if (id === 2334171971) return [7, ...tilePoint(firstCentre, 45.46873, 16.5045), ...row.slice(3)];
    if (id === 2381108263 || id === 982600107) {
      const u = id === 2381108263 ? -12.32 : 11.98;
      return [7, ...tilePoint(firstCentre, u, 21.6), ...tilePoint(firstCentre, u, 23.6)];
    }
    if (id === 639079487 || id === 2759013839) {
      const u = id === 639079487 ? -12.32 : 11.98;
      return [7, ...tilePoint(firstCentre, u, 23.6), ...row.slice(3)];
    }
    if (id !== 2969148803) return row;
    const walk = [7];
    for (const [u, v] of [
      [-22.12, 22.72], [-25.1, 22.72], [-29.3, 21.21], [-32, 21.1],
      [-35.9, 22.15], [-38.4, 22.08], [-40.6, 21.3], [-43.3, 19.33],
      [-45.7, 18.61], [-48.5, 18.68], [-53.6, 19.18],
    ]) walk.push(...tilePoint(medicalSite, u, v));
    return walk;
  });
  return { ...data, r };
}
