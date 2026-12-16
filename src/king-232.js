import { axes } from "./plan.js";

export const king232 = axes(1643, 277, -0.169);
const lobby = 0.084, hub = 3.515;
export const king232Doors = [{
  ...king232.door("K232", -18.947, -0.4695, -Math.PI / 2, 2.042, lobby),
  hardware: 0x403630,
}];

function site(x, z) {
  if (x < 1611 || x > 1665 || z < 260 || z > 290) return;
  return king232.local(x, z);
}

export function king232Level(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (u >= -18.947 && u <= 19.771 && v >= -9.864 && v <= 8.925) {
    if (u >= -11.849 && u <= -6.491 && v > 1.751 && v < 6.309) {
      const step = Math.min(10, 1 + Math.floor((u + 11.849) / 0.348));
      const rise = ((hub - lobby) * step) / 20;
      return v < 4.03 ? lobby + rise : hub - rise;
    }
    return height > 2.39 ? hub + 0.009 : lobby;
  }
  if (u < -18.947 && u > -29.36 - v * 0.156 && v >= -12.206 && v < 8.03) {
    if (v < -2.436) return 0.032;
    return u > -28.309 && v > 1.587 ? 0.077 : 0.064;
  }
}

export function king232Name(x, z, height = 0) {
  const p = site(x, z);
  if (!p || king232Level(x, z, height) === undefined) return "";
  const [u, v] = p;
  if (height > 2.39) {
    if (u > 2.251 && v > 1.784) return "Community Hub · Media Lab";
    if (u > -5.916 && v > 1.784) return "Community Hub · Kitchen";
    return "Laurier Community Hub";
  }
  return "232 King Street North";
}
