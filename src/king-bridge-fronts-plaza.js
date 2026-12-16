import { frame, shell, canopy, equipment, glazing, service, storefront } from "./king-bridge-fronts-shell.js";

const blue = 0x56727e, bronze = 0x554341;

function cupola(mesh, p, x, z, base, eave, peak, size) {
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const ring = (s) => corners.map(([i, j]) => p(x + s * i, z + s * j));
  const sides = ring(size), roof = ring(size + 0.29), ridge = ring(0.13);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const f = mesh.face(sides[j], sides[i]);
    f.panel(0, f.length, base, eave, "rib", 0, 0x827676);
    f.panel(0.18, f.length - 0.18, eave - 1.85, eave - 0.21, "bayGlass", 0.06);
    mesh.wall(roof[j], roof[i], eave - 0.17, eave, blue);
    mesh.quad(roof[j], roof[i], ridge[i], ridge[j], eave, peak, "seam");
  }
  mesh.quad(...roof, eave - 0.17, eave - 0.17, bronze);
  mesh.cap(ridge, peak, blue);
}

function sushiRoof(mesh) {
  const p = frame(2252.7, -2701.1, 0.981143, -0.193285);
  const w = 5.17, eave = 5.36, peak = 8.94;
  // The restaurant turns away from the strip to follow King. Each pair
  // of slopes ends on the valleys of the adjoining arm at 45 degrees.
  for (const [u, v, depth] of [[0, 1, 12.78], [1, 0, 11.11], [0, -1, 10.71], [-1, 0, 9.84]]) {
    const at = (t, r) => p(-1.34 + v * t + u * r, -1.52 - u * t + v * r);
    const end = depth + 0.31, face = depth + 0.105;
    mesh.quad(at(-w, w), at(-w, end), at(0, end), at(0, 0), eave, peak, "seam");
    mesh.quad(at(w, end), at(w, w), at(0, 0), at(0, end), eave, peak, "seam");
    mesh.wall(at(-w, end), at(0, end), [eave - 0.16, peak - 0.16], [peak, eave], blue);
    mesh.wall(at(0, end), at(w, end), [peak - 0.16, eave - 0.16], [eave, peak], blue);
    mesh.wall(at(-w, w), at(-w, end), 4.46, eave, blue);
    mesh.wall(at(w, end), at(w, w), 4.46, eave, blue);
    mesh.quad(at(-w, end), at(-w, depth), at(0, depth), at(0, end),
      eave - 0.16, peak - 0.16, blue);
    mesh.quad(at(w, depth), at(w, end), at(0, end), at(0, depth),
      eave - 0.16, peak - 0.16, blue);
    const front = mesh.face(at(-w, face), at(w, face));
    if (u === -1) {
      front.panel(0, w, 4.46, [peak, eave], "rib");
      front.panel(w, w * 2, 4.46, [eave, peak], "rib");
    } else {
      front.panel(0, w, 3.36, [peak, eave], "gableL");
      front.panel(w, w * 2, 3.36, [eave, peak], "gableR");
      front.panel(0, w * 2, 3.24, 3.36, bronze);
      front.deck(0, w * 2, 0, -0.21, 3.24, bronze);
    }
  }
  cupola(mesh, p, -1.34, -1.52, 7.24, 11.68, 13.1, 1.98);
}

function arcade(mesh, f, length, depth, shops) {
  f.box(0, length, 3.04, 4.35, depth - 0.16, depth, 0x736055, bronze, true);
  for (const [l, r, sign, glass] of shops) {
    const middle = (l + r) / 2;
    storefront(f, l + 0.26, r - 0.26, middle + 0.77, "door", glass);
    canopy(mesh, f, l + 0.016, r - 0.016, 4.52, 5.73, depth, "seam", blue);
    if (sign) f.panel(middle - 2.71, middle + 2.71, 3.14, 4.22, sign, depth + 0.059);
  }
  for (const x of [0.23, ...shops.slice(1).map(([l]) => l), length - 0.23]) {
    f.box(x - 0.2, x + 0.2, -0.09, 4.48, depth - 0.41, depth + 0.07, "brick", "brick", true);
    f.stop(x - 0.08, x + 0.08, depth - 0.17, 0.235, -0.2, 4.48);
  }
}

