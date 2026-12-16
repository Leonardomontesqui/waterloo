import { wayID } from "./city-plan.js";

export function tibbitsTile(key, data) {
  if (key !== "5_0" && key !== "6_0") return data;
  const lots = key === "5_0" ? [337294407, 2009561743] : [772109727];
  return { ...data, a: data.a.filter((row) => !lots.includes(wayID(row))) };
}

export function tibbitsLot(x, z) {
  if (x < 2101 || x > 2429 || z < -52 || z > 168) return false;
  if (x < 2173) return z > 69 && (z < 121 || x > 2151);
  return x > 2300 || z > 61;
}

export function tibbitsTrees(spots, limit, column) {
  for (const [x, z, size] of [
    [2265.35, 101.68, 0.31], [2270.33, 104.34, 0.36], [2272.46, 110.4, 0.35],
    [2271.33, 116.21, 0.32], [2271.26, 120.76, 0.31],
    [2188.4, 162.8, 0.46], [2194.8, 162.8, 0.49], [2201.7, 163.2, 0.44],
    [2215.4, 163.1, 0.47], [2222.1, 163.1, 0.48], [2228.4, 163.5, 0.39],
    [2296.2, 164.12, 0.33], [2303.1, 164.14, 0.39], [2310.34, 164.23, 0.31],
    [2317.9, 164.11, 0.38], [2347.17, 158.27, 0.45], [2354.8, 157.33, 0.46],
    [2362.04, 156.65, 0.4], [2372.89, 153.44, 0.49], [2386.4, 148.8, 0.57],
    [2405.92, 146.55, 0.51], [2412.05, 142.32, 0.56], [2421.17, 138.82, 0.5],
  ]) {
    if (spots.length >= limit) return;
    if (Math.floor(x / 400) === column) spots.push([x, z, size]);
  }
}

// Align visitor cars with the painted bays in tibbits_court.py.
export function tibbitsParking(colors) {
  const groups = [0, 1].map((type) => ({ type, poses: [] }));
  let i = 0;
  for (const [x, z, slope, row] of [
    [2320.27, 16.26, -0.004, [2, 9, 14, 21, 27, 30]],
    [2310.67, 27.54, 0.001, [3, 5, 9, 18, 23]],
    [2310.67, 33.02, 0.001, [1, 12, 16, 17, 26, 29]],
    [2312.12, 44.92, -0.005, [0, 11, 15, 21, 28]],
    [2312.12, 50.38, -0.005, [2, 4, 5, 6, 13, 18, 22, 25]],
    [2372.26, 62.45, 0.002, [1, 5, 10]],
    [2372.26, 79.38, 0.001, [2, 6, 9]],
    [2372.26, 84.78, 0.001, [3, 4, 10]],
    [2372.26, 96.17, 0.002, [0, 5, 7, 11]],
    [2372.26, 101.62, 0.002, [3, 8]],
    [2372.26, 112.8, 0.007, [2, 4, 6, 9]],
    [2372.26, 118.27, 0.007, [1, 10, 11]],
  ]) {
    for (const bay of row) {
      const offset = (bay + 0.5) * 2.74;
      const angle = (i % 5 < 2 ? Math.PI : 0) - Math.atan(slope);
      groups[i % 2].poses.push([
        Math.fround(x + offset), Math.fround(z + offset * slope),
        angle, 1, colors[(i * 5 + bay * 3) % colors.length],
      ]);
      i++;
    }
  }
  return groups;
}
