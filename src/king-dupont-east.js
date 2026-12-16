import { MeshStandardMaterial } from "three";
import { texture } from "./build.js";
import { wayID } from "./city-plan.js";
import { frontageMesh } from "./king-student-mesh.js";
import { axes } from "./plan.js";

const { point: p } = axes(1555.9, 418.9, -0.28900824955);
const sites = new Set([
  3625580911, 4085511189, 3400722371, 3439210893, 1828392757,
  4193533579, 1039267625, 2498142079, 2391179187,
]);
const iron = 0x2d2b29, sand = 0xc1b59c, cream = 0xe1d9c5;
const slate = 0x414044, wood = 0x492d22, silver = 0x87827b;
let material;

function block(g, ring, high, skin, tint, start = 0, roof = "roof", ceiling = high) {
  if (roof) g.cap(ring, high, roof);
  return ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    g.collision(a, b, 0.045, -0.2, ceiling);
    const f = g.face(a, b);
    if (i >= start)
      f.bays(0, f.length, -0.08, high, Math.ceil(f.length / 5), Math.ceil(high / 4), skin, 0, tint);
    return f;
  });
}

function pitch(g, [a, b, c, d], eave, peak, skin = "siding") {
  const mid = (x, y) => [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2];
  const l = mid(a, d), r = mid(b, c);
  g.quad(a, b, r, l, eave, peak, "slate");
  g.quad(c, d, l, r, eave, peak, "slate");
  for (const [x, m, y] of [[b, r, c], [d, l, a]]) {
    g.wall(x, m, eave, [peak, eave + 0.001], skin);
    g.wall(m, y, eave, [eave + 0.001, peak], skin);
  }
}

function glazing(f, x, size, y, h, skin, trim = cream) {
  const l = x - size / 2, r = x + size / 2;
  f.panel(l, r, y, y + h, skin, 0.031);
  if (y < 4) {
    f.box(l - 0.067, r + 0.067, y - 0.105, y - 0.01, 0, 0.136, trim);
    return;
  }
  f.panel(l - 0.067, r + 0.067, y - 0.105, y - 0.01, trim, 0.136);
  f.deck(l - 0.067, r + 0.067, 0, 0.136, y - 0.01, trim);
  f.deck(l - 0.067, r + 0.067, 0.136, 0, y - 0.105, trim);
}

function crown(f, y, depth, color = iron) {
  f.box(0.002, f.length - 0.002, y - 0.19, y + 0.025, 0, depth, "capping", color);
}

function rooftop(f, x, back, y, length, depth, h) {
  f.box(x, x + length, y - 0.04, y + h, -back - depth, -back, "duct", silver, true);
}

function frontShop(f, l, r, tall, sill, skin, frame) {
  f.panel(l, r, sill, tall, skin, 0.035);
  f.box(l - 0.04, r + 0.04, sill - 0.085, sill - 0.01, 0, 0.151, frame);
}

function princessCorner(g, path) {
  const a = p(7.76, 800.32), b = p(7.88, 813.56), c = p(16.94, 813.5), d = p(16.85, 800.21);
  const wing = [p(7.94, 820.8), p(16.98, 820.72), c, b];
  const eave = 5.87;
  const main = [a, b, c, d];
  const [f, , rear, side] = block(g, main, eave, "siding", undefined, 0, null, 7.92);
  pitch(g, main, eave, 7.92);
  const [end, back, , salon] = block(g, wing, 5.74, "siding", undefined, 3, null, 7.34);
  for (const face of [end, back]) face.bays(0, face.length, -0.08, 5.74, 2, 2, "siding");
  pitch(g, wing, 5.74, 7.34);
  for (const face of [f, salon, side, end]) {
    face.bays(0, face.length, -0.04, 3.46, Math.ceil(face.length / 3.25), 1, "stone", 0.022, 0xe6d4c7);
    face.box(0.002, face.length - 0.002, 3.44, 3.64, 0, 0.47, iron);
    crown(face, 5.72, 0.255);
  }
  for (const x of [1.72, 5.03, 8.31, 11.63])
    glazing(f, x, 1.38, 4.06, 1.25, "pair");
  for (const face of [salon, rear, side, back])
    for (let x = 1.8; x < face.length - 0.82; x += 3.72)
      glazing(face, x, 1.09, 4.02, 1.36, "pale");
  f.box(0.3, 8.87, 2.5, 3.43, 0.025, 0.192, 0x252327);
  f.panel(2.92, 6.68, 2.515, 3.412, "grillies", 0.226);
  for (const [l, r] of [[0.38, 3.75], [5.26, 8.79]])
    frontShop(f, l, r, 2.48, 0.54, "grill", sand);
  f.panel(3.83, 5.18, 0.01, 2.49, "order", 0.055);
  f.panel(10.32, 11.16, 1.53, 2.09, "pale", 0.061);
  frontShop(salon, 0.47, 4.96, 2.97, 0.56, "salon", sand);
  salon.panel(5.23, 6.58, 0.01, 2.97, "door", 0.054);
  frontShop(side, 0.47, 3.6, 2.56, 0.75, "glass", sand);
  frontShop(side, 5.61, 8.5, 2.58, 0.75, "grill", sand);
  side.panel(4.09, 5.18, 0.01, 2.58, "door", 0.055);
  const east = block(g, [p(16.82, 800.22), p(16.9, 808.6), p(23.73, 808.56), p(23.71, 800.08)], 3.17, "ash");
  east[2].panel(0.81, 1.82, 0.01, 2.24, "service", 0.04);
  const south = block(g, [p(16.94, 814.65), p(16.95, 820.71), p(21.94, 820.79), p(21.95, 814.53)], 3.42, "ash");
  south[2].panel(0.87, 1.92, 0.01, 2.32, "exit", 0.04);
  path.polygon([p(7.62823, 800.31746), p(7.81097, 812.51108), p(7.80901, 812.57432),
    p(7.8559, 820.8022), p(7.95, 820.8), b, p(7.77, 800.3165)], 0.019);
}

