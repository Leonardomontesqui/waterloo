import { shoppingRows, shoppingSite, stallDepth, stallWidth } from "./laurel-shopping-city.js";

const { point } = shoppingSite;
const line = 0xd4cdb0, yellow = 0xf0bc46, paint = 0.032;

function pave(sheet, level, ring) {
  sheet.polygon(ring.map(([u, v]) => point(u, v)), level);
}

function entrances(road, path) {
  // Ends of the service lanes at the Fischer-Hallman trail and Columbia sidewalk.
  for (const drive of [
    [[60.351, -93.483], [63.333, -96.942], [63.106, -85.582], [61.121, -89.049]],
    [[51.338, 0.905], [56.68, 0.05], [61.14, -2.11], [63.229, -6.321],
      [62.874, 10.939], [58.48, 6.25], [52.186, 5.325]],
    [[33.795, 77.791], [57.851, 80.941], [57.254, 85.403], [33.787, 82.291]],
    [[-64.898, 119.53], [-60.398, 119.516], [-59.94, 132.53], [-71.7, 131.12],
      [-67.03, 126.21]],
    [[-1.752, 135.239], [2.72, 135.736], [3.1, 132.55], [-1.4, 132.05]],
  ]) pave(road, 0.022, drive);

  pave(path, 0.019, [
    [-75.84, 107.72], [-75.84, 89.78], [-75.69, 84.21], [-76.34, 84.21],
    [-76.34, 38.62], [-70.54, 38.62], [-70.54, 7.85], [-75.9, 7.85],
    [-75.9, -7.38], [-70.1, -7.38], [-70.1, -4.14], [-61.64, -4.14], [-61.64, -7.38],
    [-59.31, -7.28], [-54.13, -2.1], [-33.32, -2.1], [-33.32, -1.19], [-27.48, -1.19],
    [-27.48, -1.81], [-18.65, -1.81], [-18.65, 1.85], [-11.55, 1.85], [-11.55, 5.87],
    [-5.45, 5.87], [-5.45, 3.51], [4.7, 3.51], [4.7, 5.87], [10.8, 5.87],
    [10.8, 1.85], [37.92, 1.85], [37.92, -1.81], [54.75, -1.81], [54.75, -6.5],
    [63.28, -8.54], [63.229, -6.321], [59.02, -5.02], [56.02, 0.36], [39.78, 0.4], [39.19, 2.66],
    [37.19, 3.64], [34.71, 3.64], [13.15, 4.75], [11.55, 7.92], [-11.75, 7.92],
    [-20.2, 4.12], [-33, 1.4], [-56.14, 1.21], [-64.1, 6.5], [-66.65, 11.1],
    [-66.65, 40.52], [-72.32, 40.52], [-72.32, 82.73], [-72.55, 84.14],
    [-72.55, 89.19], [-71.6, 90.09], [-71.6, 107.72], [-72.99, 109.31],
    [-75.5, 130.74332], [-77.79, 130.51293], [-74.77, 108.83],
  ]);
}

function bays(f, u, v, count, side, access) {
  const l = side > 0 ? u : u - stallDepth, r = side < 0 ? u : u + stallDepth;
  for (let i = 0; i <= count; i++) {
    const z = v + i * stallWidth;
    f.deck(l, r, z - 0.05, z + 0.05, paint, line);
    if (i < count) f.deck(u - 0.044, u + 0.044, z + 0.051, z + stallWidth - 0.051, paint, line);
  }
  if (!access) return;
  const start = v - 5.4;
  f.deck(l, r, start, start + 0.12, paint, yellow);
  f.deck(l, r, start + 1.54, start + 1.66, paint, yellow);
  for (let x = l + 0.4; x < r - 0.8; x += 0.84)
    f.deck(x, x + 0.32, start + 0.121, start + 1.539, paint, yellow);
  f.deck(u - 0.055, u + 0.055, start + 1.661, v - 0.051, paint, yellow);
  for (const dir of [1, -1]) {
    const x = u + dir * stallDepth / 2;
    f.deck(x + dir, x - dir, v - 1.88 + dir, v - 1.88 - dir, paint, "access");
  }
}

function carts(f, u, v) {
  const a = u - 2.35, b = u + 2.35, green = 0x46896c;
  for (const side of [-1, 1]) {
    const z = v + side * 1.07;
    f.box(a, b, 0.09, 1.08, z - 0.04, z + 0.04, "cart", "rack", true);
    f.stop(a, b, z, 0.08, 0, 1.1);
    for (const x of [a + 0.06, b - 0.06])
      f.box(x - 0.05, x + 0.05, 0, 2.1, z - 0.054, z + 0.054, 0x959da0, 0x959da0, true);
  }
  f.box(a - 0.09, b + 0.09, 2.1, 2.36, v - 1.22, v + 1.22, green, green, true);
}

export function shoppingGrounds(m, road, path) {
  entrances(road, path);
  const f = m.front;
  for (const row of shoppingRows) bays(f, ...row);
  for (const z of [8.14, 13.89]) f.deck(-4.65, 6.41, z, z + 0.17, paint, yellow);
  for (let x = -4.41; x < 6; x += 0.99) f.deck(x, x + 0.54, 8.52, 13.68, paint, yellow);
  carts(f, -19.61, 22.08 + 4.5 * stallWidth);
  carts(f, 16.84, 17.6 + 7.5 * stallWidth);
}
