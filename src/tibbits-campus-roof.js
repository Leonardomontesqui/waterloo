import { tibbits, threshold, solarPosts } from "./tibbits-campus-plan.js";

const { point } = tibbits;
const frame = 0x9eacb3;

export function canopy(m, near) {
  const left = 54.2, right = 156.6, base = 11.78, top = 13.31;
  for (const u of solarPosts) {
    for (const v of [-5.55, -13.5]) {
      const front = v > -10, collar = front ? 1.32 : 1.49;
      m.post(u, v, 0.425, front ? 0.35 : threshold - 0.025, collar, 0xbcb8af);
      m.post(u, v, 0.245, collar, collar + 0.23, 0x505a62);
      m.post(u, v, 0.228, collar + 0.23, base + 0.02, 0x909ca4);
      near.post(u, v, 0.36, base - 0.2, base, 0x687789);
      near.post(u, v, 0.26, 5.12, 5.18, 0x45535a);
      near.post(u, v, 0.26, 5.18, 5.57, 0xe9edef);
      m.collision(point(u - 0.005, v), point(u + 0.005, v), 0.422, -0.1, base);
      const chord = front ? -5.55 : -13.55;
      m.beam([u, base, chord - 2], [u, base, chord + 2], 0.13, frame);
      for (const x of [-1.6, 1.6])
        m.beam([u, base - 0.08, v], [u + x, top, chord], 0.095, frame);
    }
  }
  for (const [x, y] of [[55.8, 11.52], [127.8, 10.32], [145.4, 10.32]]) {
    for (const z of [-3.55, -11.55])
      m.shell(x - 0.18, z - 0.18, x + 0.18, z + 0.18, y, base, "steel", frame);
  }
  for (let j = 0; j < 4; j++) {
    const front = -1.55 - j * 4, back = front - 2.05;
    for (let i = 0; i < 16; i++) {
      const x = left + i * 6.4;
      const a = point(x, back), b = point(x, front);
      const c = point(x + 6.4, front), d = point(x + 6.4, back);
      m.quad(a, b, c, d, [13.87, 13.32], [13.32, 13.87], "pv");
      m.quad(b, a, d, c, [13.24, 13.79], [13.79, 13.24], "rack");
    }
    m.side(left, front, right, front).panel(0, 102.4, 13.24, 13.32, 0xd9dfe0);
    m.side(right, back, left, back).panel(0, 102.4, 13.79, 13.87, 0x9ca7b0);
    const bottom = front - 2;
    m.beam([left, base, bottom], [right, base, bottom], 0.083, frame);
    m.beam([left, top, front], [right, top, front], 0.073, frame);
    for (let i = 0; i < 32; i++) {
      const x = left + i * 3.2, pivot = [x + 1.6, base, bottom];
      const lattice = !j ? m : near;
      lattice.beam(pivot, [x, top, front], 0.054, frame);
      lattice.beam(pivot, [x + 3.2, top, front], 0.054, frame);
      near.beam(pivot, [x + (i % 2) * 3.2, top, front - 4], 0.045, frame);
      near.beam([x, 13.16, front], [x, 13.71, back], 0.04, frame);
    }
  }
  m.beam([left, top, -17.55], [right, top, -17.55], 0.075, frame);
  for (let i = 0; i <= 32; i++) {
    const x = left + i * 3.2;
    (i % 4 ? near : m).beam([x, top, -17.55], [x, top, -1.55], 0.07, frame);
  }
}

function condensers(m, x, z, h, cols, rows, size) {
  const w = cols * size, d = rows * size;
  m.shell(x, z, x + w, z + d, h, h + 0.27, 0x6c7476, 0x7c868b);
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const x0 = x + size * i + 0.09, z0 = z + size * j + 0.09;
      m.shell(x0, z0, x0 + size - 0.18, z0 + size - 0.18, h + 0.27, h + size * 0.68,
        "grille", "fan");
    }
  }
}

export function plant(m) {
  for (const x of [171.45, 176.82]) condensers(m, x, -85.1, 19.95, 1, 5, 3.6);
  condensers(m, 166.35, -73.1, 19.95, 1, 2, 3.1);
  condensers(m, 171.3, -63.8, 19.95, 5, 2, 1.55);
  m.shell(165.9, -84.6, 169.3, -73.3, 19.95, 21.47, "steel", "grille");
  m.shell(163.8, -37.8, 168.6, -33.2, 24.57, 26.18, "steel", "grille");
  m.post(165.2, -28.1, 0.56, 24.57, 25.7, 0xc0c2c1, 8);
  m.post(168.1, -29.6, 0.47, 24.57, 25.42, 0xacabaa, 8);
  for (const [x, z, w, d, h, height] of [
    [21.8, -76.9, 6.45, 10.85, 10.32, 2.04], [53, -83.4, 7.7, 4.6, 10.32, 1.78],
    [84.6, -85, 11.6, 5.6, 10.32, 2.15], [126.9, -76.2, 5.2, 10.7, 10.32, 2.09],
    [14.9, -12.7, 10.5, 3.15, 17.08, 1.52], [27.8, -25.2, 8.9, 2.12, 17.08, 1.18],
  ]) m.shell(x, z, x + w, z + d, h, h + height, "grille", "steel");
  for (const x of [116.4, 120.5]) condensers(m, x, -65.25, 10.32, 1, 2, 2.24);
  for (const z of [-76.3, -70.7]) condensers(m, 40.9, z, 10.32, 1, 2, 2.2);
  condensers(m, 44.7, -12.8, 17.08, 1, 1, 2.26);
  for (const x of [11.6, 16.2, 19.5, 22.3, 28.6])
    m.post(x, -8.6, 0.43, 17.08, 18.36, 0xc0c2bd, 7);
}