function musicStore(g, path) {
  const a = p(12.535, 842.154), b = p(12.735, 862.125);
  const [f, , rear] = block(g, [a, b, p(37.497, 861.544), p(37.095, 841.946)], 4.44, "ash", 0xe2d5c6);
  const [annex, , east] = block(g, [p(19.93, 861.94), p(20.076, 868.915), p(38.63, 868.51), p(38.54, 861.546)], 4.32, "ash", 0xe2d5c6);
  east.panel(1.03, 3.76, 0, 2.93, "garage", 0.03);
  rear.panel(2, 3.16, 0, 2.31, "exit", 0.05);
  rear.panel(11, 14.1, 0, 2.98, "garage", 0.035);
  rooftop(annex, 1.59, 4.74, 4.32, 1.6, 2.19, 0.62);
  rooftop(f, 3.97, 14.58, 4.44, 1.74, 2.22, 0.96);
  f.box(0, f.length, 3.11, 4.56, 0, 0.52, "rib", slate);
  f.box(3.7, 15.2, 3.14, 5.21, 0.51, 0.67, "lm", iron, true);
  f.panel(0.45, 2.57, 0, 2.96, "set", 0.026);
  for (let i = 0; i < 4; i++) {
    const left = 3.05 + 4.23 * i;
    frontShop(f, left, left + 3.63, 3.1, 0.46, "instrument" + i, slate);
    f.box(left - 0.53, left - 0.08, -0.047, 3.108, 0, 0.42, "ash", "stone");
    f.stop(left - 0.48, left - 0.13, 0.36, 0.067, -0.05, 3.11);
  }
  path.polygon([p(8.39814, 841.58962), p(8.82924, 862.18085), b, a,
    p(12.53, 841.54), p(8.86435, 841.58396)], 0.019);
}

function railing(g, a, b, h, end = h, bars = false, omitEnds = false) {
  const f = g.face(a, b), w = f.length;
  const count = Math.max(1, Math.round(w / (bars ? 2.2 : 1.25)));
  function band(x1, x2, y, top, width) {
    const l = f.point(x1, 0.022), r = f.point(x2, 0.022);
    const l2 = f.point(x1, -0.022), r2 = f.point(x2, -0.022);
    g.wall(l, r, [y, top], [top + width, y + width], iron);
    g.wall(r2, l2, [top, y], [y + width, top + width], iron);
    g.quad(l, r, r2, l2, [y + width, top + width], [top + width, y + width], iron);
  }
  band(0, w, h + 0.95, end + 0.95, 0.053);
  if (bars) {
    for (const y of [0.25, 0.47, 0.69]) band(0, w, h + y, end + y, 0.03);
  }
  for (let i = 0; i <= count; i++) {
    const x = (i * w) / count, y = h + ((end - h) * i) / count;
    if (!omitEnds || (i && i < count)) {
      const l = x - 0.029, r = x + 0.029;
      f.panel(l, r, y - 0.01, y + 0.952, iron, 0.025);
      f.panel(r, l, y - 0.01, y + 0.952, iron, -0.025);
      g.wall(f.point(l, -0.025), f.point(l, 0.025), y - 0.01, y + 0.952, iron);
      g.wall(f.point(r, 0.025), f.point(r, -0.025), y - 0.01, y + 0.952, iron);
    }
    if (!bars && i && h === end) {
      const l = x - w / count + 0.025, r = x - 0.025;
      for (const [u, v] of [[l, r], [r, l]]) {
        const a = f.point(u, -0.013), b = f.point(v, -0.013);
        g.wall(a, b, [h, h + 0.932], [h + 0.971, h + 0.039], iron);
        g.wall(f.point(v, 0.013), f.point(u, 0.013), [h + 0.932, h], [h + 0.039, h + 0.971], iron);
      }
    }
  }
}

