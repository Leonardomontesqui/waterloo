import { axes, onPlan } from "./plan.js";
import { building, gradeCut, plaza, rooms, threshold } from "./schlegel-building-walls.js";

export const schlegel = axes(1106, 268, 0);
const main = 0.163, second = 4.624, third = 8.791;
export const schlegelDoors = [
  schlegel.door("WSB", 12.89349, -12.55239, 3 * Math.PI / 4, 2.233, main),
  schlegel.door("WSB", 6.44255, -19.00332, -Math.PI / 4, 2.296, main, true),
].map((door) => ({ ...door, hardware: 0x393735 }));
export const schlegelCut = gradeCut.map(([u, v]) => schlegel.point(u, v));

function site(x, z) {
  if (x < 1085 || x > 1135 || z < 244 || z > 292) return;
  return schlegel.local(x, z);
}

function storey(height) {
  return height > 6.707 ? third : height > 2.393 ? second : main;
}

function classroom(u, v, floor) {
  for (const room of rooms) {
    const [name, y, x, z, dx, dz, depth, width, first, pitch, rise, rows] = room;
    if (floor !== y) continue;
    const d = (u - x) * dx + (v - z) * dz;
    if (d < 0 || d > depth || Math.abs((v - z) * dx - (u - x) * dz) > width / 2) continue;
    const tier = Math.max(0, Math.min(rows - 1, Math.floor((d - first) / pitch)));
    return { name, y: y + 0.012 + tier * rise };
  }
}

const north = -2.362, south = 8.345;
function stairLevel(v, height) {
  // The open staircase spans the same part of the atrium twice, with
  // a flat landing between the two groups of thirteen treads.
  const step = Math.min(13, Math.floor((south - v) / 0.353) + 1)
    + Math.max(0, 13 - Math.floor((v - north) / 0.353));
  const lower = main + step * (second - main) / 26;
  const upper = second + step * (third - second) / 26;
  return Math.abs(height - lower) < Math.abs(height - upper) ? lower : upper;
}

export function schlegelLevel(x, z, height = 0) {
  const p = site(x, z);
  if (!p) return;
  const [u, v] = p;
  if (!onPlan(u, v, building)) {
    if (onPlan(u, v, threshold)) return 0.152;
    if (onPlan(u, v, plaza)) return 0.117;
    return;
  }
  if (v >= north && v <= south && u >= -7.26 && u <= 4.443) {
    if (u >= 1.912) return stairLevel(v, height);
    const edge = Math.min(south - v, v - north);
    return main - Math.min(3, 1 + Math.floor(edge / 0.341)) * 0.154;
  }
  const y = storey(height);
  return classroom(u, v, y)?.y ?? y;
}

export function schlegelName(x, z, height = 0) {
  const p = site(x, z);
  if (!p || !onPlan(...p, building)) return "";
  const [u, v] = p;
  const y = storey(height);
  const room = classroom(u, v, y);
  if (room) return "Schlegel · " + room.name;
  if (y === main && v < -6.721 && u < 2.879) return "Service Laurier · SB102";
  if (y === main && v < -6.721) return "Schlegel Building";
  if (y === main) return "Schlegel · Arts Atrium";
  return y === second ? "Schlegel · Second floor" : "Schlegel · Third floor";
}
