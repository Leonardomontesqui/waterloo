import { axes } from "./plan.js";
import { site, union } from "./king-south-kit.js";
import { sunGardens } from "./king-south-gardens.js";

const frame = axes(...union.point(-47.4, -47.42), union.angle);
const limestone = 0xd3c5ac, limestoneLight = 0xe6dac5;
const shades = [0xf1eee9, 0xced5d3, 0xe1e0d4, 0xc4cbcf, 0xf3ede6];

function tower(mesh, kit) {
  const { p, rect, sides, block } = kit;
  const core = rect(-96.14, -68.92, -56.98, -29.06);
  for (let i = 0; i < core.length; i++) {
    const f = mesh.face(core[i], core[(i + 1) % 4]);
    f.bays(0, f.length, 18.74, 77.43, 4, 14, "ribbon", 0, shades);
    const mid = f.length * 0.5;
    for (const side of [-1, 1]) {
      for (const [off, width, reach, height] of [
        [7.54, 0.41, 1.96, 83.46], [13.18, 0.44, 1.15, 81.41], [18.82, 0.57, 0.72, 78.22],
      ]) {
        const u = mid + off * side;
        f.box(u - width, u + width, 18.74, height, -0.06, reach, "pier", limestone, true);
      }
    }
  }
  mesh.cap(core, 77.43, "roof");
  const crown = [
    [-69.33, -70.68], [-83.8, -70.68], [-83.8, -66.13], [-93.76, -56.16],
    [-97.71, -56.16], [-97.71, -41.82], [-93.76, -41.82], [-83.8, -31.87],
    [-83.8, -27.45], [-69.33, -27.45], [-69.33, -31.87], [-59.38, -41.82],
    [-55.24, -41.82], [-55.24, -56.16], [-59.38, -56.16], [-69.33, -66.13],
  ].map(([x, z]) => p(x, z));
  const faces = sides(crown, 77.43, 81.47, "pier", 0xd6d3cb);
  for (const i of [0, 4, 8, 12]) {
    const f = faces[i];
    f.panel(0, f.length, 77.43, 81.47, "sunLife", 0.096);
    f.box(-0.16, f.length + 0.16, 81.47, 81.81, -0.46, 0.24, "metal");
  }
  mesh.cap(crown, 81.47, "roof", 0xe6e8e7);
  block(-70.89, -50.6, -60.51, -37.3, 81.47, 86.17, "vent", 0x888589, "metal");
  block(-70.84, -50.54, -66.29, -37.35, 86.17, 88.64, "pier", 0x948e83, "metal");
}

function additions(mesh, kit) {
  const { p, sides, block } = kit;
  const plan = [
    [-37.08, -79.89], [-101.8, -79.89], [-101.8, -38.32],
    [-131.45, -38.32], [-131.45, 24.07], [-83.77, 24.07],
    [-83.77, 29.43], [-59.92, 29.43], [-59.92, -10.97],
    [-46.96, -10.97], [-46.96, -26.22], [-37.08, -26.22],
  ].map(([x, z]) => p(x, z));
  sides(plan, -0.11, 1.29, "stone", 0xad9989, true);
  const faces = sides(plan, 1.29, 18.08, "pier", 0xcec9bd);
  for (const [i, f] of faces.entries()) {
    const n = Math.round(f.length / 3.06);
    f.bays(0.42, f.length - 0.42, 1.29, 17.86, n, 4, "postwar", 0.063, shades);
    if ([0, 3, 4, 6].includes(i)) {
      f.panel(1.4, 4.39, 0.014, 3.41, "agency", 0.124);
      f.box(1.02, 4.74, 3.45, 3.74, 0, 1.29, "metal");
    }
  }
  sides(plan, 18.08, 18.74, "metal");
  mesh.cap(plan, 18.74, "roof", 0xd0cdc2);
  block(-116.15, -13.85, -68.18, 14.28, 18.74, 22.78, "pier", 0xd2d1cc, "roof");
  block(-114.81, -12.32, -72.91, 4.82, 22.78, 24.66, "metal", null, "metal");
  block(-128.7, -11.8, -116.33, 0.61, 18.74, 24.48, "vent", null, "metal");
  block(-61.32, -24.46, -47.29, -11.21, 18.74, 20.84, "metal", null, "roof");
  for (const l of [-60.66, -56.26, -51.86])
    block(l, -24, l + 3.4, -11.64, 20.84, 23.35, "ribbon", null, "ribbon");
  block(-59.92, -10.97, -56.23, 10.09, -0.09, 7.11, "ribbon", null, "metal", true, 1);
  const wing = block(-37.08, -74.2, -14.05, -26.69, -0.08, 12.18, "stone",
    0xd3b995, "roof", true, 1);
  for (const i of [0, 2, 3]) {
    const f = wing[i];
    f.bays(0.53, f.length - 0.53, 1.66, 11.44, i === 3 ? 13 : 6, 2, "postwar", 0.041, shades);
    f.box(0, f.length, 11.56, 11.89, 0, 0.35, limestone);
  }
  block(-36.47, -70.21, -24.16, -35.68, 12.18, 14.54, "pier", null, "roof");
  block(-32.32, -67.54, -24.51, -54.8, 14.54, 16.18, "vent", null, "metal");
}