function hangingFlight(g, f, l, r, y, rise, depth) {
  const steps = Math.round(Math.abs(rise) / 0.213);
  for (let i = 0; i < steps; i++) {
    const a = l + (r - l) * i / steps, b = a + (r - l) / steps, z = y + rise * (i + 0.5) / steps;
    f.deck(a, b, 0.092, depth, z, iron);
    f.deck(a, b, depth, 0.092, z - 0.043, iron);
    g.wall(f.point(a, 0.092), f.point(a, depth), z - 0.044, z, iron);
  }
  for (const d of [0.088, depth]) {
    const a = f.point(l, d), b = f.point(r, d);
    g.wall(a, b, [y - 0.145, y + rise - 0.145], [y + rise + 0.026, y + 0.026], iron);
    g.wall(f.point(r, d + 0.022), f.point(l, d + 0.022), [y + rise - 0.145, y - 0.145], [y + 0.026, y + rise + 0.026], iron);
    railing(g, f.point(l, d + 0.012), f.point(r, d + 0.012), y, y + rise, false, true);
  }
}

function comics(g, path) {
  const a = p(8.27173, 862.20059), b = p(8.60386, 879.1071), c = p(11.84487, 881.58627);
  const ring = [a, b, c, p(32.707, 881.225), p(32.494, 870.334), p(20.052, 870.591), p(19.891, 861.98)];
  const [f, corner, side, rear] = block(g, ring, 11.98, "stucco", 0xf2b581, 0, null, 13.37);
  const lower = [p(7.79, 862.197), p(8.156, 879.344), p(11.695, 882.05), p(33.197, 881.665)];
  const upper = [p(8.11, 862.214), p(8.45, 879.172), p(11.792, 881.729), p(32.858, 881.36)];
  for (let i = 0; i < 3; i++) {
    g.quad(lower[i], lower[i + 1], upper[i + 1], upper[i], 11.87, 13.37, "ribs");
    g.quad(lower[i + 1], lower[i], ring[i], ring[i + 1], 11.87, 11.87, iron);
  }
  g.cap([...upper, ring[4], ring[5], ring[6]], 13.37, "roof");
  for (const [a, b] of [[upper[3], ring[4]], [ring[4], ring[5]], [ring[5], ring[6]], [ring[6], upper[0]]])
    g.wall(a, b, 11.98, 13.37, "ribs");
  f.panel(0, 6.88, -0.04, 2.73, 0x661d39, 0.028);
  frontShop(f, 0.48, 4.58, 2.72, 0.35, "kind", 0x4d182b);
  f.panel(4.85, 6.18, 0, 2.72, "door", 0.055);
  for (const x of [0.073, 6.28]) f.panel(x, x + 0.37, 1.39, 1.97, "kindGold", 0.051);
  f.box(0, 6.88, 2.73, 3.71, 0.026, 0.15, "kindred", iron);
  f.panel(6.88, 12.26, -0.04, 2.73, 0x36373d, 0.027);
  frontShop(f, 7.29, 9.12, 2.72, 0.52, "gallery", slate);
  frontShop(f, 9.37, 10.84, 2.72, 0.52, "salon", slate);
  f.panel(10.96, 12.12, 0, 2.72, "door", 0.061);
  f.box(6.88, 12.26, 2.73, 3.71, 0.027, 0.149, "munzy", slate);
  f.box(-0.02, f.length, 3.718, 3.86, 0, 0.23, cream);
  for (const [face, l, r] of [[f, 12.26, f.length], [side, 0, 5.23]]) {
    face.bays(l, r, -0.035, 2.78, 2, 1, "tiled", 0.026);
    face.panel(l, r, 2.78, 3.71, "bead", 0.045, 0xb9a79c);
    frontShop(face, l + 0.12, r - 0.16, 2.78, 0.65, "comics", wood);
  }
  side.box(0, 5.26, 3.718, 3.86, 0, 0.226, cream);
  side.panel(3.23, 4.66, 0.033, 0.304, "basement", 0.047);
  corner.panel(0, corner.length, -0.05, 3.73, "tiled", 0.023);
  frontShop(corner, 0.1, 2.27, 2.81, 0.64, "comics", wood);
  corner.panel(2.395, 3.886, 0.426, 2.81, "comicDoor", 0.06);
  corner.box(0, corner.length, 2.847, 3.773, 0, 0.23, "carry", cream);
  corner.box(-0.03, corner.length + 0.03, 3.786, 3.932, 0, 0.28, cream);
  for (let i = 0; i < 3; i++)
    corner.box(2.264, 4.012, 0.016 + i * 0.142, 0.158 + i * 0.142, 0.035, 0.862 - i * 0.282, slate);
  corner.stop(2.263, 4.014, 0.813, 0.047, -0.03, 0.45);
  for (const [face, row] of [
    [f, [1.57, 4.51, 7.45, 10.39, 13.34, 16.04]], [corner, [2.05]],
    [side, [2.34, 5.37, 8.41, 11.4, 14.37, 17.44]], [rear, [2.19, 5.58, 8.96]],
  ]) {
    for (const x of row) {
      glazing(face, x, face === corner ? 1.68 : 0.98, 4.66, 2.37, "pale");
      glazing(face, x, 1.04, 9.074, 1.92, "pale");
    }
  }
  const h = 4.334, u = f.point(f.length, 0.98), v = side.point(0, 0.98);
  for (const [face, l, r] of [[f, 15.3, f.length], [side, 0, 5.27], [side, 8.08, 13.51]]) {
    const t = l > 7 && face === side ? 2.33 : h;
    face.box(l, r, t - 0.126, t, 0, 0.98, iron);
    face.stop(l, r, 0.937, 0.042, t - 0.125, t + 1);
    railing(g, face.point(l, 0.934), face.point(r, 0.934), t);
  }
  g.quad(b, c, v, u, h - 0.11, h - 0.11, iron);
  g.quad(u, v, c, b, h, h, iron);
  g.wall(u, v, h - 0.11, h, iron);
  g.collision(u, v, 0.038, h - 0.105, h + 1);
  railing(g, u, v, h - 0.009, h - 0.009, false, true);
  hangingFlight(g, side, 5.27, 8.08, h, 2.33 - h, 0.95);
  hangingFlight(g, f, 11.25, 15.3, 8.365, h - 8.365, 0.95);
  f.box(9.18, 11.25, 8.241, 8.365, 0.025, 0.98, iron);
  railing(g, f.point(9.18, 0.945), f.point(11.25, 0.945), 8.365);
  rear.panel(1.21, 2.33, 0.005, 2.34, "exit", 0.034);
  path.polygon([p(9.3324, 879.66248), p(9.43138, 881.46921), p(9.85679, 881.42614), p(10.02731, 881.4381),
    p(11.65934, 881.45359), p(11.67853, 881.44788)], 0.019);
}

