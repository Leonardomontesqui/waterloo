import { wesSite } from "./wes-graham-city.js";

const { point, local } = wesSite;
const frame = 0x373e43;
const walk = 0.019;
const ring = (points) => points.map(([u, v]) => point(u, v));

function picnicTable(f, x, v) {
  for (const side of [-1, 1]) {
    const z = v + side * 0.77;
    f.box(x - 0.97, x + 0.97, 0.41, 0.47, z - 0.14, z + 0.14, "slats", 0xb1a492, true);
    const u = x + side * 0.68;
    f.box(u - 0.03, u + 0.03, 0.35, 0.416, v - 0.85, v + 0.85, frame, frame, true);
    f.box(u - 0.036, u + 0.036, 0.4, 0.71, v - 0.1, v + 0.1, frame, frame, true);
    for (const z of [v - 0.8, v + 0.8])
      f.box(u - 0.028, u + 0.028, walk, 0.368, z - 0.028, z + 0.028, frame, frame, true);
  }
  f.box(x - 0.97, x + 0.97, 0.7, 0.76, v - 0.38, v + 0.38, "slats", 0xc7bbaa, true);
  f.stop(x - 0.45, x + 0.45, v, 0.9, 0, 0.76);
}

function lamp(f, x, v) {
  f.box(x - 0.092, x + 0.092, 0, 0.94, v - 0.092, v + 0.092, "bollard", "bollard", true);
  f.stop(x, x, v, 0.105, 0, 0.94);
}

function pavers(f, l, r, back, front, cols, rows) {
  const dx = (r - l) / cols, dz = (front - back) / rows;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      f.deck(l + dx * i, l + dx * (i + 1), back + dz * j, back + dz * (j + 1), walk, "plaza");
}

function terrace(f, path) {
  const columns = [-10.5, -5.97, -4.45, -0.84, 2.77, 6.38, 10, 11.626, 16.12];
  for (let i = 1; i < columns.length; i++) {
    const l = columns[i - 1], r = columns[i];
    if (i > 1 && i < 8) f.deck(Math.max(l, -5.226), r, -43.72, -40.22, walk, "plaza");
    f.deck(l, r, -45.48, -43.72, walk, "plaza");
    if (i === 2 || i === 7) f.deck(l, r, -47, -45.48, 0.012, "soil");
    else f.deck(l, r, -47, -45.48, walk, "plaza");
    f.deck(l, r, -49.6, -47, walk, "plaza");
  }
  for (const x of [-8.29, 6.74, 13.88]) picnicTable(f, x, -46.48);
  for (const x of [-3.8, 9.28]) lamp(f, x, -49.08);
  path.polygon(ring([[0.8, -51.2], [3.2, -51.2], [3.2, -49.6], [0.8, -49.6]]), walk);
  path.polygon(ring([
    local(3.13, -1164.94), local(2.98, -1162.95), [-27.14, -41.1], [-25, -41.1],
    [-25, -38.08], [-30.35, -38.08], [-30.35, -41.1], [-28.97, -41.1],
  ]), walk);
}

function forecourt(m, f, path, road) {
  pavers(f, -2.815, 8.255, -2.55, 5.98, 3, 3);
  const left = [[-37.82, 3.51], [-32, 3.9], [-19.65, 4.73], [-9, 6.13], [-2.815, 5.98]];
  const right = [[8.255, 5.98], [14, 6.08], [18, 6.8], [28, 5.21], [33, 4.57]];
  const curve = [[-37.82, 1.66], [-32, 2.15], [-19.65, 3], [-10.78, 4.1],
    [-10.78, 0.02], [-8.8, 0.26], [-8.8, 4.32], [-2.815, 4.24]];
  path.polygon(ring([...left, ...curve.reverse()]), walk);
  path.polygon(ring([
    ...right, [37.15, -0.48], local(-86.68, -1116.9), local(-84.55, -1116.9), [36.91, -3.05],
    [36.91, -10.32], [34.76, -10.32], [34.76, -0.32], [33, 2.72], [28, 3.36],
    [18, 4.95], [14, 4.22], [8.255, 4.24],
  ]), walk);
  road.polygon(ring([...left, ...right, [29.97, 7.8], [-37.82, 7.437]]), 0.022);
  for (const bed of [
    [[-37.82, -1.49], [-19.42, -1.49], [-10.78, 0.02], [-10.78, 3.51], [-21, 2.52], [-37.82, 1.2]],
    [[-8.8, 0.26], [-2.815, 0.69], [-2.815, 3.84], [-8.8, 3.92]],
    [[8.255, 0.69], [24.86, -1.49], [34.76, -1.49], [34.76, 0], [32.7, 2.28],
      [26, 3.14], [18, 4.46], [14, 3.82], [8.255, 3.84]],
  ]) m.cap(ring(bed), 0.012, "soil");
  for (const [x, v] of [[-22.9, 2.36], [-4.15, 3.44], [9.51, 3.4], [26.42, 2.96]]) lamp(f, x, v);
}

export function wesGrounds(m, road, path) {
  const f = m.face(point(0, 0), point(1, 0));
  terrace(f, path);
  forecourt(m, f, path, road);
}
