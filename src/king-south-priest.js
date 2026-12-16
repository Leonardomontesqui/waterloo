import { king, site } from "./king-south-kit.js";

export function burgersPriest(mesh) {
  const { p, block, rect, sides } = site(mesh, king);
  const base = rect(14.26, 169.63, 26.57, 176.61);
  const walls = sides(base, -0.067, 3.04, "alum", 0xfcf8eb, true, 3.38);
  const [john, kingSt, parking, rear] = walls;
  kingSt.panel(0.07, 2.81, 0.438, 2.69, "dining", 0.055);
  kingSt.panel(2.81, 4.21, 0.024, 2.69, "pickup", 0.055);
  kingSt.panel(4.21, 6.91, 0.438, 2.69, "dining", 0.055);
  john.panel(6.22, 12.24, 0.441, 2.69, "dining", 0.055);
  john.panel(1.09, 5.77, 0.9, 2.69, "dining", 0.048);
  parking.panel(0.066, 1.52, 0.027, 2.69, "pickup", 0.053);
  parking.panel(1.52, 4.05, 0.443, 2.69, "dining", 0.053);
  parking.panel(4.05, 5.46, 1.17, 2.47, "dining", 0.053);
  parking.panel(11, 12.15, 0.04, 2.53, "pickup", 0.054);
  rear.panel(0.91, 2.4, 0.054, 2.55, "vent", 0.058);
  parking.box(3.97, 5.53, 1.13, 1.19, 0, 0.38, 0x302821);
  const lip = rect(13.47, 169.16, 26.99, 177.12);
  const rim = rect(13.47, 170.58, 26.22, 175.7);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    mesh.quad(lip[j], lip[i], base[i], base[j], 3.04, 3.04, 0xc3bcac);
    mesh.quad(lip[i], lip[j], rim[j], rim[i], 3.04, 5.55,
      i === 1 ? "priest" : "standing");
  }
  mesh.cap(rim, 5.55);
  block(19.83, 172.17, 21.67, 173.68, 5.55, 6.59, "vent", 0xd8dada, "metal");
  block(24.04, 173.46, 25.19, 174.21, 5.55, 6.28, "pier", null, "metal");
  const walk = [
    [14.01215, 169.20008], [15.10324, 169.18215], [15.36487, 168.9073],
    [16.45015, 168.29007], [17.25046, 168.09139], [27.249, 168.09139],
    [27.249, 169.008], [27.38824, 176.47531], [27.391, 177.03], [20.08, 177.03],
    [20.08, 178.4], [13.731, 178.4], [13.92226, 174.991], [14.08582, 173.27807],
  ];
  mesh.cap(walk.map(([u, s]) => p(u, s)), 0.019, "stone", 0xe8dfcf);
  for (const u of [20.27, 24.15]) {
    const x = u - 14.26;
    parking.panel(x - 0.225, x + 0.225, 0.94, 1.51, "reserved", 0.058);
  }
  for (const u of [20.27, 24.15, 28.03]) {
    mesh.cap([
      p(u - 0.53, 178.45), p(u - 0.398, 178.45),
      p(u - 3.49, 181.65), p(u - 3.622, 181.65),
    ], 0.016, 0xd1a752);
  }
  for (const u of [15.25, 20.27, 24.15]) {
    block(u - 0.078, 177.54, u + 0.078, 177.7, 0.008, 0.91, 0xe5ac27, null, 0xffcd3e);
    mesh.collision(p(u, 177.62), p(u, 177.62), 0.1);
  }
}