function revive(g, path) {
  const a = p(13.895, 901.112), b = p(14.118, 919.407);
  const [f, , east, side] = block(g, [a, b, p(42.662, 919.266), p(42.563, 901.038)], 4.24, "ash", 0x857f73);
  const w = f.length;
  f.bays(0, w, -0.03, 4.16, 4, 1, "ribs", 0.024, 0x6a6660);
  f.bays(0.5, 10.63, 0.46, 2.78, 3, 1, "night", 0.058);
  f.panel(11.05, 13.47, 0, 2.77, "set", 0.057);
  f.panel(14.08, 17.79, 0.46, 2.77, "night", 0.055);
  f.box(-0.09, w + 0.09, 2.83, 3.71, 0, 1.19, 0x262326, 0x37332c);
  f.stop(0, w, 1.15, 0.04, 2.83, 3.71);
  f.panel(5.14, 11.08, 2.88, 3.673, "karaoke", 1.236);
  f.panel(13.79, 14.33, 2.98, 3.53, "chalk", 1.23);
  g.quad(f.point(-0.074, 1.186), f.point(w + 0.074, 1.186), f.point(w + 0.074, -6.12), f.point(-0.074, -6.12), 3.71, 5.24, "ribs", 0x6a6762);
  f.panel(w + 0.074, -0.074, 4.237, 5.245, slate, -6.12);
  for (const [l, r] of [[1.186, -6.12], [-6.12, 1.186]]) {
    const x = l > 0 ? w : 0;
    g.wall(f.point(x + (x ? 0.074 : -0.074), l), f.point(x + (x ? 0.074 : -0.074), r), 3.697, l > 0 ? [5.24, 3.713] : [3.713, 5.24], slate);
  }
  for (const x of [4.62, 15.81, 23.43]) side.panel(x, x + 1.74, 0.01, 2.32, "exit", 0.041);
  east.panel(3.92, 5.22, 0.002, 2.29, "service", 0.046);
  rooftop(f, 0.76, 10.82, 4.24, 1.22, 1.87, 1.2);
  rooftop(f, 10.44, 12.09, 4.24, 2.56, 2.2, 1.86);
  rooftop(f, 15.54, 20.06, 4.24, 1.68, 1.99, 0.91);
  const edge = p(10.287, 901.107), end = p(10.465, 919.46);
  const patio = g.face(edge, end);
  for (const [l, r] of [[0, 11.04], [13.53, patio.length]]) {
    const a = patio.point(l, -0.193), b = patio.point(r, -0.193);
    railing(g, a, b, 0.024, 0.024, true);
    g.collision(a, b, 0.059, -0.08, 1.065);
  }
  for (const x of [0, patio.length]) {
    const r = patio.point(x, -0.193), s = f.point(x * w / patio.length, 0.056);
    railing(g, patio.point(x, -0.219), s, 0.024, 0.024, true, true);
    g.collision(r, s, 0.059, -0.08, 1.065);
  }
  for (let i = 0; i < 6; i++)
    g.quad(patio.point(i * patio.length / 6), patio.point((i + 1) * patio.length / 6),
      f.point((i + 1) * w / 6), f.point(i * w / 6), 0.019, 0.019, "patio");
  for (const x of [1.1, 3.77, 6.49, 9.24, 15.94]) {
    f.box(x - 0.072, x + 0.072, 0.014, 0.758, 1.67, 1.814, iron, iron, true);
    const top = Array.from({ length: 8 }, (_, j) =>
      f.point(x + 0.49 * Math.cos(j * Math.PI / 4), 1.742 - 0.49 * Math.sin(j * Math.PI / 4)));
    g.cap(top, 0.796, "patio");
    for (const [j, a] of top.entries()) g.wall(a, top[(j + 1) % 8], 0.745, 0.796, wood);
    for (const s of [x - 0.744, x + 0.744]) {
      f.box(s - 0.155, s + 0.155, 0.015, 0.422, 1.571, 1.928, iron, iron, true);
      f.box(s - 0.193, s + 0.193, 0.421, 0.471, 1.539, 1.96, wood, "patio", true);
    }
    f.stop(x - 0.72, x + 0.72, 1.75, 0.291, 0, 0.815);
  }
  path.polygon([edge, a, p(27.634, 901.075), p(27.559, 896.382),
    p(13.73706, 896.65178), p(13.72459, 896.25905), p(10.176, 896.445), p(10.25685, 897.99947)], 0.019);
}

