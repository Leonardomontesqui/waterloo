// City of Waterloo property fabric. The board fences follow the rear
// lines of the Lester lots and close 143 Columbia from ICON and Society.
// The steel fence runs from Phillip along the ICON and 143 Columbia lines
// to the Lester fence, with posts at the foot and crest of the bank
// beside the ICON ramp.
export const lester = [
  [748.42, -404.13],
  [752.21, -252.57],
  [752.27, -198.73],
  [762.79, 77.13],
];
export const societyRear = [
  [682.2, -254.26],
  [680.95, -299.63],
  [715.84, -299.34],
];
const iconLine = (x) =>
  x <= 681.98
    ? [x, -253.54 - 0.00805 * (x - 607.41)]
    : [x, -254.14 + 0.02236 * (x - 681.98)];
export const icon = [[618.6, 679.8, 682.2, 752.05].map(iconLine)];
export const pitch = 2.44;
export const mendTime = 600;

export function bays(line, step = pitch) {
  const out = [];
  for (let j = 1; j < line.length; j++) {
    const [a, b] = [line[j - 1], line[j]];
    const n = Math.max(
      1,
      Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step),
    );
    for (let i = 0; i < n; i++) {
      const at = (f) =>
        f === 0
          ? a
          : f === 1
            ? b
            : [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      out.push([at(i / n), at((i + 1) / n)]);
    }
  }
  return out;
}

let lines;
// Every bay a player can open, by id, as [a, c, kind] for the server.
export function fenceLines() {
  if (lines) return lines;
  lines = new Map();
  for (const [name, line, kind] of [
    ["lester", lester, "board"],
    ["society", societyRear, "board"],
    ["icon-0", icon[0], "steel"],
  ])
    bays(line).forEach(([a, c], i) => lines.set(name + "-" + i, [a, c, kind]));
  return lines;
}

export function bayDistance([a, c], x, z) {
  const dx = c[0] - a[0],
    dz = c[1] - a[1];
  const f = Math.max(
    0,
    Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)),
  );
  return Math.hypot(x - a[0] - dx * f, z - a[1] - dz * f);
}
