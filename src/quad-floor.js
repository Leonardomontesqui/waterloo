// The three winding flights in the Arts Quad surround a lowered activity
// court. Stations run from the long approach beside DP to the AL doors.
// Columns are Z, inside face of each flight, and tread depth along X.
export const bank = [
  [228.35, 34.861, 39.745, 47.566, 0.692],
  [229.58, 36.433, 41.942, 50.067, 0.728],
  [230.62, 37.747, 43.491, 51.562, 0.667],
  [231.83, 39.365, 45.592, 52.416, 0.585],
  [232.52, 40.276, 46.734, 52.622, 0.519],
  [233.43, 41.453, 47.673, 52.773, 0.481],
  [234.52, 42.953, 48.327, 52.821, 0.452],
  [235.36, 43.871, 48.589, 52.823, 0.44],
  [236.35, 44.479, 48.721, 52.823, 0.44],
  [237.28, 44.791, 48.721, 52.823, 0.44],
  [238.18, 44.826, 48.721, 52.823, 0.44],
  [249.02, 44.826, 48.721, 52.823, 0.44],
  [249.73, 44.735, 48.677, 52.823, 0.44],
  [250.31, 44.488, 48.55, 52.824, 0.44],
  [250.94, 44.157, 48.316, 52.741, 0.464],
  [251.63, 43.664, 47.932, 52.552, 0.515],
  [252.74, 42.655, 46.931, 52.091, 0.577],
  [254.28, 41.173, 45.531, 50.878, 0.606],
  [255.98, 39.702, 43.982, 49.431, 0.608],
  [257.53, 38.442, 42.618, 48.032, 0.584],
  [258.72, 37.642, 41.696, 46.89, 0.556],
  [259.99, 37.047, 41.023, 45.811, 0.498],
  [261.23, 36.821, 40.676, 45.161, 0.452],
  [262.58, 36.832, 40.644, 44.846, 0.44],
  [263.645, 37.003, 40.769, 44.834, 0.44],
  [264.618, 37.279, 41.045, 44.993, 0.44],
];
export const pit = -1.154,
  lip = 0.042;
const t = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
export const tread = (n) => pit + ((lip - pit) * n) / 9;
export function stations(row) {
  const [, a, b, c, w] = row;
  return [
    a,
    a + w,
    a + 2 * w,
    a + 3 * w,
    b,
    b + w,
    b + 2 * w,
    b + 3 * w,
    c,
    c + w,
    c + 2 * w,
    c + 3 * w,
  ];
}
function profile(z) {
  let j = 1;
  while (j < bank.length - 1 && z > bank[j][0]) j++;
  const left = bank[j - 1],
    right = bank[j];
  const u = t(z, left[0], right[0]);
  return left.map((a, i) => a + (right[i] - a) * u);
}
// The upper apron runs flush with the north vestibule of Arts Lecture.
export function lectureApron(x) {
  return 1.639 * t(x, 30.82, 46.313);
}
export const apronSections = [
  12, 18.776, 21.5, 26.44, 30.82, 32.006, 33.372, 34.677, 36.37, 40.83, 45.228,
  49.648, 54.141, 57.89,
];
export function survey(x, z) {
  let level = pit;
  if (z < 224.48) {
    const bank = pit * (1 - t(x, 30.82, 36.37));
    const ramp = pit + (lip - pit) * t(x, 30.82, 57.89);
    level = bank + (ramp - bank) * t(z, 216, 224.48);
  } else if (z < 228.35) level = pit + (lip - pit) * t(x, 30.82, 57.89);
  else {
    const [, a, b, c, w] = profile(z);
    const n =
      3 * (t(x, a, a + 3 * w) + t(x, b, b + 3 * w) + t(x, c, c + 3 * w));
    const end = t(z, 264.618, 270.63);
    level = tread(n) * (1 - end) + lectureApron(x) * end;
  }
  return level * t(x, 12, 21.5);
}
function split(x, z, l, r, n, s) {
  const u = (x - l) / (r - l),
    v = (z - n) / (s - n);
  const a = survey(l, n),
    b = survey(r, n),
    c = survey(r, s),
    d = survey(l, s);
  return u >= v ? a + u * (b - a) + v * (c - b) : a + v * (d - a) + u * (c - d);
}
// The apron between the ramp and the first bank row, and the west corner
// beyond the last row, are drawn as quads split from the north-west to the
// south-east corner.
export function quadY(x, z) {
  if (x < 12 || x > 57.89 || z < 216 || z > 270.63) return;
  if (z > 224.48 && z < 228.35) {
    let i = 1;
    while (i < apronSections.length - 1 && x > apronSections[i]) i++;
    return split(x, z, apronSections[i - 1], apronSections[i], 224.48, 228.35);
  }
  if (z > 264.618 && x < 21.5) return split(x, z, 12, 21.5, 264.618, 270.63);
  return survey(x, z);
}