function rare(g, path) {
  const a = p(10.75545, 919.67642), b = p(11.25336, 935.38604);
  const [f, south, , east] = block(g, [a, b, p(40.699, 934.768), p(44.924, 930.382), p(45.574, 919.235)], 7.39, "clay", 0xe5cccc);
  const w = f.length;
  f.bays(0, w, -0.036, 4.165, 10, 4, "panel", 0.032);
  f.box(0, w, 4.175, 4.294, 0, 0.159, sand);
  for (const l of [0.65, 3.29, 10.83, 13.41]) {
    f.panel(l, l + 1.75, 0.629, 3.497, 0x29272b, 0.053);
    f.panel(l + 0.28, l + 1.471, 4.997, 6.883, "rareGrid", 0.032);
  }
  for (const x of [2.51, 12.704]) f.panel(x, x + 0.579, 2.26, 3.492, "rareGrid", 0.055);
  f.bays(5.394, 10.33, 0.009, 2.9, 2, 1, "set", 0.071);
  f.panel(7.404, 8.274, 5.413, 6.28, "rareIcon", 0.04);
  crown(f, 7.345, 0.2);
  f.stop(4.94, 10.69, 2.131, 0.048, 3.129, 3.327);
  f.box(4.936, 10.696, 3.204, 3.32, 0.036, 2.18, iron, 0x898f90);
  for (const x of [5.02, 6.902, 8.761, 10.618]) {
    f.box(x - 0.044, x + 0.044, 3.128, 3.193, 0.02, 2.175, iron);
    const l = f.point(x, 0.023), r = f.point(x, 2.147);
    g.wall(l, r, [4.246, 3.304], [3.349, 4.291], iron);
    g.wall(f.point(x + 0.052, 2.147), f.point(x + 0.052, 0.023), [3.304, 4.246], [4.291, 3.349], iron);
  }
  f.panel(6.37, 9.32, 3.358, 4.146, "rare", 0.064);
  south.bays(0, 5.23, 0.01, 4.151, 4, 4, "panel", 0.04);
  for (const x of [13.14, 24.24]) south.panel(x, x + 1.26, 0, 2.388, "exit", 0.036);
  east.panel(3.08, 6.19, 0, 2.971, "garage", 0.037);
  g.quad(f.point(0.05, -4.75), f.point(w - 0.05, -4.75), f.point(w - 0.05, -16.05), f.point(0.05, -16.05),
    7.381, 9.057, "roof", 0xc58e80);
  g.quad(f.point(w - 0.05, -27.2), f.point(0.05, -27.2), f.point(0.05, -16.05), f.point(w - 0.05, -16.05),
    7.381, 9.057, "roof", 0xc58e80);
  for (const x of [0.05, w - 0.05]) {
    const l = x < 1 ? -27.2 : -4.75, r = x < 1 ? -4.75 : -27.2;
    g.wall(f.point(x, l), f.point(x, -16.05), 7.365, [9.057, 7.381], "clay");
    g.wall(f.point(x, -16.05), f.point(x, r), 7.365, [7.381, 9.057], "clay");
  }
  rooftop(f, 2.74, 1.13, 7.39, 1.92, 2.48, 1.04);
  rooftop(f, 11.7, 0.97, 7.39, 2.32, 2.87, 0.91);
  rooftop(f, 2.18, 27.64, 7.39, 2.58, 2.61, 1.09);
  path.polygon([p(10.465, 919.46), p(10.62853, 936.30214), p(11.284, 936.291), b, a,
    p(14.118, 919.407)], 0.019);
}