function portico(mesh, fine, kit) {
  const { p, block } = kit;
  const f = mesh.face(p(-0.52, 0), p(-0.52, -1));
  f.panel(-1.38, 1.38, 0.42, 3.38, "oak", 0.08);
  f.panel(-1.8, 1.8, 3.67, 9.42, "arch", 0.075);
  f.box(-2.01, 2.01, 3.34, 3.7, 0, 1.15, "wreath", limestone);
  f.box(-1.77, 1.77, 3.7, 4.54, 0, 1.07, "balusters", limestoneLight);
  f.box(-2.48, 2.48, -0.09, 0.42, 0, 2.91, "base", limestone);
  f.box(-2.67, 2.67, -0.09, 0.224, 2.91, 3.48, "stone", limestone);
  f.stop(-2.72, 2.72, 3.37, 0.14);
  for (const k of [-1, 1]) {
    const z = k * 3.49;
    block(0.36, z - 1.16, 2.18, z + 1.16, -0.05, 1.74, "base", null, limestone, true);
    for (const axis of [z - 0.59, z + 0.59]) {
      const base = (d) => Array.from({ length: 10 }, (_, i) => {
        const a = -i * Math.PI / 5;
        return p(1.33 + d * Math.cos(a), axis + d * Math.sin(a));
      });
      const lower = base(0.494), upper = base(0.409);
      for (let i = 0; i < 10; i++) {
        const j = (i + 1) % 10;
        mesh.quad(lower[i], lower[j], upper[j], upper[i], 2.13, 9.58, "fluted");
      }
      block(0.79, axis - 0.54, 1.87, axis + 0.54, 1.74, 2.13, "metal",
        0xefe3cb, limestoneLight);
      block(0.76, axis - 0.555, 1.9, axis + 0.555, 9.58, 10.05, "capital", null, limestone);
    }
  }
  block(-0.52, -4.74, 2.21, 4.74, 10.05, 11.68, "carving", null, null, false, 1);
  block(-0.52, -4.97, 2.41, 4.97, 11.68, 11.97, "metal", 0xfff5dc, limestone, false, 1);
  block(-10.94, -4.04, -0.13, 4.04, 13.42, 14.27, "stone", null, "roof");
  const front = (u, d = 0) => p(2.36 + d, -u);
  mesh.quad(front(-4.87), front(4.87), front(2.62), front(-2.62), 11.97, 13.74, "relief");
  mesh.quad(front(-2.62), front(2.62), front(0.12), front(-0.12), 13.74, 14.64, "stone");
  for (const k of [-1, 1]) {
    const band = fine.face(front(0), front(1));
    const profile = [[4.87, 11.97], [2.62, 13.74], [0.12, 14.64]];
    for (let i = 0; i < 2; i++) {
      let [a, low] = profile[i], [b, high] = profile[i + 1];
      const l = k < 0 ? -3.16 : 0, r = k < 0 ? 0 : -3.16;
      mesh.quad(front(a * k, l), front(a * k, r), front(b * k, r), front(b * k, l),
        low, high, "stone");
      const d = 0.116;
      fine.quad(band.point(a * k - d, 0.04), band.point(a * k + d, 0.04),
        band.point(b * k + d, 0.04), band.point(b * k - d, 0.04), low, high, limestoneLight);
    }
  }
  mesh.cap(kit.rect(-0.8, -0.12, 2.36, 0.12), 14.64, limestoneLight);
}

