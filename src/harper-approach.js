import { harperBenches, harperRows } from "./harper-site.js";
import { harperPaving } from "./harper-paving.js";

const paint = 0xe0ddcd;
function rectangle(mesh, x, z, width, depth, y, skin) {
  const a = width / 2, b = depth / 2;
  mesh.sheet([[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]], y, skin);
}

function parking(mesh) {
  for (const [a, b, z, n] of harperRows) {
    const d = b - a;
    for (let j = 0; j <= n; j++) {
      if (d > 7) {
        rectangle(mesh, a + 2.82, z + j * 2.77, 5.64, 0.096, 0.028, paint);
        rectangle(mesh, b - 2.82, z + j * 2.77, 5.64, 0.096, 0.028, paint);
      } else rectangle(mesh, (a + b) / 2, z + j * 2.77, d, 0.096, 0.028, paint);
    }
    if (d > 7) rectangle(mesh, (a + b) / 2, z + n * 1.385, 0.096, n * 2.77, 0.028, paint);
  }
  for (const [x, n] of [[-83.42, 9], [-28.14, 7]]) {
    for (let i = 0; i <= n; i++) rectangle(mesh, x + 2.86 * i, 82.66, 0.095, 5.54, 0.028, paint);
  }
  for (const x of [-73.41, -70.55, -18.38, -15.52]) rectangle(mesh, x, 84.12, 1.15, 1.15, 0.029, "handicap");
  for (let i = 0; i < 5; i++) rectangle(mesh, -32.39, 88.06 + i * 1.44, 5.16, 0.28, 0.028, paint);
  for (let i = 0; i < 10; i++) rectangle(mesh, 24.35 + i * 2.83, 98.24, 0.09, 5.52, 0.028, paint);
  for (let i = 0; i < 6; i++) {
    const x = 22.72 + 1.28 * i, z = 58.91 + 2.61 * i;
    mesh.sheet([[x - 2.44, z + 1.23], [x + 2.47, z - 1.18], [x + 2.51, z - 1.10], [x - 2.4, z + 1.31]], 0.028, paint);
  }
}

function furniture(mesh) {
  for (const [x, z, side] of harperBenches) {
    const local = (a, b) => side ? [x - b, z + a] : [x + a, z + b];
    const bar = (a, b, d, w, y, h, material) => {
      const [l, back] = local(a, d), [r, front] = local(b, w);
      mesh.box(Math.min(l, r), Math.max(l, r), Math.min(back, front), Math.max(back, front), y, h, material);
    };
    for (const i of [-1.01, 1.01]) bar(i - 0.077, i + 0.077, -0.23, 0.23, 0.009, 0.409, 0x484749);
    bar(-1.35, 1.35, -0.27, 0.27, 0.405, 0.474, "wood");
    mesh.edge(local(-1.13, 0), local(1.13, 0), 0.275, 0.49);
  }
  for (const x of [-56.45, -48.22, -39.98]) {
    mesh.box(x, x + 3.8, 74.12, 76.19, -0.06, 0.21, "concrete", "planter");
    mesh.edge([x + 0.8, 75.15], [x + 3.02, 75.15], 1, 0.23);
  }
  for (const [x, z] of [[-35.74, 86.73], [-28.96, 86.73], [3.61, 58.77], [3.65, 62.13]]) {
    mesh.box(x - 0.097, x + 0.097, z - 0.097, z + 0.097, 0.01, 0.93, 0x38393a);
    mesh.box(x - 0.1, x + 0.1, z - 0.1, z + 0.1, 0.91, 1.03, 0xb8b6ad, 0x373638);
    mesh.edge([x, z], [x, z], 0.13, 1.04);
  }
}

// Jyhling Lee's Origami Goose, on the grass island beside the drop-off.
function sculpture(mesh) {
  const a = [4.19, 84.91, 2.01], b = [4.62, 84.72, 2.29], c = [5.6, 85.14, 2.31];
  const d = [5.46, 85.44, 2.18], e = [4.72, 85.14, 2.22], f = [4.22, 85.27, 1.62];
  const g = [4.24, 85.04, 1.25], h = [4.71, 85.34, 1.71];
  const lip = [6.84, 85.52, 1.78], tail = [7.32, 86.13, -0.01];
  const breast = [5.85, 85.29, -0.015], wing = [6.59, 86.04, 0.41], back = [6.59, 85.03, 0.37];
  for (const [p, skin, up] of [
    [[a, b, e, f], 0xd5c695, true], [[a, f, g], 0xb6a580, false], [[f, h, e], 0xe0d8ad, true],
    [[b, c, d, e], 0xccc295, true], [[c, lip, back], 0xbbac7e, true],
    [[c, d, wing, lip], 0xdacda0, true], [[lip, wing, tail], 0xc3b887, true],
    [[back, lip, tail], 0xb8a977, true], [[d, breast, wing], 0xd6c994, false],
  ]) {
    mesh.sheet(p, 0, skin, up);
    mesh.sheet(p.map(([x, z, y]) => [x, z, y - 0.018]), 0, skin, !up);
  }
  for (const [p, q] of [
    [b, a], [a, g], [g, f], [f, h], [h, e], [e, d], [c, b], [back, c],
    [wing, tail], [tail, back], [d, breast], [breast, wing],
  ]) {
    mesh.wall(p, q, [p[2] - 0.018, q[2] - 0.018], [p[2], q[2]], 0x8f8869);
  }
  mesh.edge([4.36, 85.11], [6.92, 85.63], 0.43, 2.33);
}

function shelter(mesh) {
  const x0 = 10.34, x1 = 20.12, ridge = 44.18;
  for (const [a, b, y, h] of [[40.65, ridge, 2.86, 5.42], [ridge, 48.02, 4.58, 2.96]]) {
    const roof = (offset) => [[x0, a, y + offset], [x1, a, y + offset],
      [x1, b, h + offset], [x0, b, h + offset]];
    mesh.sheet(roof(0), 0, "steel");
    mesh.sheet(roof(-0.18), 0, "wood", false);
    mesh.wall([x0, a], [x0, b], [y - 0.18, h - 0.18], [y, h], 0x262b2f);
    mesh.wall([x1, b], [x1, a], [h - 0.18, y - 0.18], [h, y], 0x262b2f);
    mesh.wall([x1, a], [x0, a], y - 0.18, y, 0x333638);
    mesh.wall([x0, b], [x1, b], h - 0.18, h, 0x333638);
    const z = a === ridge ? b - 0.51 : a + 0.51;
    const top = y + (h - y) * (z - a) / (b - a);
    for (const x of [11.05, 15.24, 19.41]) {
      mesh.box(x - 0.095, x + 0.095, z - 0.095, z + 0.095, 0.01, top - 0.09, 0x55514c);
      mesh.edge([x, z], [x, z], 0.12);
    }
  }
}

export function grounds(mesh, fine, road, path) {
  harperPaving(road, path);
  parking(fine);
  furniture(fine);
  sculpture(mesh);
  shelter(mesh);
}
