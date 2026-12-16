import { axes } from "./plan.js";

export const music = axes(1324, 239, 0.018);
export const musicDoors = [
  { ...music.door("SCM", -11.17, -35.86, Math.PI, 6.84, 0.08), banks: 3 },
  { ...music.door("SCM", 13.78, -25.43, Math.PI / 2, 4.56, 0.72), banks: 2 },
].map((door) => ({ ...door, hardware: 0x727778 }));

// The passage under the Aird wing keeps the road grade. Reserve its roof
// and upper storeys when the city scatters trees on the former footprint.
export function underAird(x, z) {
  if (x < 1280 || x > 1367 || z < 212 || z > 259) return false;
  const [u, v] = music.local(x, z);
  return (
    (u >= -43 && u <= 14.5 && v <= 8.6) ||
    (u >= 14.5 && u <= 38.1 && v >= -25.2 && v <= 4.3) ||
    (u >= 30 && u <= 42.4 && v >= -15.6 && v <= 19)
  );
}

function site(x, z) {
  if (x < 1285 || x > 1368 || z < 185 || z > 234) return;
  const [u, v] = music.local(x, z);
  if (u >= -33 && u <= 42.36 && v >= -52.8 && v <= -10.91)
    return [u, v];
}

// The stage is 29 by 40 feet. Two narrow runs at its front meet the
// level side aisles. Each cross-row tread under the chairs rises 122 mm.
function recital(u, v) {
  const side = Math.abs(v + 19.68);
  if (u >= -30.05 && u < -21.211 && side < 6.096) return 1.264;
  if (u >= -21.211 && u < -20.368 && Math.abs(side - 5.203) < 0.703)
    return 1.08 - Math.floor((u + 21.211) / 0.281) * 0.18;
  const row = Math.floor((u + 19.981) / 0.976);
  if (row >= 0 && row < 16 && side < 7.7285) return 0.72 + 0.122 * (row + 1);
  return 0.72;
}

export function musicLevel(x, z) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (u > 13.78) {
    if (v >= -29.34 && v < -21.236) {
      if (u <= 14.43) return 0.72;
      if (u < 16.902) return 0.72 - 0.16 * Math.floor((u - 14.43) / 0.618);
    }
    if (u < 19.5 && v < -18) return 0.054;
    if (u > 27.5 && v < -26.1 && v > -46.42) return 0.051;
    return;
  }
  if (u >= -30.8 && u < 0.09 && v >= -28.45) return recital(u, v);
  if (u >= -4.12 && v >= -39.76) {
    if (v >= -28.87) return 0.72;
    if (v >= -31.59) return 0.24 + 0.16 * Math.floor((v + 31.59) / 0.68);
    return 0.086;
  }
  if (u >= -22.46 && v >= -35.86 && v < -28.45) return 0.08;
  if (u >= -29.68 && v < -28.65) {
    if (u < -17.34 && v < -39.38) return 0.016;
    return 0.054;
  }
}

export function musicName(x, z) {
  const p = site(x, z);
  if (!p) return "";
  const [u, v] = p;
  if (u > 17) return v > -25.2 ? "Laurier · University Gateway" : "";
  if (u < -30.8) return "";
  if (u < 0.09 && v > -28.45) return "Maureen Forrester Recital Hall";
  if (u >= -4.12 && u < 13.78 && v > -39.76)
    return "Savvas Chamberlain · Lobby";
  return "Savvas Chamberlain Music Building";
}