function sushi(g, path) {
  const a = p(10.717, 939.197), b = p(10.876, 948.852), c = p(11.015, 955.698);
  const ring = [a, b, p(21.287, 948.782), p(21.225, 939.098)];
  const [f, , , side] = block(g, ring, 6.892, "siding", undefined, 0, null, 8.865);
  pitch(g, ring, 6.892, 8.865);
  const [fire] = block(g, [b, c, p(22.22, 955.632), p(22.06, 948.776)], 7.314, "siding");
  const [, , rear] = block(g, [p(21.212, 939.315), p(21.253, 948.739), p(28.12, 948.48), p(28.03, 939.21)], 3.43, "brick");
  rear.panel(0.74, 1.92, 0.005, 2.47, "exit", 0.037);
  const [, , east] = block(g, [p(22.036, 950.582), p(22.183, 958.78), p(36.808, 958.797), p(36.676, 950.362)], 5.118, "ash");
  east.panel(2.42, 3.54, 0.005, 2.32, "service", 0.041);
  for (const face of [f, fire]) {
    face.box(0, face.length, 3.545, 3.832, 0, 0.39, 0x24473b);
    face.box(0, face.length, 3.837, 3.937, 0, 0.5, 0x344d40);
    crown(face, face === f ? 6.861 : 7.29, 0.224);
  }
  for (const x of [1.92, 4.927, 7.967]) glazing(f, x, 1.089, 4.466, 1.914, "pale");
  for (const x of [1.625, 4.94]) glazing(fire, x, 1.611, 4.476, 1.955, "pair");
  side.bays(0, side.length, -0.04, 3.93, 3, 1, "buff", 0.021);
  side.panel(3.41, 4.528, 0, 2.63, "service", 0.051);
  f.panel(0, f.length, -0.042, 3.543, wood, 0.027);
  frontShop(f, 0.39, 4.184, 3.202, 0.629, "sushi", wood);
  frontShop(f, 6.17, 8.785, 3.202, 0.629, "salon", wood);
  f.panel(4.523, 5.89, 0, 2.52, "door", 0.038);
  f.panel(4.396, 6.06, 2.55, 3.248, "slats", 0.053);
  for (const [l, r] of [[0.397, 4.174], [6.17, 8.78]]) f.bays(l, r, 0.07, 0.505, 3, 1, "trim", 0.052);
  for (const x of [0.082, 4.325, 6.072, 8.926, 9.492])
    f.box(x - 0.069, x + 0.069, -0.021, 3.532, 0.022, 0.189, "trim", wood);
  const blade = g.face(f.point(4.205, 0.081), f.point(4.205, 1.21));
  blade.stop(0, blade.length, 0.046, 0.048, 2.665, 3.039);
  blade.box(0, blade.length, 2.664, 3.037, 0, 0.092, "watami", sand);
  g.wall(blade.point(blade.length), blade.point(0), 2.664, 3.037, "watami");
  fire.bays(0, fire.length, -0.044, 3.541, 2, 1, "buff", 0.025);
  fire.panel(0.22, 1.268, 0.006, 2.694, "service", 0.057);
  fire.panel(1.51, 6.676, 0.018, 3.498, 0x1d1a19, 0.048);
  fire.panel(1.65, 2.858, 0, 2.733, "door", 0.067);
  fire.panel(3.01, 6.603, 0.26, 2.695, "barbecue", 0.071);
  fire.box(1.514, 6.675, 2.758, 3.513, 0.035, 0.22, "bbq", iron);
  path.polygon([p(10.65764, 938.5052), p(10.74034, 946.99371), p(10.9141, 955.7), c, b, a], 0.019);
}

function canopy(g, f, l, r, label, reach = 0.926) {
  const a = f.point(l, reach), b = f.point(r, reach), c = f.point(r, 0.018), d = f.point(l, 0.018);
  f.stop(l, r, reach - 0.041, 0.041, 3.214, 3.394);
  g.quad(a, b, c, d, 3.34, 4.477, label);
  g.wall(d, a, 3.297, [3.344, 4.476], iron);
  g.wall(b, c, 3.297, [4.476, 3.344], iron);
  g.quad(b, a, d, c, 3.321, 4.455, 0x39352e);
  f.panel(l, r, 3.216, 3.347, 0x22201f, reach);
}

function hotelBay(f, x, y, arched) {
  glazing(f, x, 0.963, y, 2.122, arched ? "topSash" : "sash", 0x968363);
  f.panel(x - 0.614, x + 0.614, y + 2.129, y + 2.418, "lintel", 0.042);
  if (arched) f.panel(x - 0.542, x + 0.542, y - 0.541, y - 0.14, "frieze", 0.022, 0xdacfbf);
}