export function plaza(mesh) {
  const p = frame(2221.5, -2696.8, 0.997894, -0.064863);
  const sides = shell(mesh, p, [
    [-25.34, -6.91], [19.2, -6.91], [19.2, -9.09], [22.15, -9.48], [21.65, -13.33],
    [35.88, -15.18], [36.28, -12.18], [39.91, -12.65], [41.86, 2.28], [38.87, 2.67],
    [39.27, 5.76], [36.51, 6.12], [36.81, 8.39], [22.65, 10.23], [22.66, 11.4],
    [-27.74, 11.41], [-27.75, -3.97], [-25.34, -3.97],
  ], 4.49, 5.03, "buff", blue);
  arcade(mesh, sides[0], 41.57, 2.18, [
    [0, 7.11, null, "dark"], [7.11, 14.15, null, "blue"], [14.15, 21.14, "edible", "window"],
    [21.14, 28.21, "bioped", "blue"], [28.21, 41.57, "heer", "dark"],
  ]);
  for (const [i, l, r, x] of [[4, 1.3, 10.67, 6.21], [12, 4.29, 13.69, 8.91]]) {
    storefront(sides[i], l, r, x, "sushiDoor", "window", 3.21);
    for (const a of [l - 0.36, r]) sides[i].panel(a, a + 0.36, -0.008, 4.88, "brick", 0.086, 0xbdafac);
  }
  glazing(sides[7], 0.83, 14.25, 0.63, 3.18, "dining");
  glazing(sides[9], 0.16, 2.95, 0.63, 3.18, "dark");
  for (const x of [10.87, 23.25, 35.54, 47.86]) {
    storefront(sides[14], x - 2.34, x + 2.34, x, "door", "dark", 2.68);
    sides[14].box(x - 2.48, x + 2.48, 2.79, 3.02, 0, 0.91, blue);
  }
  sides[14].panel(14.32, 20.58, 2.61, 3.67, "retail", 0.073);
  canopy(mesh, sides[14], 0.06, 6.63, 4.49, 5.68, 1.44, "seam", blue);
  equipment(mesh, p, 4.49, [
    [-20.14, 4.7, 2.65, 1.91, 1.12], [-7.3, 2.68, 2.21, 2.12, 1.09],
    [0.37, 5.1, 2.45, 1.91, 1.07], [13.33, 4.3, 2.76, 1.66, 1.22],
    [18.01, -2.67, 2.8, 2.05, 1.82], [22.31, 7.01, 1.42, 2.51, 1.68],
  ]);
  sushiRoof(mesh);
}

export function wing(mesh) {
  const p = frame(2190, -2747.4, 0.97561, -0.219512);
  const [east, , , south, , , rear] = shell(mesh, p, [
    [7.84, -33.82], [7.84, 31.71], [4.21, 31.71], [4.21, 33.68],
    [-5.82, 33.68], [-5.82, 31.72], [-9.27, 31.72], [-9.27, -33.82],
  ], 4.49, 5.02, "buff", blue);
  east.box(36.03, 65.49, 4.47, 5.51, -17.06, -0.033, "rib", "felt", true);
  east.box(36.05, 65.48, 5.43, 5.82, -0.19, -0.018, blue, blue, true);
  east.box(5.15, 10.8, 4.39, 5.44, -10.15, -9.02, "louvre", "ac", true);
  arcade(mesh, east, 36, 1.56, [
    [0, 11.83, "laundry", "blue"], [11.83, 23.91, null, "window"], [23.91, 36, null, "dark"],
  ]);
  east.box(40.18, 44.04, -0.12, 5.94, -0.05, 2.26, "brick", "brick");
  east.panel(40.98, 43.24, 0.008, 2.89, "entry", 2.32);
  east.panel(40.65, 43.57, 3.17, 4.62, "bayGlass", 2.32);
  const base = [p(0.96, -16.39), p(10.56, -16.39), p(10.56, -5.68), p(0.96, -5.68)];
  const upper = [p(4.23, -13.81), p(9.37, -13.81), p(9.37, -8.32), p(4.23, -8.32)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    mesh.wall(base[j], base[i], 5.36, 5.99, blue);
    mesh.quad(base[j], base[i], upper[i], upper[j], 5.99, 8.04, "seam");
  }
  mesh.quad(...base, 5.36, 5.36, bronze);
  mesh.cap(upper, 8.04, blue);
  east.stop(40.18, 44.04, 2.26);
  for (const x of [40.18, 44.04]) mesh.collision(east.point(x), east.point(x, 2.26));
  cupola(mesh, p, 7.06, -11.28, 7.85, 11.41, 12.34, 1.89);
  for (const x of [48.43, 52.42, 56.41]) east.panel(x, x + 3.51, 0.015, 3.89, "auto", 0.071);
  east.panel(60.47, 64.73, 0.13, 3.02, "brickGlass", 0.071);
  east.panel(50.05, 58.15, 4.07, 5.34, "tq", 0.109);
  glazing(south, 0.87, 9.25, 0.55, 2.91, "dark");
  for (const x of [2.85, 13.54, 25.1, 33.5, 45.9, 57.74]) service(rear, x);
  equipment(mesh, p, 5.5, [[-0.81, -26.89, 2.21, 2.69, 1.22], [-0.64, -18.5, 1.89, 2.17, 1.24]]);
  equipment(mesh, p, 4.49, [[-2.5, 1.39, 2.02, 2.28, 1.08], [-2.2, 13.44, 2.17, 2.36, 1.04]]);
}
