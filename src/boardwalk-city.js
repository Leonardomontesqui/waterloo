import { atBoardwalk, onBoardwalk } from "./boardwalk-plan.js";

// End adjoining OSM ways at the surveyed entrances. Keep the original
// coordinates outside, including the drive wrapping the east parking lot.
function inside(u, v, walk) {
  if (v < -86.9 || v > 283) return false;
  if (v < -21) return u >= -7 && u <= 7;
  if (v < 22) return u >= -19 && u <= (Math.abs(v) < 9 ? 66.78 : 17);
  if (v < 61.38) return Math.abs(u) < 7.5;
  if (v <= 191.56) {
    const left = v < 73.08 || v > 179.76 ? -46.76 : -43.88;
    return u > left && u < (walk ? 12.34 : 15.81);
  }
  if (v < 215) return Math.abs(u) < 7.5;
  if (v >= 235 && v <= 250.5) return u >= -37.62 && u <= 62.92;
  return Math.abs(u) < (v < 267 ? 18 : 6);
}

export function boardwalkClear(x, z) {
  if (x < -3048 || x > -2869 || z < 2725 || z > 3101) return false;
  const [u, v] = onBoardwalk(x, z);
  return inside(u, v, false) || (Math.abs(u) < 12 && v > -80 && v < 220);
}

export function boardwalkTile(key, data) {
  if (key !== "-8_6" && key !== "-8_7") return data;
  const north = key === "-8_6";
  const z0 = north ? 2400 : 2800;
  const local = (x, z) => onBoardwalk(x / 10 - 3200, z / 10 + z0);
  const roads = [];
  for (const row of data.r) {
    const kind = row[0],
      walk = kind >= 6;
    let prev,
      cut,
      run = [kind];
    for (let i = 1; i < row.length; i += 2) {
      const point = local(row[i], row[i + 1]);
      const remove = inside(...point, walk);
      if (prev && cut !== remove) {
        let a = cut ? prev : point,
          b = cut ? point : prev;
        for (let j = 0; j < 14; j++) {
          const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          if (inside(...m, walk)) a = m;
          else b = m;
        }
        const [x, z] = atBoardwalk(...a);
        run.push((x + 3200) * 10, (z - z0) * 10);
        if (remove) {
          if (run.length > 3) roads.push(run);
          run = [kind];
        }
      }
      if (!remove) run.push(row[i], row[i + 1]);
      prev = point;
      cut = remove;
    }
    if (run.length > 3) roads.push(run);
  }
  if (north) return { ...data, r: roads };
  const buildings = data.b.filter((row) => {
    const [u, v] = local(row[1], row[2]);
    return u < -32 || u > -10 || v < 78 || v > 170;
  });
  return { ...data, b: buildings, r: roads };
}