function waterlooHotel(g, path) {
  const a = p(11.015, 955.698), b = p(11.4723, 975.0695), c = p(25.511, 974.33), d = p(25.179, 955.423);
  const ring = [a, b, c, d];
  const [f, side, back] = block(g, ring, 12.385, "buff", undefined, 2, null, 14.32);
  const w = f.length, depth = side.length;
  f.bays(0, w, 0.931, 14.126, 5, 4, "buff");
  f.bays(0, w, -0.031, 0.931, 6, 1, "hotelStone");
  side.bays(0, depth, -0.034, 0.931, 4, 1, "hotelStone");
  side.bays(0, depth, 0.931, 12.902, 4, 3, "buff");
  side.panel(depth, 0, 12.38, 12.902, 0x736653, 0.008);
  g.wall(d, a, 12.385, [14.126, 12.44], "buff");
  g.quad(a, b, c, d, 14.116, 12.383, "roof", 0xd7cdbd);
  for (const face of [f, side]) {
    face.box(0, face.length, 0.946, 1.044, 0, 0.105, 0x938369);
    face.bays(0, face.length, 12.902, 13.592, Math.ceil(face.length / 3.3), 1, "frieze", 0.036);
    face.bays(0, face.length, 13.594, 14.127, 5, 1, "buff", 0.04);
    face.panel(face.length, 0, 12.908, 14.125, 0x736653, 0.008);
    face.box(0.01, face.length, 13.75, 14.212, 0.02, 0.31, "capping", iron);
    face.box(0, face.length, 14.22, 14.322, 0.018, 0.411, 0x453e39);
  }
  const center = 10.83;
  for (const x of [1.245, 3.494, 5.727, 7.942, center, 13.686, 15.954, 18.067]) {
    hotelBay(f, x, x === center ? 6.43 : 6.137, false);
    hotelBay(f, x, x === center ? 10.394 : 10.079, true);
    if (x !== center) f.panel(x - 0.631, x + 0.631, 0.117, 0.886, "basement", 0.036);
  }
  for (const x of [0.142, 9.217, 12.144, w - 0.496]) {
    f.box(x, x + 0.357, 1.047, 13.746, 0, 0.121, "buff");
    f.panel(x, x + 0.357, 5.151, 5.431, "frieze", 0.158);
  }
  f.panel(9.298, 12.397, 13.593, 15.161, "buff", 0.138);
  f.panel(10.242, 11.398, 14.294, 14.981, "crest", 0.195);
  for (const [l, r, h, high] of [[9.291, center, 15.171, 15.951], [center, 12.41, 15.951, 15.171]]) {
    const a = f.point(l, 0.138), b = f.point(r, 0.138);
    g.wall(a, b, 15.161, [high, h], "buff");
    g.wall(f.point(l, 0.327), f.point(r, 0.327), [h, high], [high + 0.207, h + 0.207], iron);
    g.quad(f.point(l, 0.332), f.point(r, 0.332), f.point(r, -0.36), f.point(l, -0.36),
      [h + 0.207, high + 0.207], [high + 0.207, h + 0.207], iron);
    g.wall(f.point(r, -0.34), f.point(l, -0.34), 14.11, [h + 0.206, high + 0.206], "buff");
  }
  for (const [x, d] of [[9.29, 1], [12.415, -1]]) {
    g.wall(f.point(x, -0.333 * d), f.point(x, 0.333 * d), 14.09, 15.37, "buff");
  }
  f.panel(0.661, 2.021, 0.003, 3.552, "hotelDoor", 0.047);
  frontShop(f, 2.665, 4.253, 4.413, 1.529, "night", sand);
  frontShop(f, 4.693, 8.842, 4.427, 1.539, "hotelGlass", sand);
  f.box(4.575, 8.994, 4.433, 4.841, 0.025, 0.154, slate);
  f.panel(9.825, 11.881, 0.008, 4.197, "hotelDoor", 0.049);
  f.panel(12.979, 14.308, 0.015, 3.444, "cafeDoor", 0.053);
  frontShop(f, 14.879, 18.664, 3.983, 1.52, "hotelGlass", sand);
  for (const [l, r] of [[4.673, 8.921], [14.851, 18.656]]) {
    f.box(l, r, 1.143, 1.444, 0.04, 0.357, 0x998460);
    f.box(l + 0.028, r - 0.028, 1.446, 1.715, 0.021, 0.321, "blooms");
  }
  canopy(g, f, 9.62, 12.084, "hotel");
  canopy(g, f, 12.611, 14.611, "pur");
  canopy(g, f, 14.778, 18.784, "pur");
  for (const x of [1.47, 3.97, 6.52, 9.09, 11.98]) {
    hotelBay(side, x, 6.132, false);
    hotelBay(side, x, 10.073, true);
    side.panel(x - 0.52, x + 0.52, 0.057, 0.894, "basement", 0.053);
    if (x > 2) glazing(side, x, 1.131, 1.764, 2.427, "sash", sand);
  }
  side.box(0.835, 2.114, 1.719, 4.118, 0, 0.121, "board", wood);
  canopy(g, side, 2.96, 7.539, "pur");
  for (const h of [5.974, 9.911]) {
    side.box(8.219, 12.116, h - 0.135, h, 0.002, 1.069, iron);
    side.stop(8.21, 12.121, 1.026, 0.043, h - 0.135, h + 1);
    railing(g, side.point(8.241, 1.037), side.point(12.086, 1.037), h);
  }
  hangingFlight(g, side, 8.246, 12.093, 5.974, 3.937, 1.033);
  hangingFlight(g, side, 4.891, 8.213, 2.685, 3.289, 1.035);
  back.bays(0.7, back.length - 0.7, 9.641, 11.62, 8, 1, "weather", 0.04);
  rooftop(f, 1.02, 4.561, 13.31, 3.48, 1.94, 1.2);
  rooftop(f, 3.152, 7.147, 12.95, 1.643, 1.46, 0.939);
  const courtyard = p(25.36, 965.214), rear = p(51.536, 964.71);
  const [, , east, north] = block(g, [p(25.279, 958.92), courtyard, rear, p(51.406, 958.896)], 5.231, "buff");
  const [, extension] = block(g, [courtyard, c, p(51.76, 973.72), rear], 9.19, "ash");
  extension.box(0, extension.length, 8.853, 9.22, 0, 0.245, "capping", iron);
  for (let x = 1.37; x < extension.length - 0.58; x += 2.62) {
    glazing(extension, x, 1.084, 5.748, 2.142, "sash", sand);
    if (x > 4 && x < 20) glazing(extension, x, 1.12, 1.431, 2.18, "sash", sand);
  }
  for (const x of [0.717, 21.66]) extension.panel(x, x + 1.556, 0.003, 2.843, "service", 0.043);
  north.panel(7.64, 8.75, 0.005, 2.347, "service", 0.029);
  east.panel(2.92, 5.94, 0.002, 2.889, "garage", 0.031);
  path.polygon([p(10.9141, 955.7), p(11.27949, 974), p(11.28672, 974.16481), p(11.45513, 974.23992), b, a], 0.019);
  path.polygon([b, p(16.3421, 974.9568), p(16.3346, 974.5474), p(21.387, 974.4276),
    p(21.4134, 975.545), p(29.41219, 974.50561), p(29.45399, 974.7877), p(29.44089, 974.23598), c], 0.019);
  path.polygon([p(29.42095, 974.83102), p(29.47388, 976.43536), p(29.4931, 976.43536), p(29.45491, 974.8266)], 0.019);
}

