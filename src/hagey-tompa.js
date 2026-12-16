import { optGrade } from "./opt-site.js";

export function tompaSheet(Sheet) {
  return class extends Sheet {
    point(x, y, z) {
      if (x > 32 && x < 57 && z > -769 && z < -749 && y >= 0.019)
        y += optGrade(x, z);
      return super.point(x, y, z);
    }
  };
}

// Keep the campus ribbons up to the two square cuts of the Hagey survey.
// grounds.js extends an unmarked walk by .11 of its width at a free end.
export function tompaApproaches(paths) {
  const kept = [];
  for (const row of paths) {
    const [type, p] = row;
    const [x, z] = p[0];
    let points;
    if (type === "tertiary" && x === 6.62 && z === -767.06)
      points = [[9.32, -667], [9.32, -659], p.at(-1)];
    else if (type === "tertiary" && x === 23.62 && z === -462.38)
      points = [...p.slice(0, 4), [21.12, -659], [21.12, -667]];
    else if (type === "cycleway" && x === 31 && z === -616.1)
      points = [...p.slice(0, 3), [30.25, -659], [30.25, -667 + 0.11 * 3.5]];
    else if (type === "path" && x === 2.06 && z === -751.44)
      points = [[1.16, -667 + 0.11 * 2.45], [1.16, -659], ...p.slice(3)];
    else if (type === "unclassified" && x === -340.15 && z === -782.09)
      points = [...p.slice(0, -2), [-55, -779.48], [-48, -779.48]];
    else if (type === "path" && x === -340.15 && z === -782.09)
      points = [...p.slice(0, -2), [-55, -770.9], [-48 - 0.11 * 2.45, -770.9]];
    else if (type === "footway" && x === -356.77 && z === -788.98)
      points = [...p.slice(0, -5), [-48 - 0.11 * 2.45, -787.11]];
    else if (type === "cycleway" && x === 1.87 && z === -747.98) continue;
    kept.push(points ? [type, points] : row);
  }
  return kept;
}