function original(mesh, fine, kit) {
  const { p, rect, block, sides } = kit;
  const plan = rect(-56.23, -17.24, -0.52, 17.24);
  sides(plan, -0.1, 1.91, "base", 0xe2dccd, true, 3.1);
  const facade = sides(plan, 1.91, 10.78, "buff", 0xf9dda9, false, 4.1);
  const cornice = rect(-56.71, -17.72, -0.04, 17.72);
  sides(cornice, 11.56, 11.94, "metal", 0xfef0d6);
  mesh.cap(cornice, 11.94, "roof");
  sides(plan, 11.94, 13.42, "buff", 0xf7dfa8, false, 3.9);
  mesh.cap(plan, 13.42, "roof", 0xbebab1);
  for (const i of [0, 1, 2, 3]) {
    const j = (i + 1) % 4;
    mesh.quad(cornice[j], cornice[i], plan[i], plan[j], 11.56, 11.56, limestone);
    const f = facade[i], close = fine.face(plan[i], plan[j]), w = f.length;
    const entrance = i === 3;
    const count = entrance ? 3 : i === 1 ? 4 : 7;
    for (const k of [-1, 1]) {
      const x = k === -1 ? 0 : w - 0.95;
      f.bays(x, x + 0.95, 1.91, 10.78, 1, 3, "quoins", 0.074);
      const center = 0.5 * w + k * (0.5 * w - 9);
      f.panel(center - 2.14, center + 2.14, 12.07, 13.19, "balusters", 0.042);
      for (let a = 0; a < count; a++) {
        const x = w / 2 + k * (w / 2 - 2.97 - a * (entrance ? 3.76 : 3.79));
        const tone = shades[(a + i + k + 1) % shades.length];
        f.panel(x - 1.15, x + 1.15, 2.04, 6.36, "lower", 0.054, tone);
        f.panel(x - 0.98, x + 0.98, 6.97, 10.07, "upper", 0.055, tone);
        if (entrance || i === 2) {
          close.box(x - 1.21, x + 1.21, 6.25, 6.43, 0, 0.193, limestone);
          close.box(x - 1.06, x + 1.06, 6.9, 7.025, 0, 0.158, limestoneLight);
        }
      }
    }
    f.bays(0, w, 10.78, 11.56, Math.round(w / 4.85), 1, "dentil");
  }
  block(-55.57, -10.71, -30.85, 10.31, 13.42, 15.21, "metal", null, "metal");
  block(-30.85, -8.55, -11.43, 8.55, 13.42, 15.32, "pier", null, "metal", false, 1);
  const ridge = rect(-30.73, -0.09, -19.43, 0.09);
  const bottom = rect(-30.73, -4.74, -19.43, 4.74);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    mesh.quad(bottom[i], bottom[j], ridge[j], ridge[i], 15.32, 18.5, "display");
  }
  mesh.cap(ridge, 18.5, 0x607371);
  portico(mesh, fine, kit);
}

export function mutualLife(mesh, fine, iron) {
  const kit = site(mesh, frame);
  tower(mesh, kit);
  additions(mesh, kit);
  original(mesh, fine, kit);
  sunGardens(mesh, iron, kit);
}