export function kingDupontEast(key, data, group, edges, details, road, path) {
  if (key !== "3_3") return data;
  if (!material) {
    const map = texture("art/KingDupontEast");
    map.flipY = false;
    material = new MeshStandardMaterial({ map, roughness: 0.76, vertexColors: true });
  }
  const g = frontageMesh(group, edges, { images, material });
  princessCorner(g, path);
  musicStore(g, path);
  comics(g, path);
  revive(g, path);
  rare(g, path);
  sushi(g, path);
  waterlooHotel(g, path);
  g.finish("King North at Dupont");
  return { ...data, b: data.b.filter((row) => !sites.has(wayID(row))) };
}

const images = {
  buff: [0, 0, 4, 3], stone: [4, 0, 4, 3], ash: [8, 0, 5, 3], clay: [13, 0, 4, 3],
  slate: [17, 0, 4, 3], roof: [21, 0, 3, 3], stucco: [24, 0, 2, 2], white: [28, 0, 1, 1],
  duct: [29, 0, 2, 1], bead: [30, 1, 2, 2], capping: [31, 0, 1, 1], siding: [24, 2, 4, 2],
  rib: [4, 3, 4, 1], frieze: [8, 3, 4, 1], lintel: [12, 3, 3, 1], blooms: [18, 3, 6, 1],
  sash: [0, 4, 2, 4], topSash: [2, 4, 2, 4], pale: [4, 4, 2, 4], pair: [6, 4, 4, 4],
  weather: [10, 4, 2, 4], service: [12, 4, 2, 4], glass: [14, 4, 6, 4], night: [20, 4, 4, 4],
  door: [24, 4, 2, 4], set: [26, 4, 4, 4], basement: [30, 4, 2, 2], hotelDoor: [0, 8, 2, 5],
  cafeDoor: [2, 8, 2, 5], hotelGlass: [4, 8, 6, 4], hotelStone: [10, 8, 4, 4],
  pur: [14, 8, 6, 2], hotel: [14, 10, 4, 2], crest: [18, 10, 2, 2], board: [20, 8, 3, 4],
  salon: [23, 8, 6, 4], rareGrid: [29, 8, 3, 4], trim: [4, 12, 3, 1], slats: [7, 12, 4, 1],
  watami: [11, 12, 3, 1], bbq: [14, 12, 6, 1], grillies: [20, 12, 5, 2], rare: [25, 12, 4, 2],
  kindGold: [29, 12, 2, 2], grill: [0, 13, 7, 4], kind: [7, 13, 5, 4], gallery: [12, 13, 5, 4],
  barbecue: [17, 14, 5, 4], sushi: [22, 14, 6, 4], rareIcon: [28, 14, 2, 2],
  exit: [30, 14, 2, 4], chalk: [28, 16, 2, 2], kindred: [0, 17, 9, 1], munzy: [9, 17, 8, 1],
  carry: [0, 18, 6, 2], comics: [6, 18, 7, 4], comicDoor: [13, 18, 2, 4],
  karaoke: [15, 18, 7, 2], lm: [22, 18, 10, 2], tiled: [0, 20, 3, 2], garage: [3, 20, 3, 2],
  instrument0: [15, 20, 4, 4], instrument1: [19, 20, 4, 4], instrument2: [23, 20, 4, 4],
  instrument3: [27, 20, 4, 4], order: [7, 22, 2, 4], panel: [0, 26, 4, 3], brick: [4, 26, 4, 3],
  patio: [8, 26, 4, 3], ribs: [12, 26, 3, 3],
};
